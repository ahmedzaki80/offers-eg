'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

export type FormState = { error?: string; ok?: string };

function str(form: FormData, key: string): string | null {
  const value = form.get(key);
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function num(form: FormData, key: string): number | null {
  const raw = str(form, key);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export async function createCollectedOffer(_prev: FormState, form: FormData): Promise<FormState> {
  if (usingPreviewData) {
    return { error: 'مفيش قاعدة بيانات متصلة. الإدخال محتاج مشروع Supabase ومفاتيحه في .env.local.' };
  }

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'لازم تسجل دخول بحساب فريق أول.' };

  const businessName = str(form, 'business_name');
  const title = str(form, 'title');
  const categoryId = num(form, 'category_id');
  const endsAt = str(form, 'ends_at');

  if (!businessName) return { error: 'اسم النشاط مطلوب.' };
  if (!title) return { error: 'عنوان العرض مطلوب.' };
  if (!categoryId) return { error: 'اختر الفئة.' };
  if (!endsAt) return { error: 'تاريخ الانتهاء مطلوب.' };

  const { data: business, error: businessError } = await supabase
    .from('businesses')
    .insert({ name_ar: businessName, status: 'approved' })
    .select('id')
    .single();

  if (businessError || !business) {
    return { error: `تعذّر إنشاء النشاط: ${businessError?.message ?? 'خطأ غير معروف'}` };
  }

  const { data: offer, error: offerError } = await supabase
    .from('offers')
    .insert({
      business_id: business.id,
      category_id: categoryId,
      title_ar: title,
      description_ar: str(form, 'description'),
      cover_path: str(form, 'cover_path'),
      original_price: num(form, 'original_price'),
      offer_price: num(form, 'offer_price'),
      starts_at: str(form, 'starts_at') ?? new Date().toISOString().slice(0, 10),
      ends_at: endsAt,
      terms_ar: str(form, 'terms'),
      source_url: str(form, 'source_url'),
      attribution_text: str(form, 'attribution'),
      source_captured_at: new Date().toISOString(),
      collected_by: user.id,
      status: 'collected',
    })
    .select('id')
    .single();

  if (offerError || !offer) {
    return { error: `تعذّر حفظ العرض: ${offerError?.message ?? 'خطأ غير معروف'}` };
  }

  revalidatePath('/admin/offers');
  redirect(`/offers/${offer.id}`);
}

export async function importCollectedOffers(_prev: FormState, form: FormData): Promise<FormState> {
  if (usingPreviewData) {
    return { error: 'مفيش قاعدة بيانات متصلة. الاستيراد محتاج مشروع Supabase.' };
  }

  const raw = str(form, 'rows');
  if (!raw) return { error: 'الصق الصفوف الأول.' };

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'لازم تسجل دخول بحساب فريق أول.' };

  const lines = raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  let created = 0;
  const failures: string[] = [];

  for (const line of lines) {
    // business_name | title | category_slug | ends_at | offer_price | original_price | source_url
    const [businessName, title, categorySlug, endsAt, offerPrice, originalPrice, sourceUrl] = line
      .split('|')
      .map((cell) => cell.trim());

    if (!businessName || !title || !categorySlug || !endsAt) {
      failures.push(`سطر ناقص: ${line.slice(0, 40)}`);
      continue;
    }

    const { data: category } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', categorySlug)
      .maybeSingle();

    if (!category) {
      failures.push(`فئة غير موجودة: ${categorySlug}`);
      continue;
    }

    const { data: business, error: businessError } = await supabase
      .from('businesses')
      .insert({ name_ar: businessName, status: 'approved' })
      .select('id')
      .single();

    if (businessError || !business) {
      failures.push(`نشاط فشل: ${businessName}`);
      continue;
    }

    const { error } = await supabase.from('offers').insert({
      business_id: business.id,
      category_id: category.id,
      title_ar: title,
      ends_at: endsAt,
      offer_price: offerPrice ? Number(offerPrice) : null,
      original_price: originalPrice ? Number(originalPrice) : null,
      source_url: sourceUrl || null,
      source_captured_at: new Date().toISOString(),
      collected_by: user.id,
      status: 'collected',
    });

    if (error) failures.push(`عرض فشل: ${title}`);
    else created += 1;
  }

  revalidatePath('/admin/offers');
  return {
    ok: `تم إنشاء ${created} عرض.`,
    error: failures.length ? `${failures.length} صف فشل: ${failures.slice(0, 5).join(' — ')}` : undefined,
  };
}

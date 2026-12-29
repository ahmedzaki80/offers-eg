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

function dayFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * The product photo has to live in our own bucket: hotlinking a brand CDN
 * breaks the moment they rotate the file or start blocking referrers. So the
 * editor pastes the photo's address from the brand page and we copy the bytes
 * here. When the brand blocks the download, the editor photographs the product
 * from the phone instead and the upload path above handles it.
 */
async function copyProductImage(
  supabase: Awaited<ReturnType<typeof supabaseServer>>,
  url: string,
): Promise<{ path: string } | { error: string }> {
  try {
    const res = await fetch(url, {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; offers-eg/1.0)',
        accept: 'image/avif,image/webp,image/jpeg,image/png,*/*',
      },
      redirect: 'follow',
    });
    if (!res.ok) return { error: `موقع البراند رجّع ${res.status} للصورة. نزّلها وارفعها من الموبايل.` };
    const type = (res.headers.get('content-type') ?? '').split(';')[0].trim();
    if (!type.startsWith('image/')) return { error: 'الرابط ده مش صورة.' };
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength < 4_000) return { error: 'الصورة صغيرة أو مش موجودة.' };
    if (bytes.byteLength > 6_000_000) return { error: 'الصورة أكبر من ٦ ميجا، صوّرها من الموبايل.' };
    const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
    const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage
      .from('offer-images')
      .upload(path, bytes, { cacheControl: '31536000', contentType: type, upsert: false });
    if (error) return { error: `الصورة مترفعتش: ${error.message}` };
    const { data } = supabase.storage.from('offer-images').getPublicUrl(path);
    return { path: data.publicUrl };
  } catch {
    return { error: 'مش قادر أحمّل الصورة من الرابط ده. نزّلها وارفعها من الموبايل.' };
  }
}

/**
 * One form, two buttons: publish it now, or keep it as a draft for the review queue.
 * The shop is matched by name and created only when it is new, so posting ten offers
 * for the same shop does not leave ten copies of it.
 */
export async function saveOffer(_prev: FormState, form: FormData): Promise<FormState> {
  if (usingPreviewData) {
    return { error: 'مفيش قاعدة بيانات متصلة. الإدخال محتاج مشروع Supabase ومفاتيحه في .env.local.' };
  }

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'لازم تسجل دخول بحساب فريق أول.' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (!profile || (profile.role !== 'admin' && profile.role !== 'editor')) {
    return { error: 'الحساب ده مش من فريق النشر.' };
  }

  const businessName = str(form, 'business_name');
  const title = str(form, 'title');
  const categoryId = num(form, 'category_id');
  const offerPrice = num(form, 'offer_price');
  const originalPrice = num(form, 'original_price');
  const intent = form.get('intent') === 'draft' ? 'draft' : 'publish';

  if (!businessName) return { error: 'اسم المتجر مطلوب.' };
  if (!title) return { error: 'اكتب العرض في سطر.' };
  if (!categoryId) return { error: 'اختار الفئة.' };
  if (offerPrice === null) return { error: 'سعر العرض مطلوب.' };
  if (originalPrice !== null && offerPrice > originalPrice) {
    return { error: 'سعر العرض أكبر من السعر قبل الخصم. اتأكد من الأرقام.' };
  }

  const today = new Date().toISOString().slice(0, 10);
  const endsAt = str(form, 'ends_at') ?? dayFromNow(num(form, 'ends_days') ?? 7);
  if (endsAt < today) return { error: 'تاريخ الانتهاء قديم.' };

  let businessId: string;
  const { data: existing } = await supabase
    .from('businesses')
    .select('id')
    .ilike('name_ar', businessName)
    .limit(1)
    .maybeSingle();

  if (existing?.id) {
    businessId = existing.id;
  } else {
    const { data: created, error } = await supabase
      .from('businesses')
      .insert({ name_ar: businessName, status: 'approved' })
      .select('id')
      .single();
    if (error || !created) {
      return { error: `تعذّر إضافة المتجر: ${error?.message ?? 'خطأ غير معروف'}` };
    }
    businessId = created.id;
  }

  const now = new Date().toISOString();
  const status = intent === 'publish' ? 'published' : 'collected';

  let coverPath = str(form, 'cover_path');
  const productImage = str(form, 'product_image_url');
  if (!coverPath && productImage) {
    const copied = await copyProductImage(supabase, productImage);
    if ('error' in copied) return { error: copied.error };
    coverPath = copied.path;
  }

  const { data: offer, error: offerError } = await supabase
    .from('offers')
    .insert({
      business_id: businessId,
      category_id: categoryId,
      title_ar: title,
      description_ar: str(form, 'description'),
      cover_path: coverPath,
      cover_source_url: coverPath ? str(form, 'source_url') : null,
      cover_captured_at: coverPath ? now : null,
      original_price: originalPrice,
      offer_price: offerPrice,
      starts_at: today,
      ends_at: endsAt,
      terms_ar: str(form, 'terms'),
      source_url: str(form, 'source_url'),
      attribution_text: str(form, 'attribution'),
      source_captured_at: now,
      collected_by: user.id,
      status,
      ...(intent === 'publish' ? { published_at: now, verified_at: now } : {}),
    })
    .select('id')
    .single();

  if (offerError || !offer) {
    return { error: `تعذّر حفظ العرض: ${offerError?.message ?? 'خطأ غير معروف'}` };
  }

  await supabase.from('audit_log').insert({
    actor_id: user.id,
    action: intent === 'publish' ? 'offer.publish' : 'offer.collect',
    entity_type: 'offer',
    entity_id: offer.id,
    before: null,
    after: { status },
  });

  revalidatePath('/');
  revalidatePath('/search');
  revalidatePath('/admin/offers');
  revalidatePath('/admin/offers/review');
  revalidatePath(`/offers/${offer.id}`);

  redirect(intent === 'publish' ? '/admin/offers?saved=published' : '/admin/offers?saved=draft');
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

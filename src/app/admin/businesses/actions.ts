'use server';

import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

export type ReviewState = { error?: string; ok?: string };

async function staffClient() {
  if (usingPreviewData) return null;
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  const role = profile?.role;
  if (role !== 'admin' && role !== 'editor') return null;
  return supabase;
}

export async function setBusinessStatus(id: string, status: 'approved' | 'pending' | 'suspended') {
  const supabase = await staffClient();
  if (!supabase) return { error: 'مش مسموح.' } as ReviewState;

  const { error } = await supabase.from('businesses').update({ status }).eq('id', id);
  if (error) return { error: error.message } as ReviewState;

  revalidatePath('/admin/businesses');
  return { ok: status } as ReviewState;
}

export async function approveMany(ids: string[]) {
  const supabase = await staffClient();
  if (!supabase) return { error: 'مش مسموح.' } as ReviewState;
  if (!ids.length) return { error: 'مفيش حاجة مختارة.' } as ReviewState;

  const { error } = await supabase.from('businesses').update({ status: 'approved' }).in('id', ids);
  if (error) return { error: error.message } as ReviewState;

  revalidatePath('/admin/businesses');
  return { ok: String(ids.length) } as ReviewState;
}

export async function setBusinessCategory(businessId: string, categoryId: number | null) {
  const supabase = await staffClient();
  if (!supabase) return { error: 'مش مسموح.' } as ReviewState;

  const { error: clearError } = await supabase
    .from('business_categories')
    .delete()
    .eq('business_id', businessId);
  if (clearError) return { error: clearError.message } as ReviewState;

  if (categoryId) {
    const { error } = await supabase
      .from('business_categories')
      .insert({ business_id: businessId, category_id: categoryId });
    if (error) return { error: error.message } as ReviewState;
  }

  revalidatePath('/admin/businesses');
  return { ok: 'category' } as ReviewState;
}

export async function setBusinessBrand(id: string, isBrand: boolean) {
  const supabase = await staffClient();
  if (!supabase) return { error: 'مش مسموح.' } as ReviewState;

  const { error } = await supabase.from('businesses').update({ is_brand: isBrand }).eq('id', id);
  if (error) return { error: error.message } as ReviewState;

  revalidatePath('/admin/businesses');
  return { ok: String(isBrand) } as ReviewState;
}

export async function markBrandMany(ids: string[]) {
  const supabase = await staffClient();
  if (!supabase) return { error: 'مش مسموح.' } as ReviewState;
  if (!ids.length) return { error: 'مفيش حاجة مختارة.' } as ReviewState;

  const { error } = await supabase.from('businesses').update({ is_brand: true }).in('id', ids);
  if (error) return { error: error.message } as ReviewState;

  revalidatePath('/admin/businesses');
  return { ok: String(ids.length) } as ReviewState;
}

// Archiving is a status change, never a delete: the row and its source stay.
export async function archiveMany(ids: string[]) {
  const supabase = await staffClient();
  if (!supabase) return { error: 'مش مسموح.' } as ReviewState;
  if (!ids.length) return { error: 'مفيش حاجة مختارة.' } as ReviewState;

  const { error } = await supabase.from('businesses').update({ status: 'suspended' }).in('id', ids);
  if (error) return { error: error.message } as ReviewState;

  revalidatePath('/admin/businesses');
  return { ok: String(ids.length) } as ReviewState;
}

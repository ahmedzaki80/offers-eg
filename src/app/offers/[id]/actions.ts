'use server';

import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

export async function toggleFavorite(form: FormData) {
  if (usingPreviewData) return;
  const offerId = String(form.get('offer_id') ?? '');
  if (!offerId) return;

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: existing } = await supabase
    .from('favorites')
    .select('offer_id')
    .eq('user_id', user.id)
    .eq('offer_id', offerId)
    .maybeSingle();

  if (existing) {
    await supabase.from('favorites').delete().eq('user_id', user.id).eq('offer_id', offerId);
  } else {
    await supabase.from('favorites').insert({ user_id: user.id, offer_id: offerId });
  }

  revalidatePath(`/offers/${offerId}`);
  revalidatePath('/favorites');
}

'use server';

import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

export async function publishOffer(form: FormData) {
  if (usingPreviewData) return;
  const id = String(form.get('id') ?? '');
  if (!id) return;

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: before } = await supabase.from('offers').select('status').eq('id', id).maybeSingle();

  const { error } = await supabase
    .from('offers')
    .update({ status: 'published', published_at: new Date().toISOString() })
    .eq('id', id);

  if (!error) {
    await supabase.from('audit_log').insert({
      actor_id: user.id,
      action: 'offer.publish',
      entity_type: 'offer',
      entity_id: id,
      before,
      after: { status: 'published' },
    });
  }

  revalidatePath('/admin/offers/review');
  revalidatePath('/');
}

export async function removeOffer(form: FormData) {
  if (usingPreviewData) return;
  const id = String(form.get('id') ?? '');
  if (!id) return;

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: before } = await supabase.from('offers').select('status').eq('id', id).maybeSingle();

  const { error } = await supabase.from('offers').update({ status: 'removed' }).eq('id', id);

  if (!error) {
    await supabase.from('audit_log').insert({
      actor_id: user.id,
      action: 'offer.remove',
      entity_type: 'offer',
      entity_id: id,
      before,
      after: { status: 'removed' },
    });
  }

  revalidatePath('/admin/offers/review');
  revalidatePath('/');
}

'use server';

import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

export type ReportActionState = { error?: string; ok?: string };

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

export async function setTakedownStatus(id: string, status: 'done' | 'rejected' | 'open') {
  const supabase = await staffClient();
  if (!supabase) return { error: 'مش مسموح.' } as ReportActionState;

  const { error } = await supabase
    .from('takedown_requests')
    .update({ status, resolved_at: status === 'open' ? null : new Date().toISOString() })
    .eq('id', id);
  if (error) return { error: error.message } as ReportActionState;

  revalidatePath('/admin/reports');
  revalidatePath('/admin');
  return { ok: status } as ReportActionState;
}

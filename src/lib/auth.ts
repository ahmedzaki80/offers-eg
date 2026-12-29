import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

// Every /admin page goes through this. RLS already refuses the writes, but the
// forms themselves should not open for someone who is not staff.
export async function requireStaff() {
  if (usingPreviewData) return;

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const role = profile?.role;
  if (role !== 'admin' && role !== 'editor') redirect('/');
}

// Same check without the redirect, for deciding whether to show a staff link.
export async function isStaff(): Promise<boolean> {
  if (usingPreviewData) return true;

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  return profile?.role === 'admin' || profile?.role === 'editor';
}

export type Staff = { id: string; email: string | null; role: 'admin' | 'editor' };

/** The signed-in person when they hold a staff role, otherwise null. */
export async function currentStaff(): Promise<Staff | null> {
  if (usingPreviewData) return { id: 'preview', email: null, role: 'admin' };

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const role = profile?.role;
  if (role !== 'admin' && role !== 'editor') return null;

  return { id: user.id, email: user.email ?? null, role };
}

/** True only for the owner. Moderators get false. */
export async function isOwner(): Promise<boolean> {
  const staff = await currentStaff();
  return staff?.role === 'admin';
}

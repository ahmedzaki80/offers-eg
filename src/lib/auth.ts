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

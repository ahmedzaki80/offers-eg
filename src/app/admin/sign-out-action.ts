'use server';

import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

export async function signOut() {
  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    await supabase.auth.signOut();
  }
  redirect('/');
}

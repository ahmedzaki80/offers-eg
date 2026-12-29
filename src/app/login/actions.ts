'use server';

import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

export type AuthState = { error?: string; ok?: string };

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export async function signIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  if (usingPreviewData) return { error: 'تسجيل الدخول محتاج مشروع Supabase ومفاتيحه.' };

  const email = field(form, 'email');
  const password = field(form, 'password');
  if (!email || !password) return { error: 'اكتب الإيميل وكلمة السر.' };

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  redirect('/admin');
}

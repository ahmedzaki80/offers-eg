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

  redirect('/admin/offers');
}

export async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  if (usingPreviewData) return { error: 'التسجيل محتاج مشروع Supabase ومفاتيحه.' };

  const email = field(form, 'email');
  const password = field(form, 'password');
  const fullName = field(form, 'full_name');
  if (!email || !password) return { error: 'اكتب الإيميل وكلمة السر.' };
  if (password.length < 8) return { error: 'كلمة السر لازم 8 حروف على الأقل.' };

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) return { error: error.message };

  return { ok: 'بعتنالك إيميل تأكيد. افتحه وبعدها سجّل دخول.' };
}

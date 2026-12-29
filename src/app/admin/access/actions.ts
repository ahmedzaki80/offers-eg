'use server';

import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';
import { supabaseAdmin, adminConfigMissing } from '@/lib/supabase/admin';
import { usingPreviewData } from '@/lib/data';

export type AccessState = { error?: string; ok?: string; tempPassword?: string; email?: string };

const PASSWORD_ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** A temporary password for a brand-new account; the person changes it after signing in. */
function tempPassword(length = 18) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => PASSWORD_ALPHABET[byte % PASSWORD_ALPHABET.length]).join('');
}

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

async function ownerClient() {
  if (usingPreviewData) return null;
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (profile?.role !== 'admin') return null;
  return supabase;
}

/**
 * Give one person moderation access. The database decides whether it is allowed
 * (public.add_moderator refuses anyone who is not the owner). When the address
 * has no account yet, the account is created here with a temporary password and
 * the person changes it after their first sign-in.
 */
export async function addAccess(_prev: AccessState, form: FormData): Promise<AccessState> {
  const email = field(form, 'email').toLowerCase();
  if (!email || !email.includes('@')) return { error: 'اكتب إيميل صح.' };

  const supabase = await ownerClient();
  if (!supabase) return { error: 'الصلاحيات دي للمالك بس.' };

  const first = await supabase.rpc('add_moderator', { p_email: email });
  if (first.error) return { error: first.error.message };

  const status = (first.data as { status?: string } | null)?.status;
  if (status === 'ok') return { ok: `${email} بقى مشرف.`, email };
  if (status === 'already_owner') return { error: 'الإيميل ده للمالك، وهو أصلاً عنده كل الصلاحيات.' };
  if (status === 'already_moderator') return { error: 'الإيميل ده مشرف من قبل.' };
  if (status !== 'no_account') return { error: 'حصل خطأ غير معروف.' };

  // No account for that address yet: create it, then grant the role.
  const admin = supabaseAdmin();
  if (!admin) {
    return {
      error: `الإيميل ده ملوش حساب، وإنشاء حساب جديد محتاج إعداد السيرفر: ناقص ${adminConfigMissing() ?? 'إعداد غير معروف'}.`,
    };
  }

  const password = tempPassword();
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.error || !created.data.user) {
    return { error: `تعذّر إنشاء الحساب: ${created.error?.message ?? 'خطأ غير معروف'}` };
  }

  const second = await supabase.rpc('add_moderator', { p_email: email });
  if (second.error) return { error: second.error.message };
  if ((second.data as { status?: string } | null)?.status !== 'ok') {
    return { error: 'الحساب اتعمل بس الصلاحية مترضيتش.' };
  }

  revalidatePath('/admin/access');
  return {
    ok: `عملنا حساب لـ ${email} وبقى مشرف. ابعتله كلمة السر المؤقتة دي مرة واحدة، وهو يغيّرها بعد أول دخول.`,
    email,
    tempPassword: password,
  };
}

export async function removeAccess(id: string): Promise<AccessState> {
  const supabase = await ownerClient();
  if (!supabase) return { error: 'الصلاحيات دي للمالك بس.' };

  const { data, error } = await supabase.rpc('remove_moderator', { p_id: id });
  if (error) return { error: error.message };

  const status = (data as { status?: string } | null)?.status;
  if (status === 'self') return { error: 'مش هتقدر تشيل نفسك.' };
  if (status === 'owner') return { error: 'المالك مينفعش يتشال.' };
  if (status === 'missing') return { error: 'الشخص ده مش موجود.' };
  if (status !== 'ok') return { error: 'حصل خطأ غير معروف.' };

  revalidatePath('/admin/access');
  return { ok: 'اتشالت الصلاحية.' };
}

export async function changePassword(_prev: AccessState, form: FormData): Promise<AccessState> {
  if (usingPreviewData) return { error: 'محتاج قاعدة البيانات.' };

  const password = field(form, 'password');
  const again = field(form, 'password_again');
  if (password.length < 8) return { error: 'كلمة السر لازم 8 حروف على الأقل.' };
  if (password !== again) return { error: 'كلمتين السر مش زي بعض.' };

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  return { ok: 'كلمة السر اتغيرت.' };
}

'use server';

import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';

export type ReportState = { error?: string; ok?: string };

const KINDS: Record<string, string> = {
  wrong: 'العرض أو السعر غلط',
  ended: 'العرض خلص',
  photo: 'صورة بتاعتنا وعايزينها تتشال',
  business: 'النشاط بتاعنا وعايزين نعدّل البيانات أو نشيلها',
  other: 'حاجة تانية',
};

function field(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * A visitor's report lands in takedown_requests, which staff read in the admin
 * area. No email address is published anywhere on the site: the form is the
 * contact channel.
 */
export async function sendReport(_prev: ReportState, form: FormData): Promise<ReportState> {
  if (usingPreviewData) return { error: 'البلاغات محتاجة قاعدة البيانات.' };

  const kind = field(form, 'kind');
  const details = field(form, 'details');
  const name = field(form, 'name');
  const contact = field(form, 'contact');
  const offerId = field(form, 'offer_id');
  const businessId = field(form, 'business_id');

  if (!KINDS[kind]) return { error: 'اختار نوع البلاغ.' };
  if (details.length < 10) return { error: 'اكتب تفاصيل أكتر شوية (١٠ حروف على الأقل) عشان نقدر نراجع.' };

  const supabase = await supabaseServer();
  const { error } = await supabase.from('takedown_requests').insert({
    offer_id: offerId || null,
    business_id: businessId || null,
    requester_name: name || null,
    requester_contact: contact || null,
    reason: `${KINDS[kind]} — ${details}`,
    status: 'open',
  });

  if (error) return { error: `البلاغ مترسلش: ${error.message}` };

  return { ok: 'وصلنا البلاغ. هنراجعه، ولو محتاجين توضيح هنكلمك على وسيلة التواصل اللي كتبتها.' };
}

'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { sendReport, type ReportState } from './actions';

const initial: ReportState = {};

const KINDS = [
  { value: 'wrong', label: 'العرض أو السعر غلط' },
  { value: 'ended', label: 'العرض خلص' },
  { value: 'photo', label: 'صورة بتاعتنا وعايزينها تتشال' },
  { value: 'business', label: 'النشاط بتاعنا وعايزين نعدّل البيانات أو نشيلها' },
  { value: 'other', label: 'حاجة تانية' },
];

function Send() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-12 w-full rounded-2xl bg-brand text-sm font-bold text-white disabled:opacity-50"
    >
      {pending ? 'بيتبعت…' : 'ابعت البلاغ'}
    </button>
  );
}

export function ReportForm({ offerId, businessId }: { offerId?: string; businessId?: string }) {
  const [state, action] = useFormState(sendReport, initial);

  if (state.ok) {
    return (
      <div className="rounded-2xl border border-line bg-white p-4 text-sm leading-7">
        <p className="font-semibold text-teal">تم ✓</p>
        <p className="pt-1 text-muted">{state.ok}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="offer_id" value={offerId ?? ''} />
      <input type="hidden" name="business_id" value={businessId ?? ''} />

      <label className="block space-y-1 text-sm">
        <span className="text-muted">البلاغ عن إيه؟</span>
        <select
          name="kind"
          required
          defaultValue={offerId ? 'wrong' : ''}
          className="w-full rounded-xl border border-line bg-white px-3 py-2"
        >
          <option value="" disabled>
            اختار
          </option>
          {KINDS.map((kind) => (
            <option key={kind.value} value={kind.value}>
              {kind.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1 text-sm">
        <span className="text-muted">التفاصيل</span>
        <textarea
          name="details"
          required
          minLength={10}
          rows={4}
          className="w-full rounded-xl border border-line px-3 py-2"
          placeholder="اكتب إيه الغلط بالظبط، ولو البلاغ عن نشاط اكتب اسمه."
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="text-muted">اسمك (اختياري)</span>
          <input name="name" className="w-full rounded-xl border border-line px-3 py-2" />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="text-muted">إيميل أو تليفون للرد (اختياري)</span>
          <input name="contact" dir="ltr" className="w-full rounded-xl border border-line px-3 py-2" />
        </label>
      </div>

      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

      <Send />
      <p className="text-[11px] leading-6 text-muted">
        بنستخدم اللي بتكتبه لمراجعة البلاغ بس. لو البلاغ عن صورة أو بيانات نشاط، اذكر إنك صاحب الحق
        عشان نتصرف أسرع.
      </p>
    </form>
  );
}

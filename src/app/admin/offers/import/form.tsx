'use client';

import { useFormState } from 'react-dom';
import { importCollectedOffers, type FormState } from '../../actions';

const initial: FormState = {};

export default function ImportForm() {
  const [state, action] = useFormState(importCollectedOffers, initial);

  return (
    <form action={action} className="space-y-4">
      <label className="block space-y-1 text-sm">
        <span className="text-muted">
          كل سطر: اسم النشاط | عنوان العرض | سلاج الفئة | تاريخ الانتهاء | سعر العرض | السعر الأصلي | لينك المصدر
        </span>
        <textarea
          name="rows"
          rows={10}
          dir="ltr"
          placeholder="هايبر الشرقية | عروض الأسبوع على الزيت | supermarkets | 2027-01-05 | 415 | 540 | https://example.com"
          className="w-full rounded-xl border border-line px-3 py-2 font-mono text-xs"
        />
      </label>

      {state.error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm">{state.error}</p>
      ) : null}
      {state.ok ? (
        <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">{state.ok}</p>
      ) : null}

      <button type="submit" className="rounded-full bg-ink px-5 py-2 text-sm text-white">
        استورد الصفوف
      </button>
    </form>
  );
}

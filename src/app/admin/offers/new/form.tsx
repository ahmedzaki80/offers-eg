'use client';

import { useFormState } from 'react-dom';
import { createCollectedOffer, type FormState } from '../../actions';

const initial: FormState = {};

export default function NewOfferForm({ categories }: { categories: { id: number; name_ar: string }[] }) {
  const [state, action] = useFormState(createCollectedOffer, initial);

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-muted">اسم النشاط</span>
          <input name="business_name" required className="w-full rounded-xl border border-line px-3 py-2" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">عنوان العرض</span>
          <input name="title" required className="w-full rounded-xl border border-line px-3 py-2" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">الفئة</span>
          <select name="category_id" required className="w-full rounded-xl border border-line px-3 py-2">
            <option value="">اختر</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name_ar}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">لينك المصدر</span>
          <input name="source_url" className="w-full rounded-xl border border-line px-3 py-2" dir="ltr" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">سطر المصدر (زي: المصدر: صفحة المتجر)</span>
          <input name="attribution" className="w-full rounded-xl border border-line px-3 py-2" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">مسار صورة الغلاف</span>
          <input name="cover_path" className="w-full rounded-xl border border-line px-3 py-2" dir="ltr" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">السعر الأصلي</span>
          <input name="original_price" inputMode="decimal" className="w-full rounded-xl border border-line px-3 py-2" dir="ltr" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">سعر العرض</span>
          <input name="offer_price" inputMode="decimal" className="w-full rounded-xl border border-line px-3 py-2" dir="ltr" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">يبدأ</span>
          <input type="date" name="starts_at" className="w-full rounded-xl border border-line px-3 py-2" dir="ltr" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted">ينتهي</span>
          <input type="date" name="ends_at" required className="w-full rounded-xl border border-line px-3 py-2" dir="ltr" />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="text-muted">الوصف</span>
        <textarea name="description" rows={3} className="w-full rounded-xl border border-line px-3 py-2" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="text-muted">الشروط</span>
        <textarea name="terms" rows={2} className="w-full rounded-xl border border-line px-3 py-2" />
      </label>

      {state.error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm">{state.error}</p>
      ) : null}
      {state.ok ? (
        <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">{state.ok}</p>
      ) : null}

      <button type="submit" className="rounded-full bg-ink px-5 py-2 text-sm text-white">
        احفظ العرض كمسودة
      </button>
    </form>
  );
}

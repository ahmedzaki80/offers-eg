'use client';

import { useState, useTransition } from 'react';
import { setBusinessCategory } from './actions';

type Category = { id: number; name_ar: string };

export function CategoryPicker({
  businessId,
  categories,
  current,
}: {
  businessId: string;
  categories: Category[];
  current: number[];
}) {
  const [value, setValue] = useState<string>(current.length ? String(current[0]) : '');
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function change(next: string) {
    setValue(next);
    start(async () => {
      const result = await setBusinessCategory(businessId, next ? Number(next) : null);
      setMessage(result.error ?? 'اتحفظت الفئة ✓');
    });
  }

  return (
    <div className="pt-2">
      <label className="block text-xs text-muted">
        الفئة
        <select
          value={value}
          disabled={pending}
          onChange={(e) => change(e.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink disabled:opacity-50"
        >
          <option value="">بدون فئة</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_ar}
            </option>
          ))}
        </select>
      </label>
      {message ? <p className="pt-1 text-xs text-muted">{message}</p> : null}
    </div>
  );
}

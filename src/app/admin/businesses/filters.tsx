'use client';

import { useRouter, useSearchParams } from 'next/navigation';

type Option = { value: string; label: string };

export function Filters({
  cities,
  categories,
}: {
  cities: Option[];
  categories: Option[];
}) {
  const router = useRouter();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/admin/businesses?${next.toString()}`);
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="text-xs text-muted">
        المدينة
        <select
          value={params.get('city') ?? ''}
          onChange={(e) => update('city', e.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink"
        >
          <option value="">كل المدن</option>
          {cities.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>

      <label className="text-xs text-muted">
        الفئة
        <select
          value={params.get('category') ?? ''}
          onChange={(e) => update('category', e.target.value)}
          className="mt-1 min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink"
        >
          <option value="">كل الفئات</option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

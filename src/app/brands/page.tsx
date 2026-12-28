import Link from 'next/link';
import { categoryFacets, cityFacets, filterBusinesses, listApprovedBusinesses } from '@/lib/directory';
import { usingPreviewData } from '@/lib/data';
import { PreviewBanner } from '@/components/preview-banner';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 30;

const views = [
  { key: 'all', label: 'الكل' },
  { key: 'brands', label: 'براندات' },
  { key: 'locals', label: 'محلات' },
] as const;

export default async function BrandsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; city?: string; category?: string; view?: string; page?: string }>;
}) {
  const params = await searchParams;
  const view = params.view === 'brands' ? 'brands' : params.view === 'locals' ? 'locals' : 'all';
  const page = Math.max(1, Number(params.page ?? '1') || 1);

  const { businesses, error } = await listApprovedBusinesses();
  const cities = cityFacets(businesses);
  const categories = categoryFacets(businesses);

  const filtered = filterBusinesses(businesses, {
    q: params.q,
    city: params.city,
    category: params.category,
    brandsOnly: view === 'brands',
  })
    .filter((business) => (view === 'locals' ? !business.is_brand : true))
    // Brands first, then the local shops, each alphabetically.
    .sort((a, b) => Number(b.is_brand) - Number(a.is_brand) || a.name_ar.localeCompare(b.name_ar, 'ar'));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const hrefFor = (extra: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = {
      q: params.q,
      city: params.city,
      category: params.category,
      view: view === 'all' ? undefined : view,
      ...extra,
    };
    for (const [key, value] of Object.entries(merged)) {
      if (value) next.set(key, value);
    }
    const query = next.toString();
    return query ? `/brands?${query}` : '/brands';
  };

  return (
    <main>
      {usingPreviewData ? <PreviewBanner /> : null}
      <div className="mx-auto max-w-4xl space-y-5 p-4 pb-16 md:p-6">
        <div className="space-y-2">
          <Link href="/" className="text-sm text-muted">
            → الرئيسية
          </Link>
          <h1 className="text-2xl font-semibold">متاجر وبراندات الشرقية</h1>
          <p className="text-sm text-muted">
            {businesses.length} متجر متاح دلوقتي · {cities.length} مدن
            {params.city || params.category || params.q ? ` · المعروض بعد الفلترة ${filtered.length}` : ''}
          </p>
        </div>

        <form action="/brands" className="space-y-2">
          {view !== 'all' ? <input type="hidden" name="view" value={view} /> : null}
          <div className="flex gap-2">
            <input
              type="search"
              name="q"
              defaultValue={params.q ?? ''}
              placeholder="دوّر على متجر أو براند"
              className="w-full rounded-full border border-line px-4 py-2 text-sm"
            />
            <button type="submit" className="min-h-11 rounded-full border border-line px-4 text-sm">
              بحث
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              name="city"
              defaultValue={params.city ?? ''}
              className="min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
            >
              <option value="">كل المدن</option>
              {cities.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name} ({city.count})
                </option>
              ))}
            </select>
            <select
              name="category"
              defaultValue={params.category ?? ''}
              className="min-h-11 w-full rounded-xl border border-line bg-white px-3 text-sm"
            >
              <option value="">كل الفئات</option>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name_ar} ({category.count})
                </option>
              ))}
            </select>
          </div>
        </form>

        <div className="flex gap-2">
          {views.map((option) => {
            const active = view === option.key;
            return (
              <Link
                key={option.key}
                href={hrefFor({ view: option.key === 'all' ? undefined : option.key, page: undefined })}
                className={`min-h-10 flex-1 rounded-xl border px-2 text-center text-xs leading-10 ${
                  active ? 'border-ink bg-ink text-white' : 'border-line text-muted'
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>

        {error ? (
          <p className="rounded-2xl border border-line p-4 text-sm text-muted">تعذّر تحميل المتاجر: {error}</p>
        ) : null}

        {!error && filtered.length === 0 ? (
          <p className="rounded-2xl border border-line p-6 text-sm text-muted">
            مفيش متاجر مطابقة للفلتر ده. جرّب مدينة أو فئة تانية.
          </p>
        ) : null}

        <ul className="space-y-3">
          {visible.map((business) => (
            <li key={business.id}>
              <Link
                href={`/business/${business.id}`}
                className="block rounded-2xl border border-line bg-white p-4 hover:border-ink/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold">{business.name_ar}</span>
                      {business.is_brand ? (
                        <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs font-semibold">براند</span>
                      ) : null}
                    </div>
                    <div className="pt-1 text-xs text-muted">
                      {business.categories.map((c) => c.name_ar).join(' · ') || 'بدون فئة'}
                    </div>
                  </div>
                  <div className="shrink-0 text-xs text-muted">
                    {business.cities.slice(0, 2).join(' · ') || 'الشرقية'}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1 pt-2 text-xs text-muted">
                  <span>{business.branches.length} فرع</span>
                  {business.branches[0]?.phone ? (
                    <>
                      <span>·</span>
                      <span dir="ltr">{business.branches[0].phone}</span>
                    </>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {totalPages > 1 ? (
          <nav className="flex items-center justify-between gap-2 pt-2 text-sm">
            {current > 1 ? (
              <Link href={hrefFor({ page: String(current - 1) })} className="min-h-11 rounded-xl border border-line px-4 leading-[2.75rem]">
                السابق
              </Link>
            ) : (
              <span />
            )}
            <span className="text-xs text-muted">
              صفحة {current} من {totalPages}
            </span>
            {current < totalPages ? (
              <Link href={hrefFor({ page: String(current + 1) })} className="min-h-11 rounded-xl border border-line px-4 leading-[2.75rem]">
                التالي
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </div>
    </main>
  );
}

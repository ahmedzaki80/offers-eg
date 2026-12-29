import Link from 'next/link';
import { categoryFacets, cityFacets, filterBusinesses, listApprovedBusinesses } from '@/lib/directory';
import { usingPreviewData } from '@/lib/data';
import { PreviewBanner } from '@/components/preview-banner';
import { BusinessCard } from '@/components/business-card';
import { IconArrow, IconPin, IconSearch } from '@/components/icons';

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
    .sort((a, b) => Number(b.is_brand) - Number(a.is_brand) || a.name_ar.localeCompare(b.name_ar, 'ar'));

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const isFiltered = Boolean(params.q || params.city || params.category);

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
    <main className="min-h-dvh pb-16">
      {usingPreviewData ? <PreviewBanner /> : null}

      <header className="hero-mesh border-b border-line">
        <div className="mx-auto max-w-5xl px-4 pb-5 pt-5 md:px-6">
          <Link href="/" className="tap inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
            <IconArrow className="h-4 w-4 rotate-180" />
            الرئيسية
          </Link>
          <h1 className="pt-3 text-2xl font-bold md:text-3xl">متاجر وبراندات الشرقية</h1>
          <p className="pt-1 text-sm text-muted">
            <span className="num">{businesses.length}</span> متجر متاح · <span className="num">{cities.length}</span> مدن
            {isFiltered ? (
              <>
                {' '}
                · المعروض <span className="num">{filtered.length}</span>
              </>
            ) : null}
          </p>

          <form action="/brands" className="pt-4">
            {view !== 'all' ? <input type="hidden" name="view" value={view} /> : null}
            {params.city ? <input type="hidden" name="city" value={params.city} /> : null}
            {params.category ? <input type="hidden" name="category" value={params.category} /> : null}
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-white p-1.5 shadow-card focus-within:border-brand/40">
              <IconSearch className="ms-2 h-5 w-5 shrink-0 text-muted" />
              <input
                type="search"
                dir="rtl"
                name="q"
                defaultValue={params.q ?? ''}
                placeholder="اسم متجر أو براند…"
                className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted/70"
              />
              <button type="submit" className="tap h-10 shrink-0 rounded-xl bg-brand px-4 text-sm font-semibold text-white">
                بحث
              </button>
            </div>
          </form>
        </div>
      </header>

      <div className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto max-w-5xl space-y-2 px-4 py-2.5 md:px-6">
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-sand p-1">
            {views.map((option) => {
              const active = view === option.key;
              return (
                <Link
                  key={option.key}
                  href={hrefFor({ view: option.key === 'all' ? undefined : option.key, page: undefined })}
                  className={`tap rounded-xl py-2 text-center text-[13px] font-semibold ${
                    active ? 'bg-white text-ink shadow-card' : 'text-muted'
                  }`}
                >
                  {option.label}
                </Link>
              );
            })}
          </div>

          <div className="chip-scroll hide-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            <Link
              href={hrefFor({ city: undefined, page: undefined })}
              className={`tap shrink-0 rounded-full px-3 py-1.5 text-xs ${
                params.city ? 'border border-line bg-white text-muted' : 'bg-ink text-white'
              }`}
            >
              كل المدن
            </Link>
            {cities.map((city) => (
              <Link
                key={city.name}
                href={hrefFor({ city: city.name, page: undefined })}
                className={`tap inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs ${
                  params.city === city.name
                    ? 'bg-ink text-white'
                    : 'border border-line bg-white text-muted hover:border-brand/40'
                }`}
              >
                <IconPin className="h-3.5 w-3.5" />
                {city.name}
                <span className="num opacity-70">{city.count}</span>
              </Link>
            ))}
          </div>

          <div className="chip-scroll hide-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:px-0">
            <Link
              href={hrefFor({ category: undefined, page: undefined })}
              className={`tap shrink-0 rounded-full px-3 py-1.5 text-xs ${
                params.category ? 'border border-line bg-white text-muted' : 'bg-brand-soft text-brand-deep'
              }`}
            >
              كل الفئات
            </Link>
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={hrefFor({ category: category.slug, page: undefined })}
                className={`tap inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${
                  params.category === category.slug
                    ? 'bg-brand text-white'
                    : 'border border-line bg-white text-muted hover:border-brand/40'
                }`}
              >
                <span>{category.name_ar}</span>
                <span className="num opacity-60">{category.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-4 md:px-6">
        {error ? (
          <p className="rounded-2xl border border-line bg-white p-4 text-sm text-muted">تعذّر تحميل المتاجر: {error}</p>
        ) : null}

        {!error && filtered.length === 0 ? (
          <div className="rounded-3xl border border-line bg-white p-6 text-center shadow-card">
            <p className="text-sm font-semibold">مفيش نتايج للفلتر ده</p>
            <p className="pt-1 text-sm text-muted">جرّب مدينة أو فئة تانية، أو امسح البحث.</p>
            <Link
              href="/brands"
              className="tap mt-4 inline-flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white"
            >
              كل المتاجر
            </Link>
          </div>
        ) : null}

        <ul className="grid gap-2.5 md:grid-cols-2">
          {visible.map((business, index) => (
            <li key={business.id}>
              <BusinessCard business={business} index={index} city={params.city} />
            </li>
          ))}
        </ul>

        {totalPages > 1 ? (
          <nav className="flex items-center justify-between gap-2 pt-5 text-sm">
            {current > 1 ? (
              <Link
                href={hrefFor({ page: String(current - 1) })}
                className="tap inline-flex h-11 items-center rounded-xl border border-line bg-white px-4"
              >
                السابق
              </Link>
            ) : (
              <span />
            )}
            <span className="text-xs text-muted">
              صفحة <span className="num">{current}</span> من <span className="num">{totalPages}</span>
            </span>
            {current < totalPages ? (
              <Link
                href={hrefFor({ page: String(current + 1) })}
                className="tap inline-flex h-11 items-center rounded-xl border border-line bg-white px-4"
              >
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

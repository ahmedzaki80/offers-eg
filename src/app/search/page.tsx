import Link from 'next/link';
import { searchOffers } from '@/lib/search';
import { filterBusinesses, listApprovedBusinesses } from '@/lib/directory';
import { usingPreviewData } from '@/lib/data';
import { formatPercent, formatPrice } from '@/lib/format';
import { PreviewBanner } from '@/components/preview-banner';
import { BusinessRow } from '@/components/business-card';
import { IconArrow, IconSearch, IconTag } from '@/components/icons';

export const dynamic = 'force-dynamic';

const sorts = [
  { key: 'newest', label: 'الأحدث' },
  { key: 'ending', label: 'قربت تخلص' },
  { key: 'discount', label: 'أعلى خصم' },
] as const;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string; q?: string }>;
}) {
  const resolved = await searchParams;
  const searchParamsValue = resolved;
  const sort = (searchParamsValue.sort as 'newest' | 'ending' | 'discount') ?? 'newest';
  const { offers, total, error } = await searchOffers({
    category: searchParamsValue.category,
    sort,
    q: searchParamsValue.q,
  });

  const searchText = searchParamsValue.q?.trim() ?? '';
  const { businesses } = searchText ? await listApprovedBusinesses() : { businesses: [] };
  const matchingBusinesses = searchText ? filterBusinesses(businesses, { q: searchText }).slice(0, 8) : [];

  const buildHref = (next: { sort?: string; category?: string }) => {
    const params = new URLSearchParams();
    const category = next.category ?? searchParamsValue.category;
    const nextSort = next.sort ?? sort;
    if (category) params.set('category', category);
    if (nextSort && nextSort !== 'newest') params.set('sort', nextSort);
    if (searchParamsValue.q) params.set('q', searchParamsValue.q);
    const query = params.toString();
    return query ? `/search?${query}` : '/search';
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
          <h1 className="pt-3 text-2xl font-bold md:text-3xl">العروض</h1>
          <p className="pt-1 text-sm text-muted">
            <span className="num">{total}</span> عرض
            {matchingBusinesses.length ? (
              <>
                {' '}
                · <span className="num">{matchingBusinesses.length}</span> متجر بالاسم ده
              </>
            ) : null}
          </p>

          <form action="/search" className="pt-4">
            {searchParamsValue.category ? (
              <input type="hidden" name="category" value={searchParamsValue.category} />
            ) : null}
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-white p-1.5 shadow-card focus-within:border-brand/40">
              <IconSearch className="ms-2 h-5 w-5 shrink-0 text-muted" />
              <input
                type="search"
                dir="rtl"
                name="q"
                defaultValue={searchParamsValue.q ?? ''}
                placeholder="دوّر على عرض أو متجر…"
                className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted/70"
              />
              <button type="submit" className="tap h-10 shrink-0 rounded-xl bg-brand px-4 text-sm font-semibold text-white">
                بحث
              </button>
            </div>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-5 px-4 py-4 md:px-6">
        <div className="chip-scroll hide-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {sorts.map((option) => (
            <Link
              key={option.key}
              href={buildHref({ sort: option.key })}
              className={`tap shrink-0 rounded-full px-3.5 py-2 text-[13px] ${
                sort === option.key ? 'bg-ink text-white' : 'border border-line bg-white text-muted'
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>

        {error ? (
          <p className="rounded-2xl border border-line bg-white p-4 text-sm text-muted">
            تعذّر تحميل العروض: {error}
          </p>
        ) : null}

        {matchingBusinesses.length > 0 ? (
          <section className="space-y-2.5">
            <h2 className="text-base font-semibold">متاجر</h2>
            <ul className="grid gap-2 md:grid-cols-2">
              {matchingBusinesses.map((business, index) => (
                <li key={business.id}>
                  <BusinessRow business={business} index={index} />
                </li>
              ))}
            </ul>
            {searchText ? (
              <Link
                href={`/brands?q=${encodeURIComponent(searchText)}`}
                className="tap inline-flex h-11 items-center rounded-xl border border-line bg-white px-4 text-sm"
              >
                كل نتايج المتاجر
              </Link>
            ) : null}
          </section>
        ) : null}

        {offers.length === 0 && !error ? (
          <div className="rounded-3xl border border-line bg-white p-5 text-center shadow-card">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sand text-brand">
              <IconTag className="h-6 w-6" />
            </span>
            <p className="pt-3 text-sm font-semibold">مفيش عروض مطابقة لسه</p>
            <p className="pt-1 text-sm text-muted">
              {matchingBusinesses.length > 0
                ? 'بس لقينا المتاجر دي بالاسم اللي كتبته.'
                : 'جرّب فئة تانية أو امسح البحث، أو دوّر في المتاجر.'}
            </p>
            <Link
              href="/brands"
              className="tap mt-4 inline-flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-white"
            >
              كل المتاجر
            </Link>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {offers.map((offer, index) => (
            <Link
              key={offer.id}
              href={`/offers/${offer.id}`}
              className="tap enter block overflow-hidden rounded-3xl border border-line bg-white shadow-card hover:border-brand/30 hover:shadow-lift"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <div className="flex aspect-[4/3] items-center justify-center bg-sand text-xs text-muted">
                {offer.cover_path ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={offer.cover_path} alt={offer.title_ar} className="h-full w-full object-cover" />
                ) : (
                  <span>صورة العرض</span>
                )}
              </div>
              <div className="space-y-1 p-3">
                <div className="text-xs text-muted">{offer.businesses?.name_ar ?? ''}</div>
                <div className="line-clamp-2 text-sm font-semibold leading-6">{offer.title_ar}</div>
                <div className="flex items-center gap-2 pt-1">
                  {offer.discount_percent ? (
                    <span className="rounded-full bg-amber-soft px-2 py-0.5 text-xs font-semibold text-amber">
                      {formatPercent(offer.discount_percent)}
                    </span>
                  ) : null}
                  {offer.offer_price ? (
                    <span className="num whitespace-nowrap text-sm font-semibold">
                      {formatPrice(offer.offer_price)}
                    </span>
                  ) : null}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

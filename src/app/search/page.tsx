import Link from 'next/link';
import { searchOffers } from '@/lib/search';
import { filterBusinesses, listApprovedBusinesses } from '@/lib/directory';
import { usingPreviewData } from '@/lib/data';
import { formatPercent, formatPrice } from '@/lib/format';
import { PreviewBanner } from '@/components/preview-banner';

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
  const matchingBusinesses = searchText ? filterBusinesses(businesses, { q: searchText }).slice(0, 12) : [];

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
    <main>
      {usingPreviewData ? <PreviewBanner /> : null}
      <div className="mx-auto max-w-5xl space-y-6 p-4 pb-16 md:p-6">
        <div className="space-y-2">
          <Link href="/" className="text-sm text-muted">
            → الرئيسية
          </Link>
          <h1 className="text-2xl font-semibold">العروض</h1>
          <p className="text-sm text-muted">{total} عرض</p>
        </div>

        <form action="/search" className="flex gap-2">
          {searchParamsValue.category ? (
            <input type="hidden" name="category" value={searchParamsValue.category} />
          ) : null}
          <input
            type="search"
            name="q"
            defaultValue={searchParamsValue.q ?? ''}
            placeholder="دوّر على عرض أو متجر"
            className="w-full rounded-full border border-line px-4 py-2 text-sm"
          />
          <button type="submit" className="rounded-full border border-line px-4 py-2 text-sm">
            بحث
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {sorts.map((option) => (
            <Link
              key={option.key}
              href={buildHref({ sort: option.key })}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                sort === option.key ? 'border-ink bg-sand' : 'border-line'
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>

        {error ? (
          <p className="rounded-2xl border border-line p-4 text-sm text-muted">
            تعذّر تحميل العروض: {error}
          </p>
        ) : null}

        {offers.length === 0 && !error ? (
          <p className="rounded-2xl border border-line p-6 text-sm text-muted">
            {matchingBusinesses.length > 0
              ? 'مفيش عروض مطابقة للفلتر ده، بس فيه متاجر بالاسم ده تحت.'
              : 'مفيش عروض مطابقة للفلتر ده. جرّب فئة تانية أو امسح البحث.'}
          </p>
        ) : null}

        {matchingBusinesses.length > 0 ? (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">متاجر ({matchingBusinesses.length})</h2>
            <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {matchingBusinesses.map((business) => (
                <li key={business.id}>
                  <Link
                    href={`/business/${business.id}`}
                    className="flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 hover:border-ink/30"
                  >
                    <span className="text-sm font-semibold">{business.name_ar}</span>
                    <span className="shrink-0 text-xs text-muted">
                      {business.categories[0]?.name_ar ?? 'بدون فئة'}
                      {business.cities.length ? ` · ${business.cities[0]}` : ''}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {offers.map((offer) => (
            <Link
              key={offer.id}
              href={`/offers/${offer.id}`}
              className="block overflow-hidden rounded-2xl border border-line"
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
                    <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs font-semibold">
                      {formatPercent(offer.discount_percent)}
                    </span>
                  ) : null}
                  {offer.offer_price ? (
                    <span className="whitespace-nowrap text-sm font-semibold">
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

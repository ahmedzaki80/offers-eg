import Link from 'next/link';
import { BrandMark, categoryMark } from '@/components/brand-mark';
import { formatPercent, formatPrice } from '@/lib/format';
import type { OfferCard } from '@/lib/data';

/** Days left, phrased the way a person would say it. */
export function endsLabel(endsAt: string): string {
  const end = new Date(`${endsAt}T23:59:59`);
  const days = Math.ceil((end.getTime() - Date.now()) / 86_400_000);
  if (Number.isNaN(days)) return '';
  if (days <= 0) return 'آخر يوم';
  if (days === 1) return 'باقي يوم';
  if (days === 2) return 'باقي يومين';
  if (days <= 10) return `باقي ${new Intl.NumberFormat('ar-EG').format(days)} أيام`;
  return `باقي ${new Intl.NumberFormat('ar-EG').format(days)} يوم`;
}

/** The discount is the biggest thing on the card; everything else is small. */
function DiscountAmount({ value, size }: { value: number | null; size: 'grid' | 'feature' }) {
  if (!value) return null;
  return (
    <span className="flex items-baseline gap-1">
      <span className="text-[11px] font-bold text-muted">خصم</span>
      <span
        className={`num font-extrabold leading-none tracking-tight text-brand-deep ${
          size === 'feature' ? 'text-[38px]' : 'text-[27px]'
        }`}
      >
        {formatPercent(value)}
      </span>
    </span>
  );
}

/**
 * One offer, discount first: the photo (or the store's wordmark tile when there
 * is no photo yet), then the size of the saving, then one line of terms and
 * where it is.
 */
export function OfferTile({
  offer,
  index = 0,
  size = 'grid',
}: {
  offer: OfferCard;
  index?: number;
  size?: 'grid' | 'feature';
}) {
  const mark = categoryMark(offer.categories?.slug);
  const Icon = mark.Icon;
  const feature = size === 'feature';
  const store = offer.businesses;
  const days = endsLabel(offer.ends_at);

  return (
    <Link
      href={`/offers/${offer.id}`}
      className={`tap enter group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card hover:border-brand/30 hover:shadow-lift ${
        feature ? 'w-[76vw] max-w-[300px] shrink-0 snap-start' : ''
      }`}
      style={{ animationDelay: `${index * 45}ms` }}
    >
      <div
        className={`relative w-full overflow-hidden ${feature ? 'aspect-[5/4]' : 'aspect-[4/3]'}`}
        style={{ background: `linear-gradient(145deg, ${mark.from}, ${mark.to})` }}
      >
        {offer.cover_path ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={offer.cover_path}
              alt={offer.title_ar}
              loading={index < 3 ? 'eager' : 'lazy'}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            {store ? (
              <span className="absolute start-2.5 top-2.5 rounded-xl bg-white/95 px-1.5 py-1 shadow-sm ring-1 ring-black/5">
                <BrandMark
                  id={store.id ?? offer.id}
                  name={store.name_ar}
                  isBrand={Boolean(store.is_brand)}
                  categorySlug={offer.categories?.slug}
                  size="sm"
                />
              </span>
            ) : null}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            {store ? (
              <BrandMark
                id={store.id ?? offer.id}
                name={store.name_ar}
                isBrand={Boolean(store.is_brand)}
                categorySlug={offer.categories?.slug}
                size={feature ? 'xl' : 'lg'}
              />
            ) : (
              <Icon className="h-11 w-11 opacity-60" />
            )}
          </div>
        )}

        {days ? (
          <span className="absolute bottom-2.5 end-2.5 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-ink shadow-sm backdrop-blur-sm">
            {days}
          </span>
        ) : null}
      </div>

      <div className={`flex flex-1 flex-col gap-1 ${feature ? 'p-3.5' : 'p-3'}`}>
        <DiscountAmount value={offer.discount_percent} size={size} />

        <div className="flex items-baseline gap-1.5">
          {offer.offer_price ? (
            <span className={`num whitespace-nowrap font-bold text-brand-deep ${feature ? 'text-[15px]' : 'text-[13px]'}`}>
              {formatPrice(offer.offer_price)}
            </span>
          ) : null}
          {offer.original_price && offer.offer_price && offer.original_price > offer.offer_price ? (
            <span className="num whitespace-nowrap text-[11px] text-muted line-through">
              {formatPrice(offer.original_price)}
            </span>
          ) : null}
        </div>

        <div className={`text-muted ${feature ? 'line-clamp-2 text-[12.5px] leading-5' : 'line-clamp-1 text-[12px]'}`}>
          {offer.title_ar}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-[10.5px] text-muted">
          <span className="truncate">{store?.name_ar ?? ''}</span>
          {offer.city ? <span className="shrink-0">{offer.city}</span> : null}
        </div>
      </div>
    </Link>
  );
}

/** A shelf of offers: the first screen of the home page, and every city group. */
export function OfferRow({ offers, feature = false }: { offers: OfferCard[]; feature?: boolean }) {
  if (feature) {
    return (
      <div className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1">
        {offers.map((offer, index) => (
          <OfferTile key={offer.id} offer={offer} index={index} size="feature" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {offers.map((offer, index) => (
        <OfferTile key={offer.id} offer={offer} index={index} />
      ))}
    </div>
  );
}

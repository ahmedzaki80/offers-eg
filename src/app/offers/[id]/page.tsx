import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOffer, usingPreviewData } from '@/lib/data';
import { formatDate, formatPercent, formatPrice } from '@/lib/format';
import { endsLabel } from '@/components/offer-card';
import { BrandMark } from '@/components/brand-mark';
import { toggleFavorite } from './actions';
import { PreviewBanner } from '@/components/preview-banner';
import { IconArrow, IconPhone, IconPin, IconTag } from '@/components/icons';
import { SiteFooter } from '@/components/site-footer';

export const dynamic = 'force-dynamic';

export default async function OfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const offer = await getOffer(id);
  if (!offer) notFound();

  const store = offer.businesses;
  const days = endsLabel(offer.ends_at);

  return (
    <main className="min-h-dvh pb-16">
      {usingPreviewData ? <PreviewBanner /> : null}

      <div className="mx-auto max-w-3xl">
        <div className="px-4 pt-4 md:px-6">
          <Link href="/search" className="tap inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
            <IconArrow className="h-4 w-4 rotate-180" />
            كل العروض
          </Link>
        </div>

        <div className="px-4 pt-3 md:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-sand shadow-card">
            {offer.cover_path ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={offer.cover_path} alt={offer.title_ar} className="aspect-[4/3] w-full object-cover" />
            ) : store ? (
              <div className="hero-mesh flex aspect-[4/3] w-full items-center justify-center">
                <BrandMark
                  id={store.id}
                  name={store.name_ar}
                  isBrand={store.is_brand}
                  categorySlug={offer.categories?.slug}
                  size="xl"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center text-xs text-muted">صورة العرض</div>
            )}

            {store ? (
              <span className="absolute start-3 top-3 rounded-xl bg-white/95 px-1.5 py-1 shadow-sm ring-1 ring-black/5">
                <BrandMark
                  id={store.id}
                  name={store.name_ar}
                  isBrand={store.is_brand}
                  categorySlug={offer.categories?.slug}
                  size="sm"
                />
              </span>
            ) : null}

            {days ? (
              <span className="absolute bottom-3 end-3 rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                {days}
              </span>
            ) : null}
            {offer.cover_path && offer.cover_source_url ? (
              <p className="absolute bottom-0 start-0 max-w-full truncate bg-white/85 px-2.5 py-1 text-[10px] text-muted backdrop-blur-sm">
                صورة المنتج من{' '}
                <a
                  href={offer.cover_source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand"
                >
                  صفحة المصدر
                </a>
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-4 px-4 pt-4 md:px-6">
          <div>
            {offer.discount_percent ? (
              <div className="flex items-baseline gap-1.5">
                <span className="text-[13px] font-bold text-muted">خصم</span>
                <span className="num text-[46px] font-extrabold leading-none tracking-tight text-brand-deep">
                  {formatPercent(offer.discount_percent)}
                </span>
              </div>
            ) : null}

            {offer.offer_price || offer.original_price ? (
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-2">
                {offer.offer_price ? (
                  <span className="num whitespace-nowrap text-[22px] font-extrabold leading-none text-ink">
                    {formatPrice(offer.offer_price)}
                  </span>
                ) : null}
                {offer.original_price && offer.offer_price && offer.original_price > offer.offer_price ? (
                  <span className="num whitespace-nowrap text-[13px] text-muted line-through">
                    {formatPrice(offer.original_price)}
                  </span>
                ) : null}
              </div>
            ) : null}

            <h1 className="pt-2 text-[21px] font-extrabold leading-8">{offer.title_ar}</h1>

            {store ? (
              <Link
                href={`/business/${store.id}`}
                className="tap mt-3 flex items-center gap-2.5 rounded-2xl border border-line bg-white p-2.5 shadow-card hover:border-brand/30"
              >
                <BrandMark
                  id={store.id}
                  name={store.name_ar}
                  isBrand={store.is_brand}
                  categorySlug={offer.categories?.slug}
                  size="sm"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold">{store.name_ar}</span>
                  <span className="block pt-0.5 text-[11px] text-muted">
                    {[offer.categories?.name_ar, offer.branches[0]?.city].filter(Boolean).join(' · ') || 'صفحة المتجر'}
                  </span>
                </span>
                <IconArrow className="h-4 w-4 shrink-0 rotate-180 text-brand" />
              </Link>
            ) : null}
          </div>

          {offer.description_ar ? (
            <p className="whitespace-pre-line text-[13.5px] leading-7">{offer.description_ar}</p>
          ) : null}

          <dl className="grid grid-cols-3 gap-2 rounded-2xl border border-line bg-white p-3.5 text-center shadow-card">
            <div>
              <dt className="text-[10.5px] text-muted">يبدأ</dt>
              <dd className="pt-0.5 text-[12px] font-semibold">{formatDate(offer.starts_at)}</dd>
            </div>
            <div className="border-x border-line">
              <dt className="text-[10.5px] text-muted">ينتهي</dt>
              <dd className="pt-0.5 text-[12px] font-semibold">{formatDate(offer.ends_at)}</dd>
            </div>
            <div>
              <dt className="text-[10.5px] text-muted">الفئة</dt>
              <dd className="line-clamp-1 pt-0.5 text-[12px] font-semibold">{offer.categories?.name_ar ?? '—'}</dd>
            </div>
          </dl>

          {offer.terms_ar ? (
            <section className="rounded-2xl border border-line bg-white p-4 shadow-card">
              <h2 className="flex items-center gap-1.5 text-[12px] font-bold text-muted">
                <IconTag className="h-3.5 w-3.5" />
                الشروط
              </h2>
              <p className="whitespace-pre-line pt-1.5 text-[13px] leading-7">{offer.terms_ar}</p>
            </section>
          ) : null}

          {offer.branches.length > 0 ? (
            <section className="space-y-2">
              <h2 className="text-[13px] font-extrabold">متاح في</h2>
              <ul className="space-y-2">
                {offer.branches.slice(0, 6).map((branch) => (
                  <li key={branch.id} className="rounded-2xl border border-line bg-white p-3 shadow-card">
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-deep">
                      <IconPin className="h-3.5 w-3.5" />
                      {[branch.city, branch.area].filter(Boolean).join(' · ') || 'الشرقية'}
                    </div>
                    <p className="pt-1 text-[12.5px] leading-6">{branch.address || 'العنوان مش متسجل لسه'}</p>
                    {branch.phone ? (
                      <a
                        href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                        className="tap mt-2 inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3 text-[12px] font-semibold"
                      >
                        <IconPhone className="h-3.5 w-3.5 text-brand" />
                        <span className="num">{branch.phone}</span>
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="rounded-2xl border border-line bg-sand/60 p-4">
            <h2 className="text-[12px] font-bold text-muted">المصدر</h2>
            <p className="pt-1 text-[12.5px] leading-6">
              {offer.attribution_text ?? 'العرض متسجل من صفحة المتجر.'}
            </p>
            {offer.source_url ? (
              <a
                href={offer.source_url}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="tap mt-2 inline-flex max-w-full items-center gap-1 truncate rounded-xl border border-line bg-white px-3 py-2 text-[11px] text-brand"
              >
                {offer.source_url}
              </a>
            ) : null}
          </section>

          <Link
            href={`/report?offer=${offer.id}`}
            className="block pt-1 text-center text-[11.5px] text-muted underline"
          >
            العرض ده غلط أو بيخصك وعايزه يتشال؟ بلّغنا
          </Link>

          <form action={toggleFavorite}>
            <input type="hidden" name="offer_id" value={offer.id} />
            <button
              type="submit"
              className="tap h-12 w-full rounded-2xl border border-brand/30 bg-white text-sm font-bold text-brand-deep"
            >
              احفظ العرض
            </button>
          </form>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

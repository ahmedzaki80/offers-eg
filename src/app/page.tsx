import Link from 'next/link';
import { getHome, usingPreviewData, type CityShelf, type OfferCard } from '@/lib/data';
import { listApprovedBusinesses } from '@/lib/directory';
import { PreviewBanner } from '@/components/preview-banner';
import { isStaff } from '@/lib/auth';
import { BrandMark, categoryMark } from '@/components/brand-mark';
import { OfferRow } from '@/components/offer-card';
import { IconArrow, IconPin, IconSearch, IconSpark, IconStore, IconTag } from '@/components/icons';
import { BRANDS, CITIES, OFFERS, STORES, countLabel } from '@/lib/arabic';

export const dynamic = 'force-dynamic';
// Offers change all day; never serve a cached render of the shelves.
export const fetchCache = 'force-no-store';

function SectionHead({
  title,
  hint,
  href,
  linkLabel = 'الكل',
}: {
  title: string;
  hint?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-2">
      <div>
        <h2 className="text-[19px] font-extrabold tracking-tight">{title}</h2>
        {hint ? <p className="pt-0.5 text-[11px] text-muted">{hint}</p> : null}
      </div>
      {href ? (
        <Link href={href} className="tap inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-brand">
          {linkLabel}
          <IconArrow className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

/** Before the first offer is posted the shelf still has to look finished. */
function EmptyOffers() {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <div className="hero-mesh border-b border-line px-5 py-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-deep shadow-card ring-1 ring-brand/10">
          <IconTag className="h-6 w-6" />
        </span>
        <p className="pt-3 text-[15px] font-extrabold">لسه مفيش عروض النهاردة</p>
        <p className="pt-1.5 text-[12px] leading-6 text-muted">
          المتاجر والبراندات جاهزة تحت. أول ما ينزل عرض من اللوحة هيظهر هنا بنسبة الخصم وسعره ومصدره.
        </p>
      </div>
      <div className="flex items-center gap-2 px-5 py-4">
        <Link href="/brands" className="tap inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-brand text-sm font-semibold text-white">
          شوف المتاجر
        </Link>
        <Link href="/search" className="tap inline-flex h-11 items-center justify-center rounded-xl border border-line px-4 text-sm font-semibold">
          كل العروض
        </Link>
      </div>
    </div>
  );
}

function CitySections({ shelves }: { shelves: CityShelf[] }) {
  if (shelves.length === 0) return null;
  return (
    <section className="space-y-4">
      <SectionHead title="عروض قريبة منك" hint="مجمّعة بالمدينة" href="/search" />
      {shelves.map((shelf) => (
        <div key={shelf.city} className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink">
              <IconPin className="h-4 w-4 text-brand" />
              {shelf.city}
            </h3>
            <span className="rounded-full bg-sand px-2 py-0.5 text-[10.5px] text-muted">
              {countLabel(shelf.offers.length, OFFERS)}
            </span>
          </div>
          <OfferRow offers={shelf.offers.slice(0, 4)} />
        </div>
      ))}
    </section>
  );
}

export default async function HomePage() {
  const { categories, latest, ending, shelves, error } = await getHome();
  const staff = await isStaff();
  const { businesses } = await listApprovedBusinesses();
  const brands = businesses.filter((business) => business.is_brand);
  const featuredBrands = brands.slice(0, 10);
  const cities = new Set(businesses.flatMap((business) => business.cities));
  const latestIds = new Set(latest.map((offer) => offer.id));
  const endingOnly: OfferCard[] = ending.filter((offer) => !latestIds.has(offer.id));
  const hasOffers = latest.length > 0 || endingOnly.length > 0;

  return (
    <main className="min-h-dvh">
      {usingPreviewData ? <PreviewBanner /> : null}

      {/* Hero: what this is, and the search within a thumb's reach. */}
      <section className="hero-mesh relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute -start-16 -top-24 h-64 w-64 rounded-full bg-amber/15 blur-3xl" />
        <div className="pointer-events-none absolute -end-24 top-10 h-56 w-56 rounded-full bg-brand/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 pb-6 pt-5 md:px-6 md:pb-9 md:pt-8">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 text-[11px] font-semibold text-brand-deep ring-1 ring-brand/15">
              <IconSpark className="h-3.5 w-3.5" />
              عروض محلية · الشرقية
            </span>
            <div className="flex items-center gap-3 text-xs text-muted">
              <Link href="/brands" className="tap hover:text-ink">
                المتاجر
              </Link>
              <Link href="/favorites" className="tap hover:text-ink">
                المفضلة
              </Link>
              {staff ? (
                <Link href="/admin/offers" className="tap hover:text-ink">
                  الإدارة
                </Link>
              ) : null}
            </div>
          </div>

          <h1 className="pt-5 text-[34px] font-extrabold leading-[1.15] tracking-tight md:text-[46px]">
            كل عروض الشرقية
            <span className="block text-brand-deep">في مكان واحد</span>
          </h1>
          <p className="max-w-md pt-2 text-[13px] leading-7 text-muted">
            المتاجر والمطاعم والكافيهات اللي حواليها، وكل عرض جنبه سعره ومصدره.
          </p>

          <form action="/brands" className="pt-4">
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-white p-1.5 shadow-card focus-within:border-brand/40">
              <IconSearch className="ms-2 h-5 w-5 shrink-0 text-muted" />
              <input
                type="search"
                dir="rtl"
                name="q"
                placeholder="دوّر على متجر أو براند…"
                className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted/70"
              />
              <button type="submit" className="tap h-10 shrink-0 rounded-xl bg-brand px-4 text-sm font-semibold text-white">
                بحث
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2 pt-3 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2.5 py-1 ring-1 ring-line">
              <IconStore className="h-3.5 w-3.5" />
              {countLabel(businesses.length, STORES)}
            </span>
            <span className="rounded-full bg-white/70 px-2.5 py-1 ring-1 ring-line">
              {countLabel(brands.length, BRANDS)}
            </span>
            <span className="rounded-full bg-white/70 px-2.5 py-1 ring-1 ring-line">
              {countLabel(cities.size, CITIES)}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-7 px-4 py-5 pb-16 md:px-6">
        {error ? (
          <p className="rounded-2xl border border-line bg-white p-4 text-sm text-muted">تعذّر تحميل العروض: {error}</p>
        ) : null}

        {/* Offers first: the biggest thing on the page is the saving. */}
        <section className="space-y-3">
          <SectionHead title="عروض اليوم" hint="أقوى اللي نزل" href={hasOffers ? '/search' : undefined} />
          {latest.length > 0 ? <OfferRow offers={latest} feature /> : error ? null : <EmptyOffers />}
        </section>

        {featuredBrands.length > 0 ? (
          <section className="space-y-3">
            <SectionHead title="متاجر مختارة" hint="فروعها وعروضها" href="/brands?view=brands" linkLabel="كل المتاجر" />
            <div className="chip-scroll hide-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
              {featuredBrands.map((brand, index) => (
                <Link
                  key={brand.id}
                  href={`/business/${brand.id}`}
                  className="tap enter flex w-[104px] shrink-0 flex-col items-center gap-1.5 rounded-2xl border border-line bg-white px-2 py-3 text-center shadow-card hover:border-brand/30"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <BrandMark
                    id={brand.id}
                    name={brand.name_ar}
                    nameEn={brand.name_en}
                    isBrand={brand.is_brand}
                    categorySlug={brand.categories[0]?.slug}
                    size="md"
                  />
                  <span className="line-clamp-2 text-[11px] font-semibold leading-4">{brand.name_ar}</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <CitySections shelves={shelves} />

        {endingOnly.length > 0 ? (
          <section className="space-y-3">
            <SectionHead title="قربت تخلص" hint="الحقها قبل ما تنتهي" href="/search" />
            <OfferRow offers={endingOnly.slice(0, 4)} />
          </section>
        ) : null}

        {/* Categories: a whole section of the directory in one screen. */}
        <section className="space-y-2.5">
          <SectionHead title="اختار اللي محتاجه" href="/brands" linkLabel="كل المتاجر" />
          <div className="grid grid-cols-4 gap-2.5">
            {categories.slice(0, 8).map((category, index) => {
              const mark = categoryMark(category.slug);
              const Icon = mark.Icon;
              return (
                <Link
                  key={category.id}
                  href={`/search?category=${category.slug}`}
                  className="tap enter flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white px-1 py-2.5 text-center shadow-card hover:border-brand/30"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-2xl"
                    style={{ background: `linear-gradient(145deg, ${mark.from}, ${mark.to})`, color: mark.ink }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="line-clamp-2 text-[10.5px] font-semibold leading-4">{category.name_ar}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <footer className="rounded-3xl border border-line bg-sand/60 p-4 text-[11px] leading-6 text-muted">
          عروض الشرقية · كل عرض منشور جنبه مصدره، وكل متجر له صفحة بفروعه.
        </footer>
      </div>
    </main>
  );
}

import Link from 'next/link';
import { getHome, usingPreviewData, type OfferCard } from '@/lib/data';
import { listApprovedBusinesses } from '@/lib/directory';
import { formatPercent, formatPrice } from '@/lib/format';
import { PreviewBanner } from '@/components/preview-banner';
import { isStaff } from '@/lib/auth';
import { BrandMark } from '@/components/brand-mark';
import { IconArrow, IconSearch, IconSpark, IconStore } from '@/components/icons';

export const dynamic = 'force-dynamic';

function OfferCardView({ offer, index = 0 }: { offer: OfferCard; index?: number }) {
  return (
    <Link
      href={`/offers/${offer.id}`}
      className="tap enter block overflow-hidden rounded-3xl border border-line bg-white shadow-card hover:border-brand/30 hover:shadow-lift"
      style={{ animationDelay: `${index * 45}ms` }}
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
            <span className="num whitespace-nowrap text-sm font-semibold">{formatPrice(offer.offer_price)}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

function OfferSection({ title, offers }: { title: string; offers: OfferCard[] }) {
  if (offers.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {offers.map((offer, index) => (
          <OfferCardView key={offer.id} offer={offer} index={index} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { categories, latest, ending, error } = await getHome();
  const staff = await isStaff();
  const { businesses } = await listApprovedBusinesses();
  const brands = businesses.filter((business) => business.is_brand);
  const featuredBrands = brands.slice(0, 8);
  const cities = new Set(businesses.flatMap((business) => business.cities));

  return (
    <main className="min-h-dvh">
      {usingPreviewData ? <PreviewBanner /> : null}

      <div className="hero-mesh border-b border-line">
        <div className="mx-auto max-w-5xl px-4 pb-8 pt-6 md:px-6 md:pb-10 md:pt-10">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-semibold text-brand-deep ring-1 ring-brand/15">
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

          <h1 className="pt-5 text-[30px] font-bold leading-[1.25] md:text-[40px]">عروض الشرقية</h1>
          <p className="max-w-md pt-2 text-sm leading-7 text-muted">
            كل عروض المتاجر والمطاعم في محافظتك، محدّثة أسبوعيًا، وكل عرض جنبه مصدره.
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
              <button
                type="submit"
                className="tap h-10 shrink-0 rounded-xl bg-brand px-4 text-sm font-semibold text-white"
              >
                بحث
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1">
              <IconStore className="h-3.5 w-3.5" />
              <span className="num">{businesses.length}</span> متجر
            </span>
            <span>
              <span className="num">{brands.length}</span> براند
            </span>
            <span>
              <span className="num">{cities.size}</span> مدن
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-7 px-4 py-6 pb-16 md:px-6">
        <nav className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/search?category=${category.slug}`}
              className="tap enter shrink-0 rounded-full border border-line bg-white px-3.5 py-2 text-[13px] shadow-card hover:border-brand/40 hover:text-brand-deep"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              {category.name_ar}
            </Link>
          ))}
        </nav>

        {error ? (
          <p className="rounded-2xl border border-line bg-white p-4 text-sm text-muted">
            تعذّر تحميل العروض: {error}
          </p>
        ) : null}

        {latest.length === 0 && ending.length === 0 && !error ? (
          <div className="rounded-3xl border border-line bg-white p-5 shadow-card">
            <p className="text-sm font-semibold">العروض لسه بتتجمع</p>
            <p className="pt-1 text-sm leading-7 text-muted">
              المتاجر والبراندات جاهزة تحت، وأول ما ينزل عرض هيظهر هنا وفي صفحته.
            </p>
          </div>
        ) : null}

        {featuredBrands.length > 0 ? (
          <section className="space-y-3">
            <div className="flex items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">براندات في الشرقية</h2>
                <p className="text-xs text-muted">فروعها وعناوينها وتليفوناتها</p>
              </div>
              <Link
                href="/brands?view=brands"
                className="tap inline-flex items-center gap-1 text-sm font-semibold text-brand"
              >
                كل المتاجر
                <IconArrow className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {featuredBrands.map((brand, index) => (
                <Link
                  key={brand.id}
                  href={`/business/${brand.id}`}
                  className="tap enter flex flex-col items-center gap-2 rounded-3xl border border-line bg-white p-4 text-center shadow-card hover:border-brand/30 hover:shadow-lift"
                  style={{ animationDelay: `${index * 45}ms` }}
                >
                  <BrandMark id={brand.id} name={brand.name_ar} nameEn={brand.name_en} isBrand={brand.is_brand} size="lg" />
                  <span className="line-clamp-2 pt-1 text-[13px] font-semibold leading-5">{brand.name_ar}</span>
                  <span className="text-[11px] text-muted">{brand.categories[0]?.name_ar ?? 'بدون فئة'}</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <OfferSection title="أحدث العروض" offers={latest} />
        <OfferSection title="قربت تخلص" offers={ending} />

        <footer className="rounded-3xl border border-line bg-sand/60 p-4 text-[11px] leading-6 text-muted">
          عروض الشرقية · كل عرض منشور جنبه مصدره، وكل متجر له صفحة بفروعه.
        </footer>
      </div>
    </main>
  );
}

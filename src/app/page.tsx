import Link from 'next/link';
import { getHome, usingPreviewData, type OfferCard } from '@/lib/data';
import { listApprovedBusinesses } from '@/lib/directory';
import { formatPercent, formatPrice } from '@/lib/format';
import { PreviewBanner } from '@/components/preview-banner';
import { isStaff } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function Card({ offer }: { offer: OfferCard }) {
  return (
    <Link
      href={`/offers/${offer.id}`}
      className="block overflow-hidden rounded-2xl border border-line hover:border-ink/30"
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
            <span className="whitespace-nowrap text-sm font-semibold">{formatPrice(offer.offer_price)}</span>
          ) : null}
          {offer.original_price ? (
            <span className="whitespace-nowrap text-xs text-muted line-through">{formatPrice(offer.original_price)}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

function Section({ title, offers }: { title: string; offers: OfferCard[] }) {
  if (offers.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {offers.map((offer) => (
          <Card key={offer.id} offer={offer} />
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
  const featuredBrands = brands.slice(0, 12);

  return (
    <main>
      {usingPreviewData ? <PreviewBanner /> : null}
      <div className="mx-auto max-w-5xl space-y-8 p-4 pb-16 md:p-6">
        <header className="space-y-3">
          <div className="text-xs text-muted">عروض محلية</div>
          <h1 className="text-2xl font-semibold md:text-3xl">عروض الشرقية</h1>
          <p className="text-sm leading-7 text-muted">
            كل عروض المتاجر والمطاعم في محافظتك، محدّثة أسبوعيًا، وكل عرض جنبه مصدره.
          </p>
          <div className="flex gap-3 text-sm">
            <Link href="/brands" className="text-muted underline">
              المتاجر
            </Link>
            <Link href="/favorites" className="text-muted underline">
              المفضلة
            </Link>
            {staff ? (
              <Link href="/admin/offers" className="text-muted underline">
                إدخال العروض
              </Link>
            ) : null}
          </div>
        </header>

        {error ? (
          <p className="rounded-2xl border border-line p-4 text-sm text-muted">
            تعذّر تحميل العروض: {error}
          </p>
        ) : null}

        <nav className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/search?category=${category.slug}`}
              className="rounded-full border border-line px-3 py-1.5 text-sm"
            >
              {category.name_ar}
            </Link>
          ))}
        </nav>

        {latest.length === 0 && ending.length === 0 && !error ? (
          <p className="rounded-2xl border border-line p-6 text-sm text-muted">
            مفيش عروض منشورة لسه. المتاجر والبراندات موجودة تحت، وأول ما ينزل عرض هيظهر هنا.
          </p>
        ) : null}

        {featuredBrands.length > 0 ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">براندات في الشرقية</h2>
              <Link href="/brands?view=brands" className="text-sm text-teal underline">
                كل المتاجر ({businesses.length})
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {featuredBrands.map((brand) => (
                <Link
                  key={brand.id}
                  href={`/business/${brand.id}`}
                  className="rounded-2xl border border-line p-3 hover:border-ink/30"
                >
                  <div className="line-clamp-2 text-sm font-semibold leading-6">{brand.name_ar}</div>
                  <div className="pt-1 text-xs text-muted">
                    {brand.categories[0]?.name_ar ?? 'بدون فئة'}
                    {brand.cities.length ? ` · ${brand.cities[0]}` : ''}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <Section title="أحدث العروض" offers={latest} />
        <Section title="قربت تخلص" offers={ending} />
      </div>
    </main>
  );
}

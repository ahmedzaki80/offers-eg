import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getApprovedBusiness } from '@/lib/directory';
import { usingPreviewData } from '@/lib/data';
import { PreviewBanner } from '@/components/preview-banner';
import { BrandMark, tileCarriesLatin } from '@/components/brand-mark';
import { IconArrow, IconPhone, IconPin, IconStore } from '@/components/icons';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const business = await getApprovedBusiness(id);
  if (!business) return { title: 'متجر غير موجود | عروض الشرقية' };
  const category = business.categories[0]?.name_ar;
  const city = business.cities[0];
  return {
    title: `${business.name_ar} | عروض الشرقية`,
    description: [business.name_ar, category, city, `${business.branches.length} فرع`].filter(Boolean).join(' · '),
  };
}

export default async function BusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const business = await getApprovedBusiness(id);
  if (!business) notFound();

  const firstPhone = business.branches.find((branch) => branch.phone)?.phone ?? null;

  return (
    <main className="min-h-dvh pb-24">
      {usingPreviewData ? <PreviewBanner /> : null}

      <header className="hero-mesh border-b border-line">
        <div className="mx-auto max-w-3xl px-4 pb-6 pt-5 md:px-6">
          <Link href="/brands" className="tap inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
            <IconArrow className="h-4 w-4 rotate-180" />
            كل المتاجر
          </Link>

          <div className="enter flex flex-col items-start gap-3 pt-4 sm:flex-row sm:items-center sm:gap-4">
            <BrandMark
              id={business.id}
              name={business.name_ar}
              nameEn={business.name_en}
              isBrand={business.is_brand}
              categorySlug={business.categories[0]?.slug}
              size="xl"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[26px] font-bold leading-9">{business.name_ar}</h1>
                {business.is_brand ? (
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand-deep">
                    براند
                  </span>
                ) : null}
              </div>
              {business.name_en && !tileCarriesLatin(business.id, business.name_ar, business.name_en) ? (
                <div className="num pt-0.5 text-xs text-muted">{business.name_en}</div>
              ) : null}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-[11px] text-muted">
                <span className="inline-flex items-center gap-1">
                  <IconStore className="h-3.5 w-3.5" />
                  <span className="num">{business.branches.length}</span> فرع
                </span>
                {business.cities.length ? (
                  <span className="inline-flex items-center gap-1">
                    <IconPin className="h-3.5 w-3.5" />
                    {business.cities.join(' · ')}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {business.categories.length ? (
            <div className="hide-scrollbar -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0">
              {business.categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/brands?category=${category.slug}`}
                  className="tap shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-xs shadow-card hover:border-brand/40"
                >
                  {category.name_ar}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 md:px-6">
        <section className="space-y-3">
          <h2 className="text-base font-semibold">الفروع</h2>

          {business.branches.length === 0 ? (
            <p className="rounded-3xl border border-line bg-white p-5 text-sm text-muted shadow-card">
              مفيش فروع مسجلة للمتجر ده لسه.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {business.branches.map((branch, index) => (
                <li
                  key={branch.id}
                  className="enter rounded-3xl border border-line bg-white p-4 shadow-card"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-deep">
                        <IconPin className="h-3.5 w-3.5" />
                        {[branch.city, branch.area].filter(Boolean).join(' · ') || 'الشرقية'}
                      </div>
                      <p className="pt-1.5 text-sm leading-6">{branch.address || 'العنوان مش متسجل لسه'}</p>
                    </div>
                    <span className="num mt-0.5 shrink-0 rounded-lg bg-sand px-2 py-1 text-[11px] text-muted">
                      {index + 1}
                    </span>
                  </div>

                  {branch.phone ? (
                    <a
                      href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                      className="tap mt-3 inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:border-brand/40"
                    >
                      <IconPhone className="h-4 w-4 text-brand" />
                      <span className="num">{branch.phone}</span>
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-line bg-white p-5 shadow-card">
          <h2 className="text-sm font-semibold">عروض المتجر</h2>
          <p className="pt-1 text-sm leading-7 text-muted">
            لسه مفيش عروض منشورة للمتجر ده. أول ما ينزل عرض هيظهر هنا وفي صفحة العروض.
          </p>
          <Link href="/search" className="tap mt-3 inline-flex h-11 items-center rounded-xl bg-sand px-4 text-sm font-semibold">
            شوف كل العروض
          </Link>
        </section>
      </div>

      {firstPhone ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 p-3 backdrop-blur md:hidden">
          <div className="mx-auto flex max-w-3xl gap-2">
            <a
              href={`tel:${firstPhone.replace(/\s+/g, '')}`}
              className="tap flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-brand text-sm font-semibold text-white"
            >
              <IconPhone className="h-4 w-4" />
              اتصل بالفرع
            </a>
            <Link
              href="/brands"
              className="tap flex h-12 items-center justify-center rounded-2xl border border-line px-4 text-sm"
            >
              متاجر تانية
            </Link>
          </div>
        </div>
      ) : null}
    </main>
  );
}

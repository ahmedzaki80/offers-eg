import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getApprovedBusiness } from '@/lib/directory';
import { usingPreviewData } from '@/lib/data';
import { PreviewBanner } from '@/components/preview-banner';

export const dynamic = 'force-dynamic';

export default async function BusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const business = await getApprovedBusiness(id);
  if (!business) notFound();

  return (
    <main>
      {usingPreviewData ? <PreviewBanner /> : null}
      <div className="mx-auto max-w-3xl space-y-6 p-4 pb-16 md:p-6">
        <Link href="/brands" className="text-sm text-muted">
          → كل المتاجر
        </Link>

        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold leading-9">{business.name_ar}</h1>
            {business.is_brand ? (
              <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs font-semibold">براند</span>
            ) : null}
          </div>
          {business.name_en ? <div className="text-xs text-muted">{business.name_en}</div> : null}
          {business.categories.length ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {business.categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/brands?category=${category.slug}`}
                  className="rounded-full border border-line px-3 py-1.5 text-sm"
                >
                  {category.name_ar}
                </Link>
              ))}
            </div>
          ) : null}
        </header>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">الفروع ({business.branches.length})</h2>

          {business.branches.length === 0 ? (
            <p className="rounded-2xl border border-line p-6 text-sm text-muted">
              مفيش فروع مسجلة للمتجر ده لسه.
            </p>
          ) : (
            <ul className="space-y-3">
              {business.branches.map((branch) => (
                <li key={branch.id} className="rounded-2xl border border-line bg-white p-4">
                  <div className="text-xs text-muted">
                    {[branch.city, branch.area].filter(Boolean).join(' · ') || 'الشرقية'}
                  </div>
                  <p className="pt-2 text-sm leading-6">{branch.address || 'العنوان مش متسجل لسه'}</p>
                  {branch.phone ? (
                    <a
                      href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                      className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold"
                      dir="ltr"
                    >
                      {branch.phone}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line p-4">
          <p className="text-sm leading-7 text-muted">
            لسه مفيش عروض منشورة للمتجر ده. أول ما ينزل عرض هيظهر هنا وفي صفحة العروض.
          </p>
          <Link href="/search" className="mt-3 inline-block text-sm text-teal underline">
            شوف كل العروض
          </Link>
        </section>
      </div>
    </main>
  );
}

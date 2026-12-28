import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOffer, usingPreviewData } from '@/lib/data';
import { formatDate, formatPercent, formatPrice } from '@/lib/format';
import { toggleFavorite } from './actions';
import { PreviewBanner } from '@/components/preview-banner';

export const dynamic = 'force-dynamic';

export default async function OfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const offer = await getOffer(id);
  if (!offer) notFound();

  return (
    <main>
      {usingPreviewData ? <PreviewBanner /> : null}
      <div className="mx-auto max-w-3xl space-y-6 p-4 pb-16 md:p-6">
        <Link href="/" className="text-sm text-muted">
          → كل العروض
        </Link>

        {offer.cover_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={offer.cover_path}
            alt={offer.title_ar}
            className="w-full rounded-2xl border border-line object-cover"
          />
        ) : (
          <div className="flex aspect-[16/9] items-center justify-center rounded-2xl border border-line bg-sand text-xs text-muted">
            صورة العرض
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs text-muted">{offer.businesses?.name_ar ?? ''}</div>
          <h1 className="text-2xl font-semibold leading-9">{offer.title_ar}</h1>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {offer.discount_percent ? (
              <span className="rounded-full bg-teal/15 px-2 py-0.5 text-sm font-semibold">
                خصم {formatPercent(offer.discount_percent)}
              </span>
            ) : null}
            {offer.offer_price ? (
              <span className="whitespace-nowrap text-lg font-semibold">{formatPrice(offer.offer_price)}</span>
            ) : null}
            {offer.original_price ? (
              <span className="whitespace-nowrap text-sm text-muted line-through">{formatPrice(offer.original_price)}</span>
            ) : null}
          </div>
        </div>

        {offer.description_ar ? (
          <p className="whitespace-pre-line text-sm leading-7">{offer.description_ar}</p>
        ) : null}

        <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-line p-4 text-sm">
          <div>
            <dt className="text-xs text-muted">يبدأ</dt>
            <dd>{formatDate(offer.starts_at)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">ينتهي</dt>
            <dd>{formatDate(offer.ends_at)}</dd>
          </div>
          {offer.categories?.name_ar ? (
            <div>
              <dt className="text-xs text-muted">الفئة</dt>
              <dd>{offer.categories.name_ar}</dd>
            </div>
          ) : null}
        </dl>

        {offer.terms_ar ? (
          <div className="space-y-1">
            <h2 className="text-sm font-semibold">الشروط</h2>
            <p className="whitespace-pre-line text-sm leading-7 text-muted">{offer.terms_ar}</p>
          </div>
        ) : null}

        <form action={toggleFavorite}>
          <input type="hidden" name="offer_id" value={offer.id} />
          <button type="submit" className="rounded-full border border-line px-4 py-2 text-sm">
            احفظ العرض
          </button>
        </form>

        {offer.source_url ? (
          <a
            href={offer.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-full border border-line px-4 py-2 text-sm"
          >
            {offer.attribution_text ?? 'المصدر'}
          </a>
        ) : null}
      </div>
    </main>
  );
}

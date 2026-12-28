import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ViewPing from './view-ping';

export const dynamic = 'force-dynamic';

type OfferDetail = {
  id: string;
  title_ar: string;
  description_ar: string | null;
  cover_path: string | null;
  original_price: number | null;
  offer_price: number | null;
  discount_percent: number | null;
  starts_at: string;
  ends_at: string;
  terms_ar: string | null;
  source_url: string | null;
  attribution_text: string | null;
  businesses: { name_ar: string; id: string } | null;
  categories: { name_ar: string } | null;
};

export default async function OfferPage({ params }: { params: { id: string } }) {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from('offers')
    .select(
      'id,title_ar,description_ar,cover_path,original_price,offer_price,discount_percent,starts_at,ends_at,terms_ar,source_url,attribution_text,businesses(name_ar,id),categories(name_ar)',
    )
    .eq('id', params.id)
    .maybeSingle();

  if (error || !data) notFound();
  const offer = data as unknown as OfferDetail;

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 pb-16 md:p-6">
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
      ) : null}

      <div className="space-y-2">
        <div className="text-xs text-muted">{offer.businesses?.name_ar ?? ''}</div>
        <h1 className="text-2xl font-semibold leading-9">{offer.title_ar}</h1>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {offer.discount_percent ? (
            <span className="rounded-full bg-teal/15 px-2 py-0.5 text-sm font-semibold">
              خصم {Math.round(Number(offer.discount_percent))}%
            </span>
          ) : null}
          {offer.offer_price ? (
            <span className="text-lg font-semibold">{Number(offer.offer_price)} ج.م</span>
          ) : null}
          {offer.original_price ? (
            <span className="text-sm text-muted line-through">{Number(offer.original_price)} ج.م</span>
          ) : null}
        </div>
      </div>

      {offer.description_ar ? (
        <p className="whitespace-pre-line text-sm leading-7">{offer.description_ar}</p>
      ) : null}

      <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-line p-4 text-sm">
        <div>
          <dt className="text-xs text-muted">يبدأ</dt>
          <dd>{offer.starts_at}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">ينتهي</dt>
          <dd>{offer.ends_at}</dd>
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

      <ViewPing offerId={offer.id} />
    </main>
  );
}

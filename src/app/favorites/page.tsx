import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData, type OfferCard } from '@/lib/data';
import { formatDate, formatPrice } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function FavoritesPage() {
  let rows: (OfferCard & { ends_at: string })[] = [];
  let signedIn = false;

  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    signedIn = Boolean(user);

    if (user) {
      const { data } = await supabase
        .from('favorites')
        .select(
          'offer_id,offers(id,title_ar,cover_path,original_price,offer_price,discount_percent,ends_at,businesses(name_ar),categories(name_ar))',
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      rows = (data ?? [])
        .map((row) => (row as unknown as { offers: OfferCard }).offers)
        .filter(Boolean) as (OfferCard & { ends_at: string })[];
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-16 md:p-6">
      <Link href="/" className="text-sm text-muted">
        → الرئيسية
      </Link>
      <h1 className="text-2xl font-semibold">المفضلة</h1>

      {usingPreviewData ? (
        <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">
          المعاينة بدون قاعدة بيانات، فالمفضلة فاضية هنا. الحفظ بيفتح بعد ربط Supabase وتسجيل الدخول.
        </p>
      ) : !signedIn ? (
        <p className="rounded-xl border border-line px-3 py-2 text-sm">
          <Link href="/login" className="underline">
            سجّل دخول
          </Link>{' '}
          عشان تحفظ العروض وتلاقيها هنا.
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-line px-3 py-2 text-sm text-muted">
          مفيش عروض محفوظة لسه.
        </p>
      ) : null}

      <ul className="space-y-3">
        {rows.map((offer) => (
          <li key={offer.id} className="rounded-2xl border border-line p-4">
            <Link href={`/offers/${offer.id}`} className="text-sm font-semibold">
              {offer.title_ar}
            </Link>
            <div className="flex flex-wrap gap-3 pt-1 text-xs text-muted">
              <span>{offer.businesses?.name_ar ?? ''}</span>
              <span>ينتهي {formatDate(offer.ends_at)}</span>
              {offer.offer_price ? <span>{formatPrice(offer.offer_price)}</span> : null}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

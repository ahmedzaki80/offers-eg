import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';
import { formatDate, formatPrice } from '@/lib/format';
import { publishOffer, removeOffer } from './actions';
import { requireStaff } from '@/lib/auth';

export const dynamic = 'force-dynamic';

type Row = {
  id: string;
  title_ar: string;
  status: string;
  ends_at: string;
  offer_price: number | null;
  original_price: number | null;
  source_url: string | null;
  businesses: { name_ar: string } | null;
};

export default async function ReviewPage() {
  await requireStaff();
  let rows: Row[] = [];
  let error: string | null = null;

  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    const { data, error: queryError } = await supabase
      .from('offers')
      .select('id,title_ar,status,ends_at,offer_price,original_price,source_url,businesses(name_ar)')
      .in('status', ['collected', 'pending_review'])
      .order('created_at', { ascending: true })
      .limit(50);
    rows = (data ?? []) as unknown as Row[];
    error = queryError?.message ?? null;
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-16 md:p-6">
      <Link href="/admin/offers" className="text-sm text-muted">
        → العروض المجمّعة
      </Link>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">طابور المراجعة</h1>
        <p className="text-sm leading-7 text-muted">
          كل عرض مجمّع بيقف هنا لحد ما حد من الفريق يراجعه وينشره. النشر بيسجل اسم اللي نشره ووقته.
        </p>
      </div>

      {usingPreviewData ? (
        <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">
          مفيش قاعدة بيانات متصلة، فالطابور فاضي في المعاينة. أول ما Supabase يتوصل، العروض
          المجمّعة هتظهر هنا.
        </p>
      ) : null}

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm">{error}</p>
      ) : null}

      {!usingPreviewData && rows.length === 0 ? (
        <p className="rounded-xl border border-line px-3 py-2 text-sm text-muted">
          مفيش عروض مستنية مراجعة.
        </p>
      ) : null}

      <ul className="space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="space-y-2 rounded-2xl border border-line p-4">
            <div className="text-xs text-muted">{row.businesses?.name_ar ?? ''}</div>
            <div className="text-sm font-semibold">{row.title_ar}</div>
            <div className="flex flex-wrap gap-3 text-xs text-muted">
              <span>ينتهي {formatDate(row.ends_at)}</span>
              {row.offer_price ? <span>{formatPrice(row.offer_price)}</span> : null}
              {row.original_price ? <span className="line-through">{formatPrice(row.original_price)}</span> : null}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <form action={publishOffer}>
                <input type="hidden" name="id" value={row.id} />
                <button type="submit" className="rounded-full bg-ink px-4 py-1.5 text-xs text-white">
                  انشر
                </button>
              </form>
              <form action={removeOffer}>
                <input type="hidden" name="id" value={row.id} />
                <button type="submit" className="rounded-full border border-line px-4 py-1.5 text-xs">
                  ارفض
                </button>
              </form>
              <Link href={`/offers/${row.id}`} className="rounded-full border border-line px-4 py-1.5 text-xs">
                شوف العرض
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

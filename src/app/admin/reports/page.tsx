import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentStaff } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { ResolveActions } from './row-actions';

export const dynamic = 'force-dynamic';

type Row = {
  id: string;
  reason: string | null;
  requester_name: string | null;
  requester_contact: string | null;
  status: string;
  created_at: string;
  resolved_at: string | null;
  offers: { id: string; title_ar: string } | null;
  businesses: { id: string; name_ar: string } | null;
};

const STATUS_LABEL: Record<string, string> = {
  open: 'مفتوح',
  done: 'اتعامل',
  rejected: 'مرفوض',
};

export default async function AdminReportsPage() {
  const staff = await currentStaff();
  if (!staff) redirect('/login');

  let rows: Row[] = [];
  let loadError: string | null = null;

  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    const { data, error } = await supabase
      .from('takedown_requests')
      .select('id,reason,requester_name,requester_contact,status,created_at,resolved_at,offers(id,title_ar),businesses(id,name_ar)')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) loadError = error.message;
    rows = ((data ?? []) as unknown as Row[]).sort((a, b) => {
      const rank = (s: string) => (s === 'open' ? 0 : 1);
      return rank(a.status) - rank(b.status);
    });
  }

  const open = rows.filter((row) => row.status === 'open').length;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4 pb-16 md:p-6">
      <Link href="/admin" className="text-sm text-muted">
        → لوحة التحكم
      </Link>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">البلاغات</h1>
        <p className="text-sm text-muted">
          {open} بلاغ مفتوح من {rows.length} · البلاغات بتيجي من صفحة «بلّغ عن عرض» ومن صفحة كل عرض.
        </p>
      </header>

      {loadError ? (
        <p className="rounded-2xl border border-line bg-white p-4 text-sm text-muted">
          تعذّر تحميل البلاغات: {loadError}
        </p>
      ) : null}

      <ul className="space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="text-sm font-semibold">
                {row.offers ? (
                  <Link href={`/offers/${row.offers.id}`} className="text-brand underline">
                    {row.offers.title_ar}
                  </Link>
                ) : row.businesses ? (
                  <Link href={`/business/${row.businesses.id}`} className="text-brand underline">
                    {row.businesses.name_ar}
                  </Link>
                ) : (
                  'بلاغ عام'
                )}
              </div>
              <span className="shrink-0 text-xs text-muted">
                {STATUS_LABEL[row.status] ?? row.status} · {formatDate(row.created_at.slice(0, 10))}
              </span>
            </div>

            <p className="pt-2 text-sm leading-6">{row.reason ?? '—'}</p>

            {row.requester_name || row.requester_contact ? (
              <p className="pt-1 text-xs text-muted" dir="auto">
                {row.requester_name ?? 'بدون اسم'}
                {row.requester_contact ? ` · ${row.requester_contact}` : ''}
              </p>
            ) : (
              <p className="pt-1 text-xs text-muted">بدون بيانات تواصل</p>
            )}

            <ResolveActions id={row.id} status={row.status} />
          </li>
        ))}
        {rows.length === 0 && !loadError ? (
          <li className="rounded-2xl border border-line bg-sand px-4 py-3 text-sm text-muted">
            مفيش بلاغات لحد دلوقتي.
          </li>
        ) : null}
      </ul>
    </main>
  );
}

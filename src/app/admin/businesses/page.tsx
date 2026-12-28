import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';
import { Filters } from './filters';
import { RowActions, BulkBar, BrandToggle } from './row-actions';
import { CategoryPicker } from './category-picker';

export const dynamic = 'force-dynamic';

type Row = {
  id: string;
  name_ar: string;
  is_brand: boolean;
  created_at: string;
  branches: { address_line: string | null; areas: { name_ar: string; cities: { name_ar: string } | null } | null }[];
  business_categories: { categories: { id: number; name_ar: string; slug: string } | null }[];
  sources: { url: string | null; label: string | null }[];
};

export default async function AdminBusinessesPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; category?: string; page?: string; view?: string }>;
}) {
  await requireStaff();
  const params = await searchParams;

  const PAGE_SIZE = 25;
  const page = Math.max(1, Number(params.page ?? '1') || 1);

  let rows: Row[] = [];
  let categoryList: { id: number; name_ar: string }[] = [];
  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    // The whole pending set is small (hundreds), so the filters and the counts
    // are computed from it rather than with nested joins in the query.
    const { data } = await supabase
      .from('businesses')
      .select(
        'id,name_ar,is_brand,created_at,branches(address_line,areas(name_ar,cities(name_ar))),business_categories(categories(id,name_ar,slug)),sources(url,label)',
      )
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1000);
    rows = (data ?? []) as unknown as Row[];

    const { data: cats } = await supabase
      .from('categories')
      .select('id,name_ar')
      .eq('is_active', true)
      .order('sort_order');
    categoryList = (cats ?? []) as { id: number; name_ar: string }[];
  }

  const cityOf = (row: Row) => row.branches?.[0]?.areas?.cities?.name_ar ?? '—';
  const areaOf = (row: Row) => row.branches?.[0]?.areas?.name_ar ?? '—';
  const addressOf = (row: Row) => row.branches?.[0]?.address_line ?? '—';
  const categoriesOf = (row: Row) =>
    (row.business_categories ?? []).map((bc) => bc.categories).filter(Boolean) as {
      id: number;
      name_ar: string;
      slug: string;
    }[];

  const view = params.view === 'all' ? 'all' : params.view === 'locals' ? 'locals' : 'brands';
  const brandTotal = rows.filter((r) => r.is_brand).length;
  const localTotal = rows.length - brandTotal;

  const cityCounts = new Map<string, number>();
  const categoryCounts = new Map<string, number>();
  for (const row of rows) {
    cityCounts.set(cityOf(row), (cityCounts.get(cityOf(row)) ?? 0) + 1);
    for (const c of categoriesOf(row)) categoryCounts.set(c.name_ar, (categoryCounts.get(c.name_ar) ?? 0) + 1);
  }

  const filtered = rows.filter((row) => {
    if (view === 'brands' && !row.is_brand) return false;
    if (view === 'locals' && row.is_brand) return false;
    if (params.city && cityOf(row) !== params.city) return false;
    if (params.category && !categoriesOf(row).some((c) => c.slug === params.category)) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const ids = visible.map((r) => r.id);

  const query = (extra: Record<string, string>) => {
    const next = new URLSearchParams();
    if (params.city) next.set('city', params.city);
    if (params.category) next.set('category', params.category);
    for (const [k, v] of Object.entries(extra)) next.set(k, v);
    return `/admin/businesses?${next.toString()}`;
  };

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4 pb-24 md:p-6">
      <Link href="/admin/offers" className="text-sm text-muted">
        → العروض المجمّعة
      </Link>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">مراجعة الأنشطة</h1>
        <p className="text-sm text-muted">
          {rows.length} نشاط مستني المراجعة · {brandTotal} براند · {localTotal} محل
          {params.city || params.category ? ` · المعروض بعد الفلترة ${filtered.length}` : ''}
        </p>
      </header>

      <div className="flex gap-2">
        {[
          { key: 'brands', label: `البراندات (${brandTotal})` },
          { key: 'locals', label: `المحلات (${localTotal})` },
          { key: 'all', label: `الكل (${rows.length})` },
        ].map((tab) => {
          const next = new URLSearchParams();
          if (params.city) next.set('city', params.city);
          if (params.category) next.set('category', params.category);
          if (tab.key !== 'brands') next.set('view', tab.key);
          const active = view === tab.key;
          return (
            <Link
              key={tab.key}
              href={`/admin/businesses?${next.toString()}`}
              className={`min-h-10 flex-1 rounded-xl border px-2 text-center text-xs leading-10 ${
                active ? 'border-ink bg-ink text-white' : 'border-line text-muted'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <Filters
        cities={[...cityCounts.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ value: name, label: `${name} (${n})` }))}
        categories={[...categoryCounts.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({
          value: rows.flatMap(categoriesOf).find((c) => c.name_ar === name)?.slug ?? name,
          label: `${name} (${n})`,
        }))}
      />

      <BulkBar ids={ids} />

      <ul className="space-y-3">
        {visible.map((row) => (
          <li key={row.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-base font-semibold">{row.name_ar}</div>
                <div className="pt-1 text-xs text-muted">
                  {categoriesOf(row).map((c) => c.name_ar).join(' · ') || 'بدون فئة'}
                </div>
                <div className="pt-2">
                  <BrandToggle id={row.id} isBrand={row.is_brand} />
                </div>
              </div>
              <div className="shrink-0 text-xs text-muted">{cityOf(row)} · {areaOf(row)}</div>
            </div>

            <p className="pt-2 text-sm leading-6 text-muted">{addressOf(row)}</p>

            {row.sources?.[0]?.url ? (
              <a
                href={row.sources[0].url}
                target="_blank"
                rel="noreferrer"
                className="inline-block pt-1 text-xs text-teal underline"
              >
                {row.sources[0].label ?? 'المصدر'}
              </a>
            ) : (
              <span className="inline-block pt-1 text-xs text-muted">مفيش لينك مصدر</span>
            )}

            <CategoryPicker
              businessId={row.id}
              categories={categoryList}
              current={categoriesOf(row).map((c) => c.id)}
            />

            <RowActions id={row.id} />
          </li>
        ))}
      </ul>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-line bg-sand px-4 py-3 text-sm text-muted">
          مفيش أنشطة مستنية بالفلتر ده.
        </p>
      ) : null}

      {totalPages > 1 ? (
        <nav className="flex items-center justify-between pt-2 text-sm">
          {current > 1 ? (
            <Link href={query({ page: String(current - 1) })} className="rounded-xl border border-line px-4 py-2">
              السابق
            </Link>
          ) : (
            <span />
          )}
          <span className="text-xs text-muted">
            {current} من {totalPages}
          </span>
          {current < totalPages ? (
            <Link href={query({ page: String(current + 1) })} className="rounded-xl border border-line px-4 py-2">
              التالي
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </main>
  );
}

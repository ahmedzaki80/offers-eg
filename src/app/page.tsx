import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

type OfferCard = {
  id: string;
  title_ar: string;
  cover_path: string | null;
  original_price: number | null;
  offer_price: number | null;
  discount_percent: number | null;
  ends_at: string;
  businesses: { name_ar: string } | null;
  categories: { name_ar: string } | null;
};

function Card({ offer }: { offer: OfferCard }) {
  return (
    <Link
      href={`/offers/${offer.id}`}
      className="block overflow-hidden rounded-2xl border border-line hover:border-ink/30"
    >
      <div className="aspect-[4/3] bg-sand">
        {offer.cover_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={offer.cover_path} alt={offer.title_ar} className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="space-y-1 p-3">
        <div className="text-xs text-muted">{offer.businesses?.name_ar ?? ''}</div>
        <div className="line-clamp-2 text-sm font-semibold leading-6">{offer.title_ar}</div>
        <div className="flex items-center gap-2 pt-1">
          {offer.discount_percent ? (
            <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs font-semibold text-ink">
              {Math.round(Number(offer.discount_percent))}%
            </span>
          ) : null}
          {offer.offer_price ? (
            <span className="text-sm font-semibold">{Number(offer.offer_price)} ج.م</span>
          ) : null}
          {offer.original_price ? (
            <span className="text-xs text-muted line-through">{Number(offer.original_price)}</span>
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
  const supabase = supabaseServer();
  const today = new Date().toISOString().slice(0, 10);

  const base = supabase
    .from('offers')
    .select(
      'id,title_ar,cover_path,original_price,offer_price,discount_percent,ends_at,businesses(name_ar),categories(name_ar)',
    )
    .eq('status', 'published')
    .gte('ends_at', today);

  const [latest, ending, categories] = await Promise.all([
    base.order('published_at', { ascending: false, nullsFirst: false }).limit(8),
    base.order('ends_at', { ascending: true }).limit(4),
    supabase.from('categories').select('id,slug,name_ar').is('parent_id', null).eq('is_active', true).order('sort_order'),
  ]);

  if (latest.error) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <h1 className="text-xl font-semibold">تعذّر تحميل العروض</h1>
        <p className="mt-2 text-sm text-muted">{latest.error.message}</p>
      </main>
    );
  }

  const latestRows = (latest.data ?? []) as unknown as OfferCard[];
  const endingRows = (ending.data ?? []) as unknown as OfferCard[];

  return (
    <main className="mx-auto max-w-5xl space-y-8 p-4 pb-16 md:p-6">
      <header className="space-y-3">
        <div className="text-xs text-muted">عروض محلية</div>
        <h1 className="text-2xl font-semibold md:text-3xl">عروض الشرقية</h1>
        <p className="text-sm leading-7 text-muted">
          كل عروض المتاجر والمطاعم في محافظتك، محدّثة أسبوعيًا، وكل عرض جنبه مصدره.
        </p>
      </header>

      <nav className="flex flex-wrap gap-2">
        {(categories.data ?? []).map((category) => (
          <Link
            key={category.id}
            href={`/search?category=${category.slug}`}
            className="rounded-full border border-line px-3 py-1.5 text-sm"
          >
            {category.name_ar}
          </Link>
        ))}
      </nav>

      {latestRows.length === 0 && endingRows.length === 0 ? (
        <p className="rounded-2xl border border-line p-6 text-sm text-muted">
          مفيش عروض منشورة لسه. أول ما تنشر عرض من لوحة الجمع هيظهر هنا.
        </p>
      ) : null}

      <Section title="أحدث العروض" offers={latestRows} />
      <Section title="قربت تخلص" offers={endingRows} />
    </main>
  );
}

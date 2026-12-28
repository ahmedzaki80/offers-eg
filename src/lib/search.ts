import { supabaseServer } from './supabase/server';
import { fixtureCategories, fixtureOffers, type FixtureOffer } from './fixtures';
import { usingPreviewData, type OfferCard } from './data';

export type SearchParams = {
  category?: string;
  sort?: 'newest' | 'ending' | 'discount';
  q?: string;
};

export async function searchOffers(params: SearchParams): Promise<{
  offers: OfferCard[];
  total: number;
  error?: string;
}> {
  const today = new Date().toISOString().slice(0, 10);

  if (usingPreviewData) {
    const categoryName = fixtureCategories.find((c) => c.slug === params.category)?.name_ar;
    let rows = fixtureOffers.filter((offer) => offer.ends_at >= today);
    if (categoryName) rows = rows.filter((offer) => offer.categories.name_ar === categoryName);
    if (params.q) {
      const q = params.q.trim();
      if (q) {
        rows = rows.filter(
          (offer) =>
            offer.title_ar.includes(q) ||
            offer.description_ar.includes(q) ||
            offer.businesses.name_ar.includes(q),
        );
      }
    }
    const sorted = [...rows].sort((a, b) => {
      if (params.sort === 'ending') return a.ends_at.localeCompare(b.ends_at);
      if (params.sort === 'discount')
        return Number(b.discount_percent ?? 0) - Number(a.discount_percent ?? 0);
      return b.starts_at.localeCompare(a.starts_at);
    });
    return { offers: sorted as unknown as OfferCard[], total: sorted.length };
  }

  const supabase = await supabaseServer();
  let query = supabase
    .from('offers')
    .select(
      'id,title_ar,cover_path,original_price,offer_price,discount_percent,ends_at,businesses(name_ar),categories!inner(name_ar,slug)',
      { count: 'exact' },
    )
    .eq('status', 'published')
    .gte('ends_at', today);

  if (params.category) query = query.eq('categories.slug', params.category);
  if (params.q && params.q.trim()) query = query.ilike('title_ar', `%${params.q.trim()}%`);

  query =
    params.sort === 'ending'
      ? query.order('ends_at', { ascending: true })
      : params.sort === 'discount'
        ? query.order('discount_percent', { ascending: false, nullsFirst: false })
        : query.order('published_at', { ascending: false, nullsFirst: false });

  const { data, error, count } = await query.limit(60);
  if (error) return { offers: [], total: 0, error: error.message };
  return { offers: (data ?? []) as unknown as OfferCard[], total: count ?? (data?.length ?? 0) };
}

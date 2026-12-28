import { supabaseServer } from './supabase/server';
import { fixtureCategories, fixtureOffers, type FixtureOffer } from './fixtures';

export const usingPreviewData =
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export type OfferCard = {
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

const today = () => new Date().toISOString().slice(0, 10);

export async function getHome(): Promise<{
  categories: { id: number; slug: string; name_ar: string }[];
  latest: OfferCard[];
  ending: OfferCard[];
  error?: string;
}> {
  if (usingPreviewData) {
    const live = fixtureOffers.filter((offer) => offer.ends_at >= today());
    return {
      categories: fixtureCategories,
      latest: live.slice(0, 8) as unknown as OfferCard[],
      ending: [...live].sort((a, b) => a.ends_at.localeCompare(b.ends_at)).slice(0, 4) as unknown as OfferCard[],
    };
  }

  const supabase = await supabaseServer();
  const base = supabase
    .from('offers')
    .select(
      'id,title_ar,cover_path,original_price,offer_price,discount_percent,ends_at,businesses(name_ar),categories(name_ar)',
    )
    .eq('status', 'published')
    .gte('ends_at', today());

  const [latest, ending, categories] = await Promise.all([
    base.order('published_at', { ascending: false, nullsFirst: false }).limit(8),
    base.order('ends_at', { ascending: true }).limit(4),
    supabase
      .from('categories')
      .select('id,slug,name_ar')
      .is('parent_id', null)
      .eq('is_active', true)
      .order('sort_order'),
  ]);

  if (latest.error) {
    return { categories: [], latest: [], ending: [], error: latest.error.message };
  }

  return {
    categories: categories.data ?? [],
    latest: (latest.data ?? []) as unknown as OfferCard[],
    ending: (ending.data ?? []) as unknown as OfferCard[],
  };
}

export async function getOffer(id: string): Promise<FixtureOffer | null> {
  if (usingPreviewData) {
    return fixtureOffers.find((offer) => offer.id === id) ?? null;
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('offers')
    .select(
      'id,title_ar,description_ar,cover_path,original_price,offer_price,discount_percent,starts_at,ends_at,terms_ar,source_url,attribution_text,businesses(name_ar,id),categories(name_ar)',
    )
    .eq('id', id)
    .maybeSingle();

  if (error) return null;
  return (data as unknown as FixtureOffer) ?? null;
}

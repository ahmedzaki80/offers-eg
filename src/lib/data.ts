import { supabaseServer } from './supabase/server';
import { fixtureCategories, fixtureOffers } from './fixtures';

/** Preview only: fills the offers shelves with sample offers until real ones exist. */
export const demoOffers = process.env.DEMO_OFFERS === '1';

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
  businesses: { id?: string; name_ar: string; is_brand?: boolean } | null;
  categories: { name_ar: string; slug?: string | null } | null;
  city?: string | null;
};

export type OfferBranch = {
  id: string;
  address: string | null;
  phone: string | null;
  area: string | null;
  city: string | null;
};

export type OfferDetail = {
  id: string;
  title_ar: string;
  description_ar: string | null;
  cover_path: string | null;
  cover_source_url: string | null;
  original_price: number | null;
  offer_price: number | null;
  discount_percent: number | null;
  starts_at: string;
  ends_at: string;
  terms_ar: string | null;
  source_url: string | null;
  attribution_text: string | null;
  businesses: { id: string; name_ar: string; is_brand: boolean } | null;
  categories: { name_ar: string; slug?: string | null } | null;
  branches: OfferBranch[];
};

const today = () => new Date().toISOString().slice(0, 10);

/* PostgREST returns a to-one relation as an object, a to-many as an array. */
type Row = Record<string, unknown>;

function one<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function asList<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function cityOf(business: Row | null): string | null {
  if (!business) return null;
  const branches = asList<Row>(business.branches as Row[] | Row | null);
  for (const branch of branches) {
    const area = one<Row>(branch.areas as Row[] | Row | null);
    const city = one<Row>(area?.cities as Row[] | Row | null);
    const name = city?.name_ar;
    if (typeof name === 'string' && name) return name;
  }
  return null;
}

const CARD_SELECT =
  'id,title_ar,cover_path,original_price,offer_price,discount_percent,ends_at,businesses(id,name_ar,is_brand,branches(areas(cities(name_ar)))),categories(name_ar,slug)';

export function toCard(row: Row): OfferCard {
  const business = one<Row>(row.businesses as Row[] | Row | null);
  const category = one<Row>(row.categories as Row[] | Row | null);
  return {
    id: String(row.id),
    title_ar: String(row.title_ar ?? ''),
    cover_path: (row.cover_path as string | null) ?? null,
    original_price: num(row.original_price),
    offer_price: num(row.offer_price),
    discount_percent: num(row.discount_percent),
    ends_at: String(row.ends_at ?? ''),
    businesses: business
      ? {
          id: typeof business.id === 'string' ? business.id : undefined,
          name_ar: String(business.name_ar ?? ''),
          is_brand: Boolean(business.is_brand),
        }
      : null,
    categories: category
      ? { name_ar: String(category.name_ar ?? ''), slug: (category.slug as string | null) ?? null }
      : null,
    city: cityOf(business),
  };
}

export type CityShelf = { city: string; offers: OfferCard[] };

/** Offers grouped by the city of their store's branches, biggest group first. */
export function byCity(offers: OfferCard[], max = 3): CityShelf[] {
  const groups = new Map<string, OfferCard[]>();
  for (const offer of offers) {
    const city = offer.city?.trim() || 'الشرقية';
    groups.set(city, [...(groups.get(city) ?? []), offer]);
  }
  return [...groups.entries()]
    .map(([city, group]) => ({ city, offers: group }))
    .sort((a, b) => b.offers.length - a.offers.length)
    .slice(0, max);
}

export async function getHome(): Promise<{
  categories: { id: number; slug: string; name_ar: string }[];
  latest: OfferCard[];
  ending: OfferCard[];
  shelves: CityShelf[];
  error?: string;
}> {
  if (usingPreviewData) {
    const live = fixtureOffers.filter((offer) => offer.ends_at >= today());
    const cards = live as unknown as OfferCard[];
    return {
      categories: fixtureCategories,
      latest: cards.slice(0, 4),
      ending: [...cards].sort((a, b) => a.ends_at.localeCompare(b.ends_at)),
      shelves: byCity(cards),
    };
  }

  const supabase = await supabaseServer();
  // One builder per query: the PostgREST builder is mutable, so sharing one
  // between two concurrent reads lets the second order/filter leak into the
  // first request.
  const liveOffers = () =>
    supabase
      .from('offers')
      .select(CARD_SELECT)
      .eq('status', 'published')
      .gte('ends_at', today());

  const [latest, ending, categories] = await Promise.all([
    liveOffers().order('published_at', { ascending: false, nullsFirst: false }).limit(8),
    liveOffers().order('ends_at', { ascending: true }).limit(6),
    supabase
      .from('categories')
      .select('id,slug,name_ar')
      .is('parent_id', null)
      .eq('is_active', true)
      .order('sort_order'),
  ]);

  // A failed query must never look like "no offers today": the home page shows
  // the error instead of the empty shelf.
  if (latest.error || ending.error) {
    const message = latest.error?.message ?? ending.error?.message ?? 'query failed';
    console.error('[home] offer query failed', {
      latest: latest.error?.message ?? null,
      ending: ending.error?.message ?? null,
    });
    return {
      categories: categories.data ?? [],
      latest: [],
      ending: [],
      shelves: [],
      error: message,
    };
  }

  let realLatest = (latest.data ?? []).map((row) => toCard(row as Row));
  let realEnding = (ending.data ?? []).map((row) => toCard(row as Row));

  // Preview only: keep the shelves full with sample offers until real ones fill them.
  if (demoOffers && realLatest.length < 4) {
    const used = new Set([...realLatest, ...realEnding].map((offer) => offer.title_ar));
    const pad = (fixtureOffers.filter(
      (offer) => offer.ends_at >= today() && !used.has(offer.title_ar),
    ) as unknown as OfferCard[]);
    const take = 4 - realLatest.length;
    realLatest = [...realLatest, ...pad.slice(0, take)];
    realEnding = [...realEnding, ...pad.slice(take)];
  }

  const seen = new Set<string>();
  const all = [...realLatest, ...realEnding].filter((offer) => {
    if (seen.has(offer.id)) return false;
    seen.add(offer.id);
    return true;
  });

  return {
    categories: categories.data ?? [],
    latest: realLatest,
    ending: realEnding,
    shelves: byCity(all),
  };
}

/** The active offers of one store, in the same card shape the shelves use. */
export async function getBusinessOffers(businessId: string, limit = 8): Promise<OfferCard[]> {
  if (usingPreviewData) {
    return (fixtureOffers.filter(
      (offer) => offer.businesses.id === businessId && offer.ends_at >= today(),
    ) as unknown as OfferCard[]).slice(0, limit);
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('offers')
    .select(CARD_SELECT)
    .eq('business_id', businessId)
    .eq('status', 'published')
    .gte('ends_at', today())
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error || !data) return [];
  return data.map((row) => toCard(row as Row));
}

export async function getOffer(id: string): Promise<OfferDetail | null> {
  if (usingPreviewData) {
    const offer = fixtureOffers.find((row) => row.id === id);
    if (!offer) return null;
    return {
      ...offer,
      cover_source_url: null,
      businesses: { id: offer.businesses.id, name_ar: offer.businesses.name_ar, is_brand: false },
      branches: [],
    };
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('offers')
    .select(
      'id,title_ar,description_ar,cover_path,cover_source_url,original_price,offer_price,discount_percent,starts_at,ends_at,terms_ar,source_url,attribution_text,businesses(id,name_ar,is_brand,branches(id,address_line,phone,areas(name_ar,cities(name_ar)))),categories(name_ar,slug)',
    )
    .eq('id', id)
    .maybeSingle();

  if (error || !data) return null;
  const row = data as Row;
  const business = one<Row>(row.businesses as Row[] | Row | null);
  const category = one<Row>(row.categories as Row[] | Row | null);
  const branches = asList<Row>(business?.branches as Row[] | Row | null).map((branch) => {
    const area = one<Row>(branch.areas as Row[] | Row | null);
    const city = one<Row>(area?.cities as Row[] | Row | null);
    return {
      id: String(branch.id ?? ''),
      address: (branch.address_line as string | null) ?? null,
      phone: (branch.phone as string | null) ?? null,
      area: (area?.name_ar as string | null) ?? null,
      city: (city?.name_ar as string | null) ?? null,
    };
  });

  return {
    id: String(row.id),
    title_ar: String(row.title_ar ?? ''),
    description_ar: (row.description_ar as string | null) ?? null,
    cover_path: (row.cover_path as string | null) ?? null,
    cover_source_url: (row.cover_source_url as string | null) ?? null,
    original_price: num(row.original_price),
    offer_price: num(row.offer_price),
    discount_percent: num(row.discount_percent),
    starts_at: String(row.starts_at ?? ''),
    ends_at: String(row.ends_at ?? ''),
    terms_ar: (row.terms_ar as string | null) ?? null,
    source_url: (row.source_url as string | null) ?? null,
    attribution_text: (row.attribution_text as string | null) ?? null,
    businesses: business
      ? {
          id: String(business.id),
          name_ar: String(business.name_ar ?? ''),
          is_brand: Boolean(business.is_brand),
        }
      : null,
    categories: category
      ? { name_ar: String(category.name_ar ?? ''), slug: (category.slug as string | null) ?? null }
      : null,
    branches,
  };
}

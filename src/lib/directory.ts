import { supabaseServer } from './supabase/server';
import { usingPreviewData } from './data';

export type DirectoryBranch = {
  id: string;
  address: string | null;
  phone: string | null;
  area: string | null;
  city: string | null;
};

export type DirectoryCategory = { id: number; name_ar: string; slug: string };

export type DirectoryBusiness = {
  id: string;
  name_ar: string;
  name_en: string | null;
  is_brand: boolean;
  categories: DirectoryCategory[];
  cities: string[];
  branches: DirectoryBranch[];
};

type Row = {
  id: string;
  name_ar: string;
  name_en: string | null;
  is_brand: boolean;
  branches:
    | {
        id: string;
        address_line: string | null;
        phone: string | null;
        areas: { name_ar: string; cities: { name_ar: string } | null } | null;
      }[]
    | null;
  business_categories: { categories: DirectoryCategory | null }[] | null;
};

// Sources are deliberately not selected here: they are staff-only in the
// database, and the public pages must not depend on them.
const SELECT =
  'id,name_ar,name_en,is_brand,branches(id,address_line,phone,areas(name_ar,cities(name_ar))),business_categories(categories(id,name_ar,slug))';

function toBusiness(row: Row): DirectoryBusiness {
  const branches = (row.branches ?? []).map((b) => ({
    id: b.id,
    address: b.address_line,
    phone: b.phone,
    area: b.areas?.name_ar ?? null,
    city: b.areas?.cities?.name_ar ?? null,
  }));
  const categories = (row.business_categories ?? [])
    .map((bc) => bc.categories)
    .filter((c): c is DirectoryCategory => Boolean(c));
  const cities = [...new Set(branches.map((b) => b.city).filter((c): c is string => Boolean(c)))];
  return {
    id: row.id,
    name_ar: row.name_ar,
    name_en: row.name_en,
    is_brand: row.is_brand,
    categories,
    cities,
    branches,
  };
}

// Arabic search has to survive hamza and ta-marbuta spellings.
export function normalise(value: string): string {
  return value
    .trim()
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .replace(/\s+/g, ' ');
}

export async function listApprovedBusinesses(): Promise<{ businesses: DirectoryBusiness[]; error?: string }> {
  if (usingPreviewData) return { businesses: [] };

  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('businesses')
    .select(SELECT)
    .eq('status', 'approved')
    .order('name_ar')
    .limit(1000);

  if (error) return { businesses: [], error: error.message };
  return { businesses: ((data ?? []) as unknown as Row[]).map(toBusiness) };
}

export async function getApprovedBusiness(id: string): Promise<DirectoryBusiness | null> {
  if (usingPreviewData) return null;

  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from('businesses')
    .select(SELECT)
    .eq('id', id)
    .eq('status', 'approved')
    .maybeSingle();

  if (error || !data) return null;
  return toBusiness(data as unknown as Row);
}

export type DirectoryFilters = {
  q?: string;
  city?: string;
  category?: string;
  brandsOnly?: boolean;
};

export function filterBusinesses(all: DirectoryBusiness[], filters: DirectoryFilters): DirectoryBusiness[] {
  const q = filters.q ? normalise(filters.q) : '';
  return all.filter((business) => {
    if (filters.brandsOnly && !business.is_brand) return false;
    if (filters.city && !business.cities.includes(filters.city)) return false;
    if (filters.category && !business.categories.some((c) => c.slug === filters.category)) return false;
    if (q) {
      const haystack = normalise(
        [business.name_ar, business.name_en ?? '', ...business.categories.map((c) => c.name_ar)].join(' '),
      );
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function cityFacets(all: DirectoryBusiness[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const business of all) {
    for (const city of business.cities) counts.set(city, (counts.get(city) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function categoryFacets(all: DirectoryBusiness[]): (DirectoryCategory & { count: number })[] {
  const seen = new Map<string, DirectoryCategory & { count: number }>();
  for (const business of all) {
    for (const category of business.categories) {
      const current = seen.get(category.slug);
      if (current) current.count += 1;
      else seen.set(category.slug, { ...category, count: 1 });
    }
  }
  return [...seen.values()].sort((a, b) => b.count - a.count || a.name_ar.localeCompare(b.name_ar));
}

export function branchesInCity(business: DirectoryBusiness, city?: string): DirectoryBranch[] {
  if (!city) return business.branches;
  return business.branches.filter((b) => b.city === city);
}

import Link from 'next/link';
import type { DirectoryBusiness } from '@/lib/directory';
import { BrandMark } from './brand-mark';
import { IconPin, IconStore } from './icons';

export function BusinessCard({
  business,
  index = 0,
  city,
}: {
  business: DirectoryBusiness;
  index?: number;
  city?: string;
}) {
  const place = city ?? business.cities[0];
  const branches = city ? business.branches.filter((b) => b.city === city) : business.branches;

  return (
    <Link
      href={`/business/${business.id}`}
      className="tap enter block overflow-hidden rounded-3xl border border-line bg-white p-3.5 shadow-card hover:border-brand/30 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
    >
      <div className="flex items-center gap-3">
        <BrandMark id={business.id} name={business.name_ar} nameEn={business.name_en} isBrand={business.is_brand} categorySlug={business.categories[0]?.slug} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[15px] font-semibold leading-6">{business.name_ar}</span>
            {business.is_brand ? (
              <span className="shrink-0 rounded-full bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand-deep">
                براند
              </span>
            ) : null}
          </div>
          <div className="truncate pt-0.5 text-xs text-muted">
            {business.categories[0]?.name_ar ?? 'بدون فئة'}
          </div>
          <div className="flex items-center gap-2 pt-1.5 text-[11px] text-muted">
            {place ? (
              <span className="inline-flex items-center gap-1">
                <IconPin className="h-3.5 w-3.5" />
                {place}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <IconStore className="h-3.5 w-3.5" />
              <span className="num">{branches.length}</span> فرع
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function BusinessRow({ business, index = 0 }: { business: DirectoryBusiness; index?: number }) {
  return (
    <Link
      href={`/business/${business.id}`}
      className="tap enter flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-2xl border border-line bg-white px-3 py-2.5 shadow-card hover:border-brand/30"
      style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
    >
      <BrandMark id={business.id} name={business.name_ar} nameEn={business.name_en} isBrand={business.is_brand} categorySlug={business.categories[0]?.slug} size="sm" />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{business.name_ar}</span>
      <span className="shrink-0 truncate text-[11px] text-muted">
        {business.categories[0]?.name_ar ?? 'بدون فئة'}
        {business.cities[0] ? ` · ${business.cities[0]}` : ''}
      </span>
    </Link>
  );
}

export function CardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div
      className="enter rounded-3xl border border-line bg-white p-3.5"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="flex items-center gap-3">
        <div className="skeleton h-14 w-[88px] rounded-2xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3.5 w-2/3 rounded-full" />
          <div className="skeleton h-3 w-1/3 rounded-full" />
        </div>
      </div>
    </div>
  );
}

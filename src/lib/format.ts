export type Locale = 'ar' | 'en';

export function formatPrice(value: number | null | undefined, locale: Locale = 'ar'): string {
  if (value === null || value === undefined) return '';
  const amount = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
  return locale === 'ar' ? `${amount} ج.م` : `EGP ${amount}`;
}

export function formatDate(iso: string | null | undefined, locale: Locale = 'ar'): string {
  if (!iso) return '';
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatPercent(value: number | null | undefined, locale: Locale = 'ar'): string {
  if (value === null || value === undefined) return '';
  const amount = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
    maximumFractionDigits: 0,
  }).format(Math.round(Number(value)));
  return locale === 'ar' ? `${amount}٪` : `${amount}%`;
}

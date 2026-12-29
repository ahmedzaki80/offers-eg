/** Arabic counts: 1 one, 2 dual, 3-10 plural, 11+ singular. */
export type PluralForms = { one: string; two: string; few: string; many: string };

const NUM = new Intl.NumberFormat('ar-EG');

export function countLabel(count: number, forms: PluralForms): string {
  const num = NUM.format(count);
  if (count === 2) return forms.two;
  const rest = count % 100;
  if (count > 2 && rest >= 3 && rest <= 10) return `${num} ${forms.few}`;
  if (rest === 1) return `${num} ${forms.one}`;
  if (rest === 2) return `${num} ${forms.two}`;
  return `${num} ${forms.many}`;
}

export const OFFERS: PluralForms = { one: 'عرض', two: 'عرضين', few: 'عروض', many: 'عرض' };
export const STORES: PluralForms = { one: 'متجر', two: 'متجرين', few: 'متاجر', many: 'متجر' };
export const BRANDS: PluralForms = { one: 'براند', two: 'براندين', few: 'براندات', many: 'براند' };
export const CITIES: PluralForms = { one: 'مدينة', two: 'مدينتين', few: 'مدن', many: 'مدينة' };
export const BRANCHES: PluralForms = { one: 'فرع', two: 'فرعين', few: 'فروع', many: 'فرع' };

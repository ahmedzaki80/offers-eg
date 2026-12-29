export type FixtureBusiness = { id: string; name_ar: string };
export type FixtureCategory = { id: number; slug: string; name_ar: string };
export type FixtureOffer = {
  id: string;
  title_ar: string;
  description_ar: string;
  cover_path: string | null;
  original_price: number | null;
  offer_price: number | null;
  discount_percent: number | null;
  starts_at: string;
  ends_at: string;
  terms_ar: string | null;
  source_url: string | null;
  attribution_text: string | null;
  businesses: FixtureBusiness;
  categories: { name_ar: string; slug?: string };
  city?: string | null;
};

function day(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export const fixtureCategories: FixtureCategory[] = [
  { id: 1, slug: 'supermarkets', name_ar: 'سوبرماركت وهايبر' },
  { id: 2, slug: 'restaurants', name_ar: 'مطاعم' },
  { id: 3, slug: 'cafes', name_ar: 'كافيهات' },
  { id: 4, slug: 'electronics', name_ar: 'إلكترونيات' },
  { id: 5, slug: 'fashion', name_ar: 'أزياء وملابس' },
  { id: 6, slug: 'beauty', name_ar: 'جمال وعناية' },
];

export const fixtureOffers: FixtureOffer[] = [
  {
    id: 'preview-supermarket-1',
    title_ar: 'عروض الأسبوع على الزيت والأرز والمعلبات',
    description_ar: 'تشكيلة عروض الأسبوع من فرع الزقازيق: زيت عافية ٢ لتر، أرز مصري ٥ كيلو، ومعلبات متنوعة بخصم على السعر الأصلي.',
    cover_path: null,
    original_price: 540,
    offer_price: 415,
    discount_percent: 23.15,
    starts_at: day(-2),
    ends_at: day(4),
    terms_ar: 'العرض ساري حتى نهاية الكمية. غير قابل للجمع مع عروض أخرى.',
    source_url: 'https://example.com/weekly-offers',
    attribution_text: 'المصدر: كتالوج الأسبوع',
    businesses: { id: 'b1', name_ar: 'هايبر الشرقية' },
    categories: { name_ar: 'سوبرماركت وهايبر' },
  },
  {
    id: 'preview-restaurant-1',
    title_ar: 'وجبة برجر مزدوجة مع بطاطس ومشروب',
    description_ar: 'وجبة كاملة تكفي فردين بخصم على السعر الأصلي، متاحة للطلب في الفرع فقط.',
    cover_path: null,
    original_price: 260,
    offer_price: 189,
    discount_percent: 27.31,
    starts_at: day(-1),
    ends_at: day(9),
    terms_ar: 'الطلب داخل الفرع فقط، ولا يشمل التوصيل.',
    source_url: 'https://example.com/burger-offer',
    attribution_text: 'المصدر: صفحة المطعم',
    businesses: { id: 'b2', name_ar: 'برجر الزقازيق' },
    categories: { name_ar: 'مطاعم' },
  },
  {
    id: 'preview-cafe-1',
    title_ar: 'قهوة مختصة وكرواسون بخصم الصباح',
    description_ar: 'كومبو الفطور من ٩ لـ ١٢ الظهر، قهوة مختصة مع كرواسون زبدة.',
    cover_path: null,
    original_price: 145,
    offer_price: 99,
    discount_percent: 31.72,
    starts_at: day(-3),
    ends_at: day(6),
    terms_ar: 'من ٩ صباحًا حتى ١٢ ظهرًا، أيام الأسبوع فقط.',
    source_url: null,
    attribution_text: null,
    businesses: { id: 'b3', name_ar: 'كافيه القومية' },
    categories: { name_ar: 'كافيهات' },
  },
  {
    id: 'preview-electronics-1',
    title_ar: 'خصم على السماعات اللاسلكية',
    description_ar: 'سماعة بلوتوث بعلبة شحن، ضمان سنة، بخصم على سعر الرف.',
    cover_path: null,
    original_price: 1450,
    offer_price: 1099,
    discount_percent: 24.21,
    starts_at: day(-5),
    ends_at: day(12),
    terms_ar: 'الضمان سنة من تاريخ الشراء، والاستبدال خلال ١٤ يومًا.',
    source_url: 'https://example.com/audio',
    attribution_text: 'المصدر: صفحة المتجر',
    businesses: { id: 'b4', name_ar: 'تكنو ستور' },
    categories: { name_ar: 'إلكترونيات' },
  },
  {
    id: 'preview-fashion-1',
    title_ar: 'قطعتين بسعر واحدة على الملابس الصيفية',
    description_ar: 'اختيار من تشكيلة الصيف: قطعتين بسعر واحدة على الماركات المختارة.',
    cover_path: null,
    original_price: null,
    offer_price: null,
    discount_percent: null,
    starts_at: day(-4),
    ends_at: day(3),
    terms_ar: 'العرض على القطع المختارة فقط، وحتى نفاد الكمية.',
    source_url: null,
    attribution_text: null,
    businesses: { id: 'b5', name_ar: 'ستايل مول' },
    categories: { name_ar: 'أزياء وملابس' },
  },
  {
    id: 'preview-beauty-1',
    title_ar: 'تنظيف بشرة عميق بخصم',
    description_ar: 'جلسة تنظيف بشرة عميق ٦٠ دقيقة مع ماسك، بخصم على السعر الأصلي.',
    cover_path: null,
    original_price: 400,
    offer_price: 260,
    discount_percent: 35,
    starts_at: day(-6),
    ends_at: day(2),
    terms_ar: 'بموعد مسبق، والمواعيد حسب المتاح.',
    source_url: 'https://example.com/skin',
    attribution_text: 'المصدر: صفحة المركز',
    businesses: { id: 'b6', name_ar: 'مركز جلام' },
    categories: { name_ar: 'جمال وعناية' },
  },
  {
    id: 'preview-supermarket-2',
    title_ar: 'خصم على المنظفات ومنتجات البيت',
    description_ar: 'عروض على المنظفات ومنتجات التنظيف المنزلية بخصم على السعر الأصلي.',
    cover_path: null,
    original_price: 320,
    offer_price: 245,
    discount_percent: 23.44,
    starts_at: day(-1),
    ends_at: day(5),
    terms_ar: 'حتى نهاية الكمية المتاحة في الفرع.',
    source_url: null,
    attribution_text: null,
    businesses: { id: 'b1', name_ar: 'هايبر الشرقية' },
    categories: { name_ar: 'سوبرماركت وهايبر' },
  },
  {
    id: 'preview-restaurant-2',
    title_ar: 'طاجن سمك بلطي لعائلتين',
    description_ar: 'طاجن سمك بلطي يكفي ٤ أفراد مع أرز وسلطات، بخصم على السعر الأصلي.',
    cover_path: null,
    original_price: 690,
    offer_price: 520,
    discount_percent: 24.64,
    starts_at: day(-2),
    ends_at: day(1),
    terms_ar: 'الطلب داخل المطعم أو تليفونيًا، والتوصيل برسوم.',
    source_url: null,
    attribution_text: null,
    businesses: { id: 'b7', name_ar: 'مطعم البحر' },
    categories: { name_ar: 'مطاعم' },
  },
];

/* Demo only (preview Worker with DEMO_OFFERS=1): posters stand in until real photos exist. */
const SLUG_BY_NAME: Record<string, string> = {
  'سوبرماركت وهايبر': 'supermarkets',
  'مطاعم': 'restaurants',
  'كافيهات': 'cafes',
  'إلكترونيات': 'electronics',
  'أزياء وملابس': 'fashion',
  'جمال وعناية': 'beauty',
};
const DEMO_COVERS = ['/demo/offer-1.svg', '/demo/offer-2.svg', '/demo/offer-3.svg', '/demo/offer-4.svg'];

const CITY_BY_BUSINESS: Record<string, string> = {
  b1: 'الزقازيق',
  b2: 'الزقازيق',
  b3: 'بلبيس',
  b4: 'العاشر من رمضان',
  b5: 'الزقازيق',
  b6: 'منيا القمح',
  b7: 'بلبيس',
};

fixtureOffers.forEach((offer, index) => {
  offer.categories = { ...offer.categories, slug: SLUG_BY_NAME[offer.categories.name_ar] ?? 'services' };
  offer.city = CITY_BY_BUSINESS[offer.businesses.id] ?? 'الزقازيق';
  if (!offer.cover_path && index < DEMO_COVERS.length) {
    offer.cover_path = DEMO_COVERS[index];
  }
});

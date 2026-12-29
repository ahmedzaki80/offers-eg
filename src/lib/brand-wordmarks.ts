/**
 * Typographic wordmark specs.
 *
 * The brand name is the logo, so a brand without a usable logo file gets its
 * name set the way that brand sets it: its own typeface family, weight, case
 * and letter spacing, on its own tinted field. Latin brands are set in Latin.
 */

export type WordmarkFont =
  | 'anton'
  | 'archivo700'
  | 'archivo800'
  | 'archivo700i'
  | 'montserrat700'
  | 'montserrat800'
  | 'montserrat800i'
  | 'playfair600'
  | 'baloo700'
  | 'barlowcond700';

export type WordmarkSpec = {
  label: string;
  font: WordmarkFont;
  /** Approximate advance width per character, as a fraction of the font size. */
  factor: number;
  transform?: 'uppercase' | 'lowercase' | 'none';
  tracking?: string;
  tint: [string, string];
  ink: string;
};

const SPECS: Record<string, WordmarkSpec> = {
  adidas: {
    label: 'adidas',
    font: 'archivo800',
    factor: 0.62,
    transform: 'lowercase',
    tracking: '-0.03em',
    tint: ['#f2f4f6', '#e1e6ea'],
    ink: '#0f1418',
  },
  'lc waikiki': {
    label: 'LC WAIKIKI',
    font: 'montserrat700',
    factor: 0.72,
    transform: 'uppercase',
    tracking: '0.04em',
    tint: ['#eaf0f8', '#d5e1f2'],
    ink: '#1b3a6b',
  },
  'buffalo burger': {
    label: 'BUFFALO',
    font: 'anton',
    factor: 0.48,
    transform: 'uppercase',
    tracking: '0.03em',
    tint: ['#f8e9dc', '#efd2ba'],
    ink: '#7a3a12',
  },
  'pizza hut': {
    label: 'Pizza Hut',
    font: 'montserrat800i',
    factor: 0.62,
    transform: 'none',
    tracking: '-0.015em',
    tint: ['#fce4e3', '#f7c9c6'],
    ink: '#b3201f',
  },
  dice: {
    label: 'DICE',
    font: 'montserrat800',
    factor: 0.78,
    transform: 'uppercase',
    tracking: '0.16em',
    tint: ['#ece9f7', '#d9d3ef'],
    ink: '#3a2c7a',
  },
  ravin: {
    label: 'RAVIN',
    font: 'archivo700',
    factor: 0.74,
    transform: 'uppercase',
    tracking: '0.26em',
    tint: ['#efeae5', '#ded3c9'],
    ink: '#3b3129',
  },
  cilantro: {
    label: 'cilantro',
    font: 'playfair600',
    factor: 0.55,
    transform: 'lowercase',
    tracking: '0.005em',
    tint: ['#e6f0e5', '#d0e4cf'],
    ink: '#1f5d3a',
  },
  carrefour: {
    label: 'Carrefour',
    font: 'archivo700i',
    factor: 0.6,
    transform: 'none',
    tracking: '-0.01em',
    tint: ['#e4edfa', '#c9dcf3'],
    ink: '#0b4a94',
  },
  kazyon: {
    label: 'KAZYON',
    font: 'anton',
    factor: 0.52,
    transform: 'uppercase',
    tracking: '0.02em',
    tint: ['#fdeaea', '#f8d2d2'],
    ink: '#a51c1c',
  },
  kfc: {
    label: 'KFC',
    font: 'anton',
    factor: 0.6,
    transform: 'uppercase',
    tracking: '0.03em',
    tint: ['#fbe4e2', '#f5c9c5'],
    ink: '#b01414',
  },
  koton: {
    label: 'KOTON',
    font: 'montserrat700',
    factor: 0.74,
    transform: 'uppercase',
    tracking: '0.12em',
    tint: ['#f2eae7', '#e4d2cc'],
    ink: '#412823',
  },
  concrete: {
    label: 'CONCRETE',
    font: 'anton',
    factor: 0.5,
    transform: 'uppercase',
    tracking: '0.02em',
    tint: ['#ececec', '#d6d6d6'],
    ink: '#171717',
  },
  "mcdonald's": {
    label: "McDonald's",
    font: 'baloo700',
    factor: 0.58,
    transform: 'none',
    tracking: '-0.015em',
    tint: ['#fdeccd', '#f8d79b'],
    ink: '#8a4b0f',
  },
  'hyper one': {
    label: 'HYPER ONE',
    font: 'archivo800',
    factor: 0.64,
    transform: 'uppercase',
    tracking: '0.02em',
    tint: ['#e6f1ea', '#cde4d6'],
    ink: '#14573a',
  },
};

/** Arabic names that carry a brand whose Latin wordmark is the real mark. */
const ARABIC_ALIASES: Record<string, string> = {
  أديداس: 'adidas',
  'إل سي وايكيكي': 'lc waikiki',
  'ال سي وايكيكي': 'lc waikiki',
  'بافلو برجر': 'buffalo burger',
  'بيتزا هت': 'pizza hut',
  دايس: 'dice',
  رافين: 'ravin',
  'سيلانترو كافيه': 'cilantro',
  كارفور: 'carrefour',
  كازيون: 'kazyon',
  كنتاكي: 'kfc',
  كوتون: 'koton',
  كونكريت: 'concrete',
  ماكدونالدز: "mcdonald's",
  'هايبر وان': 'hyper one',
};

const FONT_VAR: Record<WordmarkFont, string> = {
  anton: 'var(--wm-anton)',
  archivo700: 'var(--wm-archivo-700)',
  archivo800: 'var(--wm-archivo-800)',
  archivo700i: 'var(--wm-archivo-700i)',
  montserrat700: 'var(--wm-montserrat-700)',
  montserrat800: 'var(--wm-montserrat-800)',
  montserrat800i: 'var(--wm-montserrat-800i)',
  playfair600: 'var(--wm-playfair-600)',
  baloo700: 'var(--wm-baloo-700)',
  barlowcond700: 'var(--wm-barlowcond-700)',
};

export function fontFamilyFor(font: WordmarkFont): string {
  return FONT_VAR[font];
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The wordmark for a brand, matched on its Latin name first and its Arabic name
 * second. Unknown brands fall back to a plain heavy setting of whichever name we
 * have, so a new brand still gets a real wordmark tile rather than a placeholder.
 */
export function wordmarkFor(nameAr: string, nameEn?: string | null): WordmarkSpec {
  if (nameEn) {
    const byLatin = SPECS[normalize(nameEn)];
    if (byLatin) return byLatin;
  }

  const alias = ARABIC_ALIASES[nameAr.trim()];
  if (alias && SPECS[alias]) return SPECS[alias];

  const byArabic = SPECS[normalize(nameAr)];
  if (byArabic) return byArabic;

  const label = (nameEn ?? nameAr).trim();
  return {
    label,
    font: 'archivo800',
    factor: 0.62,
    transform: 'uppercase',
    tracking: '0.02em',
    tint: ['#eef1ef', '#dbe3df'],
    ink: '#1f2a27',
  };
}

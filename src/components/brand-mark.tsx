import Image from 'next/image';
import type { ComponentType } from 'react';
import logos from '@/lib/brand-logos.json';
import { fontFamilyFor, wordmarkFor } from '@/lib/brand-wordmarks';
import {
  IconBasket,
  IconChip,
  IconCup,
  IconDumbbell,
  IconFork,
  IconShirt,
  IconSparkle,
  IconTicket,
  IconWasher,
  IconWrench,
} from './icons';

type LogoMap = Record<string, { path: string; source: string }>;
const LOGOS = logos as LogoMap;

type CategoryMark = { Icon: ComponentType<{ className?: string }>; from: string; to: string; ink: string };

const CATEGORY_MARKS: Record<string, CategoryMark> = {
  cafes: { Icon: IconCup, from: '#f4ebe1', to: '#e7d5c1', ink: '#5a3b22' },
  restaurants: { Icon: IconFork, from: '#f8e5e1', to: '#efcac3', ink: '#7a3226' },
  'restaurants-fast': { Icon: IconFork, from: '#f8e5e1', to: '#efcac3', ink: '#7a3226' },
  'restaurants-traditional': { Icon: IconFork, from: '#f8e5e1', to: '#efcac3', ink: '#7a3226' },
  'restaurants-seafood': { Icon: IconFork, from: '#e6eef4', to: '#cfe0ea', ink: '#20556f' },
  fashion: { Icon: IconShirt, from: '#f3e9f1', to: '#e4d1e1', ink: '#4d2b48' },
  'fashion-men': { Icon: IconShirt, from: '#e9eef3', to: '#d6e0e9', ink: '#2b4257' },
  'fashion-women': { Icon: IconShirt, from: '#f3e9f1', to: '#e4d1e1', ink: '#4d2b48' },
  'fashion-kids': { Icon: IconShirt, from: '#f6efe2', to: '#ecdcbe', ink: '#6b4a17' },
  'fashion-shoes': { Icon: IconShirt, from: '#efece6', to: '#ded7cb', ink: '#463c2c' },
  'fashion-accessories': { Icon: IconShirt, from: '#efece6', to: '#ded7cb', ink: '#463c2c' },
  supermarkets: { Icon: IconBasket, from: '#e9f2e7', to: '#d4e7d0', ink: '#2f5b32' },
  beauty: { Icon: IconSparkle, from: '#f8e9ef', to: '#f0d4df', ink: '#7a3552' },
  electronics: { Icon: IconChip, from: '#e8eef7', to: '#d4e0ef', ink: '#234a75' },
  appliances: { Icon: IconWasher, from: '#ebeff1', to: '#d9e1e5', ink: '#2c434c' },
  sports: { Icon: IconDumbbell, from: '#e6f1ef', to: '#d0e4e0', ink: '#1f5a52' },
  entertainment: { Icon: IconTicket, from: '#eceaf7', to: '#dad6ef', ink: '#3b3577' },
  services: { Icon: IconWrench, from: '#f1f1ec', to: '#e1e1d9', ink: '#3a3a33' },
};

const FALLBACK_MARK: CategoryMark = CATEGORY_MARKS.services;

/** Icon and tint for a category slug, for tiles that carry no brand. */
export function categoryMark(slug?: string | null) {
  return (slug && CATEGORY_MARKS[slug]) || FALLBACK_MARK;
}


/** Tints for shops that are not brands: a plain field behind their own name. */
const LOCAL_TONES = [
  { from: '#f2f4f1', to: '#e0e6df', ink: '#22322c' },
  { from: '#f7efe6', to: '#ecdbc6', ink: '#4d3822' },
  { from: '#f4ecec', to: '#e8d6d4', ink: '#4a2c2a' },
  { from: '#eceef5', to: '#dbdfec', ink: '#2c3350' },
  { from: '#f0f2e6', to: '#e0e5cb', ink: '#3b4222' },
  { from: '#f2ebf1', to: '#e3d4e1', ink: '#40293c' },
];

type Size = 'sm' | 'md' | 'lg' | 'xl';

const BOX: Record<Size, { w: number; h: number; className: string; rounded: string }> = {
  sm: { w: 64, h: 42, className: 'h-[42px] w-16', rounded: 'rounded-xl' },
  md: { w: 88, h: 56, className: 'h-14 w-[88px]', rounded: 'rounded-2xl' },
  lg: { w: 124, h: 80, className: 'h-20 w-[124px]', rounded: 'rounded-2xl' },
  xl: { w: 148, h: 96, className: 'h-24 w-[148px]', rounded: 'rounded-3xl' },
};

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) % 100000;
  }
  return h;
}

export function brandTone(name: string) {
  const tone = LOCAL_TONES[hash(name) % LOCAL_TONES.length];
  return { from: tone.from, to: tone.to, ink: tone.ink };
}

/** Kept for callers that only need the Latin-free fallback label. */
export function initialsFor(name: string): string {
  return shortName(name);
}

/**
 * The name a small tile can carry: the first two words, minus a trailing
 * generic descriptor such as «كافيه» or «مطعم».
 */
export function shortName(name: string): string {
  const GENERIC = /^(كافيه|cafe|كوفي|مطعم|ريستورانت|restaurant|كوست|coffee)$/i;
  const words = name
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .split(/[\s\-–—]+/)
    .filter(Boolean);
  const kept = words.filter((word, index) => !(index > 0 && GENERIC.test(word)));
  return kept.slice(0, 2).join(' ');
}

function brandFontSize(
  label: string,
  factor: number,
  tracking: string | undefined,
  width: number,
  height: number,
): number {
  const trackEm = tracking ? Math.abs(parseFloat(tracking)) : 0;
  const advance = label.length * factor + Math.max(0, label.length - 1) * trackEm;
  const byWidth = (width * 0.86) / Math.max(1, advance);
  return Math.max(7, Math.min(byWidth, height * 0.44));
}

function localFontSize(label: string, width: number, height: number): number {
  const perLine = label.length > 11 ? 2 : 1;
  const byWidth = (width * 0.82) / Math.max(1, Math.ceil(label.length / perLine) * 0.52);
  return Math.max(8, Math.min(byWidth, height * (perLine === 2 ? 0.2 : 0.3)));
}

export function BrandMark({
  id,
  name,
  nameEn,
  isBrand = false,
  categorySlug,
  size = 'md',
  rounded,
}: {
  id: string;
  name: string;
  nameEn?: string | null;
  isBrand?: boolean;
  categorySlug?: string | null;
  size?: Size;
  rounded?: string;
}) {
  const logo = LOGOS[id];
  const box = BOX[size];
  const radius = rounded ?? box.rounded;

  const shell = `relative flex shrink-0 items-center justify-center overflow-hidden ${box.className} ${radius} ring-1 ring-black/[0.06]`;

  if (logo) {
    return (
      <span className={shell} style={{ background: 'linear-gradient(150deg, #ffffff, #f6f6f3)' }} aria-hidden>
        <span className="flex h-[84%] w-[86%] items-center justify-center">
          <Image
            src={logo.path}
            alt=""
            width={192}
            height={192}
            className="h-full w-full object-contain"
            sizes="192px"
          />
        </span>
      </span>
    );
  }

  if (isBrand) {
    const spec = wordmarkFor(name, nameEn);
    const fontSize = brandFontSize(spec.label, spec.factor, spec.tracking, box.w, box.h);
    return (
      <span
        className={shell}
        style={{ background: `linear-gradient(150deg, ${spec.tint[0]}, ${spec.tint[1]})` }}
        aria-hidden
      >
        <span
          className="relative whitespace-nowrap leading-none"
          style={{
            fontFamily: fontFamilyFor(spec.font),
            fontSize: `${fontSize.toFixed(1)}px`,
            letterSpacing: spec.tracking ?? '0',
            textTransform: spec.transform ?? 'none',
            color: spec.ink,
            fontWeight: 400,
            direction: 'ltr',
          }}
        >
          {spec.label}
        </span>
      </span>
    );
  }

  // Shops that are not brands: a category mark, so the row's own name is not
  // repeated inside the tile. Without a category, two words of the name.
  const mark = categorySlug ? CATEGORY_MARKS[categorySlug] ?? FALLBACK_MARK : null;
  if (mark) {
    const iconSize = Math.round(box.h * (size === 'sm' ? 0.46 : 0.42));
    return (
      <span
        className={shell}
        style={{ background: `linear-gradient(150deg, ${mark.from}, ${mark.to})` }}
        aria-hidden
      >
        <span className="relative" style={{ width: iconSize, height: iconSize, color: mark.ink }}>
          <mark.Icon />
        </span>
      </span>
    );
  }

  const tone = brandTone(name);
  const label = shortName(name);
  const fontSize = localFontSize(label, box.w, box.h);
  return (
    <span
      className={shell}
      style={{ background: `linear-gradient(150deg, ${tone.from}, ${tone.to})` }}
      aria-hidden
    >
      <span
        className="relative line-clamp-2 px-1 text-center font-semibold leading-[1.15]"
        style={{ fontSize: `${fontSize.toFixed(1)}px`, color: tone.ink }}
      >
        {label}
      </span>
    </span>
  );
}

/**
 * True when the tile itself carries the brand's Latin name, so a page header
 * does not need to print it again underneath.
 */
export function tileCarriesLatin(id: string, name: string, nameEn?: string | null): boolean {
  if (LOGOS[id]) return true;
  const label = wordmarkFor(name, nameEn).label;
  return /[A-Za-z]/.test(label);
}

export function hasLogo(id: string): boolean {
  return Boolean(LOGOS[id]);
}

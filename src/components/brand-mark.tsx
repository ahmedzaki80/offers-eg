import Image from 'next/image';
import logos from '@/lib/brand-logos.json';
import { fontFamilyFor, wordmarkFor } from '@/lib/brand-wordmarks';

type LogoMap = Record<string, { path: string; source: string }>;
const LOGOS = logos as LogoMap;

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
  size = 'md',
  rounded,
}: {
  id: string;
  name: string;
  nameEn?: string | null;
  isBrand?: boolean;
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

export function hasLogo(id: string): boolean {
  return Boolean(LOGOS[id]);
}

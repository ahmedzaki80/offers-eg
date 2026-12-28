import Image from 'next/image';
import logos from '@/lib/brand-logos.json';

type LogoMap = Record<string, { path: string; source: string }>;
const LOGOS = logos as LogoMap;

const TONES = [
  { from: '#dff0e9', to: '#bfe0d4', ink: '#0a4a3d' },
  { from: '#fbead2', to: '#f3d3a4', ink: '#7a4a10' },
  { from: '#f6e2dd', to: '#eec4ba', ink: '#7c3226' },
  { from: '#e6e7f5', to: '#cdd0ee', ink: '#33387a' },
  { from: '#eef0dc', to: '#dbe0b8', ink: '#4c5220' },
  { from: '#f1e4f0', to: '#ddc7db', ink: '#5c2b57' },
];

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) % 100000;
  }
  return h;
}

export function brandTone(name: string) {
  return TONES[hash(name) % TONES.length];
}

export function initialsFor(name: string): string {
  const cleaned = name.replace(/[\u064B-\u0652\u0640]/g, '').trim();
  const first = cleaned.match(/[\u0621-\u064A]/);
  if (first) return first[0];
  const latin = cleaned.match(/[A-Za-z0-9]/);
  return latin ? latin[0].toUpperCase() : '؟';
}

export function BrandMark({
  id,
  name,
  size = 'md',
  rounded = 'rounded-2xl',
}: {
  id: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  rounded?: string;
}) {
  const logo = LOGOS[id];
  const tone = brandTone(name);
  const box = {
    sm: 'h-10 w-10 text-lg',
    md: 'h-14 w-14 text-2xl',
    lg: 'h-20 w-20 text-3xl',
    xl: 'h-24 w-24 text-4xl',
  }[size];

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${box} ${rounded} ring-1 ring-black/5`}
      style={{ background: logo ? '#ffffff' : `linear-gradient(150deg, ${tone.from}, ${tone.to})` }}
      aria-hidden
    >
      {logo ? (
        <Image
          src={logo.path}
          alt=""
          width={96}
          height={96}
          className="h-[78%] w-[78%] object-contain"
          sizes="96px"
          priority={false}
        />
      ) : (
        <>
          <span className="absolute -left-3 -top-4 h-10 w-10 rounded-full bg-white/35" />
          <span className="absolute -bottom-5 -right-2 h-12 w-12 rounded-full bg-white/20" />
          <span className="relative font-semibold" style={{ color: tone.ink }}>
            {initialsFor(name)}
          </span>
        </>
      )}
    </span>
  );
}

export function hasLogo(id: string): boolean {
  return Boolean(LOGOS[id]);
}

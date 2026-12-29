export function IconSearch({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="m16.2 16.2 4 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function IconPin({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M12 21s6.5-5.5 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.5 12 21 12 21Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10.5" r="2.3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function IconPhone({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M6.4 3.5h2.2l1.5 3.6-1.8 1.3a10.5 10.5 0 0 0 5.3 5.3l1.3-1.8 3.6 1.5v2.2a2 2 0 0 1-2.2 2A15.6 15.6 0 0 1 4.4 5.7a2 2 0 0 1 2-2.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconStore({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M4 9.5V19h16V9.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M3 9.5 5 4.5h14l2 5a3 3 0 0 1-5.6 1.6 3 3 0 0 1-5.4 0A3 3 0 0 1 3 9.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M10 19v-4h4v4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function IconSpark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M12 3.5l1.7 4.6 4.8 1.7-4.8 1.7L12 16.1l-1.7-4.6L5.5 9.8l4.8-1.7L12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M18.5 15.5l.8 2.1 2.2.8-2.2.8-.8 2.1-.8-2.1-2.2-.8 2.2-.8.8-2.1Z" fill="currentColor" opacity=".55" />
    </svg>
  );
}

export function IconArrow({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconTag({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M4 11.2V5.5A1.5 1.5 0 0 1 5.5 4h5.7c.4 0 .8.2 1 .4l7.4 7.4a1.5 1.5 0 0 1 0 2.1l-5.7 5.7a1.5 1.5 0 0 1-2.1 0L4.4 12.2a1.5 1.5 0 0 1-.4-1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="8.4" cy="8.4" r="1.4" fill="currentColor" />
    </svg>
  );
}

// Category marks: one per family, drawn on the same 24 grid as the icons above.
const CAT = 'h-full w-full';

export function IconCup({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
      <path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2" />
      <path d="M6 5.5c0-1 1-1.5 1-2.5M10 5.5c0-1 1-1.5 1-2.5" />
    </svg>
  );
}

export function IconFork({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <path d="M7 3v4M10 3v4M13 3v4" />
      <path d="M7 7h6v1.5a3 3 0 0 1-6 0V7Z" />
      <path d="M10 11.5V21" />
      <path d="M17.5 3c1.4 1.6 2.1 3.4 2.1 5.3 0 1.5-1 2.5-2.1 2.5s-2.1-1-2.1-2.5c0-1.9.7-3.7 2.1-5.3Z" />
      <path d="M17.5 10.8V21" />
    </svg>
  );
}

export function IconShirt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <path d="M9 3 4 6l1.5 4L8 9v12h8V9l2.5 1L20 6l-5-3" />
      <path d="M9 3a3 3 0 0 0 6 0" />
    </svg>
  );
}

export function IconBasket({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <path d="M3 9h18l-1.8 9.2a2 2 0 0 1-2 1.8H6.8a2 2 0 0 1-2-1.8L3 9Z" />
      <path d="M8 9 10.5 3M16 9 13.5 3" />
      <path d="M9.5 13v3M14.5 13v3" />
    </svg>
  );
}

export function IconSparkle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
      <path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
    </svg>
  );
}

export function IconChip({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
      <path d="M10 3v3M14 3v3M10 18v3M14 18v3M3 10h3M3 14h3M18 10h3M18 14h3" />
    </svg>
  );
}

export function IconWasher({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <circle cx="12" cy="14" r="4" />
      <path d="M7.5 6.5h.01M11 6.5h.01" />
    </svg>
  );
}

export function IconDumbbell({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10" />
    </svg>
  );
}

export function IconTicket({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <path d="M3 8.5V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2.5a3.5 3.5 0 0 0 0 7V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-2.5a3.5 3.5 0 0 0 0-7Z" />
      <path d="M13 8v1.5M13 11.5v1M13 14.5V16" />
    </svg>
  );
}

export function IconWrench({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`${CAT} ${className}`} aria-hidden>
      <path d="M14.5 3a5.5 5.5 0 0 0-4.9 8L4 16.6 7.4 20l5.6-5.6A5.5 5.5 0 1 0 14.5 3Z" />
      <circle cx="15.5" cy="8.5" r="1.6" />
    </svg>
  );
}

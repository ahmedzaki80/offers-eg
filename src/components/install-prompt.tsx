'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice?: Promise<{ outcome: string }> };

const OFFERED_KEY = 'offers-install-offered-v1';
const DELAY_MS = 7000;

function alreadyOffered(): boolean {
  try {
    return window.localStorage.getItem(OFFERED_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberOffered() {
  try {
    window.localStorage.setItem(OFFERED_KEY, '1');
  } catch {
    /* private mode: offering again next time is not worth an error */
  }
}

function runningStandalone(): boolean {
  if (window.matchMedia('(display-mode: standalone)').matches) return true;
  if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
  return (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** iOS has no install prompt API: Safari's own share sheet is the only route. */
function isIosSafari(): boolean {
  const ua = window.navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
  const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua);
  return ios && !otherBrowser;
}

export default function InstallPrompt() {
  const pathname = usePathname();
  const [mode, setMode] = useState<'android' | 'ios' | null>(null);
  const deferred = useRef<InstallEvent | null>(null);
  const hidden = useRef(false);

  const privateArea = pathname?.startsWith('/admin') || pathname?.startsWith('/login');

  useEffect(() => {
    if (privateArea) return;
    if (typeof window === 'undefined') return;
    if (runningStandalone() || alreadyOffered()) return;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const offer = (next: 'android' | 'ios') => {
      if (hidden.current) return;
      hidden.current = true;
      rememberOffered();
      setMode(next);
    };

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      deferred.current = event as InstallEvent;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => offer('android'), DELAY_MS);
    };

    const onInstalled = () => {
      rememberOffered();
      hidden.current = true;
      setMode(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    // iOS never fires beforeinstallprompt, so the hint has its own timer.
    if (isIosSafari()) timer = setTimeout(() => offer('ios'), DELAY_MS);

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [privateArea]);

  const close = () => {
    rememberOffered();
    setMode(null);
  };

  const install = async () => {
    const event = deferred.current;
    rememberOffered();
    setMode(null);
    if (!event) return;
    try {
      await event.prompt();
      await event.userChoice;
    } catch {
      /* the browser changed its mind; the app still works as a site */
    }
    deferred.current = null;
  };

  if (!mode) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3">
      <div className="animate-pop-in mx-auto flex max-w-md items-start gap-3 rounded-3xl border border-line bg-surface p-3.5 shadow-lift">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white"
          style={{ background: 'linear-gradient(160deg, #0f6b58, #0a4a3d)' }}
          aria-hidden
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.6 3.6H5.4a1.8 1.8 0 0 0-1.8 1.8v7.2a1.8 1.8 0 0 0 .53 1.27l7.2 7.2a1.8 1.8 0 0 0 2.55 0l6.4-6.4a1.8 1.8 0 0 0 0-2.55l-7.2-7.2a1.8 1.8 0 0 0-1.27-.53Z" />
            <circle cx="8.2" cy="8.2" r="1.3" fill="currentColor" stroke="none" />
          </svg>
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-extrabold leading-6">ثبّت عروض الشرقية على شاشتك</p>
          {mode === 'android' ? (
            <p className="pt-0.5 text-[11.5px] leading-5 text-muted">
              تفتح زي أي تطبيق من غير شريط المتصفح، ولو النت قطع تفضل شغالة.
            </p>
          ) : (
            <p className="pt-0.5 text-[11.5px] leading-5 text-muted">
              من سفاري: دوس زر المشاركة، وبعدين «إضافة إلى الشاشة الرئيسية».
            </p>
          )}

          <div className="flex items-center gap-2 pt-2.5">
            {mode === 'android' ? (
              <button
                type="button"
                onClick={install}
                className="tap inline-flex h-9 items-center justify-center rounded-xl bg-brand px-4 text-[12.5px] font-bold text-white"
              >
                ثبّت التطبيق
              </button>
            ) : null}
            <button
              type="button"
              onClick={close}
              className="tap inline-flex h-9 items-center justify-center rounded-xl border border-line px-4 text-[12.5px] font-semibold text-ink"
            >
              {mode === 'android' ? 'مش دلوقتي' : 'تمام'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="إغلاق"
          className="tap -me-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}

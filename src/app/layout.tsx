import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import AuthFragmentHandler from '@/components/auth-fragment';
import InstallPrompt from '@/components/install-prompt';
import ServiceWorker from '@/components/service-worker';

const plexArabic = localFont({
  src: [
    { path: '../../public/fonts/plex-arabic-400.woff2', weight: '400', style: 'normal' },
    { path: '../../public/fonts/plex-arabic-500.woff2', weight: '500', style: 'normal' },
    { path: '../../public/fonts/plex-arabic-600.woff2', weight: '600', style: 'normal' },
    { path: '../../public/fonts/plex-arabic-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-plex-arabic',
  display: 'swap',
  fallback: ['Segoe UI', 'system-ui', 'sans-serif'],
});

const wmAnton = localFont({
  src: '../../public/fonts/wordmark-anton-400.woff2',
  weight: '400',
  style: 'normal',
  variable: '--wm-anton',
  display: 'swap',
  preload: false,
});

const wmArchivo700 = localFont({
  src: '../../public/fonts/wordmark-archivo-700.woff2',
  weight: '700',
  style: 'normal',
  variable: '--wm-archivo-700',
  display: 'swap',
  preload: false,
});

const wmArchivo800 = localFont({
  src: '../../public/fonts/wordmark-archivo-800.woff2',
  weight: '800',
  style: 'normal',
  variable: '--wm-archivo-800',
  display: 'swap',
  preload: false,
});

const wmArchivo700i = localFont({
  src: '../../public/fonts/wordmark-archivo-700i.woff2',
  weight: '700',
  style: 'italic',
  variable: '--wm-archivo-700i',
  display: 'swap',
  preload: false,
});

const wmMontserrat700 = localFont({
  src: '../../public/fonts/wordmark-montserrat-700.woff2',
  weight: '700',
  style: 'normal',
  variable: '--wm-montserrat-700',
  display: 'swap',
  preload: false,
});

const wmMontserrat800 = localFont({
  src: '../../public/fonts/wordmark-montserrat-800.woff2',
  weight: '800',
  style: 'normal',
  variable: '--wm-montserrat-800',
  display: 'swap',
  preload: false,
});

const wmMontserrat800i = localFont({
  src: '../../public/fonts/wordmark-montserrat-800i.woff2',
  weight: '800',
  style: 'italic',
  variable: '--wm-montserrat-800i',
  display: 'swap',
  preload: false,
});

const wmPlayfair600 = localFont({
  src: '../../public/fonts/wordmark-playfair-600.woff2',
  weight: '600',
  style: 'normal',
  variable: '--wm-playfair-600',
  display: 'swap',
  preload: false,
});

const wmBaloo700 = localFont({
  src: '../../public/fonts/wordmark-baloo-700.woff2',
  weight: '700',
  style: 'normal',
  variable: '--wm-baloo-700',
  display: 'swap',
  preload: false,
});

const wmBarlowcond700 = localFont({
  src: '../../public/fonts/wordmark-barlowcond-700.woff2',
  weight: '700',
  style: 'normal',
  variable: '--wm-barlowcond-700',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: 'عروض الشرقية | عروض وخصومات محلية',
  description: 'كل عروض وخصومات المتاجر والمطاعم في محافظتك، في مكان واحد.',
  applicationName: 'عروض الشرقية',
  manifest: '/manifest.webmanifest',
  // Add to Home Screen on iOS reads these, not the manifest.
  appleWebApp: {
    capable: true,
    title: 'عروض الشرقية',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  formatDetection: { telephone: false },
  other: {
    // iOS opens the home-screen app without Safari's chrome only with this tag;
    // Next emits the modern `mobile-web-app-capable` from appleWebApp.capable.
    'apple-mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  themeColor: '#0f6b58',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${plexArabic.variable} ${wmAnton.variable} ${wmArchivo700.variable} ${wmArchivo800.variable} ${wmArchivo700i.variable} ${wmMontserrat700.variable} ${wmMontserrat800.variable} ${wmMontserrat800i.variable} ${wmPlayfair600.variable} ${wmBaloo700.variable} ${wmBarlowcond700.variable}`}>
      <body>
        <AuthFragmentHandler />
        {children}
        <InstallPrompt />
        <ServiceWorker />
      </body>
    </html>
  );
}

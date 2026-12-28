import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import AuthFragmentHandler from '@/components/auth-fragment';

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

export const metadata: Metadata = {
  title: 'عروض الشرقية | عروض وخصومات محلية',
  description: 'كل عروض وخصومات المتاجر والمطاعم في محافظتك، في مكان واحد.',
};

export const viewport: Viewport = {
  themeColor: '#0f6b58',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={plexArabic.variable}>
      <body>
        <AuthFragmentHandler />
        {children}
      </body>
    </html>
  );
}

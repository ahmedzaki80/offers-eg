import type { Metadata } from 'next';
import './globals.css';
import AuthFragmentHandler from '@/components/auth-fragment';

export const metadata: Metadata = {
  title: 'عروض الشرقية | عروض وخصومات محلية',
  description: 'كل عروض وخصومات المتاجر والمطاعم في محافظتك، في مكان واحد.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <AuthFragmentHandler />
        {children}
      </body>
    </html>
  );
}

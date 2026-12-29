import Link from 'next/link';
import { usingPreviewData } from '@/lib/data';
import AuthForm from './form';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-16 md:p-6">
      <Link href="/" className="text-sm text-muted">
        → الرئيسية
      </Link>
      <h1 className="text-2xl font-semibold">الحساب</h1>
      <p className="text-sm leading-7 text-muted">
        الدخول هنا للفريق اللي بينشر العروض ويراجع الأنشطة. التسجيل مفتوحش للناس، والحساب بيتعمل
        من لوحة التحكم على إيد المالك.
      </p>

      {usingPreviewData ? (
        <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">
          المعاينة بدون قاعدة بيانات، فالدخول والتسجيل هيرفضوا لحد ما مفاتيح Supabase تتظبط.
        </p>
      ) : null}

      <AuthForm />
    </main>
  );
}

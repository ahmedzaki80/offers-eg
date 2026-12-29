import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentStaff } from '@/lib/auth';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';
import { SignOut } from './sign-out';

export const dynamic = 'force-dynamic';

export default async function AdminHomePage() {
  const staff = await currentStaff();
  if (!staff) redirect('/login');

  let published = 0;
  let pendingBusinesses = 0;
  let staffCount = 0;
  let openReports = 0;

  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    const [offers, businesses, people, reports] = await Promise.all([
      supabase.from('offers').select('id', { count: 'exact', head: true }).eq('status', 'published'),
      supabase.from('businesses').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).in('role', ['admin', 'editor']),
      supabase.from('takedown_requests').select('id', { count: 'exact', head: true }).eq('status', 'open'),
    ]);
    published = offers.count ?? 0;
    pendingBusinesses = businesses.count ?? 0;
    staffCount = people.count ?? 0;
    openReports = reports.count ?? 0;
  }

  const isOwner = staff.role === 'admin';

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-16 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <Link href="/" className="text-sm text-muted">
          → الموقع
        </Link>
        <SignOut />
      </div>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">لوحة التحكم</h1>
        <p className="text-sm text-muted">
          {isOwner ? 'إنت المالك' : 'إنت مشرف'}
          {staff.email ? ` · ${staff.email}` : ''}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/offers" className="rounded-2xl border border-line bg-white p-4">
          <div className="text-sm font-semibold">العروض المجمّعة</div>
          <div className="pt-1 text-xs text-muted">{published} عرض منشور · إدخال عرض أو دفعة ومراجعة</div>
        </Link>
        <Link href="/admin/businesses" className="rounded-2xl border border-line bg-white p-4">
          <div className="text-sm font-semibold">مراجعة الأنشطة</div>
          <div className="pt-1 text-xs text-muted">{pendingBusinesses} نشاط مستني المراجعة</div>
        </Link>
        <Link href="/admin/reports" className="rounded-2xl border border-line bg-white p-4">
          <div className="text-sm font-semibold">البلاغات</div>
          <div className="pt-1 text-xs text-muted">
            {openReports > 0 ? `${openReports} بلاغ مفتوح مستني مراجعة` : 'مفيش بلاغات مفتوحة'}
          </div>
        </Link>
        <Link href="/admin/access" className="rounded-2xl border border-line bg-white p-4">
          <div className="text-sm font-semibold">الصلاحيات</div>
          <div className="pt-1 text-xs text-muted">
            {staffCount} شخص عندهم دخول
            {isOwner ? ' · تقدر تضيف مشرف أو تشيله' : ' · المالك بس هو اللي بيضيف ويشيل'}
          </div>
        </Link>
      </div>
    </main>
  );
}

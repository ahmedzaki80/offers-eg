import Link from 'next/link';
import { requireStaff } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminOffersPage() {
  await requireStaff();
  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-16 md:p-6">
      <Link href="/admin" className="text-sm text-muted">
        → لوحة التحكم
      </Link>
      <h1 className="text-2xl font-semibold">العروض المجمّعة</h1>
      <p className="text-sm leading-7 text-muted">
        من هنا بيدخل كل عرض في المرحلة الأولى. عرض واحد في المرة، أو دفعة كاملة من كتالوج.
      </p>
      <Link
        href="/admin/businesses"
        className="block rounded-2xl border border-line bg-white p-4"
      >
        <div className="text-sm font-semibold">مراجعة الأنشطة</div>
        <div className="pt-1 text-xs text-muted">اعتماد أو رفض المحلات اللي جاية من الدليل</div>
      </Link>
      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/offers/new" className="rounded-2xl border border-line p-4">
          <div className="text-sm font-semibold">عرض جديد</div>
          <div className="pt-1 text-xs text-muted">إدخال عرض واحد بلينك المصدر</div>
        </Link>
        <Link href="/admin/offers/import" className="rounded-2xl border border-line p-4">
          <div className="text-sm font-semibold">استيراد دفعة</div>
          <div className="pt-1 text-xs text-muted">لصق صفوف من كتالوج أو فلاير</div>
        </Link>
      </div>
    </main>
  );
}

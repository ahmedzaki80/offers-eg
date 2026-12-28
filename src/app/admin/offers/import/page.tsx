import Link from 'next/link';
import { usingPreviewData } from '@/lib/data';
import ImportForm from './form';
import { requireStaff } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ImportPage() {
  await requireStaff();
  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-16 md:p-6">
      <Link href="/admin/offers" className="text-sm text-muted">
        → العروض المجمّعة
      </Link>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">استيراد دفعة عروض</h1>
        <p className="text-sm leading-7 text-muted">
          للفلايرات والصفحات اللي فيها عروض كتير: سطر لكل عرض، والصفوف بتتحفظ كمسودات للمراجعة.
        </p>
      </div>

      {usingPreviewData ? (
        <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">
          المعاينة بدون قاعدة بيانات، فالاستيراد هيرفض لحد ما مفاتيح Supabase تتظبط.
        </p>
      ) : null}

      <ImportForm />
    </main>
  );
}

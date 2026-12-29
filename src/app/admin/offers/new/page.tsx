import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';
import { fixtureCategories } from '@/lib/fixtures';
import NewOfferForm from './form';
import { requireStaff } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function NewOfferPage() {
  await requireStaff();
  let categories: { id: number; name_ar: string }[] = fixtureCategories;
  let businessNames: string[] = [];

  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    const [categoryRows, businessRows] = await Promise.all([
      supabase
        .from('categories')
        .select('id,name_ar')
        .is('parent_id', null)
        .eq('is_active', true)
        .order('sort_order'),
      supabase
        .from('businesses')
        .select('name_ar')
        .in('status', ['approved', 'pending'])
        .order('name_ar')
        .limit(2000),
    ]);
    categories = categoryRows.data ?? [];
    businessNames = (businessRows.data ?? []).map((row: { name_ar: string }) => row.name_ar);
  }

  return (
    <main className="mx-auto max-w-xl space-y-4 p-4 pb-16">
      <Link href="/admin/offers" className="text-sm text-muted">
        → العروض المجمّعة
      </Link>
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">عرض جديد</h1>
        <p className="text-[13px] leading-6 text-muted">
          صورة، اسم المتجر، العرض، والسعر. لو نزلته دلوقتي هيظهر للناس فورًا؛ لو سيبته مسودة هيروح
          لطابور المراجعة.
        </p>
      </div>

      {usingPreviewData ? (
        <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">
          مفيش قاعدة بيانات متصلة في المعاينة، فالحفظ هيرفض.
        </p>
      ) : null}

      <NewOfferForm categories={categories} businessNames={businessNames} />
    </main>
  );
}

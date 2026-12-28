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

  if (!usingPreviewData) {
    const supabase = await supabaseServer();
    const { data } = await supabase
      .from('categories')
      .select('id,name_ar')
      .is('parent_id', null)
      .eq('is_active', true)
      .order('sort_order');
    categories = data ?? [];
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 pb-16 md:p-6">
      <Link href="/admin/offers" className="text-sm text-muted">
        → العروض المجمّعة
      </Link>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">عرض مجمّع جديد</h1>
        <p className="text-sm leading-7 text-muted">
          الإدخال هنا للفريق: تكتب اسم النشاط، وتحط لينك المصدر، وتحفظ. العرض بيتحفظ كمسودة
          (collected) ومش بيظهر للزوار لحد ما يتراجع وينشر.
        </p>
      </div>

      {usingPreviewData ? (
        <p className="rounded-xl border border-line bg-sand px-3 py-2 text-sm">
          مفيش قاعدة بيانات متصلة في المعاينة، فالحفظ هيرفض. أول ما تحط مفاتيح Supabase في
          .env.local الفورم ده بيكتب في الجدول فعلًا.
        </p>
      ) : null}

      <NewOfferForm categories={categories} />
    </main>
  );
}

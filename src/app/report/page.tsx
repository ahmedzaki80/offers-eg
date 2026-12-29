import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { usingPreviewData } from '@/lib/data';
import { SiteFooter } from '@/components/site-footer';
import { ReportForm } from './form';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'بلّغ عن عرض | عروض الشرقية',
};

async function offerTitle(id: string): Promise<string | null> {
  if (usingPreviewData) return null;
  const supabase = await supabaseServer();
  const { data } = await supabase.from('offers').select('title_ar').eq('id', id).maybeSingle();
  return (data?.title_ar as string | undefined) ?? null;
}

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ offer?: string; business?: string }>;
}) {
  const params = await searchParams;
  const offerId = params.offer;
  const title = offerId ? await offerTitle(offerId) : null;

  return (
    <main className="min-h-dvh pb-10">
      <div className="mx-auto max-w-3xl px-4 pt-4 md:px-6">
        <Link href="/" className="text-sm text-muted">
          → الرئيسية
        </Link>

        <h1 className="pt-4 text-2xl font-semibold">بلّغ عن عرض</h1>
        <p className="pt-1 text-[13px] leading-7 text-muted">
          عرض غلط، سعر مش مطابق، صورة بتاعتك، أو نشاط بتاعك عايز تعدّل بياناته أو تشيله — اكتب لنا هنا
          وهنراجعه.
        </p>

        {title ? (
          <div className="mt-4 rounded-2xl border border-line bg-white p-3 text-sm">
            <p className="text-xs text-muted">البلاغ عن العرض ده</p>
            <p className="pt-1 font-semibold">{title}</p>
            {offerId ? (
              <Link href={`/offers/${offerId}`} className="text-xs text-brand underline">
                افتح صفحة العرض
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="mt-5">
          <ReportForm offerId={offerId} businessId={params.business} />
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

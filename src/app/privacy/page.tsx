import Link from 'next/link';
import { SiteFooter } from '@/components/site-footer';

// Served by the worker like every other page: as a prerendered static asset
// these two answered 404 on part of the traffic.
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'سياسة الخصوصية | عروض الشرقية',
};

const updated = '٣٠ ديسمبر ٢٠٢٦';

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh pb-10">
      <div className="mx-auto max-w-3xl px-4 pt-4 md:px-6">
        <Link href="/" className="text-sm text-muted">
          → الرئيسية
        </Link>

        <h1 className="pt-4 text-2xl font-semibold">سياسة الخصوصية</h1>
        <p className="pt-1 text-xs text-muted">آخر تحديث: {updated}</p>

        <div className="space-y-5 pt-5 text-[13.5px] leading-8">
          <section>
            <h2 className="text-base font-semibold">الموقع بيعمل إيه</h2>
            <p>
              عروض الشرقية بيجمع العروض والخصومات اللي المتاجر والمطاعم والكافيهات في الشرقية
              بتعلنها بنفسها، وينشرها في مكان واحد مع سعر العرض والسعر قبل الخصم وتاريخ الانتهاء
              ولينك المصدر. إحنا مش بنبيع حاجة، والعرض بينك وبين المتجر.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">إيه البيانات اللي بنجمعها</h2>
            <ul className="list-disc space-y-1 ps-5">
              <li>
                بيانات العرض نفسه: العنوان والسعر والصورة وتاريخ البداية والانتهاء، ولينك الصفحة اللي
                اتاخد منها، والتاريخ اللي اتسجلت فيه. اللينك والتاريخ ظاهرين على صفحة العرض.
              </li>
              <li>
                بيانات المتاجر: الاسم والعنوان والمنطقة والتليفون والفئة، وبناخدها من المصادر
                المتاحة للعامة زي صفحات المتجر نفسها وأدلة الأنشطة.
              </li>
              <li>
                عدّاد مشاهدات: بنسجل إن صفحة عرض اتفتحت عشان نعرف العروض اللي الناس بتفتحها. العدّاد
                مش بيربط الزيارة باسمك ولا بإيميلك ولا بجهازك، ومش بنحتفظ بعنوان IP.
              </li>
              <li>
                البلاغات: لو بعتت بلاغ، بنحفظ اللي كتبته (الاسم ووسيلة التواصل لو اخترت تكتبهم،
                وسبب البلاغ، والعرض أو النشاط المقصود) عشان نقدر نراجعه ونرد.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold">الحسابات</h2>
            <p>
              الموقع مالوش تسجيل مفتوح للناس. الحسابات موجودة لفريق الموقع بس، وبتتعمل من داخل لوحة
              التحكم. لو دخلت بحساب فريق، بنحفظ جلسة الدخول في كوكيز عشان تفضل داخل؛ مفيش كوكيز
              إعلانات ولا تتبع من مواقع تانية.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">مين بيشوف البيانات</h2>
            <p>
              العروض والبيانات المنشورة ظاهرة لأي زائر. البلاغات وبيانات فريق الموقع مش ظاهرة
              لأي حد غير الفريق. مش بنبيع بيانات ولا بنشاركها مع جهات إعلانية.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">لو نشاطك ظاهر وعايز تعديل أو إزالة</h2>
            <p>
              ابعت من صفحة <Link href="/report" className="text-brand underline">بلّغ عن عرض</Link>{' '}
              واذكر اسم النشاط. بنراجع الطلب ونشيل أو نصحح البيانات.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">مين المسؤول عن الموقع</h2>
            <p>
              الموقع اسمه «عروض الشرقية» وده الاسم اللي بننشر بيه. للتواصل بخصوص الخصوصية أو أي طلب
              يتعلق ببياناتك، استخدم صفحة البلاغات، وهي وسيلة التواصل الرسمية.
            </p>
          </section>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

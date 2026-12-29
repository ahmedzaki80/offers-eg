import Link from 'next/link';
import { SiteFooter } from '@/components/site-footer';

// Served by the worker like every other page: as a prerendered static asset
// these two answered 404 on part of the traffic.
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'شروط الاستخدام | عروض الشرقية',
};

const updated = '٣٠ ديسمبر ٢٠٢٦';

export default function TermsPage() {
  return (
    <main className="min-h-dvh pb-10">
      <div className="mx-auto max-w-3xl px-4 pt-4 md:px-6">
        <Link href="/" className="text-sm text-muted">
          → الرئيسية
        </Link>

        <h1 className="pt-4 text-2xl font-semibold">شروط الاستخدام</h1>
        <p className="pt-1 text-xs text-muted">آخر تحديث: {updated}</p>

        <div className="space-y-5 pt-5 text-[13.5px] leading-8">
          <section>
            <h2 className="text-base font-semibold">استخدام الموقع</h2>
            <p>
              تقدر تتصفح العروض والمتاجر من غير حساب ومن غير فلوس. ممنوع تستخدم الموقع في حاجة تضر
              حد: سحب بيانات بكميات كبيرة، أو انتحال شخصية متجر، أو إرسال بلاغات كاذبة.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">الأسعار والعروض</h2>
            <p>
              كل عرض بننشره جنبه المصدر وتاريخ التسجيل. السعر والتوفر بيتغيروا على المتجر في أي وقت،
              والعرض ممكن يخلص قبل التاريخ المكتوب. قبل ما تروح أو تشتري، اتأكد من المتجر نفسه. إحنا
              مش بنضمن إن العرض لسه شغال، ومش بنتحمل فرق سعر أو عرض اتلغى.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">إحنا مش البايع</h2>
            <p>
              الشراء بيحصل بينك وبين المتجر. أي شكوى عن منتج أو خدمة أو توصيل مكانها المتجر مش
              الموقع.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">الصور والعلامات التجارية</h2>
            <p>
              صورة العرض هي صورة المنتج من صفحة المتجر، ومكتوب تحتها إنها من صفحة المصدر. حقوق
              الصور والعلامات لأصحابها، واستخدامها هنا للتعريف بالعرض. لو إنت صاحب الحق وعايز صورة
              تتشال، ابعت من صفحة{' '}
              <Link href="/report" className="text-brand underline">بلّغ عن عرض</Link> وهنشيلها.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">المتاجر والأنشطة</h2>
            <p>
              بيانات الأنشطة بنجمعها من مصادر متاحة للعامة. وجود النشاط على الموقع مش شراكة ومش
              تزكية مننا. صاحب النشاط يقدر يطلب تصحيح البيانات أو إزالتها من صفحة البلاغات.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">تعديل الشروط</h2>
            <p>
              ممكن نحدّث الشروط، والتاريخ اللي فوق هو تاريخ آخر تحديث. استخدامك للموقع بعد التحديث
              معناه إنك موافق على النسخة الحالية.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold">التواصل</h2>
            <p>
              أي استفسار أو طلب: صفحة{' '}
              <Link href="/report" className="text-brand underline">بلّغ عن عرض</Link>، أو
              [إيميل التواصل]. الموقع بيتشغل بواسطة [اسم الشركة أو الاسم التجاري].
            </p>
          </section>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

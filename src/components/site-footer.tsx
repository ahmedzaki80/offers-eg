import Link from 'next/link';

/** The footer every public page shares: who runs the site, and how to reach it. */
export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-3xl px-4 pb-8 md:px-6">
      <div className="rounded-3xl border border-line bg-sand/60 p-4 text-[11px] leading-6 text-muted">
        <p>
          عروض الشرقية · كل عرض منشور جنبه مصدره، وكل متجر له صفحة بفروعه. إحنا بنجمع العروض
          والأسعار اللي المتاجر بتعلنها، ومش بنبيع حاجة بنفسنا.
        </p>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-[11px]">
          <Link href="/privacy" className="hover:text-ink">
            سياسة الخصوصية
          </Link>
          <Link href="/terms" className="hover:text-ink">
            شروط الاستخدام
          </Link>
          <Link href="/report" className="hover:text-ink">
            بلّغ عن عرض
          </Link>
          <Link href="/brands" className="hover:text-ink">
            المتاجر
          </Link>
        </nav>
      </div>
    </footer>
  );
}

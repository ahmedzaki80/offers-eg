import io

p = 'src/app/offers/[id]/page.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace(
    "import { formatDate, formatPercent, formatPrice } from '@/lib/format';",
    "import { formatDate, formatPercent, formatPrice } from '@/lib/format';\nimport { toggleFavorite } from './actions';",
)
s = s.replace(
    "        {offer.source_url ? (",
    """        <form action={toggleFavorite}>
          <input type="hidden" name="offer_id" value={offer.id} />
          <button type="submit" className="rounded-full border border-line px-4 py-2 text-sm">
            احفظ العرض
          </button>
        </form>

        {offer.source_url ? (""",
)
io.open(p, 'w', encoding='utf-8').write(s)

p = 'src/app/page.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace(
    """          <p className="text-sm leading-7 text-muted">
            كل عروض المتاجر والمطاعم في محافظتك، محدّثة أسبوعيًا، وكل عرض جنبه مصدره.
          </p>""",
    """          <p className="text-sm leading-7 text-muted">
            كل عروض المتاجر والمطاعم في محافظتك، محدّثة أسبوعيًا، وكل عرض جنبه مصدره.
          </p>
          <div className="flex gap-3 text-sm">
            <Link href="/favorites" className="text-muted underline">
              المفضلة
            </Link>
            <Link href="/admin/offers" className="text-muted underline">
              إدخال العروض
            </Link>
          </div>""",
)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')

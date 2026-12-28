import io

p = 'src/app/page.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("import { getHome, usingPreviewData, type OfferCard } from '@/lib/data';",
              "import { getHome, usingPreviewData, type OfferCard } from '@/lib/data';\nimport { formatPercent, formatPrice } from '@/lib/format';")
s = s.replace("""            <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs font-semibold">
              <span dir="ltr">{Math.round(Number(offer.discount_percent))}%</span>
            </span>""",
"""            <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs font-semibold">
              {formatPercent(offer.discount_percent)}
            </span>""")
s = s.replace("""          {offer.offer_price ? (
            <span dir="ltr" className="whitespace-nowrap text-sm font-semibold">{Number(offer.offer_price)} EGP</span>
          ) : null}
          {offer.original_price ? (
            <span dir="ltr" className="text-xs text-muted line-through">{Number(offer.original_price)}</span>
          ) : null}""",
"""          {offer.offer_price ? (
            <span className="whitespace-nowrap text-sm font-semibold">{formatPrice(offer.offer_price)}</span>
          ) : null}
          {offer.original_price ? (
            <span className="whitespace-nowrap text-xs text-muted line-through">{formatPrice(offer.original_price)}</span>
          ) : null}""")
io.open(p, 'w', encoding='utf-8').write(s)

p = 'src/app/offers/[id]/page.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("import { getOffer, usingPreviewData } from '@/lib/data';",
              "import { getOffer, usingPreviewData } from '@/lib/data';\nimport { formatDate, formatPercent, formatPrice } from '@/lib/format';")
s = s.replace("""              <span className="rounded-full bg-teal/15 px-2 py-0.5 text-sm font-semibold">
                خصم <span dir="ltr">{Math.round(Number(offer.discount_percent))}%</span>
              </span>""",
"""              <span className="rounded-full bg-teal/15 px-2 py-0.5 text-sm font-semibold">
                خصم {formatPercent(offer.discount_percent)}
              </span>""")
s = s.replace("""            {offer.offer_price ? (
              <span dir="ltr" className="whitespace-nowrap text-lg font-semibold">{Number(offer.offer_price)} EGP</span>
            ) : null}
            {offer.original_price ? (
              <span dir="ltr" className="text-sm text-muted line-through">{Number(offer.original_price)} EGP</span>
            ) : null}""",
"""            {offer.offer_price ? (
              <span className="whitespace-nowrap text-lg font-semibold">{formatPrice(offer.offer_price)}</span>
            ) : null}
            {offer.original_price ? (
              <span className="whitespace-nowrap text-sm text-muted line-through">{formatPrice(offer.original_price)}</span>
            ) : null}""")
s = s.replace("<dd>{offer.starts_at}</dd>", "<dd>{formatDate(offer.starts_at)}</dd>")
s = s.replace("<dd>{offer.ends_at}</dd>", "<dd>{formatDate(offer.ends_at)}</dd>")
io.open(p, 'w', encoding='utf-8').write(s)

p = 'src/app/search/page.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("import { usingPreviewData } from '@/lib/data';",
              "import { usingPreviewData } from '@/lib/data';\nimport { formatPercent, formatPrice } from '@/lib/format';")
s = s.replace("""                    <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs font-semibold">
                      <span dir="ltr">{Math.round(Number(offer.discount_percent))}%</span>
                    </span>""",
"""                    <span className="rounded-full bg-teal/15 px-2 py-0.5 text-xs font-semibold">
                      {formatPercent(offer.discount_percent)}
                    </span>""")
s = s.replace("""                  {offer.offer_price ? (
                    <span dir="ltr" className="whitespace-nowrap text-sm font-semibold">
                      {Number(offer.offer_price)} EGP
                    </span>
                  ) : null}""",
"""                  {offer.offer_price ? (
                    <span className="whitespace-nowrap text-sm font-semibold">
                      {formatPrice(offer.offer_price)}
                    </span>
                  ) : null}""")
io.open(p, 'w', encoding='utf-8').write(s)
print('formatting applied')

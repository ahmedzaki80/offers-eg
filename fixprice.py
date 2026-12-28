import io

for p in ['src/app/page.tsx', 'src/app/offers/[id]/page.tsx']:
    s = io.open(p, encoding='utf-8').read()
    s = s.replace(
        '<span className="text-sm font-semibold">{Number(offer.offer_price)} ج.م</span>',
        '<span dir="ltr" className="text-sm font-semibold">{Number(offer.offer_price)} EGP</span>',
    )
    s = s.replace(
        '<span className="text-lg font-semibold">{Number(offer.offer_price)} ج.م</span>',
        '<span dir="ltr" className="text-lg font-semibold">{Number(offer.offer_price)} EGP</span>',
    )
    s = s.replace(
        '<span className="text-xs text-muted line-through">{Number(offer.original_price)}</span>',
        '<span dir="ltr" className="text-xs text-muted line-through">{Number(offer.original_price)}</span>',
    )
    s = s.replace(
        '<span className="text-sm text-muted line-through">{Number(offer.original_price)} ج.م</span>',
        '<span dir="ltr" className="text-sm text-muted line-through">{Number(offer.original_price)} EGP</span>',
    )
    io.open(p, 'w', encoding='utf-8').write(s)
print('ok')

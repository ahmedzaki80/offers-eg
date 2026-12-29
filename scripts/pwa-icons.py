"""Build the installable app's icons from the site's own mark.

The mark is the one the site already carries: a price tag on the teal field,
with a percent inside it. Colours come from tailwind.config.ts, so the icon and
the app are the same object.

    python3 scripts/pwa-icons.py
"""

import os

from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "icons")

TEAL_TOP = (15, 107, 88)     # #0f6b58  brand
TEAL_BOTTOM = (10, 74, 61)   # #0a4a3d  brand-deep
SAND = (247, 242, 234)       # #f7f2ea  sand
INK = (29, 26, 23)           # #1d1a17  ink

S = 4  # supersample factor


def gradient(size):
    img = Image.new("RGB", (size, size), TEAL_TOP)
    draw = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        draw.line(
            [(0, y), (size, y)],
            fill=tuple(round(TEAL_TOP[i] + (TEAL_BOTTOM[i] - TEAL_TOP[i]) * t) for i in range(3)),
        )
    return img


def build(px, tag_side=0.50, rounded=True, radius=0.22, hole=True):
    w = px * S
    grad = gradient(w).convert("RGBA")

    base = Image.new("RGBA", (w, w), (0, 0, 0, 0))
    shape = Image.new("L", (w, w), 0)
    sd = ImageDraw.Draw(shape)
    if rounded:
        sd.rounded_rectangle([0, 0, w - 1, w - 1], radius=int(w * radius), fill=255)
    else:
        sd.rectangle([0, 0, w - 1, w - 1], fill=255)
    base.paste(grad, (0, 0), shape)

    # the tag: a rounded square turned 45 degrees
    side = int(w * tag_side)
    tag = Image.new("L", (side, side), 0)
    ImageDraw.Draw(tag).rounded_rectangle([0, 0, side - 1, side - 1], radius=int(side * 0.24), fill=255)
    tag = tag.rotate(45, resample=Image.BICUBIC, expand=True)
    base.paste(Image.new("RGBA", tag.size, SAND + (255,)), ((w - tag.width) // 2, (w - tag.height) // 2), tag)

    half_diag = side * 0.7071

    if hole:
        r = int(side * 0.058)
        hx = w / 2
        hy = w / 2 - half_diag + side * 0.185
        hole_mask = Image.new("L", (w, w), 0)
        ImageDraw.Draw(hole_mask).ellipse([hx - r, hy - r, hx + r, hy + r], fill=255)
        base.paste(grad, (0, 0), hole_mask)

    # the percent, upright, sitting in the body of the tag
    d = ImageDraw.Draw(base)
    cx, cy = w / 2, w / 2 + side * 0.055
    dot = side * 0.075
    gap_x, gap_y = side * 0.165, side * 0.175
    stroke = max(1, int(side * 0.088))
    for sx, sy in ((-1, -1), (1, 1)):
        d.ellipse(
            [cx + sx * gap_x - dot, cy + sy * gap_y - dot, cx + sx * gap_x + dot, cy + sy * gap_y + dot],
            fill=INK,
        )
    d.line(
        [(cx + gap_x * 1.02, cy - gap_y * 1.02), (cx - gap_x * 1.02, cy + gap_y * 1.02)],
        fill=INK,
        width=stroke,
    )
    for end in ((cx + gap_x * 1.02, cy - gap_y * 1.02), (cx - gap_x * 1.02, cy + gap_y * 1.02)):
        d.ellipse([end[0] - stroke / 2, end[1] - stroke / 2, end[0] + stroke / 2, end[1] + stroke / 2], fill=INK)

    return base.resize((px, px), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = [
        ("icon-192.png", 192, dict(tag_side=0.50, rounded=True)),
        ("icon-512.png", 512, dict(tag_side=0.50, rounded=True)),
        ("icon-maskable-512.png", 512, dict(tag_side=0.42, rounded=False)),
        ("apple-touch-icon.png", 180, dict(tag_side=0.54, rounded=False)),
        ("favicon-32.png", 32, dict(tag_side=0.60, rounded=True, hole=False)),
    ]
    for name, px, kwargs in jobs:
        build(px, **kwargs).save(os.path.join(OUT, name))
        print("wrote", os.path.join(OUT, name))

    preview = build(512, tag_side=0.50, rounded=True)
    sheet = Image.new("RGBA", (512 + 192 + 180 + 40, 512), (255, 253, 249, 255))
    sheet.alpha_composite(preview, (0, 0))
    sheet.alpha_composite(build(192, tag_side=0.50), (532, 0))
    sheet.alpha_composite(build(180, tag_side=0.54, rounded=False), (744, 0))
    sheet.save("/downloads/pwa-icon-preview.png")
    print("wrote /downloads/pwa-icon-preview.png")


if __name__ == "__main__":
    main()

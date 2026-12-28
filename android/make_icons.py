import os
from PIL import Image, ImageDraw, ImageFont

BASE = "/workspace/offers-eg/android/app/src/main/res"
TEAL = (115, 168, 154, 255)
SAND = (244, 239, 236, 255)
INK = (37, 31, 33, 255)

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def tag_shape(size, inset):
    """A price tag: rounded square rotated 45 degrees with one corner cut."""
    return None  # replaced by draw_tag below


def draw_tag(draw, box, radius, fill, outline=None, width=0):
    x0, y0, x1, y1 = box
    draw.rounded_rectangle([x0, y0, x1, y1], radius=radius, fill=fill, outline=outline, width=width)


def make_icon(px, round_icon=False, adaptive_foreground=False):
    """Teal field, sand price tag, ink percent sign."""
    img = Image.new("RGBA", (px, px), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # background
    if adaptive_foreground:
        # the launcher supplies the background colour; keep the middle 66% safe
        pass
    elif round_icon:
        d.ellipse([0, 0, px - 1, px - 1], fill=TEAL)
    else:
        d.rounded_rectangle([0, 0, px - 1, px - 1], radius=int(px * 0.22), fill=TEAL)

    # tag body, rotated 45 degrees, kept inside the safe zone for adaptive icons
    scale = 0.40 if adaptive_foreground else 0.33
    half = px * scale
    cx = cy = px / 2.0
    # a square rotated 45 degrees = a diamond; round its corners by drawing a
    # rotated rounded square through a mask
    box_side = int(half * 1.35)
    tag = Image.new("RGBA", (box_side, box_side), (0, 0, 0, 0))
    td = ImageDraw.Draw(tag)
    td.rounded_rectangle(
        [0, 0, box_side - 1, box_side - 1],
        radius=int(box_side * 0.18),
        fill=SAND,
    )
    tag = tag.rotate(45, resample=Image.BICUBIC, expand=True)
    img.alpha_composite(tag, (int(cx - tag.width / 2), int(cy - tag.height / 2)))

    # the hole in the tag
    hole_r = max(2, int(px * 0.035))
    hole_x = int(cx + half * 0.62)
    hole_y = int(cy - half * 0.62)
    d.ellipse([hole_x - hole_r, hole_y - hole_r, hole_x + hole_r, hole_y + hole_r], fill=TEAL)

    # percent sign in the middle of the tag
    font_size = int(px * (0.30 if not adaptive_foreground else 0.26))
    font = ImageFont.truetype(FONT, font_size)
    text = "%"
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    d.text((cx - tw / 2 - bbox[0], cy - th / 2 - bbox[1]), text, font=font, fill=INK)

    return img


densities = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
for name, px in densities.items():
    folder = os.path.join(BASE, f"mipmap-{name}")
    os.makedirs(folder, exist_ok=True)
    make_icon(px).save(os.path.join(folder, "ic_launcher.png"))
    make_icon(px, round_icon=True).save(os.path.join(folder, "ic_launcher_round.png"))

drawable = os.path.join(BASE, "drawable")
os.makedirs(drawable, exist_ok=True)
make_icon(432, adaptive_foreground=True).save(os.path.join(drawable, "ic_launcher_foreground.png"))

# a preview at a phone-friendly size for the report
make_icon(512).save("/downloads/offers-icon-preview.png")
print("icons written")

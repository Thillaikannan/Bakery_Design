"""
Enhances the uploaded Krish Bakery box photo and seamlessly extends ONLY the flower
petal bed horizontally into a crisp 2048x1152 (16:9) full-bleed background with
zero duplicated box corners and zero vertical seams.
"""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

SRC = Path(r"d:\UI_Design\public\assets\krish-box-hero.jpg")
OUT = Path(r"d:\UI_Design\public\assets\krish-box-hero-hq.jpg")

TARGET_W, TARGET_H = 2048, 1152


def make_horizontal_feather_mask(width: int, height: int, feather_l: int, feather_r: int) -> Image.Image:
    mask = Image.new("L", (width, height), 255)
    px = mask.load()
    for x in range(width):
        a = 255
        if x < feather_l:
            t = x / feather_l
            a = int(255 * (t * t * (3 - 2 * t)))
        elif x >= width - feather_r:
            t = (width - 1 - x) / feather_r
            a = int(255 * (t * t * (3 - 2 * t)))
        if a < 255:
            for y in range(height):
                px[x, y] = a
    return mask


def build_petal_wall(up: Image.Image) -> Image.Image:
    """Constructs a full 2048x1152 background made purely of marigold & rose petals."""
    w, h = up.size
    # Pure petal regions (zero box pixels):
    # - Top marigold/green bed: y 0..240, x 0..560
    # - Leftmost edge: x 0..120, y 0..h
    # - Bottom rose/marigold bed: y 880..h, x 0..w
    top_petals = up.crop((0, 0, 560, 240))
    left_edge = up.crop((0, 0, 125, h))
    bottom_petals = up.crop((0, 880, w, h))

    wall = Image.new("RGB", (TARGET_W, TARGET_H))

    # Fill upper/middle area with soft vertical-mirrored marigold & rose petal tiles
    upper_tile = Image.new("RGB", (560, 720))
    upper_tile.paste(top_petals, (0, 0))
    upper_tile.paste(top_petals.transpose(Image.Transpose.FLIP_TOP_BOTTOM), (0, 240))
    upper_tile.paste(top_petals, (0, 480))

    for col_idx, x in enumerate(range(0, TARGET_W, 560)):
        tile = upper_tile.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if col_idx % 2 == 1 else upper_tile
        wall.paste(tile, (x, 0))

    # Blend in the rich left-edge petal gradient strip across both outer side margins
    for x in range(0, 540, 125):
        strip = left_edge.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if (x // 125) % 2 == 0 else left_edge
        wall.paste(strip, (x, 0))
    for x in range(TARGET_W - 540, TARGET_W, 125):
        strip = left_edge if ((x // 125) % 2 == 0) else left_edge.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        wall.paste(strip, (x, 0))

    # Fill bottom rose-petal foreground seamlessly across entire width
    bot_h = bottom_petals.height
    for col_idx, x in enumerate(range(0, TARGET_W, w)):
        b_tile = bottom_petals.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if col_idx % 2 == 1 else bottom_petals
        wall.paste(b_tile, (x, TARGET_H - bot_h))

    # Soft natural lens blur on side flower bed so it blends organically with shallow DOF
    wall = wall.filter(ImageFilter.GaussianBlur(8))
    return wall


def main() -> None:
    orig = Image.open(SRC).convert("RGB")
    src_w, src_h = orig.size
    scale_h = TARGET_H
    scale_w = int(round(src_w * (scale_h / src_h)))

    # High-quality 1.13x upscale + gentle JPEG deblock + crisp edge sharpening
    up = orig.resize((scale_w, scale_h), Image.Resampling.LANCZOS)
    smooth = up.filter(ImageFilter.GaussianBlur(0.75))
    up = Image.blend(up, smooth, 0.12)
    up = up.filter(ImageFilter.UnsharpMask(radius=1.5, percent=160, threshold=3))
    up = ImageEnhance.Contrast(up).enhance(1.08)
    up = ImageEnhance.Color(up).enhance(1.08)
    up = ImageEnhance.Sharpness(up).enhance(1.2)

    wall = build_petal_wall(up)

    # Composite the crisp center Krish Bakery box onto the full petal wall using smooth alpha
    center_x = (TARGET_W - scale_w) // 2
    padded_center = wall.copy()
    padded_center.paste(up, (center_x, 0))

    full_mask = Image.new("L", (TARGET_W, TARGET_H), 0)
    center_mask = make_horizontal_feather_mask(scale_w, TARGET_H, 105, 28)
    full_mask.paste(center_mask, (center_x, 0))

    result = Image.composite(padded_center, wall, full_mask)
    result.save(OUT, "JPEG", quality=95, subsampling=0, optimize=True)
    print(f"Saved seamless 16:9 HQ hero: {OUT} ({result.size})")


if __name__ == "__main__":
    main()

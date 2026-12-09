"""
Generates a crisp, unblurred 2048x1152 (16:9) full-bleed background from the
user's edited Krish Bakery box photo, preserving 100% of the original sharpness.
"""
from pathlib import Path
from PIL import Image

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


def build_crisp_petal_wall(up: Image.Image) -> Image.Image:
    """Constructs a crisp 2048x1152 unblurred marigold & rose petal bed."""
    w, h = up.size
    top_petals = up.crop((0, 0, 560, 240))
    left_edge = up.crop((0, 0, 125, h))
    bottom_petals = up.crop((0, 880, w, h))

    wall = Image.new("RGB", (TARGET_W, TARGET_H))

    upper_tile = Image.new("RGB", (560, 720))
    upper_tile.paste(top_petals, (0, 0))
    upper_tile.paste(top_petals.transpose(Image.Transpose.FLIP_TOP_BOTTOM), (0, 240))
    upper_tile.paste(top_petals, (0, 480))

    for col_idx, x in enumerate(range(0, TARGET_W, 560)):
        tile = upper_tile.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if col_idx % 2 == 1 else upper_tile
        wall.paste(tile, (x, 0))

    for x in range(0, 540, 125):
        strip = left_edge.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if (x // 125) % 2 == 0 else left_edge
        wall.paste(strip, (x, 0))
    for x in range(TARGET_W - 540, TARGET_W, 125):
        strip = left_edge if ((x // 125) % 2 == 0) else left_edge.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        wall.paste(strip, (x, 0))

    bot_h = bottom_petals.height
    bot_band = Image.new("RGB", (TARGET_W, bot_h))
    for col_idx, x in enumerate(range(0, TARGET_W, w)):
        b_tile = bottom_petals.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if col_idx % 2 == 1 else bottom_petals
        bot_band.paste(b_tile, (x, 0))
    bot_mask = Image.new("L", (TARGET_W, bot_h), 255)
    bm_px = bot_mask.load()
    fade_h = 64
    for y in range(fade_h):
        a = int(255 * (y / fade_h))
        for x in range(TARGET_W):
            bm_px[x, y] = a
    wall.paste(bot_band, (0, TARGET_H - bot_h), bot_mask)

    return wall


def main() -> None:
    orig = Image.open(SRC).convert("RGB")
    src_w, src_h = orig.size
    scale_h = TARGET_H
    scale_w = int(round(src_w * (scale_h / src_h)))

    # Pure LANCZOS resize with zero blur so all box & petal details stay razor-sharp
    up = orig.resize((scale_w, scale_h), Image.Resampling.LANCZOS)
    wall = build_crisp_petal_wall(up)

    center_x = (TARGET_W - scale_w) // 2
    padded_center = wall.copy()
    padded_center.paste(up, (center_x, 0))

    full_mask = Image.new("L", (TARGET_W, TARGET_H), 0)
    center_mask = make_horizontal_feather_mask(scale_w, TARGET_H, 80, 24)
    full_mask.paste(center_mask, (center_x, 0))

    result = Image.composite(padded_center, wall, full_mask)
    result.save(OUT, "JPEG", quality=95, subsampling=0, optimize=True)
    print(f"Saved crisp unblurred 16:9 hero: {OUT} ({result.size})")


if __name__ == "__main__":
    main()

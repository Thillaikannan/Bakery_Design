"""
Perspective-rectifies the Krish Bakery box top lid and golden embossed side panel
from public/assets/krish-box-hero.jpg and exports a clean marigold & rose petal
backdrop for the 3D WebGL opening-box Hero reveal.
"""
from pathlib import Path
from PIL import Image

SRC = Path(r"d:\UI_Design\public\assets\krish-box-hero.jpg")
ASSETS = Path(r"d:\UI_Design\public\assets")


def find_perspective_coeffs(dst_pts: list[tuple[float, float]], src_pts: list[tuple[float, float]]) -> list[float]:
    """Solves 8x8 linear system mapping dst (x, y) -> src (X, Y) for PIL PERSPECTIVE."""
    matrix = []
    rhs = []
    for (dx, dy), (sx, sy) in zip(dst_pts, src_pts):
        matrix.append([dx, dy, 1, 0, 0, 0, -sx * dx, -sx * dy])
        rhs.append(sx)
        matrix.append([0, 0, 0, dx, dy, 1, -sy * dx, -sy * dy])
        rhs.append(sy)

    # Gaussian elimination with partial pivoting
    n = 8
    aug = [row[:] + [val] for row, val in zip(matrix, rhs)]
    for col in range(n):
        piv = max(range(col, n), key=lambda r: abs(aug[r][col]))
        aug[col], aug[piv] = aug[piv], aug[col]
        div = aug[col][col]
        for j in range(col, n + 1):
            aug[col][j] /= div
        for r in range(n):
            if r != col and aug[r][col] != 0:
                factor = aug[r][col]
                for j in range(col, n + 1):
                    aug[r][j] -= factor * aug[col][j]
    return [aug[i][n] for i in range(n)]


def main() -> None:
    im = Image.open(SRC).convert("RGB")

    # 1. Purple/Magenta Lid (1024x1024)
    lid_w, lid_h = 1024, 1024
    # Inset slightly (~6px) inward from edges to avoid any petal bleed on the border
    lid_src = [
        (164, 234),  # back-left
        (648, 66),   # back-right
        (968, 336),  # front-right
        (488, 542),  # front-left
    ]
    lid_dst = [(0, 0), (lid_w, 0), (lid_w, lid_h), (0, lid_h)]
    coeffs_lid = find_perspective_coeffs(lid_dst, lid_src)
    lid_img = im.transform((lid_w, lid_h), Image.Transform.PERSPECTIVE, coeffs_lid, Image.Resampling.BICUBIC)
    lid_img.save(ASSETS / "krish-lid-texture.jpg", "JPEG", quality=94, optimize=True)

    # 2. Golden Embossed Side Wall (1024x440)
    side_w, side_h = 1024, 440
    side_src = [
        (492, 558),  # top-left
        (966, 350),  # top-right
        (896, 534),  # bottom-right
        (438, 756),  # bottom-left
    ]
    side_dst = [(0, 0), (side_w, 0), (side_w, side_h), (0, side_h)]
    coeffs_side = find_perspective_coeffs(side_dst, side_src)
    side_img = im.transform((side_w, side_h), Image.Transform.PERSPECTIVE, coeffs_side, Image.Resampling.BICUBIC)
    side_img.save(ASSETS / "krish-side-texture.jpg", "JPEG", quality=94, optimize=True)

    # 3. Clean 2048x1152 Marigold & Rose Petal Bed (zero box pixels)
    up = im.resize((1161, 1152), Image.Resampling.LANCZOS)
    petals = Image.new("RGB", (2048, 1152))
    # Leftmost strip (x: 0..125) is 100% pure marigold + rose petals top-to-bottom
    pure_strip = up.crop((0, 0, 125, 1152))
    for idx, x in enumerate(range(0, 2048, 125)):
        s = pure_strip.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if idx % 2 == 1 else pure_strip
        petals.paste(s, (x, 0))
    # Overlay crisp full-width bottom rose-petal foreground with soft vertical fade
    bot = up.crop((0, 880, 1161, 1152))
    bot_band = Image.new("RGB", (2048, bot.height))
    for idx, x in enumerate(range(0, 2048, 1161)):
        b = bot.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if idx % 2 == 1 else bot
        bot_band.paste(b, (x, 0))
    bot_mask = Image.new("L", (2048, bot.height), 255)
    bm_px = bot_mask.load()
    for y in range(64):
        a = int(255 * (y / 64))
        for x in range(2048):
            bm_px[x, y] = a
    petals.paste(bot_band, (0, 1152 - bot.height), bot_mask)
    petals.save(ASSETS / "krish-petals-bg.jpg", "JPEG", quality=92, optimize=True)
    print("Extracted lid, side, and petal textures.")


if __name__ == "__main__":
    main()

"""
Generates a clean studio-shaded Krish Bakery keepsake tin cutout and minimalist
scroll-scrubbed WebP sequence backdrops (ready to be replaced by Higgsfield AI exports).
"""
from pathlib import Path
import math
from PIL import Image, ImageChops, ImageDraw, ImageFilter

PUBLIC_ASSETS = Path(r"d:\UI_Design\public\assets")
FRAME_W, FRAME_H = 1280, 720
FRAME_COUNT = 48


def render_studio_tin_cutout(out_path: Path) -> None:
    """Renders a sleek cylindrical matte-espresso & brushed-gold bakery tin cutout."""
    w, h = 600, 800
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Tin geometry centered cleanly inside 3:4 frame
    left, right = 135, 465
    top_lid, body_top, body_bottom = 130, 218, 695
    tin_w = right - left

    # Body: cylindrical matte-espresso horizontal gradient
    for x in range(left, right):
        u = (x - left) / tin_w  # 0..1 across cylinder
        # Specular rim + soft cylindrical diffuse light from left-front
        rim_l = math.exp(-((u - 0.08) ** 2) / 0.0025) * 42
        key_l = math.exp(-((u - 0.28) ** 2) / 0.035) * 32
        rim_r = math.exp(-((u - 0.93) ** 2) / 0.002) * 28
        base = 18
        r = int(min(255, base + rim_l * 1.15 + key_l * 1.1 + rim_r * 1.15))
        g = int(min(255, (base - 4) + rim_l * 0.95 + key_l * 0.92 + rim_r * 0.95))
        b = int(min(255, (base - 7) + rim_l * 0.78 + key_l * 0.78 + rim_r * 0.78))
        draw.line([(x, body_top), (x, body_bottom)], fill=(r, g, b, 255))

    # Rounded bottom base ellipse
    draw.pieslice((left, body_bottom - 28, right, body_bottom + 28), 0, 180, fill=(16, 12, 9, 255))
    draw.arc((left, body_bottom - 28, right, body_bottom + 28), 8, 172, fill=(140, 108, 72, 110), width=2)

    # Brushed champagne-gold lid collar
    for x in range(left - 4, right + 4):
        u = (x - (left - 4)) / (tin_w + 8)
        spec = math.exp(-((u - 0.26) ** 2) / 0.018) * 75
        rim = math.exp(-((u - 0.06) ** 2) / 0.002) * 55 + math.exp(-((u - 0.94) ** 2) / 0.002) * 45
        r = int(min(255, 138 + spec + rim))
        g = int(min(255, 102 + spec * 0.85 + rim * 0.85))
        b = int(min(255, 58 + spec * 0.62 + rim * 0.62))
        draw.line([(x, top_lid + 14), (x, body_top)], fill=(r, g, b, 255))

    # Top lid ellipse bevel
    draw.ellipse((left - 4, top_lid - 12, right + 4, top_lid + 34), fill=(172, 130, 78, 255))
    draw.ellipse((left + 6, top_lid - 6, right - 6, top_lid + 26), fill=(128, 94, 54, 255))
    draw.arc((left - 4, top_lid - 12, right + 4, top_lid + 34), 0, 360, fill=(238, 200, 146, 175), width=2)

    # Subtle seam shadow under gold lid
    draw.line([(left, body_top + 1), (right, body_top + 1)], fill=(6, 4, 3, 210), width=3)

    img = img.filter(ImageFilter.GaussianBlur(0.4))
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "PNG", optimize=True)
    print(f"Saved studio tin cutout: {out_path} ({img.size})")


def make_lowres_glow(center: tuple[float, float], radius: float, color: tuple[int, int, int], intensity: float) -> Image.Image:
    # Render glow at 1/4 resolution for rapid smooth gradients
    sw, sh = FRAME_W // 4, FRAME_H // 4
    layer = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    cx, cy = int(sw * center[0]), int(sh * center[1])
    sr = radius / 4.0
    for i in range(16, 0, -1):
        frac = i / 16.0
        r = int(sr * frac)
        alpha = int(255 * intensity * ((1.0 - frac) ** 2.2))
        if alpha > 0 and r > 0:
            draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(color[0], color[1], color[2], alpha))
    layer = layer.filter(ImageFilter.GaussianBlur(8))
    return layer.resize((FRAME_W, FRAME_H), Image.Resampling.BILINEAR)


def draw_particles(t: float, mode: str) -> Image.Image:
    layer = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    count = 36 if mode == "hero" else 24
    for i in range(count):
        phi = (i * 1.6180339) % 1.0
        psi = (i * 2.7182818) % 1.0
        if mode == "hero":
            px = (0.10 + 0.80 * phi + 0.03 * math.sin(t * math.pi * 2 + i)) * FRAME_W
            py = (0.88 - ((psi + t * 0.28) % 0.88)) * FRAME_H
            rad = 1.2 + (i % 3) * 0.7
            alpha = int(95 * math.sin(math.pi * ((psi + t * 0.28) % 1.0)))
            col = (246, 240, 228) if i % 3 == 0 else (212, 155, 84)
        else:
            px = (0.18 + 0.64 * phi + 0.02 * math.sin(t * math.pi + i)) * FRAME_W
            py = (0.15 + ((psi + t * 0.20) % 0.75)) * FRAME_H
            rad = 1.1 + (i % 3) * 0.65
            alpha = int(68 * math.sin(math.pi * ((psi + t * 0.20) % 1.0)))
            col = (212, 155, 84)
        if alpha > 4:
            draw.ellipse((px - rad, py - rad, px + rad, py + rad), fill=(col[0], col[1], col[2], alpha))
    return layer.filter(ImageFilter.GaussianBlur(0.8))


def render_bakery_sequence(out_dir: Path, mode: str, fallback_out: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    for idx in range(FRAME_COUNT):
        t = idx / (FRAME_COUNT - 1)
        ease = 0.5 - 0.5 * math.cos(math.pi * t)

        canvas = Image.new("RGBA", (FRAME_W, FRAME_H), (18, 13, 10, 255))

        if mode == "hero":
            glow_a = make_lowres_glow((0.50, 0.48 - 0.04 * ease), FRAME_W * (0.34 + 0.12 * ease), (212, 155, 84), 0.28 + 0.16 * ease)
            glow_b = make_lowres_glow((0.50 + 0.06 * math.sin(t * math.pi), 0.72), FRAME_W * 0.42, (166, 104, 46), 0.18 + 0.10 * ease)
        elif mode == "scene2":
            glow_a = make_lowres_glow((0.56, 0.46 + 0.05 * ease), FRAME_W * (0.36 + 0.10 * ease), (218, 162, 92), 0.26 + 0.14 * math.sin(math.pi * ease))
            glow_b = make_lowres_glow((0.35, 0.68), FRAME_W * 0.34, (145, 92, 42), 0.16)
        elif mode == "scene3":
            glow_a = make_lowres_glow((0.38 + 0.08 * ease, 0.44), FRAME_W * 0.38, (212, 155, 84), 0.24 + 0.15 * ease)
            glow_b = make_lowres_glow((0.68, 0.76), FRAME_W * 0.32, (130, 84, 38), 0.16)
        else:  # reveal
            glow_a = make_lowres_glow((0.50, 0.49), FRAME_W * (0.24 + 0.22 * ease), (212, 155, 84), 0.18 + 0.30 * ease)
            glow_b = make_lowres_glow((0.50, 0.88), FRAME_W * 0.38, (165, 114, 58), 0.12 + 0.16 * ease)

        canvas = ImageChops.screen(canvas, glow_a)
        canvas = ImageChops.screen(canvas, glow_b)
        canvas = Image.alpha_composite(canvas, draw_particles(t, mode))

        rgb = canvas.convert("RGB")
        rgb.save(out_dir / f"frame_{idx + 1:03d}.webp", "WEBP", quality=82, method=4)
        if idx == FRAME_COUNT - 1:
            rgb.save(fallback_out, "JPEG", quality=88)

    print(f"Rendered {FRAME_COUNT} bakery frames -> {out_dir}")


def main() -> None:
    PUBLIC_ASSETS.mkdir(parents=True, exist_ok=True)
    # Remove any non-bakery studio packshot leftover
    old_studio = PUBLIC_ASSETS / "product-bottle-studio.jpg"
    if old_studio.exists():
        old_studio.unlink()

    render_studio_tin_cutout(PUBLIC_ASSETS / "product-cutout.png")
    render_bakery_sequence(PUBLIC_ASSETS / "frames" / "hero", "hero", PUBLIC_ASSETS / "hero-keyframe.jpg")
    render_bakery_sequence(PUBLIC_ASSETS / "frames" / "scene2", "scene2", PUBLIC_ASSETS / "scene2-asmr.jpg")
    render_bakery_sequence(PUBLIC_ASSETS / "frames" / "scene3", "scene3", PUBLIC_ASSETS / "scene3-craft.jpg")
    render_bakery_sequence(PUBLIC_ASSETS / "frames" / "reveal", "reveal", PUBLIC_ASSETS / "reveal-backdrop.jpg")


if __name__ == "__main__":
    main()

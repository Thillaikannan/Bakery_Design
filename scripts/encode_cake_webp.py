"""
Encodes raymarched 3D cake PPM frames into 1280x720 WebP sequences with subtle
gold-leaf & cocoa-dust bokeh, then cleans up temporary PPM files.
"""
from pathlib import Path
import math
import shutil
from PIL import Image, ImageDraw, ImageFilter

PPM_ROOT = Path(r"d:\UI_Design\scripts\.cake_ppm")
OUT_ROOT = Path(r"d:\UI_Design\public\assets\frames")
ASSETS_ROOT = Path(r"d:\UI_Design\public\assets")

FRAME_W, FRAME_H = 1280, 720
FRAME_COUNT = 48


def add_gold_dust(img: Image.Image, t: float, mode: str) -> Image.Image:
    rgba = img.convert("RGBA")
    overlay = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    count = 26 if mode == "hero" else 18
    for i in range(count):
        phi = (i * 1.6180339) % 1.0
        psi = (i * 2.7182818) % 1.0
        px = (0.12 + 0.76 * phi + 0.025 * math.sin(t * math.pi * 2 + i)) * FRAME_W
        py = (0.86 - ((psi + t * 0.24) % 0.82)) * FRAME_H
        rad = 1.2 + (i % 3) * 0.65
        alpha = int(78 * math.sin(math.pi * ((psi + t * 0.24) % 1.0)))
        col = (246, 240, 228) if i % 4 == 0 else (212, 155, 84)
        if alpha > 4:
            draw.ellipse((px - rad, py - rad, px + rad, py + rad), fill=(col[0], col[1], col[2], alpha))
    overlay = overlay.filter(ImageFilter.GaussianBlur(0.7))
    return Image.alpha_composite(rgba, overlay).convert("RGB")


def encode_scene(mode: str, fallback_name: str) -> None:
    src_dir = PPM_ROOT / mode
    dst_dir = OUT_ROOT / mode
    dst_dir.mkdir(parents=True, exist_ok=True)
    for idx in range(FRAME_COUNT):
        t = idx / (FRAME_COUNT - 1)
        ppm_file = src_dir / f"frame_{idx + 1:03d}.ppm"
        img = Image.open(ppm_file).resize((FRAME_W, FRAME_H), Image.Resampling.LANCZOS)
        img = add_gold_dust(img, t, mode)
        img.save(dst_dir / f"frame_{idx + 1:03d}.webp", "WEBP", quality=84, method=4)
        if idx == 23:
            img.save(ASSETS_ROOT / fallback_name, "JPEG", quality=90)
    print(f"Encoded {FRAME_COUNT} WebP cake frames -> {dst_dir}")


def main() -> None:
    encode_scene("hero", "hero-keyframe.jpg")
    encode_scene("scene2", "scene2-asmr.jpg")
    encode_scene("scene3", "scene3-craft.jpg")
    if PPM_ROOT.exists():
        shutil.rmtree(PPM_ROOT)


if __name__ == "__main__":
    main()

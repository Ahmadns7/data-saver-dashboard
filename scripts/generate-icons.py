#!/usr/bin/env python3
"""Generate PWA + Android icons/splash (PNGs are not committed via the
text-only snapshot push; run this once after cloning).

Requires Pillow:  pip install Pillow
Usage:            python3 scripts/generate-icons.py
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def draw_icon(size, pad=0):
    im = Image.new("RGB", (size, size), (2, 32, 36))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([pad, pad, size - pad, size - pad], radius=size // 5, fill=(13, 148, 136))
    cx, cy, r = size / 2, size * 0.56, size * 0.20
    d.polygon([(cx, size * 0.20), (cx - r * 0.85, cy), (cx + r * 0.85, cy)], fill=(255, 255, 255))
    d.ellipse([cx - r, cy - r * 0.75, cx + r, cy + r * 1.25], fill=(255, 255, 255))
    d.ellipse([cx - r * 0.45, cy - r * 0.1, cx + r * 0.45, cy + r * 0.8], fill=(13, 148, 136))
    for rr in (0.30, 0.38):
        d.arc([cx - size * rr, size * 0.52 - size * rr, cx + size * rr, size * 0.52 + size * rr],
              start=215, end=325, fill=(153, 246, 228), width=max(4, size // 64))
    return im


def main():
    icons = os.path.join(ROOT, "public", "icons")
    os.makedirs(icons, exist_ok=True)
    draw_icon(192).save(os.path.join(icons, "icon-192.png"))
    base = draw_icon(512)
    base.save(os.path.join(icons, "icon-512.png"))
    draw_icon(512, pad=52).save(os.path.join(icons, "icon-maskable-512.png"))
    draw_icon(180).save(os.path.join(icons, "apple-touch-icon.png"))

    for dens, s in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
        d = os.path.join(ROOT, "android", "app", "src", "main", "res", f"mipmap-{dens}")
        os.makedirs(d, exist_ok=True)
        base.resize((s, s), Image.LANCZOS).save(os.path.join(d, "ic_launcher.png"))
        im = base.resize((s, s), Image.LANCZOS).convert("RGBA")
        mask = Image.new("L", (s, s), 0)
        ImageDraw.Draw(mask).ellipse([0, 0, s, s], fill=255)
        im.putalpha(mask)
        im.save(os.path.join(d, "ic_launcher_round.png"))
        fg = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        dr = ImageDraw.Draw(fg)
        cx, cy, r = s / 2, s * 0.56, s * 0.17
        dr.polygon([(cx, s * 0.24), (cx - r * 0.85, cy), (cx + r * 0.85, cy)], fill=(255, 255, 255, 255))
        dr.ellipse([cx - r, cy - r * 0.75, cx + r, cy + r * 1.25], fill=(255, 255, 255, 255))
        dr.ellipse([cx - r * 0.45, cy - r * 0.1, cx + r * 0.45, cy + r * 0.8], fill=(13, 148, 136, 255))
        fg.save(os.path.join(d, "ic_launcher_foreground.png"))

    res = os.path.join(ROOT, "android", "app", "src", "main", "res")
    splashes = {"drawable": (480, 800)}
    for dens, (w, h) in {"mdpi": (320, 480), "hdpi": (480, 800), "xhdpi": (720, 1280), "xxhdpi": (960, 1600), "xxxhdpi": (1280, 1920)}.items():
        splashes[f"drawable-port-{dens}"] = (w, h)
        splashes[f"drawable-land-{dens}"] = (h, w)
    for folder, (w, h) in splashes.items():
        d = os.path.join(res, folder)
        os.makedirs(d, exist_ok=True)
        im = Image.new("RGB", (w, h), (2, 6, 23))
        icon = base.resize((min(w, h) // 3,) * 2, Image.LANCZOS)
        im.paste(icon, ((w - icon.width) // 2, (h - icon.height) // 2))
        im.save(os.path.join(d, "splash.png"))
    print("icons + splash generated")


if __name__ == "__main__":
    main()

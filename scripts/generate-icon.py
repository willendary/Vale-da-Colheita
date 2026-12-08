#!/usr/bin/env python3
"""Generate the Vale da Colheita icon (v0.1.1) from a 32x32 pixel-art grid.

The design — a farmer with a straw hat, wheat stalks, a pumpkin and the
sun over a green field — is drawn once on a grid and rendered to every
format the app needs, so the SVG and the PNGs can never drift apart:

  public/icon.svg                  (vector, same grid)
  public/pwa-512x512.png           (full-bleed art)
  public/pwa-192x192.png           (downscaled, nearest neighbour)
  public/pwa-maskable-512x512.png  (full-bleed; the farmer fits inside the
                                    central 80% maskable safe zone)
  public/apple-touch-icon.png      (180x180, full-bleed, no transparency)
  public/icon-foreground-512x512.png (art scaled to 66% on transparency,
                                    for the Android adaptive-icon foreground)
  public/icon-background-512x512.png (sky/field background, for the
                                    Android adaptive-icon background)

Run:  python3 scripts/generate-icon.py
"""
from __future__ import annotations

import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
GRID = 32

# Palette
SKY = "#79C7E8"
CLOUD = "#FFFFFF"
SUN = "#FFD93B"
SUN_DARK = "#F5A623"
HILL = "#5EAC46"
FIELD = "#69B84B"
FIELD_DARK = "#5DA844"
STRAW = "#F2C14E"
STRAW_LIGHT = "#F6CD60"
STRAW_DARK = "#D9A441"
BAND = "#8A5A2B"
SKIN = "#F2C29B"
SKIN_SHADOW = "#E0A878"
HAIR = "#7A4A21"
EYE = "#2B2118"
SMILE = "#8A4B2A"
CHEEK = "#F28B7A"
SHIRT = "#4E9A3D"
OVERALLS = "#3A7BD5"
OVERALLS_DARK = "#2F66B0"
STEM = "#3E8E2F"
GRAIN = "#F2C14E"
GRAIN_DARK = "#E8A93C"
PUMPKIN = "#F07F13"
PUMPKIN_DARK = "#D96A0B"
PUMPKIN_LIGHT = "#FFB347"
FLOWER = "#F27AA2"

# The grid: (x, y) -> colour. Drawn back to front.
cells: dict[tuple[int, int], str] = {}


def rect(x: int, y: int, w: int, h: int, colour: str) -> None:
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            cells[(xx, yy)] = colour


def px(x: int, y: int, colour: str) -> None:
    cells[(x, y)] = colour


# --- Background: sky, sun, clouds, hills, field ---------------------------
rect(0, 0, 32, 12, SKY)
rect(0, 10, 32, 2, HILL)
rect(0, 12, 32, 20, FIELD)
for y in (14, 15, 18, 19, 22, 23, 26, 27):
    rect(0, y, 32, 1, FIELD_DARK)

# Sun (top right, inside the maskable safe zone as far as possible)
for yy in range(3, 8):
    for xx in range(22, 27):
        if (xx - 24) ** 2 + (yy - 5) ** 2 <= 5:
            px(xx, yy, SUN)
px(20, 5, SUN_DARK)
px(28, 5, SUN_DARK)
px(24, 1, SUN_DARK)
px(24, 9, SUN_DARK)

# Cloud (top left)
rect(4, 2, 5, 1, CLOUD)
rect(3, 3, 7, 1, CLOUD)

# --- Wheat stalks (behind the farmer) --------------------------------------
# Left stalk
rect(5, 17, 1, 11, STEM)
px(5, 12, GRAIN)
rect(4, 13, 3, 1, GRAIN)
px(4, 14, GRAIN_DARK)
px(6, 14, GRAIN_DARK)
px(5, 14, GRAIN)
px(4, 15, GRAIN)
px(6, 15, GRAIN)
px(5, 15, GRAIN_DARK)
px(5, 16, GRAIN_DARK)
# Left second stalk
rect(7, 19, 1, 9, STEM)
px(7, 16, GRAIN)
px(6, 17, GRAIN_DARK)
px(8, 17, GRAIN_DARK)
px(7, 18, GRAIN)
# Right stalk
rect(26, 17, 1, 11, STEM)
px(26, 12, GRAIN)
rect(25, 13, 3, 1, GRAIN)
px(25, 14, GRAIN_DARK)
px(27, 14, GRAIN_DARK)
px(26, 14, GRAIN)
px(25, 15, GRAIN)
px(27, 15, GRAIN)
px(26, 15, GRAIN_DARK)
px(26, 16, GRAIN_DARK)
# Right second stalk
rect(28, 20, 1, 8, STEM)
px(28, 17, GRAIN)
px(27, 18, GRAIN_DARK)
px(28, 18, GRAIN)

# --- Pumpkin (bottom right) --------------------------------------------------
rect(25, 23, 1, 1, STEM)
rect(24, 24, 4, 1, PUMPKIN)
rect(23, 25, 6, 3, PUMPKIN)
rect(24, 28, 4, 1, PUMPKIN)
rect(24, 25, 1, 3, PUMPKIN_DARK)
rect(27, 25, 1, 3, PUMPKIN_DARK)
px(24, 25, PUMPKIN_LIGHT)

# --- Farmer ------------------------------------------------------------------
# Straw hat: dome, band, wide brim
rect(13, 5, 6, 1, STRAW_LIGHT)
rect(12, 6, 8, 2, STRAW_LIGHT)
rect(12, 8, 8, 1, BAND)
rect(8, 9, 16, 1, STRAW)
rect(8, 10, 16, 1, STRAW_DARK)
# Face
rect(12, 11, 8, 6, SKIN)
px(12, 11, HAIR)
px(19, 11, HAIR)
px(12, 12, HAIR)
px(19, 12, HAIR)
# Eyes
rect(14, 13, 1, 2, EYE)
rect(17, 13, 1, 2, EYE)
# Cheeks + smile
px(12, 15, CHEEK)
px(19, 15, CHEEK)
px(14, 15, SMILE)
px(17, 15, SMILE)
px(15, 16, SMILE)
px(16, 16, SMILE)
# Neck, shirt, overalls
rect(15, 17, 2, 1, SKIN_SHADOW)
rect(10, 17, 12, 2, SHIRT)
rect(13, 17, 1, 2, OVERALLS_DARK)
rect(18, 17, 1, 2, OVERALLS_DARK)
rect(12, 19, 8, 7, OVERALLS)
rect(14, 22, 4, 1, OVERALLS_DARK)
px(13, 19, SUN)
px(18, 19, SUN)
# Arms + hands
rect(10, 19, 2, 4, SHIRT)
rect(20, 19, 2, 4, SHIRT)
rect(10, 23, 2, 2, SKIN)
rect(20, 23, 2, 2, SKIN)

# --- Flower + grass tufts -----------------------------------------------------
px(2, 26, FLOWER)
px(4, 26, FLOWER)
px(3, 26, SUN)
rect(3, 27, 1, 3, STEM)
px(12, 29, STEM)
px(13, 30, STEM)
px(18, 29, STEM)
px(20, 30, STEM)


def render_grid(size: int) -> Image.Image:
    img = Image.new("RGBA", (GRID, GRID), (0, 0, 0, 0))
    pix = img.load()
    assert pix is not None
    for (x, y), colour in cells.items():
        r = int(colour[1:3], 16)
        g = int(colour[3:5], 16)
        b = int(colour[5:7], 16)
        pix[x, y] = (r, g, b, 255)
    return img.resize((size, size), Image.NEAREST)


def write_png(img: Image.Image, name: str) -> None:
    path = os.path.join(PUBLIC, name)
    img.save(path, "PNG")
    print(f"wrote {name} ({img.size[0]}x{img.size[1]})")


def write_svg() -> None:
    lines = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">',
        '  <title>Vale da Colheita</title>',
    ]
    for y in range(GRID):
        x = 0
        while x < GRID:
            colour = cells.get((x, y))
            if colour is None:
                x += 1
                continue
            x2 = x + 1
            while x2 < GRID and cells.get((x2, y)) == colour:
                x2 += 1
            lines.append(
                f'  <rect x="{x}" y="{y}" width="{x2 - x}" height="1" fill="{colour}" />'
            )
            x = x2
    lines.append("</svg>")
    path = os.path.join(PUBLIC, "icon.svg")
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"wrote icon.svg ({len(lines) - 3} rects)")


def main() -> None:
    art512 = render_grid(512)
    write_png(art512, "pwa-512x512.png")
    write_png(art512, "pwa-maskable-512x512.png")
    write_png(render_grid(192), "pwa-192x192.png")
    write_png(render_grid(180), "apple-touch-icon.png")
    write_svg()

    # Adaptive-icon foreground: the art at 66% on transparency, so the
    # whole scene fits inside Android's guaranteed-visible circle.
    fg = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    small = art512.resize((338, 338), Image.NEAREST)
    fg.paste(small, (87, 87), small)
    write_png(fg, "icon-foreground-512x512.png")

    # Adaptive-icon background: sky over field, matching the art's palette.
    bg = Image.new("RGBA", (512, 512), (0, 0, 0, 255))
    bg_pix = bg.load()
    assert bg_pix is not None
    for yy in range(512):
        colour = (121, 199, 232, 255) if yy < 205 else (105, 184, 75, 255)
        for xx in range(512):
            bg_pix[xx, yy] = colour
    write_png(bg, "icon-background-512x512.png")


if __name__ == "__main__":
    main()

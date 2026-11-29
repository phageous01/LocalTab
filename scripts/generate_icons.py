"""Regenerate the checked-in PNG/ICO versions of favicon.svg (requires Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / 'public'
scale = 16
image = Image.new('RGBA', (64 * scale, 64 * scale), (0, 0, 0, 0))
draw = ImageDraw.Draw(image)
draw.rounded_rectangle((0, 0, 64 * scale - 1, 64 * scale - 1), 22 * scale, fill='#203b3a')
for points in (
    [(23, 12), (28, 12), (28, 46), (23, 46)],
    [(36, 20), (41, 20), (41, 52), (36, 52)],
    [(23, 27), (41, 21), (41, 28), (23, 34)],
    [(23, 40), (41, 34), (41, 41), (23, 47)],
):
    draw.polygon([(x * scale, y * scale) for x, y in points], fill='#dff0d9')
image.save(root / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
image.resize((180, 180), Image.Resampling.LANCZOS).save(root / 'apple-touch-icon.png')

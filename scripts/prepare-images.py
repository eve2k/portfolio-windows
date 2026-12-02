"""Run python3 scripts/prepare-images.py with Pillow installed."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / 'public'
wallpapers = root / 'wallpapers'
with Image.open(wallpapers / 'camellya-wallpaper.webp') as image:
    for width in (640, 1024):
        copy = image.copy()
        copy.thumbnail((width, width))
        copy.save(wallpapers / f'wallpaper-{width}.webp', quality=80, method=6)
# Original typography artwork for sharing.
preview = Image.new('RGB', (1200, 630), '#211317')
draw = ImageDraw.Draw(preview)
draw.rounded_rectangle((70, 70, 1130, 560), radius=36, fill='#321f26', outline='#a43d58', width=4)
draw.text((130, 200), 'eve2k', fill='#fff4ef', font_size=90)
draw.text((130, 330), 'Projects / Skills / Contact', fill='#e6bcc7', font_size=34)
preview.save(root / 'images' / 'preview.png', optimize=True)

# Two offset layers of rounded petals give the Camellia a clear silhouette at 32px.
icon = Image.new('RGB', (512, 512), '#321f26')
for bounds, color, offset in (
    ((184, 51, 328, 294), '#ed7897', 0),
    ((199, 135, 313, 280), '#ffacc1', 36),
):
    petal = Image.new('L', icon.size)
    ImageDraw.Draw(petal).ellipse(bounds, fill=255)
    for angle in range(offset, 360, 72):
        icon.paste(color, mask=petal.rotate(angle, resample=Image.Resampling.BICUBIC))
ImageDraw.Draw(icon).ellipse((233, 233, 279, 279), fill='#ffe4a6')
icon.save(root / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
for size in (32, 180, 192, 512):
    icon.resize((size, size), Image.Resampling.LANCZOS).save(root / 'icons' / f'favicon-{size}.png', optimize=True)

"""Run python3 scripts/prepare-images.py with Pillow installed."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / 'public'
wallpapers = root / 'wallpapers'
source = root.parent / 'assets-src' / 'wallpapers' / 'thorn-garden-source.jpg'
with Image.open(source) as image:
    for width in (640, 1024, 1600, 2560):
        height = round(image.height * width / image.width)
        image.resize((width, height), Image.Resampling.LANCZOS).save(
            wallpapers / f'thorn-garden-{width}.webp', quality=80, method=6,
        )
# Original typography artwork for sharing.
preview = Image.new('RGB', (1200, 630), '#211317')
draw = ImageDraw.Draw(preview)
draw.rounded_rectangle((70, 70, 1130, 560), radius=36, fill='#1c0e12', outline='#d8333b', width=4)
draw.text((130, 200), 'eve2k', fill='#f2e8e4', font_size=90)
draw.text((130, 330), 'Projects / Skills / Contact', fill='#a89096', font_size=34)
preview.save(root / 'images' / 'preview.png', optimize=True)

# Two offset contour strokes stay separate at 16px.
icon = Image.new('RGB', (512, 512), '#120a0c')
for bounds, angle in (
    ((69, 112, 443, 400), 17),
    ((153, 168, 353, 329), 27),
):
    contour = Image.new('L', icon.size)
    ImageDraw.Draw(contour).ellipse(bounds, outline=255, width=44)
    icon.paste('#ff5a5f', mask=contour.rotate(angle, resample=Image.Resampling.BICUBIC))
icon.save(root / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
for size in (32, 180, 192, 512):
    icon.resize((size, size), Image.Resampling.LANCZOS).save(root / 'icons' / f'favicon-{size}.png', optimize=True)

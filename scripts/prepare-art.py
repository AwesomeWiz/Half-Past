"""Prepare web assets from supplied originals. Requires Pillow, NumPy and vtracer."""
from pathlib import Path
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image
import vtracer

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'assets'
OUT = ROOT / 'public' / 'art'
OUT.mkdir(parents=True, exist_ok=True)
photos = {'hero': 'hero image', 'exterior': 'Find Us', 'coffee': 'coffee',
          'breakfast': 'breakfast', 'sandwich': 'sandwich', 'pasta': 'pasta',
          'bakery': 'bakery', **{f'space-{i}': f'Our Space {i}' for i in range(1, 4)}}
for name, source in photos.items():
    original = Image.open(SOURCE / (source + '.png'))
    sizes = [640, 1120, original.width] if name in ('hero', 'exterior') else [480, min(1100, original.width)]
    for width in sizes:
        resized = original.resize((width, round(original.height * width / original.width)), Image.Resampling.LANCZOS)
        resized.save(OUT / f'{name}-{width}.webp', quality=85, method=6)

for name, source in [('nets', 'Cream Linework Chinese Fishing Nets'), ('seal', 'Half Past Fort Kochi Coffee Seal')]:
    image = Image.open(SOURCE / (source + '.png'))
    image.thumbnail((960, 720))
    # The ink is single-colour. Clear nearly transparent export residue while retaining antialiasing.
    alpha = image.getchannel('A').point(lambda a: 0 if a < 16 else min(255, round(a / 8) * 8))
    image = Image.new('RGBA', image.size, '#F3EFE6' if name == 'nets' else '#30382B')
    image.putalpha(alpha)
    image.save(OUT / (name + '.webp'), quality=88, method=6)

# Trace the high-resolution ink silhouette, excluding faint export noise in the margins.
ET.register_namespace('', 'http://www.w3.org/2000/svg')
for name, source in [('logo-primary', 'Half Past Fort Kochi Logo'), ('wordmark', 'half-past-cream-wordmark')]:
    alpha = Image.open(SOURCE / (source + '.png')).getchannel('A')
    mask = alpha.point(lambda a: 255 if a >= 128 else 0)
    mask = mask.crop(mask.getbbox())
    ink = mask.point(lambda a: 255 - a).convert('RGB')
    config = vtracer.Config.bw()
    config.corner_threshold = 45
    config.filter_speckle = 6
    svg = config.convert_pixels(ink.convert('RGBA').tobytes(), ink.width, ink.height)
    root = ET.fromstring(svg)
    root.attrib = {'viewBox': f'0 0 {ink.width} {ink.height}'}
    for suffix, fill in [('', '#30382B'), ('-cream', '#F3EFE6')]:
        for path in root:
            path.set('fill', fill)
        ET.ElementTree(root).write(OUT / f'{name}{suffix}.svg', encoding='utf-8')

# Periodic Fourier noise gives continuous edges at every frequency.
rng = np.random.default_rng(1608)
size = 768
fy, fx = np.meshgrid(np.fft.fftfreq(size), np.fft.rfftfreq(size), indexing='ij')
def paper_layer(radius):
    spectrum = np.fft.rfft2(rng.normal(size=(size, size)))
    grain = np.fft.irfft2(spectrum * np.exp(-2 * np.pi**2 * radius**2 * (fx**2 + fy**2)))
    return (grain - grain.mean()) / grain.std()
grain = sum(strength * paper_layer(radius) for radius, strength in [(0.42, 1.4), (1.3, 1.6), (5, 1.45), (25, 1.15), (67, 0.8)])
rgb = np.clip(np.array([245, 242, 236]) + grain[:, :, None], 0, 255).round().astype('uint8')
Image.fromarray(rgb).save(OUT / 'paper.webp', quality=92, method=6)

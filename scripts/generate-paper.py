"""Generate a periodic uncoated-paper tile. Run with NumPy and Pillow."""
from pathlib import Path

import numpy as np
from PIL import Image

tile = 512
rng = np.random.default_rng(1608)
y, x = np.meshgrid(np.fft.fftfreq(tile), np.fft.rfftfreq(tile), indexing="ij")

def fibres(rx, ry, tilt):
    # A rotated elliptical kernel gives fibres a short, irregular lay.
    frequency = np.fft.rfft2(rng.standard_normal((tile, tile)))
    kernel = np.exp(-2 * np.pi**2 * ((rx * x)**2 + (ry * (y + tilt * x))**2))
    field = np.fft.irfft2(frequency * kernel)
    relief = field - 0.52 * np.roll(field, 3, axis=1)
    return (relief - relief.mean()) / relief.std()

grain = 1.48 * fibres(.95, 2.6, .14) + .78 * fibres(.8, 1.7, -.31)
grain += .52 * fibres(2.4, 5.4, .08) + .48 * rng.standard_normal((tile, tile))
tones = np.clip(np.round(grain), -6, 6)
rgb = np.array([243, 239, 230]) + tones[:, :, None]
output = Path(__file__).resolve().parents[1] / "public" / "art" / "paper.webp"
Image.fromarray(rgb.astype("uint8")).save(output, quality=98, method=6)

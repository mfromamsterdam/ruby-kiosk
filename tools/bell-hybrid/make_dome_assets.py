"""
Makes the three image files the hybrid bell (src/features/intro/bell3d/TileSpinner.ts) needs,
from the Intro illustration src/assets/images/intro/bell-base.webp:

  bell-dome-mask.png    where the mirror tiles are in the drawing (not the ring, collar or base)
  bell-dome-light.png   the dome's light (glow, darker edges), very blurred; alpha = where tiles turn
  bell-dome-tiles.webp  the drawing's own tiles, cut out row by row and laid out all the way
                        around (360°), with the front kept as drawn

Only needed again if the illustration changes. Developer tool, not part of the app.
Run:  pip install numpy scipy pillow  &&  python3 tools/bell-hybrid/make_dome_assets.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi, optimize, signal

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'src/assets/images/intro'

# The ball fitted to the drawing's tile seams (image pixels / radians). Keep in sync with TileSpinner.ts.
CX, CY, R, T, SQ = 638.9, 391.3, 382.3, 0.443, 0.936
ROWS, BELOW = 13, 3
DLAT = (np.pi / 2) / ROWS


def load():
    rgba = np.asarray(Image.open(ASSETS / 'bell-base.webp').convert('RGBA'), float) / 255
    return rgba[..., :3], rgba[..., 3]


def dome_mask(rgb, alpha):
    """The tiles: inside the dome's circle, above the gold ring, outside the collar."""
    H, W = alpha.shape
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = (mx - mn) / (mx + 1e-6)
    gold = (sat > 0.42) & (mx > 0.25) & (rgb[..., 0] > rgb[..., 2] + 0.12)
    yy, xx = np.mgrid[0:H, 0:W]
    inside = ((xx - 626) ** 2 + (yy - 392) ** 2) < 370 ** 2
    closed = ndi.binary_closing(gold, structure=np.ones((7, 7)))
    lab, n = ndi.label(closed)
    sizes = ndi.sum(closed, lab, range(1, n + 1))
    big = [i + 1 for i, s in enumerate(sizes) if s > 15000]
    ring_id = big[int(np.argmax([sizes[i - 1] for i in big]))]
    ring, collar = lab == ring_id, np.isin(lab, big) & (lab != ring_id)
    # The ring's top edge, as an ellipse (tiles touching the ring would otherwise bite into it).
    xs, tops = [], []
    for x in range(W):
        col = np.where(ring[:, x])[0]
        if len(col):
            xs.append(x)
            tops.append(col[0])
    xs, tops = np.array(xs, float), np.array(tops, float)
    good = np.abs(tops - ndi.maximum_filter(tops, size=41, mode='nearest')) < 3

    def edge(p, x):
        yc, b, a, cx = p
        return yc + b * np.sqrt(np.clip(1 - ((x - cx) / a) ** 2, 0, None))

    p = optimize.least_squares(lambda p: edge(p, xs[good]) - tops[good], [380, 180, 420, 626], loss='soft_l1').x
    fit = edge(p, np.arange(W))
    fit[np.abs(np.arange(W) - p[3]) >= p[2]] = p[0]
    below = yy >= fit[None, :] - 3
    dome = inside & ~below & ~ndi.binary_dilation(collar, iterations=6) & (alpha > 200 / 255)
    lab, n = ndi.label(dome)
    dome = lab == (np.argmax(ndi.sum(dome, lab, range(1, n + 1))) + 1)
    dome = ndi.binary_erosion(ndi.binary_fill_holes(dome), iterations=2)
    return dome


def light_map(rgb, dome):
    """Very blurred dome light, measured away from the collar's shadow; alpha = where tiles turn."""
    H, W = dome.shape
    yy, xx = np.mgrid[0:H, 0:W]
    collar = (((xx - 633) / 120.0) ** 2 + ((yy - 55) / 60.0) ** 2) < 1
    valid = ndi.binary_erosion(dome, iterations=8) & ~collar
    use = valid.astype(float)
    num = np.stack([ndi.gaussian_filter(rgb[..., c] * use, 48) for c in range(3)], -1)
    den = ndi.gaussian_filter(use, 48)[..., None]
    light = np.clip(np.where(den > 1e-4, num / np.maximum(den, 1e-4), 0), 0, 1)
    spin = ndi.gaussian_filter(ndi.binary_erosion(valid, iterations=2).astype(float), 3)
    return light, spin, valid


def tile_band(rgb, light, valid):
    """The drawing's tiles, row by row, cut at their seams and laid out all the way around."""
    ROW_PX, PX_PER_DEG, FRONT, SCALE = 48, 8, 50, 0.45
    OUT_W, OUT_H = 360 * PX_PER_DEG, (ROWS + BELOW) * ROW_PX
    detail = np.clip(rgb / np.maximum(light, 0.08), 0, 2.2)
    rng = np.random.default_rng(7)
    lons = np.radians(np.arange(-80, 80, 1 / PX_PER_DEG))

    def project(lat, lon):
        d = np.stack([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)])
        return CX + R * d[0], CY - R * (SQ * d[1] * np.cos(T) - d[2] * np.sin(T))

    def sample(arr, x, y):
        if arr.ndim == 2:
            return ndi.map_coordinates(arr, [y, x], order=1, mode='nearest')
        return np.stack([ndi.map_coordinates(arr[..., c], [y, x], order=1, mode='nearest') for c in range(3)], -1)

    out = np.zeros((OUT_H, OUT_W, 3))
    for k in range(-BELOW, ROWS):
        lat0, lat1 = k * DLAT, (k + 1) * DLAT
        lats = lat1 - (np.arange(ROW_PX) + 0.5) / ROW_PX * (lat1 - lat0)
        L, Lo = np.meshgrid(lats, lons, indexing='ij')
        x, y = project(L, Lo)
        strip = sample(detail, x, y)
        col_ok = (sample(valid.astype(float), x, y) > 0.6)[ROW_PX // 4: 3 * ROW_PX // 4].mean(0) > 0.95
        lum = strip[ROW_PX // 4: 3 * ROW_PX // 4].mean(-1).mean(0)
        hp = lum - ndi.uniform_filter1d(lum, 15 * PX_PER_DEG // 2)
        expected = np.degrees(DLAT) / max(np.cos((lat0 + lat1) / 2), 0.2) * PX_PER_DEG
        peaks, _ = signal.find_peaks(hp, distance=int(expected * 0.6), prominence=0.02)
        peaks = [p for p in peaks if col_ok[max(0, p - 2):p + 3].all()]
        tiles = [(a, b) for a, b in zip(peaks[:-1], peaks[1:]) if 0.6 * expected < b - a < 1.6 * expected and col_ok[a:b].all()]
        if len(tiles) < 3:
            continue
        widths = np.array([b - a for a, b in tiles])
        band = np.zeros((ROW_PX, OUT_W, 3))
        centre, src0, keep = OUT_W // 2, int(np.argmin(np.abs(lons))), FRONT * PX_PER_DEG
        left = max([p for p in peaks if p <= src0 - keep] or [peaks[0]])
        right = min([p for p in peaks if p >= src0 + keep] or [peaks[-1]])
        band[:, centre - (src0 - left): centre + (right - src0)] = strip[:, left:right]
        gap = OUT_W - (right - left)
        count = max(1, int(round(gap / np.median(widths))))
        order = rng.permutation(np.resize(np.arange(len(tiles)), count))
        edges = np.linspace(0, gap, count + 1).round().astype(int)
        start = centre + (right - src0)
        for (a, b), e0, e1 in zip([tiles[i] for i in order], edges[:-1], edges[1:]):
            piece = strip[:, a:b]
            xs = np.linspace(0, piece.shape[1] - 1, e1 - e0)
            resampled = np.stack([np.stack([np.interp(xs, np.arange(piece.shape[1]), piece[r, :, c]) for c in range(3)], -1) for r in range(ROW_PX)])
            band[:, (start + np.arange(e0, e1)) % OUT_W] = resampled
        out[(ROWS - 1 - k) * ROW_PX:(ROWS - k) * ROW_PX] = band
    n = OUT_H // ROW_PX
    filled = [r for r in range(n) if out[r * ROW_PX:(r + 1) * ROW_PX].max() > 0]
    for r in range(n):
        if r not in filled:
            f = min(filled, key=lambda f: abs(f - r))
            out[r * ROW_PX:(r + 1) * ROW_PX] = np.roll(out[f * ROW_PX:(f + 1) * ROW_PX], 3 * PX_PER_DEG * (r - f), axis=1)
    return np.clip(out * SCALE, 0, 1)


def main():
    rgb, alpha = load()
    dome = dome_mask(rgb, alpha)
    Image.fromarray((dome * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)).save(ASSETS / 'bell-dome-mask.png', optimize=True)
    light, spin, valid = light_map(rgb, dome)
    rgba = np.concatenate([light, spin[..., None]], -1)
    Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA').resize((634, 487), Image.LANCZOS).save(ASSETS / 'bell-dome-light.png', optimize=True)
    band = tile_band(rgb, light, valid)
    Image.fromarray((band * 255).astype(np.uint8)).save(ASSETS / 'bell-dome-tiles.webp', quality=82, method=6)
    print('done')


if __name__ == '__main__':
    main()

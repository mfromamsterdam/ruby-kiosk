"""
Makes the image files the hybrid bell (src/features/intro/bell3d/TileSpinner.ts) needs,
from the Intro illustration src/assets/images/intro/bell-base.webp:

  bell-dome-masks.png   r: the full dome we draw (also under the collar and the ring)
                        g: the brass laid on top as drawn (collar + stem with their dark outline,
                           the gold ring and everything below it)
  bell-dome-light.png   the dome's light (glow, darker edges) with soft shadows at the collar and ring
  bell-dome-tiles.webp  the drawing's tiles rebuilt straight with even seams, all the way around (360°)

Only needed again if the illustration changes. Developer tool, not part of the app.
Run:  pip install numpy scipy pillow  &&  python3 tools/bell-hybrid/make_dome_assets.py
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi, optimize, signal

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'src/assets/images/intro'

# The ball fitted to the drawing's tile seams (image pixels / radians). Keep in sync with TileSpinner.ts.
CX, CY, R, T, SQ = 638.9, 391.3, 382.3, 0.443, 0.936
ROWS, BELOW = 13, 3                 # tile rows above the equator; rows below it that show above the ring
DLAT = (np.pi / 2) / ROWS
ROW_PX, PX_PER_DEG = 48, 8          # tile band resolution
DETAIL_SCALE = 0.45                 # tiles are stored at 45 % (their light taken out, they can exceed 1)


def load():
    rgba = np.asarray(Image.open(ASSETS / 'bell-base.webp').convert('RGBA'), float) / 255
    return rgba[..., :3], rgba[..., 3]


def parts(rgb, alpha):
    """Gold ring, collar, the ring's top edge and the drawn tiles area."""
    H, W = alpha.shape
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = (mx - mn) / (mx + 1e-6)
    gold = (sat > 0.42) & (mx > 0.25) & (rgb[..., 0] > rgb[..., 2] + 0.12)
    closed = ndi.binary_closing(gold, structure=np.ones((7, 7)))
    lab, n = ndi.label(closed)
    sizes = ndi.sum(closed, lab, range(1, n + 1))
    big = [i + 1 for i, s in enumerate(sizes) if s > 15000]
    ring_id = big[int(np.argmax([sizes[i - 1] for i in big]))]
    ring, collar = lab == ring_id, np.isin(lab, big) & (lab != ring_id)
    # The ring's top edge as an ellipse (tiles touching the ring would otherwise bite into it).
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
    ring_top = edge(p, np.arange(W))
    ring_top[np.abs(np.arange(W) - p[3]) >= p[2]] = p[0]
    yy, xx = np.mgrid[0:H, 0:W]
    # Where the drawing shows tiles we can learn from (away from the collar and the ring).
    inside = ((xx - 626) ** 2 + (yy - 392) ** 2) < 370 ** 2
    tiles = inside & (yy < ring_top[None, :] - 3) & ~ndi.binary_dilation(collar, iterations=6) & (alpha > 0.8)
    lab, n = ndi.label(tiles)
    tiles = lab == (np.argmax(ndi.sum(tiles, lab, range(1, n + 1))) + 1)
    tiles = ndi.binary_erosion(ndi.binary_fill_holes(tiles), iterations=2)
    collar_zone = (((xx - 633) / 120.0) ** 2 + ((yy - 55) / 60.0) ** 2) < 1
    learn = ndi.binary_erosion(tiles, iterations=8) & ~collar_zone
    return ring_top, collar, learn


def masks(rgb, alpha, ring_top, collar):
    """r = full dome we draw, g = brass from the drawing laid on top."""
    H, W = alpha.shape
    yy, _ = np.mgrid[0:H, 0:W]
    lum = rgb.mean(-1)
    bell = alpha > 0.5
    ring_zone = (yy >= ring_top[None, :] - 5) & bell
    collar_fill = ndi.binary_fill_holes(ndi.binary_closing(collar, iterations=3))
    near = ndi.binary_dilation(collar_fill, iterations=18)
    collar_zone = ndi.binary_fill_holes(collar_fill | (near & (lum < 0.22) & (yy < 160)))
    collar_zone = ndi.binary_dilation(ndi.binary_opening(collar_zone, iterations=2) | collar_fill, iterations=1)
    lab, _ = ndi.label(collar_zone)
    collar_zone = lab == lab[collar_fill][0]
    brass = (ring_zone | collar_zone) & bell
    dome = ndi.binary_erosion(bell, iterations=5) & (yy < ring_top[None, :] + 25) & (yy < 640)
    lab, n = ndi.label(dome)
    dome = lab == (np.argmax(ndi.sum(dome, lab, range(1, n + 1))) + 1)
    return dome, brass, collar_zone


def light_map(rgb, learn, ring_top, collar_zone):
    """The dome's light from the drawing (very blurred), with soft contact shadows at collar and ring."""
    H, W = learn.shape
    use = learn.astype(float)

    def blur(sigma):
        num = np.stack([ndi.gaussian_filter(rgb[..., c] * use, sigma) for c in range(3)], -1)
        den = ndi.gaussian_filter(use, sigma)[..., None]
        return num / np.maximum(den, 1e-4), den

    near, weight = blur(48)
    far, _ = blur(110)
    light = np.where(weight > 0.05, near, far)   # far from measured tiles (under the collar): wider blur
    yy, _ = np.mgrid[0:H, 0:W]
    shade = 1 - 0.6 * np.exp(-ndi.distance_transform_edt(~collar_zone) / 9)
    shade *= 1 - 0.55 * np.exp(-np.clip(ring_top[None, :] - yy - 3, 0, None) / 8)
    return np.clip(light * shade[..., None], 0, 1), np.clip(near, 0, 1)


def tile_band(rgb, learn, plain_light):
    """The drawing's tiles, rebuilt straight with even seams, laid out all the way around."""
    OUT_W, OUT_H = 360 * PX_PER_DEG, (ROWS + BELOW) * ROW_PX
    detail = np.clip(rgb / np.maximum(plain_light, 0.08), 0, 2.2)
    lons = np.radians(np.arange(-80, 80, 1 / PX_PER_DEG))

    def project(lat, lon):
        d = np.stack([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)])
        return CX + R * d[0], CY - R * (SQ * d[1] * np.cos(T) - d[2] * np.sin(T))

    def sample(arr, x, y):
        if arr.ndim == 2:
            return ndi.map_coordinates(arr, [y, x], order=1, mode='nearest')
        return np.stack([ndi.map_coordinates(arr[..., c], [y, x], order=1, mode='nearest') for c in range(3)], -1)

    def resize(patch, w, h):
        ys, xs = np.linspace(0, patch.shape[0] - 1, h), np.linspace(0, patch.shape[1] - 1, w)
        return np.stack([ndi.map_coordinates(patch[..., c], np.meshgrid(ys, xs, indexing='ij'), order=1) for c in range(3)], -1)

    patches, seam_colours = {}, []
    for k in range(-BELOW, ROWS):
        lat0, lat1 = k * DLAT, (k + 1) * DLAT
        lats = lat1 - (np.arange(ROW_PX) + 0.5) / ROW_PX * (lat1 - lat0)
        L, Lo = np.meshgrid(lats, lons, indexing='ij')
        x, y = project(L, Lo)
        strip = sample(detail, x, y)
        col_ok = (sample(learn.astype(float), x, y) > 0.6)[ROW_PX // 4: 3 * ROW_PX // 4].mean(0) > 0.95
        lum = strip[ROW_PX // 4: 3 * ROW_PX // 4].mean(-1).mean(0)
        hp = lum - ndi.uniform_filter1d(lum, 15 * PX_PER_DEG // 2)
        expected = np.degrees(DLAT) / max(np.cos((lat0 + lat1) / 2), 0.2) * PX_PER_DEG
        peaks, _ = signal.find_peaks(hp, distance=int(expected * 0.6), prominence=0.02)
        peaks = [p for p in peaks if col_ok[max(0, p - 2):p + 3].all()]
        seam_colours += [strip[ROW_PX // 4: 3 * ROW_PX // 4, p].mean(0) for p in peaks]
        row = []
        for a, b in zip(peaks[:-1], peaks[1:]):
            if not (0.6 * expected < b - a < 1.6 * expected and col_ok[a:b].all()):
                continue
            w = b - a
            # Only the inside of each tile: away from its seams and from the drawing's slanting rows.
            inner = strip[int(ROW_PX * 0.22):int(ROW_PX * 0.78), a + int(w * 0.18):b - int(w * 0.18)]
            g = inner.mean(-1)
            smooth = lambda v: ndi.uniform_filter1d(v, 5)
            lines = max(np.abs(g.mean(1) - smooth(g.mean(1))).max(), np.abs(g.mean(0) - smooth(g.mean(0))).max())
            gg = ndi.gaussian_filter(g, 2)
            slant = np.abs(np.diff(gg, axis=0)).mean() + np.abs(np.diff(gg, axis=1)).mean()
            odd = (np.abs(g - np.median(g)) > 0.35).mean()
            if lines > 0.09 or slant > 0.055 or odd > 0.12:
                continue   # still holds part of a seam or a crooked edge
            row.append((np.degrees(lons[(a + b) // 2]), inner))
        patches[k] = row

    seam = np.median(np.array(seam_colours), 0) * 0.75
    pool = [p for row in patches.values() for _, p in row]
    rng = np.random.default_rng(11)
    SEAM = 3
    out = np.zeros((OUT_H, OUT_W, 3))
    for k in range(-BELOW, ROWS):
        own = patches.get(k, [])
        source = own if len(own) >= 10 else own + [(0, p) for p in pool]
        # Near the top the drawing has smaller tiles: split those rows into two rows of half-size tiles.
        parts_ = 2 if k >= 9 else 1
        band = np.zeros((ROW_PX, OUT_W, 3)) + seam
        sub_px = ROW_PX // parts_
        for part in range(parts_):
            lat_c = (k + (parts_ - part - 0.5) / parts_) * DLAT
            n = max(8, int(round(360 / (np.degrees(DLAT / parts_) / max(np.cos(lat_c), 0.08)))))   # square tiles
            slot = OUT_W / n
            placed = {}
            if parts_ == 1:
                for lon_deg, patch in own:   # the drawing's own tiles near where they were drawn
                    placed.setdefault(int(round(lon_deg / 360 * n)) % n, patch)
            last = None
            y0 = part * sub_px
            for i in range(n):
                patch = placed.get(i)
                while patch is None or (patch is last and len(source) > 1 and i not in placed):
                    patch = source[rng.integers(len(source))][1]
                last = patch
                x0, x1 = int(round(i * slot)), int(round((i + 1) * slot))
                cols = (OUT_W // 2 + np.arange(x0, x1 - SEAM) - int(slot / 2) + part * int(slot / 2)) % OUT_W
                band[y0 + SEAM:y0 + sub_px, cols] = resize(patch, x1 - x0 - SEAM, sub_px - SEAM)
        out[(ROWS - 1 - k) * ROW_PX:(ROWS - k) * ROW_PX] = band
    return np.clip(out * DETAIL_SCALE, 0, 1)


def main():
    rgb, alpha = load()
    ring_top, collar, learn = parts(rgb, alpha)
    dome, brass, collar_zone = masks(rgb, alpha, ring_top, collar)
    light, plain_light = light_map(rgb, learn, ring_top, collar_zone)
    m = np.zeros(dome.shape + (4,))
    m[..., 0] = ndi.gaussian_filter(dome.astype(float), 0.8)
    m[..., 1] = ndi.gaussian_filter(brass.astype(float), 0.8)
    m[..., 3] = 1
    Image.fromarray((m * 255).astype(np.uint8), 'RGBA').save(ASSETS / 'bell-dome-masks.png', optimize=True)
    Image.fromarray((light * 255).astype(np.uint8)).resize((634, 487), Image.LANCZOS).save(ASSETS / 'bell-dome-light.png', optimize=True)
    band = tile_band(rgb, learn, plain_light)
    Image.fromarray((band * 255).astype(np.uint8)).save(ASSETS / 'bell-dome-tiles.webp', quality=86, method=6)
    print('done')


if __name__ == '__main__':
    main()

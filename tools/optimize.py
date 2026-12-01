#!/usr/bin/env python3
"""Codex'ten gelen PNG'leri web'e hazırlar ve public/img/manifest.json'u günceller.

Kullanım:  tools/.venv/bin/python tools/optimize.py            # hepsi
           tools/.venv/bin/python tools/optimize.py sp-b-gin ... # yalnızca verilenler

- scene-<slug>        → img/scenes/<slug>.jpg + img/thumbs/<slug>.jpg
- hist-<slug>-<n>     → img/hist/<slug>-<n>.jpg
- guide-<ad>          → img/guide/<ad>.jpg
- intro-*             → img/intro/...
- sp-g-*, sp-ice-*    → siyah fon: parlaklıktan alfa (cam/buz), img/sprites/<ad>.webp + cam geometrisi
- sp-tex-*            → img/sprites/<ad>.jpg
- sp-* (diğer)        → beyaz fon: kenardan taşma ile dekupe, img/sprites/<ad>.webp
"""
import glob, json, os, sys

try:
    import numpy as np
    from scipy import ndimage
except ImportError:  # sistem python'u ile çağrıldıysa venv'e geç
    venv = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.venv', 'bin', 'python')
    if os.path.exists(venv) and sys.executable != venv:
        os.execv(venv, [venv, *sys.argv])
    raise
from PIL import Image, ImageOps, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
PUB = 'public/img'
MAN = f'{PUB}/manifest.json'
for d in ['scenes', 'thumbs', 'hist', 'intro', 'sprites', 'guide']:
    os.makedirs(f'{PUB}/{d}', exist_ok=True)


def load_manifest():
    try:
        return json.load(open(MAN))
    except Exception:
        return {'scenes': [], 'hist': {}, 'guide': [], 'sprites': {}}


def trim(im, alpha, pad=4):
    ys, xs = np.nonzero(alpha > 10)
    if len(xs) == 0:
        return im
    x0, x1 = max(0, xs.min() - pad), min(im.width, xs.max() + pad + 1)
    y0, y1 = max(0, ys.min() - pad), min(im.height, ys.max() + pad + 1)
    return im.crop((x0, y0, x1, y1))


def fit(im, maxdim):
    s = maxdim / max(im.size)
    if s < 1:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    return im


def cutout_white(im):
    """Beyaz fonu kenardan bağlantılı bölgeler üzerinden şeffaflaştır (iç beyazlar korunur)."""
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    mn = a.min(axis=2)
    mx = a.max(axis=2)
    bgish = (mn > 232) & ((mx - mn) < 18)
    lab, n = ndimage.label(bgish)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    border.discard(0)
    bg = np.isin(lab, list(border))
    # yumuşak kenar: arka plana yakın pikseller kısmen şeffaf
    fg = ~bg
    fg = ndimage.binary_opening(fg, iterations=1)
    dist = ndimage.distance_transform_edt(fg)
    alpha = np.clip(dist / 2.2, 0, 1)
    # kenardaki açık renkli halkayı azalt
    soft = np.clip((250 - mn) / 30.0, 0.0, 1.0)
    alpha = np.where(dist < 3, np.minimum(alpha, np.maximum(soft, 0.25)), alpha)
    out = im.convert('RGBA')
    out.putalpha(Image.fromarray((alpha * 255).astype(np.uint8)))
    return out, (alpha * 255).astype(np.uint8)


def cutout_black(im, gain=1.15):
    """Siyah fondaki cam/buz: alfa = parlaklık, renk = ön-çarpılmamış."""
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0
    lum = a.max(axis=2)
    lum = np.clip((lum - 0.035) / 0.965, 0, 1)
    alpha = np.clip(lum * gain, 0, 1)
    rgb = np.where(alpha[..., None] > 0.004, np.clip(a / np.maximum(alpha[..., None], 1e-3), 0, 1), 0)
    out = np.dstack([rgb, alpha])
    img = Image.fromarray((out * 255).astype(np.uint8), 'RGBA')
    return img, (alpha * 255).astype(np.uint8)


def glass_geometry(alpha):
    """Cam siluetinin satır satır sol/sağ kenarları (normalize)."""
    h, w = alpha.shape
    sil = ndimage.binary_closing(alpha > 40, iterations=3)
    rows = []
    for i in range(48):
        y = int((i + 0.5) / 48 * h)
        xs = np.nonzero(sil[y])[0]
        if len(xs) < 2:
            rows.append([round((i + 0.5) / 48, 4), None, None])
        else:
            rows.append([round((i + 0.5) / 48, 4), round(xs.min() / w, 4), round(xs.max() / w, 4)])
    return rows


def process(path, man):
    name = os.path.basename(path)[:-4]
    im = Image.open(path)
    if name.startswith('scene-'):
        slug = name[6:]
        rgb = im.convert('RGB')
        rgb.save(f'{PUB}/scenes/{slug}.jpg', quality=84, optimize=True, progressive=True)
        ImageOps.fit(rgb, (640, 400), centering=(0.72, 0.6)).save(f'{PUB}/thumbs/{slug}.jpg', quality=80, optimize=True, progressive=True)
        if slug not in man['scenes']:
            man['scenes'].append(slug)
    elif name.startswith('hist-'):
        rest = name[5:]
        slug, n = rest.rsplit('-', 1)
        rgb = im.convert('RGB')
        rgb.thumbnail((1200, 1200))
        rgb.save(f'{PUB}/hist/{slug}-{n}.jpg', quality=80, optimize=True, progressive=True)
        lst = man['hist'].setdefault(slug, [])
        if int(n) not in lst:
            lst.append(int(n))
            lst.sort()
    elif name.startswith('guide-'):
        rgb = im.convert('RGB')
        rgb.thumbnail((1100, 1100))
        rgb.save(f'{PUB}/guide/{name[6:]}.jpg', quality=82, optimize=True, progressive=True)
        if name[6:] not in man['guide']:
            man['guide'].append(name[6:])
    elif name == 'intro-wall':
        im.convert('RGB').save(f'{PUB}/intro/wall.jpg', quality=82, optimize=True, progressive=True)
    elif name == 'intro-glass':
        pass  # elle dekupe edildi (glass.webp)
    elif name.startswith('sp-tex-'):
        rgb = im.convert('RGB')
        rgb.thumbnail((1024, 1024))
        rgb.save(f'{PUB}/sprites/{name[3:]}.jpg', quality=84, optimize=True)
        man['sprites'][name[3:]] = {'w': rgb.width, 'h': rgb.height, 'type': 'tex', 'src': f'/img/sprites/{name[3:]}.jpg'}
    elif name.startswith('sp-g-') or name.startswith('sp-ice-'):
        out, alpha = cutout_black(im, 1.25 if name.startswith('sp-ice') else 1.15)
        out = trim(out, alpha)
        out = fit(out, 300 if name.startswith('sp-ice') else 1000)
        key = name[3:]
        out.save(f'{PUB}/sprites/{key}.webp', 'WEBP', quality=88, method=6)
        meta = {'w': out.width, 'h': out.height, 'type': 'glass' if name.startswith('sp-g-') else 'ice', 'src': f'/img/sprites/{key}.webp'}
        if name.startswith('sp-g-'):
            meta['rows'] = glass_geometry(np.asarray(out.split()[3]))
        man['sprites'][key] = meta
    elif name.startswith('sp-'):
        out, alpha = cutout_white(im)
        out = trim(out, alpha)
        key = name[3:]
        maxdim = 420 if key.startswith('gn-') else 760
        out = fit(out, maxdim)
        out.save(f'{PUB}/sprites/{key}.webp', 'WEBP', quality=88, method=6)
        meta = {'w': out.width, 'h': out.height, 'type': 'cut', 'src': f'/img/sprites/{key}.webp'}
        a = np.asarray(out.split()[3]).astype(np.float32)
        tot = a.sum() or 1.0
        meta['mass'] = [round(float((a.sum(axis=0) * np.arange(out.width)).sum() / tot / out.width), 4),
                        round(float((a.sum(axis=1) * np.arange(out.height)).sum() / tot / out.height), 4)]
        if key in ('t-mug', 't-julep'):
            meta['rows'] = glass_geometry(a.astype(np.uint8))
        if key.startswith('b-') or key.startswith('t-'):
            top_rows = np.nonzero(a.max(axis=1) > 120)[0]
            if len(top_rows):
                y = top_rows[0]
                band = a[y:y + max(2, out.height // 60)]
                xs = np.nonzero(band.max(axis=0) > 120)[0]
                meta['spout'] = [round(float(xs.mean()) / out.width, 4), round(float(y) / out.height, 4)]
                # ağız genişliği (fincan, kâse gibi geniş ağızlı kaplar için döküş kenarı)
                y2 = min(out.height - 1, y + max(3, out.height // 40))
                xs2 = np.nonzero(a[y2] > 120)[0]
                if len(xs2):
                    meta['mouth'] = [round(float(xs2.min()) / out.width, 4), round(float(xs2.max()) / out.width, 4), round(float(y2) / out.height, 4)]
        man['sprites'][key] = meta
    else:
        return None
    return name


def main():
    man = load_manifest()
    names = sys.argv[1:]
    paths = [f'raw/{n}.png' for n in names] if names else sorted(glob.glob('raw/*.png'))
    done = []
    for p in paths:
        if not os.path.exists(p):
            continue
        try:
            r = process(p, man)
            if r:
                done.append(r)
        except Exception as e:  # tek görsel hatası tüm hattı durdurmasın
            print('HATA', p, e)
    man['scenes'].sort()
    json.dump(man, open(MAN, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'işlendi: {len(done)}')


if __name__ == '__main__':
    main()

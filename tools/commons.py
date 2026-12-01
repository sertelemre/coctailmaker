#!/usr/bin/env python3
"""Wikimedia Commons'tan seçilmiş serbest lisanslı görselleri indirip web'e hazırlar.

Girdi:  content/commons-photos.json   {slug: [aday, ...]}           → kokteyl fotoğrafı
        content/commons-history.json  {slug: {"<bölüm>": aday}}     → hikâye bölümü arşiv görseli
Çıktı:  public/img/photos/<slug>.jpg (+ thumbs/<slug>.jpg yoksa)  ve  public/img/archive/<slug>-<n>.jpg
        public/img/manifest.json → "photos", "archive" ve "credits" alanları

Kullanım: tools/.venv/bin/python tools/commons.py
Yalnızca Kamu malı / CC0 / CC BY / CC BY-SA lisanslı dosyalar kabul edilir.
"""
import io, json, os, re, sys, time, urllib.parse, urllib.request

try:
    from PIL import Image, ImageOps
except ImportError:
    venv = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.venv', 'bin', 'python')
    if os.path.exists(venv) and sys.executable != venv:
        os.execv(venv, [venv, *sys.argv])
    raise

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
UA = 'SipAtlas/1.0 (open-source cocktail atlas)'
API = 'https://commons.wikimedia.org/w/api.php'
PUB = 'public/img'
MAN = f'{PUB}/manifest.json'
CACHE = 'raw/commons'
for d in [f'{PUB}/photos', f'{PUB}/archive', f'{PUB}/thumbs', CACHE]:
    os.makedirs(d, exist_ok=True)

OK_LICENSE = re.compile(r'^(public domain|pd|cc0|cc[- ]by(-sa)?( \d(\.\d)?)?( [a-z]{2,})?|cc[- ]by(-sa)? \d\.\d)', re.I)
BAD_LICENSE = re.compile(r'\b(nc|nd|fair use|non-?commercial|no ?deriv)', re.I)


def get(url, params=None):
    if params:
        url += '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    for i in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:  # nazikçe tekrar dene
            if i == 3:
                raise
            time.sleep(2 + i * 3)


def info(title, width):
    """Dosyanın güncel lisansını ve istenen genişlikteki küçük kopyasının adresini API'den doğrula."""
    data = json.loads(get(API, {
        'action': 'query', 'format': 'json', 'titles': title, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata|mime', 'iiurlwidth': width,
    }))
    page = next(iter(data['query']['pages'].values()))
    ii = (page.get('imageinfo') or [None])[0]
    if not ii:
        return None
    md = ii.get('extmetadata', {})
    val = lambda k: re.sub(r'<[^>]+>', '', (md.get(k) or {}).get('value', '')).strip()
    return {
        'thumb': ii.get('thumburl') or ii['url'],
        'page': ii.get('descriptionurl'),
        'license': val('LicenseShortName'),
        'licenseUrl': val('LicenseUrl'),
        'author': re.sub(r'\s+', ' ', val('Artist'))[:120],
        'w': ii.get('width'), 'h': ii.get('height'),
    }


def licensed(meta):
    lic = meta['license']
    return bool(lic) and not BAD_LICENSE.search(lic) and bool(OK_LICENSE.search(lic) or 'public domain' in lic.lower())


def fetch(title, width, key):
    path = f'{CACHE}/{key}.jpg'
    meta = info(title, width)
    if not meta or not licensed(meta):
        print('  lisans reddedildi:', title, meta and meta['license'])
        return None, None
    if not os.path.exists(path):
        raw = get(meta['thumb'])
        Image.open(io.BytesIO(raw)).convert('RGB').save(path, quality=95)
        time.sleep(0.5)
    return Image.open(path).convert('RGB'), meta


def credit(meta, title):
    return {'author': meta['author'] or 'Wikimedia Commons', 'license': meta['license'], 'licenseUrl': meta['licenseUrl'],
            'page': meta['page'] or f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}"}


def main():
    man = json.load(open(MAN))
    man.setdefault('photos', [])
    man.setdefault('archive', {})
    man.setdefault('credits', {})
    photos = json.load(open('content/commons-photos.json')) if os.path.exists('content/commons-photos.json') else {}
    hist = json.load(open('content/commons-history.json')) if os.path.exists('content/commons-history.json') else {}
    n_ok = 0
    for slug, cands in photos.items():
        cands = [c for c in cands if c.get('matches', True) and c.get('quality', 0) >= 4]
        cands.sort(key=lambda c: -c.get('quality', 0))
        for c in cands:
            try:
                im, meta = fetch(c['file'], 1800, f'photo-{slug}')
            except Exception as e:
                print('  indirilemedi:', c['file'], e)
                continue
            if im is None:
                continue
            im.thumbnail((1800, 1800))
            im.save(f'{PUB}/photos/{slug}.jpg', quality=84, optimize=True, progressive=True)
            if slug not in man['scenes']:  # Codex sahnesi yoksa kart küçük resmi de bu fotoğraftan
                ImageOps.fit(im, (640, 400), centering=(0.5, 0.55)).save(f'{PUB}/thumbs/{slug}.jpg', quality=80, optimize=True, progressive=True)
            if slug not in man['photos']:
                man['photos'].append(slug)
            man['credits'][f'photos/{slug}'] = credit(meta, c['file'])
            n_ok += 1
            print('foto', slug)
            break
    for slug, chs in hist.items():
        for n, c in chs.items():
            if c.get('fit', 0) < 4:
                continue
            try:
                im, meta = fetch(c['file'], 1400, f'archive-{slug}-{n}')
            except Exception as e:
                print('  indirilemedi:', c['file'], e)
                continue
            if im is None:
                continue
            im.thumbnail((1400, 1400))
            im.save(f'{PUB}/archive/{slug}-{n}.jpg', quality=82, optimize=True, progressive=True)
            lst = man['archive'].setdefault(slug, [])
            if int(n) not in lst:
                lst.append(int(n))
                lst.sort()
            cr = credit(meta, c['file'])
            cr.update({'caption_tr': c.get('caption_tr', ''), 'caption_en': c.get('caption_en', ''), 'date': c.get('date', '')})
            man['credits'][f'archive/{slug}-{n}'] = cr
            n_ok += 1
            print('arşiv', slug, n)
    man['photos'].sort()
    json.dump(man, open(MAN, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('tamam:', n_ok)


if __name__ == '__main__':
    main()

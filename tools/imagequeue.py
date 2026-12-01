#!/usr/bin/env python3
"""Codex görsel kuyruğu.

tools/queue.tsv dosyasını (isim<TAB>en-boy<TAB>istem) öncelik sırasıyla işler.
- raw/<isim>.png zaten varsa atlar.
- Kota dolduğunda ("usage limit") Codex'in verdiği saate kadar bekler, sonra devam eder.
- Her başarılı görselden sonra tools/optimize.py ile web'e hazırlar (public/img + manifest).
- Durdurmak için: touch tools/QUEUE_STOP
Kuyruk dosyası çalışırken güncellenebilir; her turda yeniden okunur.
"""
import os, re, subprocess, sys, time, datetime
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
QUEUE = 'tools/queue.tsv'
STOP = 'tools/QUEUE_STOP'
LOG = 'tools/queue.log'
PARALLEL = int(os.environ.get('QUEUE_PARALLEL', '4'))
failures = {}


def log(msg):
    line = f"[{datetime.datetime.now():%Y-%m-%d %H:%M:%S}] {msg}"
    print(line, flush=True)
    with open(LOG, 'a') as f:
        f.write(line + '\n')


def pending():
    items = []
    if not os.path.exists(QUEUE):
        return items
    for raw in open(QUEUE, encoding='utf-8'):
        parts = raw.rstrip('\n').split('\t')
        if len(parts) < 3 or not parts[0] or parts[0].startswith('#'):
            continue
        name, aspect, prompt = parts[0], parts[1], parts[2]
        if os.path.exists(f'raw/{name}.png') or failures.get(name, 0) >= 3:
            continue
        items.append((name, aspect, prompt))
    return items


def gen(item):
    name, aspect, prompt = item
    subprocess.run(['./tools/gen.sh', name, aspect, prompt], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ok = os.path.exists(f'raw/{name}.png')
    text = ''
    try:
        text = open(f'raw/{name}.log', encoding='utf-8', errors='ignore').read()
    except OSError:
        pass
    limited = 'usage limit' in text
    m = re.search(r'try again at ([0-9]{1,2}:[0-9]{2}\s*[AP]M)', text)
    return name, ok, limited, (m.group(1) if m else None)


def wait_until(clock):
    now = datetime.datetime.now()
    try:
        t = datetime.datetime.strptime(clock.replace(' ', ''), '%I:%M%p').time()
        target = datetime.datetime.combine(now.date(), t)
        if target <= now:
            target += datetime.timedelta(days=1)
        secs = (target - now).total_seconds() + 120
    except Exception:
        secs = 30 * 60
    secs = max(300, min(secs, 26 * 3600))
    log(f'kota doldu — {clock or "?"} sonrasına kadar bekleniyor ({int(secs // 60)} dk)')
    end = time.time() + secs
    while time.time() < end:
        if os.path.exists(STOP):
            return
        time.sleep(30)


def main():
    log(f'kuyruk başladı (paralel={PARALLEL})')
    while not os.path.exists(STOP):
        items = pending()
        if not items:
            time.sleep(120)
            continue
        batch = items[:PARALLEL]
        with ThreadPoolExecutor(PARALLEL) as ex:
            results = list(ex.map(gen, batch))
        done = [n for n, ok, _, _ in results if ok]
        if done:
            log('üretildi: ' + ', '.join(done))
            subprocess.run(['tools/.venv/bin/python', 'tools/optimize.py', *done])
        limited = [r for r in results if r[2]]
        for n, ok, lim, _ in results:
            if not ok and not lim:
                failures[n] = failures.get(n, 0) + 1
                log(f'hata: {n} (deneme {failures[n]})')
        if limited:
            wait_until(limited[0][3])
    log('kuyruk durdu')


if __name__ == '__main__':
    main()

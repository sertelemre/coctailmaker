#!/usr/bin/env python3
"""tools/queue.tsv dosyasını öncelik sırasıyla üretir (eksik olan tüm Codex görselleri).

Sıra: bardak/kap/buz → rehber fotoğrafları → şişeler → garnitür & aletler → yeni sahneler (popülerlik sırası)
      → hikâye görselleri (popülerlik sırası). raw/<ad>.png olanlar kuyruk tarafından zaten atlanır.
"""
import glob, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

POPULAR = ['negroni', 'old-fashioned', 'margarita', 'espresso-martini', 'daiquiri', 'whiskey-sour', 'martini', 'aperol-spritz', 'paloma',
           'mojito', 'manhattan', 'pina-colada', 'moscow-mule', 'cosmopolitan', 'french-75', 'mai-tai', 'penicillin', 'boulevardier', 'pisco-sour',
           'bloody-mary', 'caipirinha', 'sidecar', 'tommys-margarita', 'porn-star-martini', 'last-word', 'clover-club', 'bramble', 'gin-fizz', 'sazerac',
           'paper-plane', 'americano', 'cuba-libre', 'irish-coffee', 'bellini', 'mimosa', 'jungle-bird', 'zombie', 'singapore-sling']
rank = lambda s: POPULAR.index(s) if s in POPULAR else 999


def tsv(path):
    out = []
    for line in open(path, encoding='utf-8'):
        p = line.rstrip('\n').split('\t')
        if len(p) >= 3:
            out.append(p[:3])
    return out


sprites = tsv('tools/prompts-sprites.tsv')
extra_glass = [
    ['sp-g-irish', '2:3 portrait', 'A clear glass Irish coffee glass: a tall tulip-shaped glass mug on a short stem with a round foot and a clear glass handle on the right side.'],
    ['sp-t-mug', '1:1 square', 'A polished hammered copper Moscow Mule mug with a brass handle on the right side, front view.'],
    ['sp-t-julep', '1:1 square', 'A frosted silver mint julep cup covered in fine frost, front view.'],
]
garnish_new = [
    ['sp-gn-lemon-wheel', '1:1 square', 'A thin fresh lemon wheel slice standing upright, front view, with a small radial cut.'],
    ['sp-gn-lemon-wedge', '1:1 square', 'A fresh juicy lemon wedge.'],
    ['sp-gn-lemon-peel', '1:1 square', 'A wide fresh lemon peel strip, gently curved.'],
    ['sp-gn-orange-wedge', '1:1 square', 'A fresh juicy orange wedge.'],
    ['sp-gn-basil', '2:3 portrait', 'A fresh sprig of Italian basil standing vertically.'],
    ['sp-gn-raspberry', '1:1 square', 'Three fresh red raspberries on a short cocktail pick.'],
    ['sp-gn-blackberry', '1:1 square', 'Two fresh glossy blackberries.'],
    ['sp-gn-celery', '2:3 portrait', 'A fresh celery stalk with leaves standing vertically.'],
    ['sp-gn-chili', '1:1 square', 'A fresh slender red chili pepper.'],
    ['sp-gn-passionfruit', '1:1 square', 'Half of a fresh passion fruit showing golden pulp and dark seeds, seen from slightly above.'],
    ['sp-gn-ginger', '1:1 square', 'Two cubes of sugar-crusted candied ginger on a slim gold cocktail pick.'],
    ['sp-gn-grapefruit', '1:1 square', 'A thin pink grapefruit wheel slice standing upright, front view.'],
    ['sp-gn-basil-leaves', '1:1 square', 'A small loose pile of fresh green basil leaves.'],
    ['sp-gn-lime-chunks', '1:1 square', 'A small pile of fresh lime chunks cut into eighths.'],
    ['sp-gn-berries', '1:1 square', 'A small pile of fresh blackberries and raspberries.'],
]

glass = [x for x in sprites if x[0].startswith(('sp-g-', 'sp-ice-', 'sp-tex-'))] + extra_glass
guide = tsv('tools/prompts-guide.tsv')
bottles = [x for x in sprites if x[0].startswith('sp-b-')]
known = {x[0] for x in bottles}
batches = []
for f in sorted(glob.glob('content/batch-*.json')):
    batches += json.load(open(f, encoding='utf-8'))
batches.sort(key=lambda c: (rank(c['slug']), c['name']))
for c in batches:
    for i in c.get('ingredients', []):
        k = i.get('sprite')
        if k and k not in known and i.get('spritePrompt'):
            known.add(k)
            ar = '1:1 square' if any(w in i['spritePrompt'].lower() for w in ['ramekin', 'jug', 'cup', ' pot', ' can ']) else '2:3 portrait'
            bottles.append([k, ar, i['spritePrompt']])
rest = [x for x in sprites if x[0].startswith(('sp-gn-', 'sp-t-'))] + garnish_new

scenes = [[f"scene-{c['slug']}", '16:9 landscape', c['scenePrompt']] for c in batches if c.get('scenePrompt')]
story = [x for x in tsv('tools/prompts-story.tsv')]
for c in batches:
    for n, s in enumerate(c.get('story', []), 1):
        if s.get('imgPrompt'):
            story.append([f"hist-{c['slug']}-{n}", '4:3 landscape', s['imgPrompt']])
story.sort(key=lambda x: (rank(x[0][5:].rsplit('-', 1)[0]), x[0]))
# Wikimedia Commons'ta gerçek arşiv görseli bulunan bölümler için Codex canlandırması üretme
if os.path.exists('content/commons-history.json'):
    arch = json.load(open('content/commons-history.json', encoding='utf-8'))
    covered = {f"hist-{slug}-{n}" for slug, chs in arch.items() for n, c in chs.items() if c.get('fit', 0) >= 4}
    story = [x for x in story if x[0] not in covered]
    print('Commons arşiviyle karşılanan bölüm:', len(covered))

extra_stage = [
    ['sp-t-board', '16:9 landscape', 'A thick rectangular dark walnut wood serving board, seen straight from the front at eye level so mainly its thick front edge and a thin strip of its top surface are visible.'],
    ['sp-tex-backbar', '16:9 landscape', 'The back bar of a dimly lit luxury cocktail bar at night: glowing shelves lined with rows of liquor bottles in amber, ruby and emerald tones, warm brass details, photographed with an extremely shallow depth of field so everything is softly out of focus with large round bokeh highlights.'],
]
# bar sahnesi: popüler kokteylleri sırayla eksiksiz tamamlayan sıra (tools/stage-order.txt)
pool = {r[0]: r for r in glass + guide + bottles + rest + extra_stage}
stage = [pool['sp-' + k] for k in open('tools/stage-order.txt').read().split() if 'sp-' + k in pool]
stage.insert(3, pool['sp-tex-backbar'])
rows = stage + glass + bottles + rest + guide + scenes + story
seen, out = set(), []
for r in rows:
    if r[0] in seen:
        continue
    seen.add(r[0])
    out.append('\t'.join([r[0], r[1], r[2].replace('\t', ' ').replace('\n', ' ')]))
open('tools/queue.tsv', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
todo = [r for r in out if not os.path.exists(f"raw/{r.split(chr(9))[0]}.png")]
print(f'kuyruk: {len(out)} satır, üretilecek: {len(todo)}')
print('sahne nesneleri (ilk 49 = ilk 10 kokteyl):', len(stage))
print('gruplar:', {k: sum(1 for r in todo if r.startswith(k)) for k in ['sp-g', 'sp-ice', 'sp-tex', 'guide', 'sp-b', 'sp-gn', 'sp-t', 'scene', 'hist']})

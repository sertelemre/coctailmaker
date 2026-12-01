// Tüm kokteyller: öne çıkan 12 (elle yazılmış) + IBA listesinin geri kalanı (content/batch-*.json).
// Görseller Codex kuyruğundan geldikçe public/img/manifest.json güncellenir; eksik olanlar için
// palete dayalı zarif yedekler kullanılır.
import { cocktails as featuredRaw, routes } from './cocktails.js';
import { sceneFx } from './scenes.js';
import { cocktailSVG, cocktailImage } from './glassart.js';
import { isEN } from '../i18n.js';

const batchMods = import.meta.glob('../../content/batch-*.json', { eager: true, import: 'default' });
const enMods = import.meta.glob('../../content/en/*.json', { eager: true, import: 'default' });
const EN = {};
for (const k of Object.keys(enMods)) for (const x of enMods[k] || []) if (x && x.slug) EN[x.slug] = x;

// İngilizce sürüm: metin alanlarını çeviriyle değiştir (eksikse Türkçe kalır)
function translate(c) {
  const e = isEN && EN[c.slug];
  if (!e) return c;
  const out = { ...c };
  for (const f of ['city', 'country', 'tagline', 'world', 'intro', 'method', 'glassName', 'garnishText', 'tip']) if (e[f]) out[f] = e[f];
  if (Array.isArray(e.story) && e.story.length === c.story.length) out.story = c.story.map((s, i) => ({ ...s, ...e.story[i] }));
  if (Array.isArray(e.ingredients)) out.ingredients = c.ingredients.map((g) => { const t = e.ingredients.find((x) => x.id === g.id); return t ? { ...g, name: t.name || g.name, unit: t.unit || g.unit, nameTr: g.name, label: g.label && /[ğışŞĞİ]|^(SU|KREMA)$/.test(g.label) && t.name ? t.name.toUpperCase() : g.label } : g; });
  if (Array.isArray(e.steps) && e.steps.length === c.steps.length) out.steps = c.steps.map((s, i) => (e.steps[i] ? { ...s, text: e.steps[i] } : s));
  return out;
}

const FEATURED_META = {
  'pina-colada': { iba: 'contemporary', spirit: ['rom'], flavor: ['tatlı', 'kremalı', 'tropik'] },
  mojito: { iba: 'contemporary', spirit: ['rom'], flavor: ['ferah', 'ekşi', 'otsu'] },
  daiquiri: { iba: 'unforgettables', spirit: ['rom'], flavor: ['ekşi', 'ferah'] },
  'mai-tai': { iba: 'contemporary', spirit: ['rom'], flavor: ['tropik', 'ekşi', 'meyveli'] },
  margarita: { iba: 'contemporary', spirit: ['tekila'], flavor: ['ekşi', 'tuzlu', 'ferah'] },
  'aperol-spritz': { iba: 'newera', spirit: ['aperatif', 'köpüklü şarap'], flavor: ['acı', 'köpüklü', 'ferah'] },
  'french-75': { iba: 'contemporary', spirit: ['cin', 'köpüklü şarap'], flavor: ['köpüklü', 'ekşi', 'ferah'] },
  cosmopolitan: { iba: 'contemporary', spirit: ['votka'], flavor: ['meyveli', 'ekşi'] },
  'espresso-martini': { iba: 'newera', spirit: ['votka'], flavor: ['kahveli', 'tatlı', 'kremalı'] },
  negroni: { iba: 'unforgettables', spirit: ['cin'], flavor: ['acı', 'sert', 'otsu'] },
  martini: { iba: 'unforgettables', spirit: ['cin'], flavor: ['sert', 'otsu'] },
  'old-fashioned': { iba: 'unforgettables', spirit: ['burbon'], flavor: ['sert', 'baharatlı'] },
};

// öne çıkan tariflerdeki malzemelerin şişe görselleri
const FEATURED_SPRITES = {
  'RON BLANCO': 'sp-b-white-rum', LIME: 'sp-b-lime', LİMON: 'sp-b-lemon', 'ŞURUP 1:1': 'sp-b-syrup', SODA: 'sp-b-soda',
  'LONDON DRY': 'sp-b-gin', 'COCO CREAM': 'sp-b-coco', ANANAS: 'sp-b-pineapple', ORGEAT: 'sp-b-orgeat', 'CURAÇAO': 'sp-b-curacao',
  'RHUM AGRICOLE': 'sp-b-agricole', 'JAMAICA RUM': 'sp-b-jamaica', 'TEQUILA BLANCO': 'sp-b-tequila', 'TRIPLE SEC': 'sp-b-triple',
  PROSECCO: 'sp-b-prosecco', APERITIVO: 'sp-b-aperol', CHAMPAGNE: 'sp-b-champagne', 'CITRON VODKA': 'sp-b-citron-vodka',
  CRANBERRY: 'sp-b-cranberry', ESPRESSO: 'sp-b-espresso', VODKA: 'sp-b-vodka', 'CAFÉ LIQUEUR': 'sp-b-kahlua',
  'BITTER ROSSO': 'sp-b-campari', 'VERMOUTH ROSSO': 'sp-b-vermouth-rosso', 'DRY VERMOUTH': 'sp-b-vermouth-dry',
  'AROMATIC BITTERS': 'sp-b-bitters', SU: 'sp-b-water', 'KENTUCKY BOURBON': 'sp-b-bourbon',
};

// şişe görseli henüz yoksa vektör yedeği için gövde tipi
const SPRITE_BOTTLE = {
  'sp-b-white-rum': 'tall', 'sp-b-lime': 'carafe', 'sp-b-lemon': 'carafe', 'sp-b-syrup': 'small', 'sp-b-soda': 'soda', 'sp-b-gin': 'square',
  'sp-b-coco': 'carton', 'sp-b-pineapple': 'carafe', 'sp-b-orgeat': 'small', 'sp-b-curacao': 'round', 'sp-b-agricole': 'tall',
  'sp-b-jamaica': 'round', 'sp-b-tequila': 'agave', 'sp-b-triple': 'square', 'sp-b-prosecco': 'champagne', 'sp-b-aperol': 'round',
  'sp-b-champagne': 'champagne', 'sp-b-citron-vodka': 'square', 'sp-b-cranberry': 'carafe', 'sp-b-espresso': 'cup', 'sp-b-vodka': 'tall',
  'sp-b-kahlua': 'round', 'sp-b-campari': 'round', 'sp-b-vermouth-rosso': 'tall', 'sp-b-vermouth-dry': 'tall', 'sp-b-bitters': 'dasher',
  'sp-b-water': 'small', 'sp-b-bourbon': 'decanter',
};

function guessBottle(ing) {
  if (SPRITE_BOTTLE[ing.sprite]) return SPRITE_BOTTLE[ing.sprite];
  const p = `${ing.sprite || ''} ${ing.spritePrompt || ''} ${ing.name || ''}`.toLowerCase();
  if (/carafe|juice|suyu|jug|ramekin|egg|cream|krema|pot|purée|püre/.test(p)) return 'carafe';
  if (/\bcan\b|tin/.test(p)) return 'carton';
  if (/champagne|prosecco|sparkling|wine|şarap|cava|beer|ginger|cola|tonic/.test(p)) return /ginger|cola|tonic|soda|beer/.test(p) ? 'soda' : 'champagne';
  if (/cup|fincan|coffee|kahve/.test(p)) return 'cup';
  if (/dasher|bitters|bitter /.test(p)) return 'dasher';
  if (/decanter|whisk|bourbon|rye|scotch|cognac|brandy|konyak/.test(p)) return 'decanter';
  if (/square/.test(p)) return 'square';
  if (/round|squat/.test(p)) return 'round';
  if (/small|syrup|şurup|honey|bal/.test(p)) return 'small';
  return 'tall';
}

const CATEGORY = isEN
  ? { unforgettables: 'The Unforgettables', contemporary: 'Contemporary Classics', newera: 'New Era' }
  : { unforgettables: 'Unutulmazlar', contemporary: 'Çağdaş Klasikler', newera: 'Yeni Dönem' };
export const categoryName = (k) => CATEGORY[k] || '';

function normFeatured(c) {
  const meta = FEATURED_META[c.slug] || {};
  return {
    ...c,
    ...meta,
    featured: true,
    ingredients: c.ingredients.map((i) => ({ ...i, sprite: i.sprite || FEATURED_SPRITES[i.label] || null })),
    story: c.story.map((s) => ({ ...s })),
  };
}

// süzmeden önceki damla/katı/ezme adımları karıştırma kabına gider (metin aksini söylemedikçe)
function normSteps(c) {
  const steps = (c.steps || []).map((s) => ({ ...s }));
  if (!c.vessel || c.vessel === 'glass') return steps;
  const cut = steps.findIndex((s) => s.a === 'strain' || s.a === 'dump');
  const end = cut < 0 ? steps.length : cut;
  const where = (s) => {
    const t = (s.text || '').toLocaleLowerCase('tr');
    if (/karıştırma|shaker|blender|kab/.test(t)) return 'vessel';
    if (/bardağ|kadeh|kupa/.test(t)) return 'glass';
    return 'vessel';
  };
  let last = null;
  steps.forEach((s, i) => {
    if (i >= end) return;
    if ((s.a === 'dash' || s.a === 'drop') && !s.to) { s.to = where(s); if (s.a === 'drop') last = s.to; }
    if (s.a === 'muddle' && !s.in) s.in = last || where(s);
  });
  return steps;
}

function normBatch(c) {
  const fx = c.fx || {};
  sceneFx[c.slug] = {
    ...fx,
    focus: [0.74, 0.5],
    waterRect: fx.water ? [0, 0, 0.55, 0.45] : undefined,
  };
  if (!sceneFx[c.slug].waterRect) delete sceneFx[c.slug].waterRect;
  return {
    ...c,
    featured: false,
    effect: Object.keys(fx)[0] || 'rays',
    labelSide: 'r',
    garnish: (c.garnish || []).slice(0, 2),
    ingredients: (c.ingredients || []).map((i) => ({ ...i, bottle: i.kind === 'solid' ? undefined : guessBottle(i) })),
    steps: normSteps(c),
    story: (c.story || []).map((s) => ({ ...s })),
  };
}

const featured = featuredRaw.map(normFeatured).map(translate);
const featuredSlugs = new Set(featured.map((c) => c.slug));
const extra = [];
for (const k of Object.keys(batchMods).sort()) {
  const arr = batchMods[k];
  if (!Array.isArray(arr)) continue;
  for (const c of arr) {
    if (!c || !c.slug || featuredSlugs.has(c.slug) || extra.some((e) => e.slug === c.slug)) continue;
    try {
      extra.push(translate(normBatch(c)));
    } catch (e) {
      console.warn('kokteyl atlandı', c.slug, e);
    }
  }
}

const collator = new Intl.Collator(isEN ? 'en' : 'tr', { sensitivity: 'base' });
export const cocktails = [...featured, ...extra].sort((a, b) => collator.compare(a.name, b.name));
export const bySlug = Object.fromEntries(cocktails.map((c) => [c.slug, c]));

// En çok sipariş edilenler: ilk dokuz Drinks International 2025 "en çok satan klasikler" raporundan,
// devamı geniş çapta en sevilen klasikler.
const POPULAR = ['negroni', 'old-fashioned', 'margarita', 'espresso-martini', 'daiquiri', 'whiskey-sour', 'martini', 'aperol-spritz', 'paloma',
  'mojito', 'manhattan', 'pina-colada', 'moscow-mule', 'cosmopolitan', 'french-75', 'mai-tai', 'penicillin', 'boulevardier', 'pisco-sour',
  'bloody-mary', 'caipirinha', 'sidecar', 'tommys-margarita', 'porn-star-martini', 'last-word', 'clover-club', 'bramble', 'gin-fizz', 'sazerac',
  'paper-plane', 'americano', 'cuba-libre', 'irish-coffee', 'bellini', 'mimosa', 'jungle-bird', 'zombie', 'singapore-sling'];
export const popRank = (slug) => { const i = POPULAR.indexOf(slug); return i < 0 ? 999 : i; };
export const popular = [...cocktails].sort((a, b) => popRank(a.slug) - popRank(b.slug) || collator.compare(a.name, b.name));
export const featuredList = featured;
export { routes };

// ------------------------------------------------------------------ görsel manifesti
let manifest = { scenes: [], hist: {}, guide: [], sprites: {} };
let sceneSet = new Set();
let photoSet = new Set();
export async function loadManifest() {
  try {
    const r = await fetch('/img/manifest.json', { cache: 'no-cache' });
    if (r.ok) manifest = await r.json();
  } catch (e) { /* yoksay */ }
  sceneSet = new Set(manifest.scenes || []);
  photoSet = new Set(manifest.photos || []);
  return manifest;
}
export const getManifest = () => manifest;
// Codex sahnesi yoksa Wikimedia Commons'tan serbest lisanslı gerçek fotoğraf kullanılır
export const hasScene = (slug) => sceneSet.has(slug) || photoSet.has(slug);
export const isCommonsPhoto = (slug) => !sceneSet.has(slug) && photoSet.has(slug);
export const hasArchive = (slug, n) => ((manifest.archive || {})[slug] || []).includes(n);
export const archiveUrl = (slug, n) => `/img/archive/${slug}-${n}.jpg`;
export const credit = (path) => (manifest.credits || {})[path] || null;
export const allCredits = () => manifest.credits || {};
export const hasHist = (slug, n) => (manifest.hist[slug] || []).includes(n);
export const hasGuide = (k) => (manifest.guide || []).includes(k);
export const sprite = (key) => (key ? manifest.sprites[key.replace(/^sp-/, '')] : null);
export const sceneUrl = (slug) => (sceneSet.has(slug) ? `/img/scenes/${slug}.jpg` : `/img/photos/${slug}.jpg`);
export const thumbUrl = (slug) => `/img/thumbs/${slug}.jpg`;
export const histUrl = (slug, n) => `/img/hist/${slug}-${n}.jpg`;

// Sahne görseli yoksa: paletten sinematik bir afiş (WebGL dokusu ve kartlar için)
const posterCache = new Map();
export function posterCanvas(c, w = 1600, h = 900) {
  const key = `${c.slug}-${w}`;
  if (posterCache.has(key)) return posterCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const x = cv.getContext('2d');
  const P = c.palette;
  x.fillStyle = P.ink || '#0a0708';
  x.fillRect(0, 0, w, h);
  const blob = (cx, cy, r, col, a) => {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, col + Math.round(a * 255).toString(16).padStart(2, '0'));
    g.addColorStop(1, col + '00');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  };
  blob(w * 0.72, h * 0.42, w * 0.55, P.a, 0.85);
  blob(w * 0.18, h * 0.9, w * 0.5, P.c, 0.55);
  blob(w * 0.9, h * 0.1, w * 0.35, P.b, 0.45);
  // bokeh ışıkları
  let s = 0;
  for (const ch of c.slug) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 34; i++) {
    const r = 10 + rnd() * 70;
    blob(rnd() * w, rnd() * h * 0.7, r, [P.a, P.b, P.c][i % 3], 0.18 + rnd() * 0.2);
  }
  x.globalCompositeOperation = 'source-over';
  const v = x.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.65)');
  x.fillStyle = v;
  x.fillRect(0, 0, w, h);
  posterCache.set(key, cv);
  return cv;
}

export function posterStyle(c, pos = 'center 62%', size = 'auto 80%') {
  const P = c.palette;
  return `background: url('${cocktailSVG(c)}') ${pos} / ${size} no-repeat, radial-gradient(60% 70% at 50% 45%, ${P.a}bb, transparent 70%), radial-gradient(50% 60% at 15% 95%, ${P.c}88, transparent 70%), radial-gradient(40% 40% at 92% 8%, ${P.b}77, transparent 70%), ${P.ink || '#0a0708'};`;
}

// WebGL afişi: paletten arka plan + sağ üçte birde kokteyl çizimi
export async function posterCanvasAsync(c, w = 1600, h = 900) {
  const cv = posterCanvas(c, w, h);
  const im = cocktailImage(c);
  try { await im.decode(); } catch (e) { /* yoksay */ }
  if (im.naturalWidth && !cv._glass) {
    const x = cv.getContext('2d');
    const ih = h * 0.78, iw = (ih * im.naturalWidth) / im.naturalHeight;
    x.drawImage(im, w * 0.74 - iw / 2, h * 0.94 - ih, iw, ih);
    cv._glass = true;
  }
  return cv;
}

export { cocktailSVG, cocktailImage };
export function imgOr(c, kind = 'thumb') {
  if (hasScene(c.slug)) return `style="background-image:url(${kind === 'thumb' ? thumbUrl(c.slug) : sceneUrl(c.slug)})"`;
  return `style="${posterStyle(c)}"`;
}

// ------------------------------------------------------------------ türetilmiş bilgiler
export const cities = (() => {
  const m = new Map();
  for (const c of cocktails) {
    const k = `${c.city}|${c.country}`;
    if (!m.has(k)) m.set(k, { city: c.city, country: c.country, coords: c.coords, list: [] });
    m.get(k).list.push(c);
  }
  return [...m.values()].sort((a, b) => b.list.length - a.list.length);
})();

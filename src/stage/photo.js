// Bar Sahnesi — foto gerçekçi katman.
// Codex'in ürettiği dekupe görseller (public/img/sprites) varsa sahnedeki her nesne
// vektör çizim yerine fotoğrafla çizilir. Bir kokteylin bütün nesneleri hazırsa sahne
// tamamen foto moduna geçer (karışık görünüm olmasın diye); ?foto=1 ile eldeki
// görseller zorla kullanılabilir (test için).
import { sprite } from '../data/all.js';

const kebab = (s) => s.replace(/[A-Z]/g, (x) => '-' + x.toLowerCase());
const DROP = { sugar: 'gn-sugar', mint: 'gn-mint-leaves', basil: 'gn-basil-leaves', lime: 'gn-lime-chunks', berries: 'gn-berries' };
const DROP_ART = { sugar: 'gn-sugar', mintLeaves: 'gn-mint-leaves', basilLeaves: 'gn-basil-leaves', limeChunks: 'gn-lime-chunks', berries: 'gn-berries' };
const VECTOR_OK = new Set(['gn-nutmeg', 'gn-flame']);
export const garnishKey = (type) => DROP_ART[type] || 'gn-' + kebab(type);
export const glassKey = (type) => (type === 'mug' ? 't-mug' : type === 'julep' ? 't-julep' : 'g-' + type);

export function needs(c) {
  const k = new Set(['g-jigger', 'tex-marble', 't-board']);
  k.add(glassKey(c.glass));
  if (c.vessel === 'shaker') ['g-shaker', 't-tin', 't-strainer'].forEach((x) => k.add(x));
  if (c.vessel === 'mixing') ['g-mixing', 't-strainer'].forEach((x) => k.add(x));
  if (c.vessel === 'blender') ['g-blender', 't-blender-base'].forEach((x) => k.add(x));
  for (const s of c.steps) {
    if (s.a === 'ice') k.add(s.kind === 'crushed' ? 'ice-crushed' : 'ice-cube');
    if (s.a === 'dump') k.add('ice-crushed');
    if (s.a === 'stir' || s.a === 'float') k.add('t-spoon');
    if (s.a === 'muddle') k.add('t-muddler');
    if (s.a === 'strain' && s.double) k.add('t-fine');
    if (s.a === 'rim') k.add('t-plate');
    if (s.a === 'drop') k.add(DROP[s.item] || 'gn-mint-leaves');
  }
  for (const i of c.ingredients) if (i.bottle && i.sprite) k.add(i.sprite.replace(/^sp-/, ''));
  for (const g of c.garnish) k.add(garnishKey(g));
  return [...k].filter((x) => !VECTOR_OK.has(x));
}

// 'all' = her şey foto, 'mixed' = eldekiler foto (yalnızca ?foto=1), null = vektör
export function photoMode(c) {
  const force = typeof location !== 'undefined' && /[?&]foto=1/.test(location.search);
  const off = typeof location !== 'undefined' && /[?&]foto=0/.test(location.search);
  if (off) return null;
  if (needs(c).every((k) => sprite(k))) return 'all';
  return force ? 'mixed' : null;
}

export function preload(c) {
  for (const k of needs(c)) { const m = sprite(k); if (m) { const i = new Image(); i.src = m.src; } }
  const bb = sprite('tex-backbar');
  if (bb) { const i = new Image(); i.src = bb.src; }
}

const f1 = (v) => (+v).toFixed(1);
export const img = (m, x, y, w, h, extra = '') =>
  `<image href="${m.src}" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" preserveAspectRatio="none"${extra}/>`;
const flipX = (cx) => ` transform="matrix(-1 0 0 1 ${f1(cx * 2)} 0)"`;

// ---------------------------------------------------------------- bardak / kap
// Siyah fonlu cam fotoğrafının satır satır silüetinden (manifest rows) sıvı alanını,
// ağız genişliğini ve yarı-genişlik tablosunu çıkarır. Orijin taban merkezidir.
export function glassFromSprite(m, g, { stem = !!g.stem, lift = 0, opaque = false } = {}) {
  const H = Math.abs(g.rimY) - lift; // lift: görselin altı orijinin ne kadar üstünde (blender kavanozu motor gövdesine oturur)
  const W = (H * m.w) / m.h;
  const rows = m.rows.filter((r) => r[1] != null && r[2] != null);
  const top = rows.slice(0, 3);
  const cxN = top.reduce((s, r) => s + (r[1] + r[2]) / 2, 0) / top.length;
  const X0 = -cxN * W, Y0 = g.rimY;
  const yAt = (yn) => Y0 + yn * H;
  // kulplu bardaklarda kulp tarafını yok saymak için kısa kenarı al
  const hwOf = (r) => Math.max(0, Math.min(cxN - r[1], r[2] - cxN)) * W;
  const maxW = Math.max(...rows.map(hwOf));
  let bottom = g.bottom;
  if (stem) {
    for (const r of rows) if (r[0] > 0.12 && hwOf(r) < 0.14 * maxW) { bottom = yAt(r[0]); break; }
  }
  const inset = opaque ? 3 : Math.max(2.2, W * 0.028);
  const rimY = Y0;
  const topY = rimY + Math.max(3, H * 0.02);
  const inner = rows.map((r) => [yAt(r[0]), hwOf(r) - inset]).filter(([y, w]) => y >= topY - 0.5 && y <= bottom + 0.5 && w > 0.5);
  if (!inner.length) return null;
  const last = inner[inner.length - 1];
  if (bottom - last[0] > 1) inner.push([bottom, Math.max(1, last[1] * (stem ? 0.4 : 1))]);
  const first = inner[0];
  const pts = [[first[0] > topY ? topY : first[0], first[1]], ...inner];
  const d = `M${pts.map(([y, w]) => `${f1(-w)},${f1(y)}`).join(' L')} L${pts.slice().reverse().map(([y, w]) => `${f1(w)},${f1(y)}`).join(' L')} Z`;
  const hw = pts.slice().reverse().map(([y, w]) => [y, w]);
  const rim = hwOf(rows[0]) || maxW;
  return {
    ...g,
    inner: d,
    bottom,
    top: topY + 3,
    rimY,
    rim,
    hw,
    photo: { m, X0, Y0, W, H },
  };
}

export function glassFront(spec, id, saltRim) {
  const p = spec.photo;
  return img(p.m, p.X0, p.Y0, p.W, p.H) + saltRim;
}

// Ölçek: orijin üst haznenin sağ dudağı, gövde +y. Yükseklik vektörle aynı (82).
export function jiggerFromSprite(m) {
  const H = 82, W = (H * m.w) / m.h;
  const rows = m.rows.filter((r) => r[1] != null);
  const r0 = rows[0];
  const cxN = (r0[1] + r0[2]) / 2;
  const X0 = -r0[2] * W, Y0 = 0;
  const cx = X0 + cxN * W;
  const hwOf = (r) => ((r[2] - r[1]) / 2) * W;
  let waist = rows[Math.floor(rows.length / 2)];
  for (const r of rows) if (r[0] > 0.25 && r[0] < 0.75 && hwOf(r) < hwOf(waist)) waist = r;
  const bottom = waist[0] * H;
  const inset = Math.max(1.6, W * 0.04);
  const pts = rows.filter((r) => r[0] * H <= bottom).map((r) => [r[0] * H, Math.max(0.8, hwOf(r) - inset)]);
  const d = `M${pts.map(([y, w]) => `${f1(cx - w)},${f1(y)}`).join(' L')} L${pts.slice().reverse().map(([y, w]) => `${f1(cx + w)},${f1(y)}`).join(' L')} Z`;
  return {
    spec: { inner: d, bottom, top: Math.max(3, pts[0][0] + 2), cap: 30, cx },
    hw: pts.slice().reverse().map(([y, w]) => [y, w]),
    art: img(m, X0, Y0, W, H),
    rimHalf: r0[2] * W - cxN * W,
    H,
  };
}

// ---------------------------------------------------------------- şişe
// Orijin = döküş ağzı. Geniş ağızlı kaplarda (fincan, kâse, sürahi) sağ dudak.
export function bottleFromSprite(m, H) {
  const W = (H * m.w) / m.h;
  let px = m.spout ? m.spout[0] : 0.5, py = m.spout ? m.spout[1] : 0;
  const wide = m.mouth && m.mouth[1] - m.mouth[0] > 0.32;
  if (wide) { px = m.mouth[1]; py = m.mouth[2]; }
  const mass = m.mass ? m.mass[0] : 0.5;
  return { art: img(m, -px * W, -py * H, W, H), below: H * (1 - py), dx: (px - mass) * W, wide, W };
}

// ---------------------------------------------------------------- garnitür
// Fotoğrafın sahnedeki ölçüsü ve vektör çizimdeki orijinle eşleşen tutunma noktası.
const GN = {
  'lime-wheel': { w: 52, a: [0.5, 0.5] }, 'orange-slice': { w: 60, a: [0.5, 0.5] }, 'lemon-wheel': { w: 52, a: [0.5, 0.5] }, grapefruit: { w: 64, a: [0.5, 0.5] },
  'lime-wedge': { w: 52, a: [0.5, 0.3] }, 'lemon-wedge': { w: 52, a: [0.5, 0.3] }, 'orange-wedge': { w: 56, a: [0.5, 0.3] },
  pineapple: { w: 74, a: [0.2, 0.62] }, cherry: { h: 64, a: [0.42, 0.8] }, olive: { w: 84, a: [0.88, 0.12] },
  mint: { h: 88, a: [0.5, 0.98] }, basil: { h: 80, a: [0.5, 0.98] }, celery: { h: 214, a: [0.5, 0.98] },
  'lemon-twist': { h: 98, a: [0.5, 0.02] }, 'orange-twist': { h: 60, a: [0.5, 0.05] },
  'orange-peel': { w: 74, a: [0.5, 0.5] }, 'lemon-peel': { w: 74, a: [0.5, 0.5] },
  beans: { w: 48, a: [0.5, 0.5] }, sugar: { w: 28, a: [0.5, 0.5] },
  'mint-leaves': { w: 64, a: [0.5, 0.5] }, 'basil-leaves': { w: 64, a: [0.5, 0.5] }, 'lime-chunks': { w: 62, a: [0.5, 0.5] }, berries: { w: 60, a: [0.5, 0.5] },
  raspberry: { h: 44, a: [0.5, 0.62] }, blackberry: { w: 38, a: [0.5, 0.5] }, chili: { w: 56, a: [0.12, 0.5] },
  passionfruit: { w: 58, a: [0.5, 0.5] }, ginger: { h: 52, a: [0.85, 0.95] },
};
export function garnish(type) {
  const key = garnishKey(type);
  const m = sprite(key);
  if (!m) return null;
  const g = GN[key.slice(3)] || { w: 50, a: [0.5, 0.5] };
  const W = g.w ?? (g.h * m.w) / m.h, H = g.h ?? (g.w * m.h) / m.w;
  return img(m, -g.a[0] * W, -g.a[1] * H, W, H);
}

// ---------------------------------------------------------------- aletler
const massX = (m) => (m.mass ? m.mass[0] : 0.5);
export function spoon(m) {
  const H = 344, W = (H * m.w) / m.h;
  return img(m, -massX(m) * W, -336, W, H);
}
export function muddler(m) {
  const H = 238, W = (H * m.w) / m.h;
  return img(m, -massX(m) * W, -238, W, H);
}
// Hawthorne süzgeç: disk ağzın üstünde, sap sağa (+x) uzanır
export function strainer(m, rim) {
  const W = rim * 2 * 1.75, H = (W * m.h) / m.w;
  const mx = massX(m);
  return `<g${mx > 0.5 ? flipX(0) : ''}>${img(m, -mx * W, -H * 0.42, W, H)}</g>`;
}
// ince süzgeç: koni orijinin altında, sap sola (−x)
export function fine(m) {
  const H = 58, W = (H * m.w) / m.h;
  const mx = massX(m);
  return `<g${mx < 0.5 ? flipX(0) : ''}>${img(m, -mx * W, -10, W, H)}</g>`;
}
export function plate(m) {
  const W = 156, H = (W * m.h) / m.w;
  return img(m, -W / 2, -H * 0.62, W, H);
}
export function board(m) {
  const W = 172, H = (W * m.h) / m.w;
  return { art: img(m, -W / 2, -H, W, H), H };
}
export function blenderBase(m) {
  const H = 80, W = (H * m.w) / m.h;
  return img(m, -W / 2, -H + 4, W, H);
}
// Shaker kapağı (ters duran teneke): ağzı kabın ağzını ~40 birim örter
export function tin(m, vs) {
  const W = vs.rim * 2 * 1.14, H = (W * m.h) / m.w;
  const y1 = vs.rimY + 44;
  return `${img(m, -W / 2, y1 - H, W, H)}<g class="tin-frost" opacity="0">${img(m, -W / 2, y1 - H, W, H, ' filter="url(#st-frostfx)"')}</g>`;
}

// ---------------------------------------------------------------- buz
export function iceCube(m, s) {
  const W = s * 1.18, H = (W * m.h) / m.w;
  return img(m, -W / 2, -H / 2, W, H);
}
export function iceCrushed(m, s, seed) {
  const W = s * 2.3, H = (W * m.h) / m.w;
  return `<g${seed > 0.5 ? flipX(0) : ''}>${img(m, -W / 2, -H / 2, W, H)}</g>`;
}

// ---------------------------------------------------------------- tezgâh & arka bar
export const marbleDef = (m) => `<pattern id="st-marble" patternUnits="userSpaceOnUse" width="520" height="520" x="-400" y="560">${img(m, 0, 0, 520, 520)}</pattern>`;
export function fxDefs(palB) {
  return `<linearGradient id="st-counterfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset=".5" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></linearGradient>
    <linearGradient id="st-edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="${palB}" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="st-frostfx" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values=".35 .35 .35 0 .42  .35 .35 .35 0 .44  .35 .35 .35 0 .47  0 0 0 1 0"/></filter>
    <filter id="st-bgblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="st-mb" x="-20%" y="-10%" width="140%" height="120%"><feGaussianBlur stdDeviation="3.2 1.2"/></filter>
    <radialGradient id="st-contact"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="st-bbfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity=".8"/><stop offset=".85" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
    <mask id="st-bbmask" maskUnits="userSpaceOnUse" x="-400" y="-200" width="2000" height="800"><rect x="-400" y="-200" width="2000" height="770" fill="url(#st-bbfade)"/></mask>`;
}
export function counter(COUNTER, palB) {
  return `<rect x="-400" y="${COUNTER}" width="2000" height="420" fill="url(#st-marble)"/>
    <rect x="-400" y="${COUNTER}" width="2000" height="420" fill="url(#st-counterfade)"/>
    <rect x="-400" y="${COUNTER - 1}" width="2000" height="2.4" fill="url(#st-edge)" opacity=".9"/>
    <rect x="-400" y="${COUNTER + 1.4}" width="2000" height="7" fill="#fff" opacity=".05"/>`;
}
export function backbar(m, COUNTER) {
  // arka bar fotoğrafı: tezgâhın arkasında, alan derinliği için hafif bulanık
  const W = 1500, H = (W * m.h) / m.w;
  return `<g mask="url(#st-bbmask)" opacity=".62">${img(m, -150, COUNTER - H + 40, W, H, ' filter="url(#st-bgblur)"')}</g>`;
}
export const contact = (x, y, rx) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(Math.max(4, rx * 0.12))}" fill="url(#st-contact)"/>`;

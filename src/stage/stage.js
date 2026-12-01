// Bar Sahnesi — tarifi, ileri/geri sarılabilen bir "video"ya derler.
// Tüm durum değişiklikleri zaman çizelgesindeki tween'lerle yapılır; böylece
// herhangi bir ana atlamak (seek) kusursuz çalışır.
import { gsap } from 'gsap';
import { sfx } from '../audio.js';
import { shotLabel } from '../data/cocktails.js';
import * as A from './art.js';
import * as Ph from './photo.js';
import { sprite } from '../data/all.js';
import { t, isEN, lang } from '../i18n.js';

const { COUNTER } = A;
const NS = 'http://www.w3.org/2000/svg';
const DILUTION = { shake: 1.2, stir: 1.15, blend: 1.55, none: 1 };

function svgEl(tag, attrs = {}, html = '') {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (html) e.innerHTML = html;
  return e;
}
function rgbOf(hex) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
function hashf(i, s = 0) {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function lerpHw(hw, y) {
  // hw: [[y, halfWidth]...] y azalan (yukarı) sırada
  if (y >= hw[0][0]) return hw[0][1];
  for (let i = 1; i < hw.length; i++) {
    const [y0, w0] = hw[i - 1], [y1, w1] = hw[i];
    if (y >= y1) return w0 + ((y - y0) / (y1 - y0)) * (w1 - w0);
  }
  return hw[hw.length - 1][1];
}
const HW = {
  highball: [[-14, 40], [-211, 43]],
  rocks: [[-20, 55], [-114, 59]],
  coupe: [[-112, 2], [-125, 44], [-150, 66], [-176, 74]],
  martini: [[-115, 1], [-202, 86]],
  hurricane: [[-37, 11], [-60, 38], [-100, 49], [-148, 42], [-200, 36], [-262, 46]],
  wine: [[-127, 8], [-145, 42], [-180, 61], [-232, 61], [-282, 50]],
  flute: [[-127, 5], [-160, 22], [-296, 25]],
  mug: [[-10, 47], [-146, 51]],
  julep: [[-10, 41], [-156, 47]],
  irish: [[-64, 40], [-220, 46]],
  shaker: [[-11, 31], [-186, 43]],
  mixing: [[-14, 46], [-166, 50]],
  blender: [[-80, 36], [-295, 53]],
};

class Actor {
  constructor(node, o = {}) {
    this.node = node;
    this.x = o.x ?? 0; this.y = o.y ?? 0; this.r = o.r ?? 0; this.s = o.s ?? 1; this.sy = 1; this.o = o.o ?? 1;
    this.px = o.px ?? 0; this.py = o.py ?? 0;
    this.ph = 0; this.amp = 0; this.vib = 0; this.blur = 0;
    this.seed = Math.random() * 100;
  }
  render(t) {
    let x = this.x + Math.cos(this.ph) * this.amp;
    let y = this.y + Math.sin(this.ph) * this.amp * 0.16;
    if (this.vib > 0.01) { x += Math.sin(t * 71 + this.seed) * this.vib; y += Math.cos(t * 57 + this.seed) * this.vib * 0.7; }
    const tr = `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${this.r.toFixed(2)}) scale(${this.s.toFixed(3)} ${(this.s * this.sy).toFixed(3)}) translate(${-this.px} ${-this.py})`;
    if (tr !== this._t) { this.node.setAttribute('transform', tr); this._t = tr; }
    const bl = this.blur > 0.5;
    if (bl !== this._bl) { this._bl = bl; if (bl) this.node.setAttribute('filter', 'url(#st-mb)'); else this.node.removeAttribute('filter'); }
    const o = Math.max(0, Math.min(1, this.o)).toFixed(3);
    if (o !== this._o) { this.node.setAttribute('opacity', o); this._o = o; this.node.style.display = this.o <= 0.001 ? 'none' : ''; }
  }
  world(lx, ly) {
    const a = (this.r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const dx = (lx - this.px) * this.s, dy = (ly - this.py) * this.s;
    return [this.x + dx * c - dy * s, this.y + dx * s + dy * c];
  }
}

class Container {
  constructor(actor, spec, uid, hw) {
    this.actor = actor;
    this.spec = spec;
    this.uid = uid;
    this.hw = hw;
    this.cx = spec.cx ?? 0;
    this.mid = (spec.bottom + spec.top) / 2;
    this.ppm = (spec.bottom - spec.top) / spec.cap;
    this.layers = [];
    this.fizz = 0; this.swirl = 0; this.vortex = 0; this.foamO = 0; this.foamH = spec.foamH || 10;
    this.k = 1;
    this.acc = 0;
    this.clip = svgEl('clipPath', { id: `${uid}-clip` });
    this.clip.appendChild(svgEl('path', { d: spec.inner }));
    this.clipG = svgEl('g', { 'clip-path': `url(#${uid}-clip)` });
    this.liq = svgEl('g');
    this.clipG.appendChild(this.liq);
    this.layerG = svgEl('g');
    this.liq.appendChild(this.layerG);
    const w = 260;
    this.foam = svgEl('rect', { x: this.cx - w, width: w * 2, height: this.foamH, fill: '#fff', opacity: 0 });
    this.foamDots = svgEl('rect', { x: this.cx - w, width: w * 2, height: this.foamH, fill: 'url(#st-frost)', opacity: 0 });
    this.meniscus = svgEl('rect', { x: this.cx - w, width: w * 2, height: 2.5, fill: '#fff', opacity: 0 });
    this.shade = svgEl('rect', { x: this.cx - w, width: w * 2, height: 600, fill: `url(#${uid}-shade)`, opacity: 0 });
    this.swirlEl = svgEl('ellipse', { fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '16 12', opacity: 0 });
    this.vortexEl = svgEl('path', { fill: '#fff', opacity: 0 });
    this.bubbles = [];
    this.bubbleG = svgEl('g');
    for (let i = 0; i < 22; i++) {
      const c = svgEl('circle', { r: (1 + hashf(i, 2) * 1.8).toFixed(1), fill: 'none', stroke: '#fff', 'stroke-width': 0.8, opacity: 0 });
      this.bubbleG.appendChild(c);
      this.bubbles.push(c);
    }
    this.liq.append(this.shade, this.foam, this.foamDots, this.meniscus, this.vortexEl, this.swirlEl, this.bubbleG);
    const hwMax = Math.max(...hw.map((h) => h[1]));
    const sh = svgEl('linearGradient', { id: `${uid}-shade`, gradientUnits: 'userSpaceOnUse', x1: this.cx - hwMax, x2: this.cx + hwMax, y1: 0, y2: 0 });
    sh.innerHTML = '<stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".28" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".36"/>';
    this.clip.appendChild(sh);
    this.hwMax = hwMax;
  }
  addLayer(hex, extra = {}) {
    const c = rgbOf(hex);
    const rect = svgEl('rect', { x: this.cx - 260, width: 520, height: 0 });
    this.layerG.appendChild(rect);
    const l = { ml: 0, r: c.r, g: c.g, b: c.b, rect, acc: 0, ...extra };
    this.layers.push(l);
    return l;
  }
  total() { let s = 0; for (const l of this.layers) s += l.ml; return s; }
  levelLocal(total = this.total()) { return this.spec.bottom - total * this.ppm; }
  surfaceWorld() { return this.actor.world(this.cx, this.levelLocal()); }
  render(t) {
    const a = this.actor;
    this.liq.setAttribute('transform', `rotate(${(-a.r).toFixed(2)} ${this.cx} ${this.mid})`);
    let y = this.spec.bottom;
    let top = null;
    this.layers.forEach((l, i) => {
      const h = l.ml * this.ppm;
      if (h < 0.05) { l.rect.setAttribute('height', 0); return; }
      const ny = y - h;
      l.rect.setAttribute('y', ny.toFixed(2));
      l.rect.setAttribute('height', (i === 0 ? h + 320 : h + 0.6).toFixed(2));
      l.rect.setAttribute('fill', `rgb(${l.r | 0},${l.g | 0},${l.b | 0})`);
      y = ny;
      top = l;
    });
    const has = top && this.spec.bottom - y > 0.6;
    this.meniscus.setAttribute('y', (y - 1).toFixed(2));
    this.meniscus.setAttribute('opacity', has ? 0.45 : 0);
    this.shade.setAttribute('y', y.toFixed(2));
    this.shade.setAttribute('opacity', has ? 1 : 0);
    if (this.foamO > 0.01 && has) {
      const fh = Math.min(this.foamH, (this.spec.bottom - y) * 0.6);
      this.foam.setAttribute('y', y.toFixed(2));
      this.foam.setAttribute('height', fh.toFixed(2));
      this.foam.setAttribute('fill', this.foamColor || '#fff');
      this.foam.setAttribute('opacity', this.foamO.toFixed(3));
      this.foamDots.setAttribute('y', y.toFixed(2));
      this.foamDots.setAttribute('height', fh.toFixed(2));
      this.foamDots.setAttribute('opacity', (this.foamO * 0.7).toFixed(3));
    } else {
      this.foam.setAttribute('opacity', 0);
      this.foamDots.setAttribute('opacity', 0);
    }
    // kabarcıklar
    const depth = this.spec.bottom - y;
    for (let i = 0; i < this.bubbles.length; i++) {
      const c = this.bubbles[i];
      if (this.fizz < 0.01 || !has || depth < 8) { c.setAttribute('opacity', 0); continue; }
      const sp = 0.18 + hashf(i, 1) * 0.35;
      const ph = (t * sp + hashf(i, 3)) % 1;
      const by = this.spec.bottom - 4 - ph * (depth - 6);
      const w = lerpHw(this.hw, by) - 6;
      const bx = this.cx + (hashf(i, 4) - 0.5) * 2 * w + Math.sin(t * 3 + i) * 1.5;
      c.setAttribute('cx', bx.toFixed(1));
      c.setAttribute('cy', by.toFixed(1));
      c.setAttribute('opacity', (this.fizz * Math.sin(ph * Math.PI) * 0.85).toFixed(2));
    }
    // karıştırma girdabı
    if (this.swirl > 0.01 && has) {
      const w = lerpHw(this.hw, y) * 0.7;
      this.swirlEl.setAttribute('cx', this.cx);
      this.swirlEl.setAttribute('cy', (y + 5).toFixed(1));
      this.swirlEl.setAttribute('rx', w.toFixed(1));
      this.swirlEl.setAttribute('ry', 4);
      this.swirlEl.setAttribute('stroke-dashoffset', (-t * 90).toFixed(1));
      this.swirlEl.setAttribute('opacity', (this.swirl * 0.55).toFixed(2));
    } else this.swirlEl.setAttribute('opacity', 0);
    if (this.vortex > 0.01 && has) {
      const w = lerpHw(this.hw, y) * 0.75, d = Math.min(depth * 0.7, 120) * this.vortex;
      const wob = Math.sin(t * 20) * 3;
      this.vortexEl.setAttribute('d', `M${this.cx - w},${y} C${this.cx - w * 0.4},${y + 4} ${this.cx - 8 + wob},${y + d * 0.6} ${this.cx},${y + d} C${this.cx + 8 + wob},${y + d * 0.6} ${this.cx + w * 0.4},${y + 4} ${this.cx + w},${y} Z`);
      this.vortexEl.setAttribute('opacity', (this.vortex * 0.18).toFixed(2));
    } else this.vortexEl.setAttribute('opacity', 0);
  }
}

// --------------------------------------------------------------------------

export class Stage {
  constructor(root, cocktail, { onStep, onTime, onDone } = {}) {
    this.root = root;
    this.c = cocktail;
    this.onStep = onStep;
    this.onTime = onTime;
    this.onDone = onDone;
    this.actors = [];
    this.byKey = {};
    this.uidN = 0;
    this.visible = false;
    this.lastStep = -1;
    this._tick = this._tick.bind(this);
    this.build();
    this.compile();
    gsap.ticker.add(this._tick);
  }

  uid(p) { return `st${p}${this.uidN++}`; }

  actor(node, o, key) {
    const a = new Actor(node, o);
    this.actors.push(a);
    if (key) this.byKey[key] = a;
    return a;
  }

  build() {
    const c = this.c;
    const svg = svgEl('svg', { viewBox: '0 0 1200 700', class: 'stage-svg', role: 'img', 'aria-label': t(`${c.name} hazırlanışı animasyonu`, `${c.name} preparation animation`) });
    svg.style.setProperty('--st-spot', c.palette.b);
    // foto modu: Codex sprite'ları hazırsa her nesne fotoğrafla çizilir
    this.P = Ph.photoMode(c);
    const S = (this.S = (k) => (this.P && k ? sprite(k.replace(/^sp-/, '')) : null));
    if (this.P) Ph.preload(c);
    const marble = S('tex-marble');
    svg.appendChild(svgEl('defs', {}, A.defs(c.palette) + Ph.fxDefs(c.palette.b) + (marble ? Ph.marbleDef(marble) : '')));
    this.svg = svg;
    this.defs = svg.querySelector('defs');
    svg.classList.toggle('is-photo', !!this.P);

    this.gl = A.GLASSES[c.glass];
    const gm = S(Ph.glassKey(c.glass));
    if (gm && gm.rows) this.gl = Ph.glassFromSprite(gm, this.gl, { opaque: !!this.gl.opaque }) || this.gl;
    this.hasVessel = c.vessel !== 'glass';
    this.GX = this.hasVessel ? 935 : 760;
    this.VX = 700;
    this.JX = 535;

    // sahne kamerası
    const camG = svgEl('g');
    svg.appendChild(camG);
    // varsayılan kamera: tezgâh hizasından %12 yakın
    this.cam = this.actor(camG, { s: 1.12, x: 600 - 1.12 * 600, y: COUNTER - 1.12 * COUNTER }, 'cam');
    // arka bar: fotoğraf (varsa) ya da bulanık şişe siluetleri ve bokeh ışıklar
    const bbm = S('tex-backbar');
    const bb = bbm ? svgEl('g', { class: 'backbar' }, Ph.backbar(bbm, COUNTER)) : svgEl('g', { class: 'backbar', filter: 'url(#st-bokeh)', opacity: 0.55 });
    const tints = [c.palette.a, c.palette.b, c.palette.c, '#d4af37', '#7a2e0e', '#2a6f62'];
    let bx = bbm ? 9999 : -120;
    let k = 0;
    while (bx < 1340) {
      const w = 34 + hashf(k, 1) * 30, h = 90 + hashf(k, 2) * 90;
      const col = tints[k % tints.length];
      bb.innerHTML += `<rect x="${bx}" y="${318 - h}" width="${w}" height="${h}" rx="${w * 0.3}" fill="${col}" opacity="${0.35 + hashf(k, 3) * 0.35}"/><rect x="${bx + w * 0.35}" y="${318 - h - 30}" width="${w * 0.3}" height="34" rx="4" fill="${col}" opacity=".35"/>`;
      bx += w + 14 + hashf(k, 4) * 26;
      k++;
    }
    if (!bbm) bb.innerHTML += `<rect x="-200" y="318" width="1600" height="6" fill="${c.palette.b}" opacity=".35"/>`;
    for (let i = 0; i < (bbm ? 0 : 9); i++) bb.innerHTML += `<circle cx="${80 + i * 140 + hashf(i, 5) * 60}" cy="${70 + hashf(i, 6) * 120}" r="${18 + hashf(i, 7) * 26}" fill="${tints[i % tints.length]}" opacity=".5"/>`;
    camG.appendChild(bb);
    // spot ışık
    camG.appendChild(svgEl('ellipse', { cx: this.hasVessel ? 830 : 700, cy: 380, rx: 520, ry: 330, fill: 'url(#st-spot)', class: 'stage-spot' }));
    // tezgâh
    const counter = svgEl('g');
    if (marble) counter.innerHTML = Ph.counter(COUNTER, c.palette.b);
    else counter.innerHTML = `<rect x="-400" y="${COUNTER}" width="2000" height="400" fill="url(#st-counter)"/>
      <rect x="-400" y="${COUNTER}" width="2000" height="2" fill="${c.palette.b}" opacity=".55"/>
      <rect x="-400" y="${COUNTER + 2}" width="2000" height="10" fill="#fff" opacity=".04"/>`;
    camG.appendChild(counter);
    const actorsG = svgEl('g', { id: this.uid('actors') });
    const refl = svgEl('use', { href: `#${actorsG.id}`, transform: `matrix(1 0 0 -1 0 ${COUNTER * 2})`, mask: 'url(#st-reflmask)', opacity: 0.22 });
    camG.appendChild(refl);
    camG.appendChild(actorsG);
    this.actorsG = actorsG;

    // garnitür tahtası
    const bdm = S('t-board');
    const bd = bdm ? Ph.board(bdm) : null;
    this.boardLift = bd ? Math.max(0, bd.H * 0.82 - 10) : 0;
    const board = svgEl('g', {}, bd ? bd.art : A.boardArt());
    actorsG.appendChild(board);
    this.board = this.actor(board, { x: 1078, y: COUNTER }, 'board');

    // tuz tabağı
    if (c.steps.some((s) => s.a === 'rim')) {
      const pm = S('t-plate');
      const plate = svgEl('g', {}, pm ? Ph.plate(pm) : A.plateArt());
      actorsG.appendChild(plate);
      this.plate = this.actor(plate, { x: 1360, y: COUNTER - 8, o: 1 }, 'plate');
    }

    // şişeler
    const bottles = c.ingredients.filter((i) => i.bottle);
    const n = bottles.length;
    // 5'ten fazla şişe: arka sıra (küçük, biraz geride) + ön sıra
    const front = n > 5 ? bottles.slice(0, Math.ceil(n / 2)) : bottles;
    const back = n > 5 ? bottles.slice(Math.ceil(n / 2)) : [];
    const mid = 270;
    const labelStyles = [
      { bg: '#f3ead7', line: '#b08d4a', ink: '#2a1d10' },
      { bg: '#141217', line: c.palette.b, ink: '#f6efe4' },
      { bg: c.palette.a, line: '#fff', ink: '#fff' },
      { bg: '#e9dcc0', line: '#7a5a1c', ink: '#3a2410' },
      { bg: '#0f2a2a', line: '#d4af37', ink: '#f3e7c8' },
    ];
    this.bottle = {};
    this.bottleIdx = {};
    const place = (row, isBack) => {
      const m = row.length;
      const sp = m > 1 ? Math.min(isBack ? 92 : 100, 350 / (m - 1)) : 0;
      row.forEach((ing, i) => {
        const k = bottles.indexOf(ing);
        const spec = A.bottleSpec(ing.bottle);
        const bm = S(ing.sprite);
        const ph = bm ? Ph.bottleFromSprite(bm, spec.cup ? 58 : spec.H) : null;
        const g = svgEl('g', {}, ph ? ph.art : A.bottleArt(ing, this.uid('b'), labelStyles[k % labelStyles.length]));
        actorsG.appendChild(g);
        const x = mid + (i - (m - 1) / 2) * sp + (isBack ? sp / 2 : 0);
        const s0 = isBack ? 0.84 : 1;
        const H = (ph ? ph.below : spec.cup ? 46 : spec.H) * s0;
        const ax = ph ? x + ph.dx * s0 : spec.cup ? x + 31 * s0 : x;
        const a = this.actor(g, { x: ax, y: COUNTER - H - (isBack ? 16 : 0), s: s0, px: 0, py: 0 }, 'b:' + ing.id);
        a.home = { x: a.x, y: a.y };
        this.bottle[ing.id] = a;
      });
    };
    place(back, true);
    place(front, false);

    // karıştırma kabı
    const vt = c.vessel;
    if (this.hasVessel) {
      let vs = A.VESSELS[vt];
      const vm = S('g-' + vt);
      if (vm && vm.rows) vs = Ph.glassFromSprite(vm, vs, { stem: false, lift: vt === 'blender' ? 72 : 0 }) || vs;
      if (vt === 'blender') {
        const bbm2 = S('t-blender-base');
        const base = svgEl('g', {}, bbm2 ? Ph.blenderBase(bbm2) : A.blenderBaseArt());
        actorsG.appendChild(base);
        this.blBase = this.actor(base, { x: this.VX, y: COUNTER }, 'blbase');
      }
      const vg = svgEl('g');
      actorsG.appendChild(vg);
      const va = this.actor(vg, { x: this.VX + vs.rim, y: COUNTER + vs.rimY, px: vs.rim, py: vs.rimY }, 'vessel');
      va.home = { x: va.x, y: va.y };
      this.vesselA = va;
      this.vessel = this.makeContainer(va, vg, vs, vs.hw || HW[vt], vt);
      if (vt === 'shaker') {
        const tm = S('t-tin');
        const tin = svgEl('g', {}, tm ? Ph.tin(tm, vs) : A.tinArt());
        vg.appendChild(tin);
        this.tin = this.actor(tin, { o: 0 }, 'tin');
        this.tinFrost = tin.querySelector('.tin-frost');
        this.frost = { o: 0 };
      }
      if (vt === 'blender') {
        vg.insertBefore(svgEl('g', {}, A.blenderJarExtras()), vg.firstChild);
        const lid = svgEl('g', {}, A.blenderLidArt());
        vg.appendChild(lid);
        this.lid = this.actor(lid, { o: 0 }, 'lid');
      }
      const sm = S('t-strainer');
      const strainer = svgEl('g', {}, sm ? Ph.strainer(sm, vs.rim) : A.strainerArt(vs.rim));
      vg.appendChild(strainer);
      this.strainer = this.actor(strainer, { x: 0, y: vs.rimY, o: 0 }, 'strainer');
    }

    // ölçek
    const jg = svgEl('g');
    actorsG.appendChild(jg);
    const JS = 1.32;
    this.JS = JS;
    const jm = S('g-jigger');
    const J = jm && jm.rows ? Ph.jiggerFromSprite(jm) : null;
    this.jiggerA = this.actor(jg, { x: this.JX + (J ? J.rimHalf : 23) * JS, y: COUNTER - 82 * JS, s: JS }, 'jigger');
    this.jiggerA.home = { x: this.jiggerA.x, y: this.jiggerA.y };
    this.jigger = J
      ? this.makeContainer(this.jiggerA, jg, { ...J.spec, bowlBack: '', bowlFront: J.art }, J.hw, 'jigger')
      : this.makeContainer(this.jiggerA, jg, { ...A.JIGGER, bowlBack: A.jiggerBack(), bowlFront: A.jiggerFront() }, [[47, 7], [4, 20]], 'jigger');
    this.jLayer = this.jigger.addLayer('#ffffff');

    // servis bardağı
    const gg = svgEl('g');
    actorsG.appendChild(gg);
    const gl = this.gl;
    this.glassA = this.actor(gg, { x: this.GX, y: COUNTER + gl.rimY / 2, px: 0, py: gl.rimY / 2 }, 'glass');
    this.glassA.home = { x: this.glassA.x, y: this.glassA.y };
    this.glass = this.makeContainer(this.glassA, gg, gl, gl.hw || HW[c.glass], 'glass');
    this.glass.foamColor = c.foam || '#fff';
    this.glass.foamH = c.glass === 'coupe' ? 12 : 9;
    this.salt = { o: 0, el: gg.querySelector('.salt-rim') };

    // akış
    this.streamG = svgEl('g');
    this.streamPath = svgEl('path', { fill: 'none', 'stroke-linecap': 'round', opacity: 0.94 });
    this.streamHi = svgEl('path', { fill: 'none', 'stroke-linecap': 'round', stroke: '#fff', opacity: 0.35 });
    this.splash = svgEl('ellipse', { opacity: 0 });
    this.streamG.append(this.streamPath, this.streamHi, this.splash);
    this.drips = [];
    for (let i = 0; i < 5; i++) { const d = svgEl('circle', { r: 1.5, opacity: 0 }); this.streamG.appendChild(d); this.drips.push(d); }
    actorsG.appendChild(this.streamG);
    this.stream = { src: 0, tgt: 0, w: 0, len: 0, cut: 0, r: 255, g: 255, b: 255 };
    this.srcList = [];
    this.tgtList = [this.jigger, this.vessel, this.glass];

    // damlalar
    this.dropsG = svgEl('g');
    actorsG.appendChild(this.dropsG);

    // garnitürler (tahtada bekler)
    this.garn = {};
    const items = [...c.garnish];
    items.forEach((type, i) => {
      const g = svgEl('g', {}, this.gArt(type));
      actorsG.appendChild(g);
      const restY = -this.boardLift + ({ mint: COUNTER - 12, basil: COUNTER - 12, celery: COUNTER - 12, olive: COUNTER - 60, cherry: COUNTER - 22, pineapple: COUNTER - 28, lemonTwist: COUNTER - 60, orangeTwist: COUNTER - 44, beans: COUNTER - 22, orangePeel: COUNTER - 18, lemonPeel: COUNTER - 18, nutmeg: COUNTER - 14, raspberry: COUNTER - 16, blackberry: COUNTER - 16, chili: COUNTER - 16, passionfruit: COUNTER - 14, ginger: COUNTER - 40, lemonWedge: COUNTER - 18, orangeWedge: COUNTER - 18 }[type] ?? COUNTER - 30);
      const restR = { mint: -80, basil: -80, celery: -88, olive: 45, lemonTwist: -90, orangeTwist: -90, ginger: 40 }[type] ?? 0;
      const x = 1078 + (i - (items.length - 1) / 2) * 50;
      const a = this.actor(g, { x, y: restY, r: restR, s: 0.82 }, 'g:' + type);
      this.garn[type] = a;
    });
    const fl = svgEl('g', {}, A.garnishArt('flame'));
    actorsG.appendChild(fl);
    this.flame = this.actor(fl, { o: 0 }, 'flame');

    // ışıltılar (final)
    this.sparkles = [];
    for (let i = 0; i < 12; i++) {
      const g = svgEl('g', {}, `<path d="M0,-10 Q0,0 10,0 Q0,0 0,10 Q0,0 -10,0 Q0,0 0,-10 Z" fill="${i % 2 ? '#fff' : c.palette.b}"/>`);
      actorsG.appendChild(g);
      const a = this.actor(g, { o: 0, s: 0 });
      this.sparkles.push(a);
    }

    // HUD rozeti
    const badge = svgEl('g', { class: 'stage-badge' });
    badge.innerHTML = `<rect x="-150" y="-34" width="300" height="68" rx="34" fill="#0b0909" fill-opacity=".62" stroke="${c.palette.b}" stroke-opacity=".55"/>
      <text class="bd-name" x="0" y="-11" text-anchor="middle" font-size="10.5" letter-spacing="3.2" font-weight="700" fill="${c.palette.b}" font-family="Manrope Variable, Manrope, sans-serif"></text>
      <text class="bd-shot" x="-8" y="21" text-anchor="end" font-size="25" font-style="italic" fill="#fff" font-family="Fraunces Variable, Fraunces, serif"></text>
      <text class="bd-ml" x="4" y="20" text-anchor="start" font-size="14" fill="#fff" fill-opacity=".7" font-family="Manrope Variable, Manrope, sans-serif"></text>`;
    svg.appendChild(badge);
    this.badgeEls = { name: badge.querySelector('.bd-name'), shot: badge.querySelector('.bd-shot'), ml: badge.querySelector('.bd-ml') };
    this.badge = this.actor(badge, { x: 600, y: 64, o: 0 });
    Object.assign(this.badge, { k: 0, ml: 0 });

    this.root.appendChild(svg);
  }

  gArt(type) {
    return (this.P && this.S(Ph.garnishKey(type)) && Ph.garnish(type)) || A.garnishArt(type);
  }

  makeContainer(actor, g, spec, hw, kind) {
    const uid = this.uid('c');
    const cont = new Container(actor, spec, uid, hw);
    this.defs.appendChild(cont.clip);
    const back = spec.photo ? '' : spec.bowlBack ?? A.glassBack(spec);
    const front = spec.photo ? Ph.glassFront(spec, uid, A.saltRim(spec, uid)) : spec.bowlFront ?? A.glassFront(spec, uid);
    g.appendChild(svgEl('g', {}, back));
    g.appendChild(cont.clipG);
    cont.inside = svgEl('g');
    g.appendChild(cont.inside);
    g.appendChild(svgEl('g', {}, front));
    cont.kind = kind;
    cont.g = g;
    return cont;
  }

  srcIndex(actor) {
    let i = this.srcList.indexOf(actor);
    if (i < 0) { this.srcList.push(actor); i = this.srcList.length - 1; }
    return i;
  }

  // ---------------------------------------------------------------- ice
  makeIce(cont, kind, count) {
    const spec = cont.spec;
    const pieces = [];
    const add = (art, x, y, r) => {
      const g = svgEl('g', {}, art);
      cont.inside.appendChild(g);
      const a = this.actor(g, { x, y, r, o: 0 });
      a.restY = y;
      pieces.push(a);
    };
    const cm = this.S('ice-cube'), km = this.S('ice-crushed');
    const cube = (s) => (cm ? Ph.iceCube(cm, s) : A.iceCube(s));
    if (kind === 'block') {
      const s = Math.min(62, lerpHw(cont.hw, spec.bottom) * 1.1);
      add(cube(s), cont.cx + 2, spec.bottom - s / 2 - 1, -4);
      return pieces;
    }
    const crushed = kind === 'crushed';
    const photoCrushed = crushed && km;
    const size = crushed ? (photoCrushed ? 24 : 13) : Math.min(30, Math.max(22, cont.hwMax * 0.55));
    const n = count ?? (crushed ? (photoCrushed ? 40 : 110) : 6);
    let y = spec.bottom - size / 2 - 1;
    let placed = 0, row = 0;
    const maxH = spec.bottom - (spec.bottom - spec.top) * (crushed ? (cont.kind === 'glass' ? 0.8 : 0.5) : 0.85);
    while (placed < n && y > maxH) {
      const hw = Math.max(size * 0.3, lerpHw(cont.hw, y) - size * 0.42);
      const per = Math.max(1, Math.floor((hw * 2 + size * 0.45) / (size * (crushed ? 0.8 : 1.0))));
      for (let i = 0; i < per && placed < n; i++) {
        const fx = per === 1 ? 0 : -hw + (i / (per - 1)) * hw * 2;
        const jx = (hashf(placed, row) - 0.5) * size * 0.35;
        const jy = (hashf(placed, row + 9) - 0.5) * size * 0.25;
        const art = photoCrushed ? Ph.iceCrushed(km, size * (0.85 + hashf(placed, 5) * 0.4), hashf(placed, 7)) : crushed ? A.iceShard(size * (0.8 + hashf(placed, 5) * 0.5), hashf(placed, 7)) : cube(size);
        add(art, cont.cx + fx + jx, y + jy, (hashf(placed, 3) - 0.5) * 40);
        placed++;
      }
      y -= size * (crushed ? 0.62 : 0.86);
      row++;
    }
    return pieces;
  }

  // ---------------------------------------------------------------- compile
  compile() {
    const c = this.c, tl = gsap.timeline({ paused: true, onComplete: () => this.onDone && this.onDone() });
    this.tl = tl;
    const gl = this.gl;
    const steps = [];
    this.steps = steps;
    let T = 0;
    const mark = (title, text, kind) => steps.push({ title, text, kind, t0: T });
    const ing = (id) => c.ingredients.find((i) => i.id === id);
    const ingIdx = (id) => c.ingredients.findIndex((i) => i.id === id);
    const call = (fn, at) => tl.call(() => { if (!this.seeking) fn(); }, null, at);
    const ts = () => this.tl.timeScale() || 1;
    const panX = (x) => ((x - 600) / 600) * 0.75;
    const isThick = (I) => /şurup|orgeat|krema|likör|bal|cream|syrup/i.test(I.name + ' ' + (I.label || ''));
    const vesselMat = () => (c.vessel === 'shaker' ? 'tin' : 'glass');
    const method = c.steps.some((s) => s.a === 'blend') ? 'blend' : c.steps.some((s) => s.a === 'shake') ? 'shake' : c.steps.some((s) => s.a === 'stir' && s.in === 'vessel') ? 'stir' : 'none';
    const finalC = rgbOf(c.final);

    // --- hacim ölçekleri
    const dash = (i) => (i.dashes ? i.dashes * 2 : i.ml || 4);
    const toVessel = (s) => !!this.vessel && ((s.a === 'pour' && s.to === 'vessel') || (s.a === 'top' && s.to === 'vessel') || (s.a === 'dash' && s.to === 'vessel'));
    let vesselTotal = 0;
    c.steps.forEach((s) => { if (toVessel(s)) vesselTotal += s.a === 'dash' ? dash(ing(s.ing)) : ing(s.ing).ml || 0; });
    if (this.vessel) this.vessel.k = Math.min(2.4, (0.48 * this.vessel.spec.cap) / Math.max(1, vesselTotal));
    let glassTotal = 0;
    c.steps.forEach((s) => {
      if (toVessel(s)) return;
      if (s.a === 'pour' || s.a === 'top' || s.a === 'float') glassTotal += ing(s.ing).ml || 0;
      if (s.a === 'dash') glassTotal += dash(ing(s.ing));
      if (s.a === 'strain' || s.a === 'dump') glassTotal += vesselTotal * DILUTION[method];
    });
    this.glass.k = (gl.fill * gl.cap) / Math.max(1, glassTotal);
    const finalLevel = this.glass.levelLocal(gl.fill * gl.cap);

    // --- yardımcılar
    const streamOn = (at, srcActor, tgtCont, hex, dur, w = 7) => {
      const col = rgbOf(hex);
      tl.set(this.stream, { src: this.srcIndex(srcActor), tgt: this.tgtList.indexOf(tgtCont), r: col.r, g: col.g, b: col.b, len: 0, cut: 0 }, at);
      tl.to(this.stream, { w, duration: 0.08 }, at);
      tl.to(this.stream, { len: 800, duration: 0.24, ease: 'power1.in' }, at);
      tl.to(this.stream, { cut: 1, duration: 0.16, ease: 'power1.in' }, at + dur);
      tl.set(this.stream, { w: 0, len: 0, cut: 0 }, at + dur + 0.17);
    };
    const showBadge = (at, i, from = 0) => {
      tl.set(this.badge, { k: i, ml: from }, at);
      tl.to(this.badge, { o: 1, y: 64, duration: 0.3, ease: 'power2.out' }, at);
    };
    const hideBadge = (at) => tl.to(this.badge, { o: 0, duration: 0.3 }, at);
    const liftTo = (a, at, P, r, d = 0.62) => {
      tl.to(a, { y: a.home.y - 36, duration: 0.22, ease: 'power2.out' }, at);
      tl.to(a, { x: P.x, y: P.y, r, duration: d, ease: 'power3.inOut' }, at + 0.16);
      return 0.16 + d;
    };
    const goHome = (a, at, d = 0.6) => {
      tl.to(a, { x: a.home.x, y: a.home.y - 30, r: 0, duration: d, ease: 'power3.inOut' }, at);
      tl.to(a, { y: a.home.y, duration: 0.22, ease: 'power2.in' }, at + d - 0.02);
      call(() => sfx.tap({ soft: true, pan: ((a.home.x - 600) / 600) * 0.75 }), at + d + 0.19);
      return d + 0.2;
    };
    const contFor = (to) => (to === 'glass' ? this.glass : this.vessel);
    const pourPoint = (cont, lift = 36) => {
      const a = cont.actor;
      const [x, y] = a.world(cont.cx, cont.spec.rimY ?? cont.spec.top);
      const hx = a.home ? a.home.x - a.x : 0, hy = a.home ? a.home.y - a.y : 0;
      return { x: x + hx + 2, y: y + hy - lift };
    };
    const glassLevelWorld = (total) => COUNTER + this.glass.levelLocal(total);
    const levelWorld = (cont, total) => {
      const a = cont.actor;
      const [, y] = a.world(cont.cx, cont.levelLocal(total));
      return y + (a.home ? a.home.y - a.y : 0);
    };
    const glassAdd = (hex, extra) => this.glass.addLayer(hex, extra);
    // kamera: her adımda hareketin olduğu yere yumuşakça yaklaşır (odak noktası fx,fy ekranda 600,380'e gelir)
    const camTo = (at, fx, fy, s = 1.26, d = 0.95) => tl.to(this.cam, { s, x: 600 - s * fx, y: 380 - s * fy, duration: d, ease: 'power2.inOut' }, at);
    tl.fromTo(this.cam, { s: 1.02, x: 600 - 1.02 * 600, y: 380 - 1.02 * 399 }, { s: 1.12, x: 600 - 1.12 * 600, y: 380 - 1.12 * 399, duration: 1.7, ease: 'power2.out' }, 0);

    // --- giriş
    mark(t('Hazırlık', 'Mise en place'), t(`${c.name} için tezgâh hazır. Malzemeler ve ekipman yerinde.`, `The bar is set for the ${c.name}. Ingredients and tools are in place.`), 'intro');
    const VNAME = { shaker: 'the shaker', mixing: 'the mixing glass', blender: 'the blender' };
    const toWhere = (inGlass) => (inGlass ? 'the glass' : VNAME[c.vessel] || 'the glass');
    const introActors = [...Object.values(this.bottle), this.jiggerA, this.glassA, this.board, ...(this.vesselA ? [this.vesselA] : []), ...(this.blBase ? [this.blBase] : []), ...Object.values(this.garn)];
    introActors.forEach((a, i) => tl.fromTo(a, { o: 0, y: a.y + 40 }, { o: 1, y: a.y, duration: 0.7, ease: 'power3.out' }, 0.05 * i));
    T = 1.4;

    const stepTitle = {
      ice: t('Buz', 'Ice'), shake: t('Çalkala', 'Shake'), strain: t('Süz', 'Strain'), dump: t('Boşalt', 'Pour it all'), stir: t('Karıştır', 'Stir'), muddle: t('Ez', 'Muddle'), blend: t('Blender', 'Blend'), rim: t('Tuzlu kenar', 'Salt rim'), garnish: t('Süsle', 'Garnish'), float: t('Yüzdür', 'Float'),
    };

    // --- adımlar
    c.steps.forEach((s, si) => {
      const I = s.ing ? ing(s.ing) : null;
      const tx = (to) => (to === 'vessel' && this.vessel ? this.VX : this.GX);
      const CAM = {
        pour: () => camTo(T, (this.JX + tx(s.to)) / 2 + 10, COUNTER - 190, 1.24),
        top: () => camTo(T, tx(s.to) - 40, COUNTER - 200, 1.22),
        float: () => camTo(T, this.GX - 40, COUNTER - 200, 1.24),
        dash: () => camTo(T, tx(s.to), COUNTER - 185, 1.3),
        drop: () => camTo(T, tx(s.to), COUNTER - 150, 1.36),
        muddle: () => camTo(T, tx(s.in), COUNTER - 170, 1.38),
        ice: () => camTo(T, tx(s.to), COUNTER - 170, 1.3),
        shake: () => camTo(T, this.VX - 20, COUNTER - 235, 1.2),
        blend: () => camTo(T, this.VX, COUNTER - 210, 1.2),
        stir: () => camTo(T, tx(s.in), COUNTER - 190, 1.34),
        strain: () => camTo(T, (this.VX + this.GX) / 2, COUNTER - 205, 1.2),
        dump: () => camTo(T, (this.VX + this.GX) / 2, COUNTER - 205, 1.2),
        rim: () => camTo(T, this.GX + 30, COUNTER - 150, 1.22),
        garnish: () => camTo(T, this.GX + 50, COUNTER - 175, 1.28),
      };
      if (CAM[s.a]) CAM[s.a]();
      switch (s.a) {
        case 'pour': {
          const cont = contFor(s.to);
          const target = s.to === 'glass' ? gl.dative : this.vessel.spec.name;
          const sl = shotLabel(I.ml);
          const amount = sl.endsWith('ml') ? sl : `${sl} (${I.ml} ml)`;
          mark(`${sl} ${I.name}`, s.text || t(`${target} ${amount} ${I.name} ekle`, `Add ${amount} ${I.name} to ${toWhere(s.to === 'glass')}`), 'pour');
          const b = this.bottle[I.id];
          const J = this.jiggerA;
          const layer = cont.addLayer(I.color);
          const chunks = [];
          let rest = I.ml;
          while (rest > 0.01) { chunks.push(Math.min(30, rest)); rest -= Math.min(30, rest); }
          showBadge(T, ingIdx(I.id));
          const pJ = { x: this.JX + 1, y: COUNTER - 82 * this.JS - 58 };
          const pT = pourPoint(cont, 34);
          T += liftTo(b, T, pJ, 118) + 0.04;
          let acc = 0;
          chunks.forEach((ml, ci) => {
            const fd = 0.3 + (ml / 30) * 0.48;
            streamOn(T, b, this.jigger, I.color, fd, 6.5);
            tl.set(this.jLayer, rgbOf(I.color), T);
            tl.to(this.jLayer, { ml, duration: fd, ease: 'none' }, T + 0.12);
            tl.to(this.badge, { ml: acc + ml, duration: fd, ease: 'none' }, T + 0.12);
            call(() => sfx.pour(fd / ts(), { target: 'jigger', thick: isThick(I), pan: panX(this.JX) }), T);
            T += fd + 0.2;
            tl.to(b, { r: 78, x: pJ.x - 34, y: pJ.y - 34, duration: 0.3, ease: 'power2.out' }, T - 0.06);
            tl.to(J, { y: J.home.y - 40, duration: 0.2, ease: 'power2.out' }, T);
            tl.to(J, { x: pT.x, y: pT.y, r: 108, duration: 0.5, ease: 'power3.inOut' }, T + 0.14);
            T += 0.62;
            const pd = 0.42;
            streamOn(T, J, cont, I.color, pd, 7);
            tl.to(this.jLayer, { ml: 0, duration: pd, ease: 'power1.in' }, T + 0.08);
            layer.acc += ml * cont.k;
            tl.to(layer, { ml: layer.acc, duration: pd, ease: 'none' }, T + 0.1);
            call(() => sfx.pour(pd / ts(), { target: s.to === 'glass' ? 'glass' : vesselMat(), thick: isThick(I), fizz: !!I.fizz, pan: panX(s.to === 'glass' ? this.GX : this.VX) }), T);
            T += pd + 0.16;
            tl.to(J, { x: J.home.x, y: J.home.y, r: 0, duration: 0.5, ease: 'power3.inOut' }, T);
            if (ci < chunks.length - 1) {
              tl.to(b, { x: pJ.x, y: pJ.y, r: 118, duration: 0.42, ease: 'power2.inOut' }, T + 0.12);
              T += 0.56;
            }
            acc += ml;
          });
          cont.acc += I.ml * cont.k;
          T += goHome(b, T - 0.05) - 0.25;
          hideBadge(T);
          T += 0.15;
          break;
        }
        case 'top':
        case 'float': {
          const isFloat = s.a === 'float';
          const cont = !isFloat && s.to === 'vessel' && this.vessel ? this.vessel : this.glass;
          const inGlass = cont === this.glass;
          mark(isFloat ? `${t('Yüzdür', 'Float')}: ${I.name}` : `${shotLabel(I.ml)} ${I.name}`, s.text || t(`${inGlass ? gl.dative : this.vessel.spec.name} ${I.name} ekle`, `Add ${I.name} to ${toWhere(inGlass)}`), s.a);
          const b = this.bottle[I.id];
          const layer = cont.addLayer(I.color, { float: isFloat });
          showBadge(T, ingIdx(I.id));
          let spoon;
          if (isFloat) {
            const g = svgEl('g', {}, this.S('t-spoon') ? Ph.spoon(this.S('t-spoon')) : A.spoonArt());
            this.glass.inside.appendChild(g);
            spoon = this.actor(g, { o: 0, r: -8 });
            const lvl = this.glass.levelLocal(this.glass.acc);
            tl.fromTo(spoon, { x: 6, y: lvl - 200, o: 0 }, { y: lvl - 2, o: 1, duration: 0.55, ease: 'power2.out' }, T);
          }
          const pp = pourPoint(cont, isFloat ? 70 : 48);
          const P = { x: pp.x + (isFloat ? 4 : 0), y: pp.y };
          T += liftTo(b, T, P, isFloat ? 104 : 112, 0.7) + 0.05;
          const dur = isFloat ? 1.3 : 0.8 + (Math.min(I.ml || 30, 120) / 60) * 0.55;
          streamOn(T, b, cont, I.color, dur, isFloat ? 4 : 7);
          cont.acc += (I.ml || 0) * cont.k;
          tl.to(layer, { ml: (I.ml || 0) * cont.k, duration: dur, ease: 'none' }, T + 0.15);
          tl.to(this.badge, { ml: I.ml || 0, duration: dur, ease: 'none' }, T + 0.15);
          if (I.fizz && inGlass) { tl.to(this.glass, { fizz: 1, duration: 0.6 }, T + 0.3); call(() => sfx.fizz((dur + 1.2) / ts(), { pan: panX(this.GX) }), T + 0.2); }
          call(() => sfx.pour(dur / ts(), { target: inGlass ? 'glass' : vesselMat(), thick: isThick(I), fizz: !!I.fizz, pan: panX(inGlass ? this.GX : this.VX) }), T);
          T += dur + 0.25;
          T += goHome(b, T) - 0.3;
          if (spoon) tl.to(spoon, { y: '-=160', o: 0, duration: 0.5, ease: 'power2.in' }, T - 0.4);
          hideBadge(T - 0.1);
          T += 0.1;
          break;
        }
        case 'dash': {
          const n = I.dashes || 1;
          mark(I.dashes ? `${n} ${t('damla', n > 1 ? 'dashes' : 'dash')} ${I.name}` : I.name, s.text, 'dash');
          const b = this.bottle[I.id];
          const cont = s.to === 'vessel' && this.vessel ? this.vessel : this.glass;
          const layer = cont.addLayer(I.color);
          const pp = pourPoint(cont, 66);
          const P = { x: pp.x - 4, y: pp.y };
          T += liftTo(b, T, P, I.dashes ? 168 : 150, 0.65) + 0.05;
          const per = dash(I) / n;
          for (let i = 0; i < n; i++) {
            tl.to(b, { y: P.y + 16, duration: 0.09, ease: 'power2.in' }, T);
            tl.to(b, { y: P.y, duration: 0.14, ease: 'power2.out' }, T + 0.09);
            const d = svgEl('ellipse', { rx: I.dashes ? 3.4 : 5, ry: I.dashes ? 4.6 : 7, fill: I.color });
            this.dropsG.appendChild(d);
            const da = this.actor(d, { o: 0 });
            cont.acc += per * cont.k;
            const ly = levelWorld(cont, cont.acc);
            tl.fromTo(da, { x: P.x, y: P.y + 6, o: 1 }, { y: ly, duration: 0.3, ease: 'power2.in' }, T + 0.06);
            tl.set(da, { o: 0 }, T + 0.37);
            tl.to(layer, { ml: (i + 1) * per * cont.k, duration: 0.18 }, T + 0.33);
            call(() => sfx.drip({ pan: panX(cont === this.glass ? this.GX : this.VX) }), T + 0.33);
            T += 0.36;
          }
          T += 0.1;
          T += goHome(b, T, 0.55) - 0.3;
          break;
        }
        case 'drop': {
          const item = { sugar: 'sugar', mint: 'mintLeaves', basil: 'basilLeaves', lime: 'limeChunks', berries: 'berries' }[s.item] || (/şeker|sugar/i.test(I.name) ? 'sugar' : /fesleğen|basil/i.test(I.name) ? 'basilLeaves' : /lime|limon/i.test(I.name) ? 'limeChunks' : /böğürtlen|ahududu|berry|çilek/i.test(I.name) ? 'berries' : 'mintLeaves');
          const cont = s.to === 'vessel' && this.vessel ? this.vessel : this.glass;
          mark(I.count ? `${I.count} ${I.unit} ${I.name}` : I.name, s.text, 'drop');
          const g = svgEl('g', {}, this.gArt(item));
          cont.inside.appendChild(g);
          const rest = cont.spec.bottom - (item === 'sugar' ? 14 : 12);
          const a = this.actor(g, { o: 0, x: cont.cx, y: rest, s: cont === this.glass ? 1 : 0.8 });
          a.kind = item;
          (cont.dropped = cont.dropped || []).push(a);
          tl.fromTo(a, { y: (cont.spec.rimY ?? cont.spec.top) - 170, o: 0, r: -40 }, { y: rest, o: 1, r: 0, duration: 0.9, ease: 'bounce.out' }, T);
          call(() => sfx.tap({ soft: true, pan: panX(cont === this.glass ? this.GX : this.VX) }), T + 0.45);
          T += 1.1;
          break;
        }
        case 'muddle': {
          mark(stepTitle.muddle, s.text, 'muddle');
          const cont = s.in === 'vessel' && this.vessel ? this.vessel : this.glass;
          const cs = cont.spec, top = cs.rimY ?? cs.top;
          const g = svgEl('g', {}, this.S('t-muddler') ? Ph.muddler(this.S('t-muddler')) : A.muddlerArt());
          cont.inside.appendChild(g);
          const m = this.actor(g, { o: 0, x: cont.cx + 4 });
          tl.fromTo(m, { y: top - 260, o: 0 }, { y: cs.bottom - 3, o: 1, duration: 0.65, ease: 'power2.out' }, T);
          T += 0.65;
          const t0 = T;
          for (let i = 0; i < 4; i++) {
            tl.to(m, { y: cs.bottom - 36, r: i % 2 ? -5 : 5, duration: 0.16, ease: 'power1.out' }, T);
            tl.to(m, { y: cs.bottom - 3, duration: 0.16, ease: 'power2.in' }, T + 0.16);
            T += 0.34;
          }
          call(() => sfx.muddle(4, 0.34 / ts(), { pan: panX(cont === this.glass ? this.GX : this.VX) }), t0 + 0.3);
          (cont.dropped || []).forEach((d) => {
            if (d.kind === 'sugar') tl.to(d, { s: 0.25, o: 0, duration: 1.2 }, t0 + 0.1);
            else tl.to(d, { sy: 0.5, duration: 1.2 }, t0 + 0.1);
          });
          const syrup = c.slug === 'old-fashioned' ? rgbOf('#7d2d14') : null;
          cont.layers.forEach((l) => {
            if (syrup) tl.to(l, { ...syrup, duration: 1.2 }, t0 + 0.2);
          });
          tl.to(m, { y: top - 260, o: 0, duration: 0.5, ease: 'power2.in' }, T);
          T += 0.55;
          break;
        }
        case 'ice': {
          const cont = contFor(s.to);
          mark(s.kind === 'crushed' ? t('Kırık buz', 'Crushed ice') : s.kind === 'block' ? t('Blok buz', 'Ice block') : t('Küp buz', 'Ice cubes'), s.text, 'ice');
          const pieces = this.makeIce(cont, s.kind);
          cont.ice = (cont.ice || []).concat(pieces);
          const stg = s.kind === 'crushed' ? Math.min(0.018, 1.1 / pieces.length) : 0.07;
          pieces.forEach((p, i) => {
            tl.fromTo(p, { y: p.restY - 230 - (i % 8) * 6, o: 0 }, { y: p.restY, o: 1, duration: 0.7, ease: 'bounce.out' }, T + i * stg);
          });
          call(() => sfx.ice({ kind: s.kind, count: pieces.length, target: s.to === 'glass' ? 'glass' : vesselMat(), pan: panX(s.to === 'glass' ? this.GX : this.VX) }), T + 0.3);
          T += 0.7 + pieces.length * stg + 0.15;
          break;
        }
        case 'shake': {
          mark(s.dry ? t('Kuru çalkala', 'Dry shake') : stepTitle.shake, s.text, 'shake');
          const V = this.vesselA;
          tl.fromTo(this.tin, { y: -230, o: 0 }, { y: 0, o: 1, duration: 0.45, ease: 'power3.in' }, T);
          call(() => sfx.lid({ pan: panX(this.VX) }), T + 0.42);
          T += 0.5;
          tl.to(V, { y: V.home.y - 92, x: V.home.x - 30, r: -24, duration: 0.42, ease: 'power2.out' }, T);
          T += 0.42;
          const cycles = s.hard ? 18 : 14, cd = 0.13, dur = cycles * cd;
          tl.to(V, { x: '+=30', y: '-=20', r: '-=9', duration: cd / 2, ease: 'sine.inOut', yoyo: true, repeat: cycles * 2 - 1 }, T);
          tl.to(V, { blur: 1, duration: 0.15 }, T);
          tl.to(V, { blur: 0, duration: 0.15 }, T + dur - 0.1);
          tl.to(this.cam, { vib: 1.6, duration: 0.3 }, T);
          tl.to(this.cam, { vib: 0, duration: 0.3 }, T + dur - 0.25);
          tl.to(this.frost, { o: 1, duration: dur }, T);
          (this.vessel.ice || []).forEach((p) => { tl.to(p, { vib: 3, duration: 0.2 }, T); tl.to(p, { vib: 0, duration: 0.2 }, T + dur - 0.2); });
          this.vessel.layers.forEach((l) => tl.to(l, { ...finalC, duration: dur * 0.75, ease: 'power1.inOut' }, T + 0.15));
          call(() => sfx.shake(dur / ts(), { period: cd / ts(), pan: panX(this.VX) }), T);
          T += dur + 0.05;
          tl.to(V, { x: V.home.x, y: V.home.y, r: 0, duration: 0.45, ease: 'power2.inOut' }, T);
          T += 0.5;
          tl.to(this.tin, { y: -240, o: 0, duration: 0.42, ease: 'power2.in' }, T);
          T += 0.42;
          break;
        }
        case 'blend': {
          mark(stepTitle.blend, s.text, 'blend');
          tl.fromTo(this.lid, { y: -50, o: 0 }, { y: 0, o: 1, duration: 0.4, ease: 'power2.in' }, T);
          T += 0.45;
          const dur = 2.2;
          [this.blBase, this.vesselA, this.cam].forEach((a) => { tl.to(a, { vib: a === this.cam ? 0.8 : 1.8, duration: 0.3 }, T); tl.to(a, { vib: 0, duration: 0.3 }, T + dur - 0.3); });
          tl.to(this.vessel, { vortex: 1, duration: 0.4 }, T);
          tl.to(this.vessel, { vortex: 0, duration: 0.4 }, T + dur - 0.4);
          this.vessel.layers.forEach((l) => tl.to(l, { ...finalC, ml: l.acc * 1.35, duration: dur * 0.8 }, T + 0.2));
          (this.vessel.ice || []).forEach((p) => tl.to(p, { o: 0, s: 0.3, duration: dur * 0.6 }, T + 0.2));
          this.vessel.foamColor = '#fffaf0';
          tl.to(this.vessel, { foamO: 0.8, duration: 0.8 }, T + dur * 0.5);
          call(() => sfx.blend(dur / ts(), { pan: panX(this.VX) }), T);
          T += dur + 0.15;
          tl.to(this.lid, { y: -60, o: 0, duration: 0.4, ease: 'power2.in' }, T);
          T += 0.4;
          break;
        }
        case 'stir': {
          const cont = s.in === 'vessel' ? this.vessel : this.glass;
          mark(stepTitle.stir, s.text, 'stir');
          const g = svgEl('g', {}, this.S('t-spoon') ? Ph.spoon(this.S('t-spoon')) : A.spoonArt());
          cont.inside.appendChild(g);
          const sp = this.actor(g, { o: 0, r: 6, x: cont.cx });
          tl.fromTo(sp, { y: cont.spec.top - 250, o: 0 }, { y: cont.spec.bottom - 8, o: 1, duration: 0.6, ease: 'power2.out' }, T);
          T += 0.6;
          const dur = 2.4;
          const amp = cont.hwMax * 0.42;
          tl.to(sp, { amp, duration: 0.3 }, T);
          tl.fromTo(sp, { ph: 0 }, { ph: Math.PI * 2 * 5, duration: dur, ease: 'none' }, T);
          tl.to(sp, { amp: 0, duration: 0.3 }, T + dur - 0.3);
          tl.to(cont, { swirl: 1, duration: 0.4 }, T);
          tl.to(cont, { swirl: 0, duration: 0.4 }, T + dur - 0.4);
          (cont.ice || []).forEach((p) => { tl.to(p, { vib: 1.4, duration: 0.3 }, T); tl.to(p, { vib: 0, duration: 0.3 }, T + dur - 0.3); });
          cont.layers.forEach((l) => { if (!l.float) tl.to(l, { ...finalC, duration: dur * 0.8 }, T + 0.1); });
          (cont.dropped || []).filter((d) => d.kind !== 'sugar').forEach((d) => tl.to(d, { y: '-=40', duration: dur * 0.6 }, T + 0.2));
          call(() => sfx.stir(dur / ts(), { ice: !!(cont.ice && cont.ice.length), pan: panX(s.in === 'vessel' ? this.VX : this.GX) }), T);
          T += dur;
          tl.to(sp, { y: cont.spec.top - 250, o: 0, duration: 0.5, ease: 'power2.in' }, T);
          T += 0.5;
          break;
        }
        case 'strain':
        case 'dump': {
          const isDump = s.a === 'dump';
          mark(isDump ? stepTitle.dump : s.double ? t('Çift süz', 'Double strain') : stepTitle.strain, s.text, s.a);
          const V = this.vesselA;
          if (!isDump) {
            tl.fromTo(this.strainer, { y: this.vessel.spec.rimY - 70, o: 0 }, { y: this.vessel.spec.rimY, o: 1, duration: 0.35, ease: 'power2.out' }, T);
            T += 0.38;
          }
          let fine;
          if (s.double) {
            const g = svgEl('g', {}, this.S('t-fine') ? Ph.fine(this.S('t-fine')) : A.fineStrainerArt());
            this.actorsG.insertBefore(g, this.streamG.nextSibling);
            fine = this.actor(g, { o: 0 });
            const fy = COUNTER + gl.rimY - 34;
            tl.fromTo(fine, { x: this.GX + 2, y: fy - 40, o: 0 }, { y: fy, o: 1, duration: 0.35 }, T);
          }
          const P = { x: this.GX + 2, y: COUNTER + gl.rimY - (s.double ? 70 : 56) };
          T += liftTo(V, T, P, 100, 0.72) + 0.05;
          const pd = 1.5;
          streamOn(T, V, this.glass, c.final, pd, 8);
          const vol = vesselTotal * DILUTION[method] * this.glass.k;
          const layer = glassAdd(c.final);
          this.glass.acc += vol;
          tl.to(layer, { ml: vol, duration: pd, ease: 'none' }, T + 0.15);
          this.vessel.layers.forEach((l) => tl.to(l, { ml: 0, duration: pd, ease: 'power1.in' }, T + 0.05));
          if (this.vessel.foamO !== undefined) tl.to(this.vessel, { foamO: 0, duration: pd * 0.8 }, T);
          if (isDump) {
            (this.vessel.ice || []).forEach((p) => tl.to(p, { o: 0, duration: 0.5 }, T + 0.1));
            if (c.slug !== 'pina-colada') {
              const pieces = this.makeIce(this.glass, 'crushed');
              this.glass.ice = (this.glass.ice || []).concat(pieces);
              pieces.forEach((p, i) => tl.fromTo(p, { y: p.restY - 150, o: 0 }, { y: p.restY, o: 1, duration: 0.6, ease: 'bounce.out' }, T + 0.1 + i * Math.min(0.03, 1.2 / pieces.length)));
              call(() => sfx.ice({ kind: 'crushed', target: 'glass', pan: panX(this.GX) }), T + 0.3);
            }
          }
          if (c.foam || c.slug === 'pina-colada') {
            this.glass.foamColor = c.foam || '#fffaf0';
            tl.to(this.glass, { foamO: 1, duration: 0.7 }, T + pd - 0.4);
          }
          call(() => sfx.pour(pd / ts(), { target: 'glass', pan: panX(this.GX) }), T);
          T += pd + 0.22;
          if (fine) tl.to(fine, { o: 0, y: '-=30', duration: 0.3 }, T);
          T += goHome(V, T, 0.65) - 0.2;
          if (!isDump) tl.to(this.strainer, { o: 0, duration: 0.3 }, T - 0.2);
          break;
        }
        case 'rim': {
          mark(s.kind === 'sugar' ? t('Şekerli kenar', 'Sugar rim') : stepTitle.rim, s.text, 'rim');
          if (this.salt.el && s.kind === 'sugar') this.salt.el.querySelectorAll('path').forEach((p) => p.setAttribute('stroke', '#fff3d6'));
          const G = this.glassA, h = G.home;
          tl.to(G, { y: h.y - 70, duration: 0.45, ease: 'power2.out' }, T);
          tl.fromTo(this.plate, { x: 1360 }, { x: this.GX, duration: 0.65, ease: 'power3.out' }, T + 0.15);
          T += 0.75;
          // gl.rimY negatif; ters dönünce ağız merkezin |rimY|/2 altına iner
          const touch = COUNTER - 12 + gl.rimY / 2;
          tl.to(G, { r: 180, y: touch - 40, duration: 0.6, ease: 'power2.inOut' }, T);
          T += 0.6;
          tl.to(G, { y: touch, duration: 0.25, ease: 'power2.in' }, T);
          T += 0.25;
          tl.to(G, { x: h.x - 9, duration: 0.1, yoyo: true, repeat: 3, ease: 'sine.inOut' }, T);
          tl.to(this.salt, { o: 1, duration: 0.3 }, T + 0.1);
          call(() => sfx.tap({ material: 'glass', pan: panX(this.GX) }), T);
          T += 0.45;
          tl.to(G, { y: touch - 60, duration: 0.25, ease: 'power2.out' }, T);
          T += 0.25;
          tl.to(G, { r: 360, y: h.y - 70, duration: 0.6, ease: 'power2.inOut' }, T);
          tl.to(this.plate, { x: 1360, duration: 0.6, ease: 'power3.in' }, T + 0.15);
          T += 0.6;
          tl.to(G, { y: h.y, duration: 0.35, ease: 'power2.in' }, T);
          tl.set(G, { r: 0 }, T + 0.36);
          T += 0.4;
          break;
        }
        case 'garnish': {
          mark(stepTitle.garnish, s.text, 'garnish');
          const lvl = finalLevel;
          c.garnish.forEach((type, i) => {
            const a = this.garn[type];
            const d = this.garnishDst(type, lvl);
            const t0 = T + i * 0.6;
            if (s.flame && /Twist/.test(type)) {
              tl.fromTo(this.flame, { x: d.x + 34, y: d.y - 40, o: 0, s: 0.3 }, { o: 1, s: 1.35, duration: 0.25, ease: 'power2.out' }, t0);
              tl.to(this.flame, { o: 0, s: 0.5, y: '-=30', duration: 0.45 }, t0 + 0.4);
              call(() => sfx.whoosh({ pan: panX(this.GX) }), t0);
            }
            const arc = Math.min(a.y, d.y) - 120;
            tl.to(a, { x: d.x, duration: 0.85, ease: 'power2.inOut' }, t0);
            tl.to(a, { y: arc, duration: 0.42, ease: 'power2.out' }, t0);
            tl.to(a, { y: d.y, duration: 0.43, ease: 'power2.in' }, t0 + 0.42);
            tl.to(a, { r: d.r, s: 1, duration: 0.85, ease: 'power2.inOut' }, t0);
            call(() => (/cherry|olive|beans/.test(type) ? sfx.plop({ pan: panX(this.GX) }) : sfx.tap({ soft: true, pan: panX(this.GX) })), t0 + 0.84);
          });
          T += c.garnish.length * 0.6 + 0.45;
          break;
        }
      }
    });

    // --- final: kamera kadehe yaklaşır
    mark(t('Afiyet olsun', 'Cheers'), t(`${c.name} hazır. ${c.garnishText ? c.garnishText + ' ile servis et.' : ''}`, `Your ${c.name} is ready.${c.garnishText ? ` Serve with ${c.garnishText.charAt(0).toLowerCase() + c.garnishText.slice(1)}.` : ''}`), 'final');
    const others = [...Object.values(this.bottle), this.jiggerA, this.board, ...(this.vesselA ? [this.vesselA] : []), ...(this.blBase ? [this.blBase] : [])];
    others.forEach((a) => tl.to(a, { o: 0.1, duration: 0.8 }, T));
    const s = 1.55;
    const gc = { x: this.GX, y: COUNTER + gl.rimY * 0.55 };
    tl.to(this.cam, { s, x: 600 - s * gc.x, y: 360 - s * gc.y, duration: 1.7, ease: 'power3.inOut' }, T);
    this.sparkles.forEach((sp, i) => {
      const ang = (i / this.sparkles.length) * Math.PI * 2;
      const R = 110 + hashf(i, 8) * 70;
      tl.fromTo(sp, { x: gc.x, y: gc.y, s: 0, o: 0 }, { x: gc.x + Math.cos(ang) * R, y: gc.y + Math.sin(ang) * R * 0.8, s: 0.6 + hashf(i, 9) * 0.8, o: 1, duration: 0.7, ease: 'power3.out' }, T + 1 + i * 0.03);
      tl.to(sp, { s: 0, o: 0, duration: 0.6, ease: 'power2.in' }, T + 1.75 + i * 0.03);
    });
    call(() => sfx.chime(), T + 1);
    T += 3;
    tl.set({}, {}, T);
    this.duration = tl.duration();
    steps.forEach((st, i) => { st.t1 = i < steps.length - 1 ? steps[i + 1].t0 : this.duration; });
    this._tick();
  }

  garnishDst(type, lvl) {
    const gl = this.gl, R = gl.rim, Y = gl.rimY, gx = this.GX;
    let x = 0, y = 0, r = 0;
    switch (type) {
      case 'limeWheel': x = R - 4; y = Y + 6; r = -10; break;
      case 'limeWedge': x = R - 8; y = Y + 2; r = 24; break;
      case 'pineapple': x = R - 12; y = Y + 8; r = 6; break;
      case 'cherry': if (this.c.glass === 'hurricane') { x = R - 30; y = Y - 6; } else { x = -R * 0.3; y = Math.max(lvl + 40, gl.bottom - 24); } break;
      case 'mint': x = this.c.glass === 'highball' ? -12 : -22; y = Y + 40; r = -6; break;
      case 'orangeSlice': x = R * 0.22; y = Math.min(gl.bottom - 34, lvl + 34); r = 10; break;
      case 'orangePeel': x = R * 0.32; y = Y + 4; r = -26; break;
      case 'olive': x = R * 0.5; y = Y - 6; r = 0; break;
      case 'beans': x = 0; y = lvl + 1; break;
      case 'lemonTwist': x = R - 1; y = Y + 1; break;
      case 'orangeTwist': x = R - 8; y = Y + 2; break;
      case 'lemonWheel': case 'grapefruit': if (/highball|rocks|wine|mug|julep/.test(this.c.glass)) { x = R * 0.22; y = Math.min(gl.bottom - 34, lvl + 34); r = 10; } else { x = R - 4; y = Y + 6; r = -10; } break;
      case 'lemonWedge': case 'orangeWedge': x = R - 8; y = Y + 2; r = 24; break;
      case 'lemonPeel': x = R * 0.32; y = Y + 4; r = -26; break;
      case 'basil': x = -14; y = Y + 40; r = -6; break;
      case 'celery': x = -R * 0.25; y = Y + 70; r = -8; break;
      case 'nutmeg': x = 0; y = lvl + 1; break;
      case 'raspberry': case 'blackberry': x = R - 22; y = Y - 6; break;
      case 'chili': x = R - 8; y = Y + 2; r = 28; break;
      case 'passionfruit': x = 0; y = lvl - 1; break;
      case 'ginger': x = R * 0.45; y = Y - 4; r = 10; break;
      default: x = R - 6; y = Y + 4;
    }
    return { x: gx + x, y: COUNTER + y, r };
  }

  // ---------------------------------------------------------------- render
  _tick() {
    if (!this.visible && this._rendered) return;
    this._rendered = true;
    const t = performance.now() / 1000;
    for (const a of this.actors) a.render(t);
    this.jigger.render(t);
    this.glass.render(t);
    if (this.vessel) this.vessel.render(t);
    if (this.tinFrost) this.tinFrost.setAttribute('opacity', this.frost.o.toFixed(3));
    if (this.salt.el) this.salt.el.setAttribute('opacity', this.salt.o.toFixed(3));
    // akış
    const st = this.stream;
    if (st.w > 0.05) {
      const src = this.srcList[Math.round(st.src)];
      const tgt = this.tgtList[Math.round(st.tgt)];
      const sx = src.x, sy = src.y;
      const ey = tgt ? tgt.surfaceWorld()[1] : sy + 200;
      const y2 = Math.min(ey, sy + st.len);
      const y1 = sy + (y2 - sy) * st.cut;
      const wob = Math.sin(t * 34) * 0.9;
      const d = `M${sx.toFixed(1)},${y1.toFixed(1)} C${(sx + wob).toFixed(1)},${(y1 + (y2 - y1) * 0.35).toFixed(1)} ${(sx - wob).toFixed(1)},${(y1 + (y2 - y1) * 0.7).toFixed(1)} ${sx.toFixed(1)},${y2.toFixed(1)}`;
      const col = `rgb(${st.r | 0},${st.g | 0},${st.b | 0})`;
      this.streamPath.setAttribute('d', d);
      this.streamPath.setAttribute('stroke', col);
      this.streamPath.setAttribute('stroke-width', st.w.toFixed(2));
      this.streamPath.setAttribute('opacity', 0.94);
      this.streamHi.setAttribute('d', d);
      this.streamHi.setAttribute('stroke-width', (st.w * 0.25).toFixed(2));
      this.streamHi.setAttribute('transform', `translate(${(-st.w * 0.2).toFixed(2)},0)`);
      this.streamHi.setAttribute('opacity', 0.35);
      const reached = sy + st.len >= ey - 1 && st.cut < 0.97;
      this.splash.setAttribute('cx', sx.toFixed(1));
      this.splash.setAttribute('cy', (ey - 1).toFixed(1));
      this.splash.setAttribute('rx', (st.w * 1.7 + Math.sin(t * 40) * 1.2).toFixed(1));
      this.splash.setAttribute('ry', (st.w * 0.45).toFixed(1));
      this.splash.setAttribute('fill', col);
      this.splash.setAttribute('opacity', reached ? 0.8 : 0);
      this.drips.forEach((d, i) => {
        const ph = (t * 2.3 + i * 0.21) % 1;
        const dx = (hashf(i, 11) - 0.5) * 2 * (7 + st.w * 2.2) * ph;
        const dy = -Math.sin(ph * Math.PI) * (5 + st.w * 1.6 + hashf(i, 12) * 6);
        d.setAttribute('cx', (sx + dx).toFixed(1));
        d.setAttribute('cy', (ey - 2 + dy).toFixed(1));
        d.setAttribute('r', (0.7 + st.w * 0.13 * (1 - ph)).toFixed(2));
        d.setAttribute('fill', col);
        d.setAttribute('opacity', reached ? (0.85 * (1 - ph)).toFixed(2) : 0);
      });
    } else {
      this.streamPath.setAttribute('opacity', 0);
      this.streamHi.setAttribute('opacity', 0);
      this.splash.setAttribute('opacity', 0);
      this.drips.forEach((d) => d.setAttribute('opacity', 0));
    }
    // arka plan paralaksı: kamera yaklaştıkça uzak dünya daha az hareket eder
    if (!this.bgEl) this.bgEl = this.root.parentElement && this.root.parentElement.querySelector('.stage-bg');
    if (this.bgEl) {
      const cm = this.cam, fx = (600 - cm.x) / cm.s, fy = (380 - cm.y) / cm.s;
      const tr = `scale(${(1.1 + (cm.s - 1.12) * 0.22).toFixed(4)}) translate(${(-(fx - 600) / 120).toFixed(2)}%, ${(-(fy - 399) / 70).toFixed(2)}%)`;
      if (tr !== this._bgT) { this.bgEl.style.transform = tr; this._bgT = tr; }
    }
    // rozet
    const b = this.badge;
    if (b.o > 0.01) {
      const I = this.c.ingredients[Math.round(b.k)] || {};
      const ml = b.ml;
      const name = (I.name || '').toLocaleUpperCase(lang === 'en' ? 'en' : 'tr-TR');
      if (this.badgeEls.name.textContent !== name) this.badgeEls.name.textContent = name;
      const q = Math.floor(ml / 7.5 + 1e-6) * 7.5;
      let shot = q >= 7.5 ? shotLabel(q) : '';
      if (I.ml && Math.abs(ml - I.ml) < 0.01) shot = shotLabel(I.ml);
      if (shot.endsWith('ml')) shot = '';
      this.badgeEls.shot.textContent = shot || '·';
      this.badgeEls.ml.textContent = `${Math.round(ml)} ml`;
    }
    // adım & zaman
    const time = this.tl.time();
    let idx = 0;
    for (let i = 0; i < this.steps.length; i++) if (time >= this.steps[i].t0 - 0.001) idx = i;
    if (idx !== this.lastStep) { this.lastStep = idx; this.onStep && this.onStep(idx, this.steps[idx]); }
    this.onTime && this.onTime(time, this.duration);
  }

  setVisible(v) { this.visible = v; if (v) this._tick(); }
  play() { if (this.tl.progress() >= 1) this.tl.restart(); else this.tl.play(); }
  pause() { this.tl.pause(); }
  toggle() { this.tl.isActive() ? this.pause() : this.play(); return this.tl.isActive(); }
  seek(time, keepPlaying) {
    this.seeking = true;
    this.tl.seek(Math.max(0, Math.min(this.duration, time)), true);
    this.seeking = false;
    if (!keepPlaying) this.tl.pause();
    this._tick();
  }
  goStep(i) { this.seek(this.steps[i].t0 + 0.001, true); this.tl.play(); }
  speed(v) { this.tl.timeScale(v); }
  destroy() {
    gsap.ticker.remove(this._tick);
    this.tl.kill();
    this.svg.remove();
  }
}

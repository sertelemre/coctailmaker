// Sip Atlas — keşfedilebilir dünya.
// Küreden kıtaya, kıtadan şehre kesintisiz yakınlaşma (ortografik projeksiyon, k = yakınlık).
// Uzakta altın noktalı küre; yaklaştıkça kıyı şeritleri, sınırlar, bölge ve şehir adları belirir.
// Kokteyller kümelenir; şehir ölçeğinde her biri bir "portal"a (sahnesinin minyatürü) açılır.
// Bir portala dokununca dünyanın içine dalınır.
import { geoOrthographic, geoPath, geoGraticule10, geoDistance, geoInterpolate, geoEquirectangular } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import { gsap } from 'gsap';
import { hasScene, thumbUrl, cities, cocktailImage } from '../data/all.js';
import { t, isEN } from '../i18n.js';

const DEG = 180 / Math.PI;
export const KMIN = 0.85, KMAX = 46;

export const REGIONS = [
  { id: 'dunya', name: t('Dünya', 'World'), center: [-35, 28], k: 1 },
  { id: 'kuzey-amerika', name: t('Kuzey Amerika', 'North America'), center: [-96, 38], k: 3.1 },
  { id: 'karayipler', name: t('Karayipler', 'Caribbean'), center: [-74, 19.8], k: 6.2 },
  { id: 'guney-amerika', name: t('Güney Amerika', 'South America'), center: [-62, -16], k: 2.5 },
  { id: 'avrupa', name: t('Avrupa', 'Europe'), center: [5, 48], k: 4.3 },
  { id: 'akdeniz', name: t('Akdeniz', 'Mediterranean'), center: [12, 41], k: 5 },
  { id: 'pasifik', name: t('Pasifik & Asya', 'Pacific & Asia'), center: [160, 12], k: 1.7 },
];
const AREA_LABELS = [
  { name: t('KUZEY AMERİKA', 'NORTH AMERICA'), at: [-102, 45], k: [1.4, 4.2] },
  { name: t('GÜNEY AMERİKA', 'SOUTH AMERICA'), at: [-60, -18], k: [1.4, 4] },
  { name: t('AVRUPA', 'EUROPE'), at: [14, 52], k: [1.4, 4.6] },
  { name: t('AFRİKA', 'AFRICA'), at: [20, 5], k: [1.4, 4] },
  { name: t('ASYA', 'ASIA'), at: [95, 42], k: [1.4, 4] },
  { name: t('KARAYİPLER', 'CARIBBEAN'), at: [-72, 16], k: [3, 9] },
  { name: t('ATLAS OKYANUSU', 'ATLANTIC OCEAN'), at: [-38, 30], k: [1.6, 4], sea: true },
  { name: t('PASİFİK OKYANUSU', 'PACIFIC OCEAN'), at: [-140, 15], k: [1.4, 4], sea: true },
  { name: t('AKDENİZ', 'MEDITERRANEAN'), at: [18, 35.5], k: [3.5, 9], sea: true },
];
const UPPER = isEN ? 'en' : 'tr-TR';

let GEO = null;
let GEO50 = null;
async function loadGeo(which) {
  const r = await fetch(`/geo/countries-${which}.json`);
  const topo = await r.json();
  const countries = feature(topo, topo.objects.countries);
  const land = feature(topo, topo.objects.land);
  const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
  return { countries, land, borders };
}

function landDots(land) {
  const W = 720, H = 360;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const pr = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  cx.fillStyle = '#fff';
  cx.beginPath();
  geoPath(pr, cx)(land);
  cx.fill();
  const data = cx.getImageData(0, 0, W, H).data;
  const pts = [];
  const step = 1.9;
  for (let lat = -58; lat <= 80; lat += step) {
    const n = Math.max(1, Math.round((360 / step) * Math.cos((lat * Math.PI) / 180)));
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i / n) * 360;
      const x = Math.floor(((lon + 180) / 360) * W), y = Math.floor(((90 - lat) / 180) * H);
      if (data[(y * W + x) * 4 + 3] > 128) pts.push([lon, lat]);
    }
  }
  return pts;
}

export class Atlas {
  constructor(root, items, opts = {}) {
    this.root = root;
    this.items = items;
    this.opts = opts; // { mode: 'preview'|'full', onDive, onHover, onView }
    this.mode = opts.mode || 'full';
    this.view = { lon: opts.lon ?? -35, lat: opts.lat ?? 24, k: opts.k ?? 1 };
    this.velocity = 0.025;
    this.alive = true;
    this.dirty = true;
    this.hover = null;
    this.highlight = null;
    this.imgs = new Map();
    this.root.classList.add('atlas', `atlas--${this.mode}`);
    this.base = document.createElement('canvas');
    this.top = document.createElement('canvas');
    this.base.className = 'atlas-base';
    this.top.className = 'atlas-top';
    root.append(this.base, this.top);
    this.bctx = this.base.getContext('2d');
    this.tctx = this.top.getContext('2d');
    this.proj = geoOrthographic().clipAngle(90).precision(0.6);
    this.grat = geoGraticule10();
    this.stars = Array.from({ length: 220 }, () => [Math.random(), Math.random(), Math.random() * 1.3 + 0.2, Math.random()]);
    this.cityGroups = cities.map((g) => ({ ...g, key: `${g.city}|${g.country}` }));
    this._bind();
    this.resize();
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(root);
    this._ready();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  async _ready() {
    if (!GEO) GEO = loadGeo('110m').then((g) => ({ ...g, dots: landDots(g.land) }));
    this.geo = await GEO;
    this.dirty = true;
  }

  async _hi() {
    if (this.geo50 || this._loading50) return;
    this._loading50 = true;
    if (!GEO50) GEO50 = loadGeo('50m');
    this.geo50 = await GEO50;
    this.dirty = true;
  }

  resize() {
    const r = this.root.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.w = r.width;
    this.h = r.height;
    for (const c of [this.base, this.top]) { c.width = Math.max(1, r.width * dpr); c.height = Math.max(1, r.height * dpr); }
    const small = r.width < 700;
    this.R0 = Math.min(r.width, r.height) * (small ? 0.36 : 0.4);
    this.cx = r.width * (this.opts.cx ?? 0.5);
    this.cy = r.height * (this.opts.cy ?? 0.5);
    this.dirty = true;
  }

  // ------------------------------------------------------------------ etkileşim
  _bind() {
    const t = this.top;
    const pointers = new Map();
    let drag = null, pinch = null, lastTap = 0;
    t.addEventListener('pointerdown', (e) => {
      t.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      this._stopFly();
      this.userActed = true;
      if (pointers.size === 1) {
        const rect = t.getBoundingClientRect();
        this._applyProj();
        const g0 = this.proj.invert([e.clientX - rect.left, e.clientY - rect.top]);
        const onGlobe = g0 && !isNaN(g0[0]) && Math.hypot(e.clientX - rect.left - this.cx, e.clientY - rect.top - this.cy) < this.R0 * this.view.k * 0.98;
        drag = { x: e.clientX, y: e.clientY, lon: this.view.lon, lat: this.view.lat, moved: 0, t: performance.now(), g0: onGlobe ? g0 : null };
        this.dragging = true;
        t.classList.add('is-grabbing');
      }
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: this.view.k };
        drag = null;
      }
    });
    t.addEventListener('pointermove', (e) => {
      const rect = t.getBoundingClientRect();
      this.mouse = [e.clientX - rect.left, e.clientY - rect.top];
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const mid = [(a[0] + b[0]) / 2 - rect.left, (a[1] + b[1]) / 2 - rect.top];
        this.zoomAt(mid, (pinch.k * d) / pinch.d / this.view.k);
        return;
      }
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
        if (!drag.g0 || !this.anchor(drag.g0, this.mouse)) {
          const s = DEG / (this.R0 * this.view.k);
          const coslat = Math.max(0.25, Math.cos((this.view.lat * Math.PI) / 180));
          this.view.lon = drag.lon - (dx * s) / (this.view.k > 2 ? coslat : 1);
          this.view.lat = Math.max(-75, Math.min(78, drag.lat + dy * s));
        }
        this.velocity = 0;
        this.dirty = true;
      } else {
        this._hitTest();
      }
    });
    const up = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size === 0) { this.dragging = false; this.dirty = true; t.classList.remove('is-grabbing'); }
      if (drag && pointers.size === 0) {
        const moved = drag.moved;
        drag = null;
        if (moved < 6) {
          const now = performance.now();
          this._hitTest();
          if (this.hover) this._activate(this.hover);
          else if (now - lastTap < 320) this.zoomAt(this.mouse, 2.4, true);
          lastTap = now;
        }
      }
    };
    t.addEventListener('pointerup', up);
    t.addEventListener('pointercancel', up);
    t.addEventListener('pointerleave', () => { this.mouse = null; this._setHover(null); });
    t.addEventListener('wheel', (e) => {
      // tam ekran atlas: tekerlek yakınlaştırır. Önizleme: yalnızca sıkıştırma/ctrl ile.
      if (this.mode !== 'full' && !e.ctrlKey) return;
      e.preventDefault();
      this._stopFly();
      this.userActed = true;
      const rect = t.getBoundingClientRect();
      const f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0022));
      this.zoomAt([e.clientX - rect.left, e.clientY - rect.top], f);
      this.dragging = true;
      clearTimeout(this._wheelEnd);
      this._wheelEnd = setTimeout(() => { this.dragging = false; this.dirty = true; }, 180);
    }, { passive: false });
    t.addEventListener('dblclick', (e) => e.preventDefault());
  }

  zoomAt(pt, factor, animate = false) {
    const k0 = this.view.k;
    const k1 = Math.max(KMIN, Math.min(KMAX, k0 * factor));
    if (!pt || k1 === k0) { this.view.k = k1; this.dirty = true; return; }
    this._applyProj();
    const inside = Math.hypot(pt[0] - this.cx, pt[1] - this.cy) < this.R0 * k0 * 0.98;
    const g = inside ? this.proj.invert(pt) : null;
    if (!g || isNaN(g[0])) { this.view.k = k1; this.dirty = true; return; }
    if (animate) {
      // hedefi önceden hesapla, sonra uç
      const save = { ...this.view };
      this.view.k = k1;
      this.anchor(g, pt);
      const tgt = { ...this.view };
      Object.assign(this.view, save);
      return this.flyTo(tgt, 0.75);
    }
    this.view.k = k1;
    this.anchor(g, pt);
    this.dirty = true;
    if (k1 > 4.5) this._hi();
  }

  // g coğrafi noktasını ekrandaki pt noktasına sabitle (birkaç adımlık düzeltme)
  anchor(g, pt) {
    if (!pt) return false;
    for (let i = 0; i < 6; i++) {
      this._applyProj();
      const p = this.proj(g);
      if (!p || isNaN(p[0])) return false;
      const ex = pt[0] - p[0], ey = pt[1] - p[1];
      if (Math.hypot(ex, ey) < 0.25) return true;
      const c = this.proj.invert([this.cx - ex, this.cy - ey]);
      if (!c || isNaN(c[0])) return false;
      this.view.lon = c[0];
      this.view.lat = Math.max(-80, Math.min(80, c[1]));
    }
    this.dirty = true;
    return true;
  }

  flyTo({ lon, lat, k }, dur) {
    this._stopFly();
    const from = { ...this.view };
    const dLon = ((lon - from.lon + 540) % 360) - 180;
    const interp = geoInterpolate([from.lon, from.lat], [from.lon + dLon, lat]);
    const dist = geoDistance([from.lon, from.lat], [lon, lat]);
    // iki nokta aynı kadraja sığmıyorsa önce uzaklaş, sonra yaklaş (kamera yayı)
    const kFit = (Math.min(this.w, this.h) * 0.7) / (this.R0 * Math.max(dist, 1e-4));
    const peak = Math.max(KMIN, Math.min(from.k, k, kFit));
    const lk0 = Math.log(from.k), lk1 = Math.log(k);
    const dip = Math.max(0, Math.min(lk0, lk1) - Math.log(peak));
    const d = dur ?? Math.min(2.8, 0.9 + dist * 0.8 + (Math.abs(lk1 - lk0) + dip) * 0.16);
    const p = { t: 0 };
    if (k > 4.5) this._hi();
    this.fly = gsap.to(p, {
      t: 1, duration: d, ease: 'power2.inOut',
      onUpdate: () => {
        const c = interp(p.t);
        this.view.lon = c[0];
        this.view.lat = c[1];
        this.view.k = Math.exp(lk0 + (lk1 - lk0) * p.t - dip * Math.sin(Math.PI * p.t));
        this.dirty = true;
      },
      onComplete: () => { this.view.k = k; this.dirty = true; this.fly = null; },
    });
    return this.fly;
  }

  _stopFly() { if (this.fly) { this.fly.kill(); this.fly = null; } }

  focus(item, k = 18) {
    this.highlight = item;
    return this.flyTo({ lon: item.coords[0], lat: item.coords[1], k });
  }

  setHighlight(item) { this.highlight = item; }

  // ------------------------------------------------------------------ çizim
  _applyProj() {
    this.proj.scale(this.R0 * this.view.k).translate([this.cx, this.cy]).rotate([-this.view.lon, -this.view.lat]);
  }

  _loop(t) {
    if (!this.alive) return;
    requestAnimationFrame(this._loop);
    if (document.hidden || this.paused) return;
    const dt = Math.min(0.05, (t - (this._last || t)) / 1000);
    this._last = t;
    if (!this.userActed && !this.fly && !this.mouse && this.view.k < 1.6) {
      this.view.lon += this.velocity * dt * 60 * 0.5;
      this.dirty = true;
    }
    this._applyProj();
    if (this.dirty && this.geo) { this._drawBase(); this.dirty = false; this._layout(); this.opts.onView && this.opts.onView(this.view, this.visible); }
    this._drawTop(t / 1000);
  }

  _drawBase() {
    const { bctx: x, w, h, dpr } = this;
    const k = this.view.k;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    const R = this.R0 * k, cx = this.cx, cy = this.cy;
    const path = geoPath(this.proj, x);
    const sphereOn = R < Math.hypot(w, h) * 1.2;

    // uzay ve yıldızlar
    if (k < 3) {
      const a = Math.max(0, 1 - (k - 1) / 2);
      for (const [sx, sy, sr, sp] of this.stars) {
        x.globalAlpha = a * (0.25 + sp * 0.55);
        x.fillStyle = '#fff5dd';
        x.fillRect(sx * w, sy * h, sr, sr);
      }
      x.globalAlpha = 1;
    }
    // atmosfer
    if (sphereOn) {
      const halo = x.createRadialGradient(cx, cy, R * 0.94, cx, cy, R * 1.28);
      halo.addColorStop(0, 'rgba(236,200,130,0.2)');
      halo.addColorStop(0.4, 'rgba(201,169,92,0.07)');
      halo.addColorStop(0.75, 'rgba(201,169,92,0.02)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = halo;
      x.beginPath(); x.arc(cx, cy, R * 1.28, 0, Math.PI * 2); x.fill();
    }
    // okyanus
    const ocean = x.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.05, cx, cy, R * 1.02);
    ocean.addColorStop(0, '#1d3a44');
    ocean.addColorStop(0.45, '#0f2129');
    ocean.addColorStop(1, '#050b0f');
    x.fillStyle = ocean;
    x.beginPath();
    path({ type: 'Sphere' });
    x.fill();

    // grid
    const gA = Math.max(0, 0.11 - (k - 1) * 0.012);
    if (gA > 0.005) {
      x.beginPath(); path(this.grat);
      x.strokeStyle = `rgba(212,175,55,${gA})`; x.lineWidth = 0.6; x.stroke();
    }

    const filled = Math.min(1, Math.max(0, (k - 1.5) / 1.4));
    const geo = k > 4.5 && this.geo50 && !this.dragging && !this.fly ? this.geo50 : this.geo;
    // dolu kara + kıyı
    if (filled > 0.01) {
      x.globalAlpha = filled;
      const land = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      land.addColorStop(0, '#3a2c1e');
      land.addColorStop(0.5, '#2a1f17');
      land.addColorStop(1, '#1c1410');
      x.fillStyle = land;
      x.beginPath(); path(geo.land); x.fill();
      x.strokeStyle = 'rgba(243,213,138,0.7)';
      x.lineWidth = Math.min(1.6, 0.6 + k * 0.05);
      x.stroke();
      // ülke sınırları
      x.globalAlpha = filled * Math.min(1, (k - 2) / 3);
      x.beginPath(); path(geo.borders);
      x.strokeStyle = 'rgba(243,213,138,0.22)';
      x.lineWidth = 0.7;
      x.setLineDash([3, 3]);
      x.stroke();
      x.setLineDash([]);
      x.globalAlpha = 1;
    }
    // noktalı kara (uzak görünüm)
    if (filled < 0.99) {
      const center = [this.view.lon, this.view.lat];
      x.globalAlpha = 1 - filled;
      const lg = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
      lg.addColorStop(0, '#ffe7a8');
      lg.addColorStop(0.5, '#e0b54a');
      lg.addColorStop(1, '#ff8a5c');
      x.fillStyle = lg;
      const ds = Math.max(0.8, Math.min(1.6, R / 260));
      for (const p of this.geo.dots) {
        const d = geoDistance(p, center);
        if (d > 1.57) continue;
        const xy = this.proj(p);
        if (!xy) continue;
        const sh = Math.cos(d);
        x.globalAlpha = (1 - filled) * (0.22 + sh * 0.78);
        const s = (0.9 + sh * 1.5) * ds;
        x.beginPath(); x.arc(xy[0], xy[1], s / 2, 0, Math.PI * 2); x.fill();
      }
      x.globalAlpha = 1;
    }
    // ışık: gölge tarafı ve parlama
    if (sphereOn) {
      const shade = x.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.2, cx, cy, R * 1.05);
      shade.addColorStop(0, 'rgba(255,240,210,0.07)');
      shade.addColorStop(0.6, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(0,0,0,0.45)');
      x.fillStyle = shade;
      x.beginPath(); path({ type: 'Sphere' }); x.fill();
      x.strokeStyle = 'rgba(212,175,55,0.35)';
      x.lineWidth = 1;
      x.beginPath(); path({ type: 'Sphere' }); x.stroke();
    }

    // bölge / deniz adları
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (const L of AREA_LABELS) {
      if (k < L.k[0] || k > L.k[1]) continue;
      if (geoDistance(L.at, [this.view.lon, this.view.lat]) > 1.3) continue;
      const xy = this.proj(L.at);
      if (!xy) continue;
      const mid = (L.k[0] + L.k[1]) / 2;
      const a = Math.max(0, 1 - Math.abs(k - mid) / ((L.k[1] - L.k[0]) / 2)) * 0.9;
      x.font = `${L.sea ? 'italic 300' : '600'} ${L.sea ? 15 : 12}px ${L.sea ? '"Fraunces Variable", serif' : '"Manrope Variable", sans-serif'}`;
      x.fillStyle = L.sea ? `rgba(150,210,220,${a * 0.6})` : `rgba(246,239,228,${a * 0.5})`;
      spaced(x, L.name, xy[0], xy[1], L.sea ? 2 : 5);
    }
  }

  // kümeleme ve yerleşim
  _layout() {
    const k = this.view.k;
    const center = [this.view.lon, this.view.lat];
    const pts = [];
    for (const g of this.cityGroups) {
      if (geoDistance(g.coords, center) > 1.48) continue;
      const xy = this.proj(g.coords);
      if (!xy) continue;
      if (xy[0] < -80 || xy[0] > this.w + 80 || xy[1] < -80 || xy[1] > this.h + 80) continue;
      pts.push({ g, x: xy[0], y: xy[1] });
    }
    // ekranda yakın şehirleri birleştir
    const R = k < 3 ? 40 : k < 10 ? 54 : 70;
    const clusters = [];
    for (const p of pts.sort((a, b) => b.g.list.length - a.g.list.length)) {
      const near = clusters.find((c) => Math.hypot(c.x - p.x, c.y - p.y) < R);
      if (near) { near.groups.push(p.g); near.n += p.g.list.length; }
      else clusters.push({ x: p.x, y: p.y, groups: [p.g], n: p.g.list.length });
    }
    // balonları birbirine değen kümeleri de birleştir (ağırlıklı merkez), üst üste binme olmasın
    const portalR = k >= 3.2 ? (k > 10 ? 30 : 24) : 7;
    const rOf = (n) => (n === 1 ? portalR : 13 + Math.log2(n) * 5);
    if (k < 11) {
      for (let guard = 0, merged = true; merged && guard < 200; guard++) {
        merged = false;
        for (let i = 0; i < clusters.length && !merged; i++) {
          for (let j = i + 1; j < clusters.length; j++) {
            const a = clusters[i], b = clusters[j];
            if (Math.hypot(a.x - b.x, a.y - b.y) < rOf(a.n) + rOf(b.n) + 10) {
              const w = a.n + b.n;
              a.x = (a.x * a.n + b.x * b.n) / w;
              a.y = (a.y * a.n + b.y * b.n) / w;
              a.groups.push(...b.groups);
              a.n = w;
              clusters.splice(j, 1);
              merged = true;
              break;
            }
          }
        }
      }
    }
    const nodes = [];
    const visible = [];
    for (const c of clusters) {
      const items = c.groups.flatMap((g) => g.list);
      visible.push(...items);
      const portalScale = k >= 3.2;
      if (items.length === 1 && portalScale) {
        nodes.push({ type: 'portal', item: items[0], x: c.x, y: c.y, r: k > 10 ? 30 : 24 });
      } else if (c.groups.length === 1 && k >= 11 && items.length <= 24) {
        // şehir ölçeği: portalları halka hâlinde aç
        const n = items.length;
        const ring = n <= 8 ? 1 : 2;
        const per = ring === 1 ? n : Math.ceil(n / 2);
        const pr = Math.min(30, 22 + k * 0.2);
        nodes.push({ type: 'hub', x: c.x, y: c.y, group: c.groups[0] });
        items.forEach((it, i) => {
          const r0 = ring === 1 || i < per ? 1 : 2;
          const idx = r0 === 1 ? i : i - per;
          const cnt = r0 === 1 ? Math.min(per, n) : n - per;
          const ang = (idx / cnt) * Math.PI * 2 - Math.PI / 2 + (r0 === 2 ? Math.PI / cnt : 0);
          const rad = (r0 === 1 ? 92 : 168) * Math.min(1.25, 0.85 + k / 60);
          nodes.push({ type: 'portal', item: it, x: c.x + Math.cos(ang) * rad, y: c.y + Math.sin(ang) * rad * 0.86, r: pr, hub: [c.x, c.y] });
        });
      } else {
        const label = c.groups.length === 1 ? c.groups[0].city : c.groups.map((g) => g.city).slice(0, 2).join(' · ') + (c.groups.length > 2 ? ' …' : '');
        nodes.push({ type: items.length === 1 ? 'dot' : 'cluster', items, item: items[0], x: c.x, y: c.y, n: items.length, label, groups: c.groups, r: items.length === 1 ? 7 : 13 + Math.log2(items.length) * 5 });
      }
    }
    // etiket çakışması: büyük kümeden küçüğe yerleştir, çakışanın etiketini (üzerine gelinmedikçe) gizle
    const placed = nodes.filter((n) => n.type !== 'hub').map((n) => ({ x0: n.x - n.r, x1: n.x + n.r, y0: n.y - n.r, y1: n.y + n.r }));
    for (const n of nodes.filter((m) => m.type === 'cluster').sort((a, b) => b.n - a.n)) {
      const w = n.label.length * 8.6 + 10, ly = n.y + n.r + 16;
      const rect = { x0: n.x - w / 2, x1: n.x + w / 2, y0: ly - 10, y1: ly + 3 };
      n.hideLabel = placed.some((q) => rect.x0 < q.x1 && rect.x1 > q.x0 && rect.y0 < q.y1 && rect.y1 > q.y0);
      if (!n.hideLabel) placed.push(rect);
    }
    this.nodes = nodes;
    this.visible = visible;
  }

  _img(item) {
    if (!hasScene(item.slug)) return null;
    let im = this.imgs.get(item.slug);
    if (!im) {
      im = new Image();
      im.src = thumbUrl(item.slug);
      im.onload = () => { this.dirtyTop = true; };
      this.imgs.set(item.slug, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  }

  _drawTop(time) {
    const { tctx: x, w, h, dpr } = this;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    if (!this.nodes) return;
    const k = this.view.k;
    // şehir noktaları ve adları (orta yakınlık)
    if (k >= 3.6) {
      x.font = '700 9.5px "Manrope Variable", sans-serif';
      x.textAlign = 'center';
      for (const g of this.cityGroups) {
        if (geoDistance(g.coords, [this.view.lon, this.view.lat]) > 1.4) continue;
        const xy = this.proj(g.coords);
        if (!xy || xy[0] < 0 || xy[0] > w || xy[1] < 0 || xy[1] > h) continue;
        x.fillStyle = 'rgba(243,213,138,0.9)';
        x.beginPath(); x.arc(xy[0], xy[1], 2.2, 0, Math.PI * 2); x.fill();
      }
    }
    for (const n of this.nodes) {
      const hov = this.hover && this.hover === n;
      const hl = this.highlight && n.item === this.highlight;
      if (n.type === 'hub') {
        x.fillStyle = 'rgba(243,213,138,0.95)';
        x.beginPath(); x.arc(n.x, n.y, 4, 0, Math.PI * 2); x.fill();
        x.font = '700 11px "Manrope Variable", sans-serif';
        x.textAlign = 'center';
        x.fillStyle = 'rgba(255,248,235,0.95)';
        spaced(x, n.group.city.toLocaleUpperCase(UPPER), n.x, n.y + 18, 3);
        x.font = '500 10px "Manrope Variable", sans-serif';
        x.fillStyle = 'rgba(255,248,235,0.55)';
        x.fillText(t(`${n.group.list.length} kokteyl`, `${n.group.list.length} cocktail${n.group.list.length === 1 ? '' : 's'}`), n.x, n.y + 32);
        continue;
      }
      if (n.type === 'portal') {
        const it = n.item;
        const r = n.r * (hov ? 1.35 : hl ? 1.2 : 1);
        if (n.hub) {
          x.strokeStyle = 'rgba(243,213,138,0.25)';
          x.lineWidth = 1;
          x.beginPath(); x.moveTo(n.hub[0], n.hub[1]); x.lineTo(n.x, n.y); x.stroke();
        }
        const pulse = (time * 0.5 + (it.year % 7) * 0.13) % 1;
        x.strokeStyle = it.palette.a;
        x.globalAlpha = (1 - pulse) * 0.6;
        x.lineWidth = 1.2;
        x.beginPath(); x.arc(n.x, n.y, r + 4 + pulse * 16, 0, Math.PI * 2); x.stroke();
        x.globalAlpha = 1;
        // gölge + halka
        x.shadowColor = it.palette.a;
        x.shadowBlur = hov ? 30 : 16;
        x.fillStyle = it.palette.ink || '#120c0c';
        x.beginPath(); x.arc(n.x, n.y, r + 2.5, 0, Math.PI * 2); x.fill();
        x.shadowBlur = 0;
        x.save();
        x.beginPath(); x.arc(n.x, n.y, r, 0, Math.PI * 2); x.clip();
        const im = this._img(it);
        if (im) {
          const s = (r * 2) / Math.min(im.width, im.height) * 1.35;
          x.drawImage(im, n.x - (im.width * s) * 0.66, n.y - (im.height * s) / 2, im.width * s, im.height * s);
        } else {
          const g = x.createRadialGradient(n.x + r * 0.3, n.y - r * 0.2, 0, n.x, n.y, r * 1.2);
          g.addColorStop(0, it.palette.b);
          g.addColorStop(0.45, it.palette.a);
          g.addColorStop(1, it.palette.ink || '#120c0c');
          x.fillStyle = g;
          x.fillRect(n.x - r, n.y - r, r * 2, r * 2);
          const gi = cocktailImage(it);
          if (gi.complete && gi.naturalWidth) {
            const ih = r * 1.75, iw = (ih * gi.naturalWidth) / gi.naturalHeight;
            x.drawImage(gi, n.x - iw / 2, n.y + r * 0.95 - ih, iw, ih);
          }
        }
        x.restore();
        x.strokeStyle = hov || hl ? '#fff' : it.palette.b;
        x.lineWidth = hov || hl ? 2.2 : 1.5;
        x.beginPath(); x.arc(n.x, n.y, r, 0, Math.PI * 2); x.stroke();
        // ad
        x.textAlign = 'center';
        x.textBaseline = 'alphabetic';
        x.font = `${hov ? 500 : 400} ${hov ? 15 : 13}px "Fraunces Variable", serif`;
        x.fillStyle = 'rgba(0,0,0,0.6)';
        x.fillText(it.name, n.x + 1, n.y + r + 19);
        x.fillStyle = '#fff8ec';
        x.fillText(it.name, n.x, n.y + r + 18);
        if (hov || k > 14) {
          x.font = '700 9px "Manrope Variable", sans-serif';
          x.fillStyle = it.palette.b;
          spaced(x, String(it.year), n.x, n.y + r + 32, 2);
        }
        continue;
      }
      if (n.type === 'dot') {
        const it = n.item;
        const r = hov || hl ? 11 : 7;
        const g = x.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 2.2);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.3, it.palette.a);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = g;
        x.beginPath(); x.arc(n.x, n.y, r * 2.2, 0, Math.PI * 2); x.fill();
        if (hov || hl || k > 2) {
          x.font = `400 ${hov ? 14 : 12}px "Fraunces Variable", serif`;
          x.textAlign = 'left';
          x.fillStyle = '#fff8ec';
          x.fillText(it.name, n.x + 12, n.y + 4);
        }
        continue;
      }
      // küme
      const r = n.r * (hov ? 1.12 : 1);
      const cols = n.items.map((i) => i.palette.a);
      x.fillStyle = 'rgba(12,8,8,0.78)';
      x.beginPath(); x.arc(n.x, n.y, r, 0, Math.PI * 2); x.fill();
      const seg = (Math.PI * 2) / cols.length;
      x.lineWidth = 3.2;
      cols.forEach((col, i) => {
        x.strokeStyle = col;
        x.beginPath(); x.arc(n.x, n.y, r, -Math.PI / 2 + i * seg + 0.04, -Math.PI / 2 + (i + 1) * seg - 0.04); x.stroke();
      });
      const pulse = (time * 0.45) % 1;
      x.strokeStyle = 'rgba(243,213,138,0.5)';
      x.globalAlpha = 1 - pulse;
      x.lineWidth = 1;
      x.beginPath(); x.arc(n.x, n.y, r + 3 + pulse * 18, 0, Math.PI * 2); x.stroke();
      x.globalAlpha = 1;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = `500 ${Math.round(r * 0.85)}px "Fraunces Variable", serif`;
      x.fillStyle = '#fff8ec';
      x.fillText(String(n.n), n.x, n.y + 1);
      x.textBaseline = 'alphabetic';
      x.font = '700 9.5px "Manrope Variable", sans-serif';
      x.fillStyle = hov ? '#fff' : 'rgba(255,248,235,0.75)';
      if (!n.hideLabel || hov) spaced(x, n.label.toLocaleUpperCase(UPPER), n.x, n.y + r + 16, 2.5);
    }
  }

  _hitTest() {
    if (!this.mouse || !this.nodes) return this._setHover(null);
    let best = null, bd = 1e9;
    for (const n of this.nodes) {
      if (n.type === 'hub') continue;
      const rr = n.type === 'portal' ? n.r + 6 : n.type === 'dot' ? 16 : n.r + 6;
      const d = Math.hypot(this.mouse[0] - n.x, this.mouse[1] - n.y);
      if (d < rr && d < bd) { bd = d; best = n; }
    }
    this._setHover(best);
  }

  _setHover(n) {
    if (n === this.hover) return;
    this.hover = n;
    this.top.style.cursor = n ? 'var(--cur-pointer)' : '';
    this.opts.onHover && this.opts.onHover(n ? (n.type === 'cluster' ? { cluster: n } : { item: n.item, node: n }) : null);
  }

  _activate(n) {
    if (n.type === 'cluster') {
      // kümeyi açacak kadar yaklaş
      const lon = n.groups[0].coords[0], lat = n.groups[0].coords[1];
      const k = n.groups.length === 1 ? Math.max(12, this.view.k * 3) : Math.min(KMAX, this.view.k * 2.6);
      const ctr = n.groups.length === 1 ? [lon, lat] : this.proj.invert([n.x, n.y]) || [lon, lat];
      this.flyTo({ lon: ctr[0], lat: ctr[1], k });
      return;
    }
    if (n.type === 'dot' && this.view.k < 3) {
      this.flyTo({ lon: n.item.coords[0], lat: n.item.coords[1], k: 7 });
      return;
    }
    this.opts.onDive && this.opts.onDive(n.item, n);
  }

  regionAt() {
    let best = REGIONS[0], bd = 1e9;
    for (const r of REGIONS) {
      const d = geoDistance(r.center, [this.view.lon, this.view.lat]) + Math.abs(Math.log(this.view.k / r.k)) * 0.35;
      if (d < bd) { bd = d; best = r; }
    }
    return best;
  }

  destroy() {
    this.alive = false;
    this._stopFly();
    this._ro && this._ro.disconnect();
    this.root.innerHTML = '';
  }
}

function spaced(x, text, cx, cy, sp) {
  const chars = [...text];
  const widths = chars.map((c) => x.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let px = cx - total / 2;
  const align = x.textAlign;
  x.textAlign = 'left';
  chars.forEach((c, i) => { x.fillText(c, px, cy); px += widths[i] + sp; });
  x.textAlign = align;
}

// Altın noktalı dünya küresi — her kokteylin doğduğu yer parlayan bir pin.
import { geoOrthographic, geoEquirectangular, geoPath, geoGraticule10, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';

// pin etiket yerleşimi: [yön, dikey kaydırma]
const LABEL = {
  martini: [1, -30], cosmopolitan: [1, 8], 'old-fashioned': [-1, -18], 'mai-tai': [-1, -10], margarita: [-1, 14],
  mojito: [-1, -6], daiquiri: [1, -14], 'pina-colada': [1, 14], 'french-75': [-1, 6], 'espresso-martini': [-1, -22],
  negroni: [1, 16], 'aperol-spritz': [1, -18],
};

export class Globe {
  constructor(canvas, cocktails, { onPick, onHover } = {}) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.items = cocktails;
    this.onPick = onPick;
    this.onHover = onHover;
    this.rot = [40, -22, 0];
    this.vel = 0.06;
    this.drag = null;
    this.hover = null;
    this.focus = null;
    this.alive = true;
    this.land = feature(land110, land110.objects.land);
    this.proj = geoOrthographic().clipAngle(90);
    this.path = geoPath(this.proj, this.ctx);
    this.grat = geoGraticule10();
    this.dots = this._dots();
    this._bind();
    this.resize();
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _dots() {
    // karayı eşdikdörtgen bir tuvale çiz, eşit alanlı ızgarayı piksellerden örnekle (hızlı)
    const W = 720, H = 360;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    const pr = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
    cx.fillStyle = '#fff';
    cx.beginPath();
    geoPath(pr, cx)(this.land);
    cx.fill();
    const data = cx.getImageData(0, 0, W, H).data;
    const pts = [];
    const step = 2.2;
    for (let lat = -58; lat <= 78; lat += step) {
      const n = Math.max(1, Math.round((360 / step) * Math.cos((lat * Math.PI) / 180)));
      for (let i = 0; i < n; i++) {
        const lon = -180 + (i / n) * 360;
        const x = Math.floor(((lon + 180) / 360) * W), y = Math.floor(((90 - lat) / 180) * H);
        if (data[(y * W + x) * 4 + 3] > 128) pts.push([lon, lat]);
      }
    }
    return pts;
  }

  _bind() {
    const c = this.c;
    c.addEventListener('pointerdown', (e) => {
      this.drag = { x: e.clientX, y: e.clientY, rot: [...this.rot], moved: 0 };
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      this.mouse = [e.clientX - r.left, e.clientY - r.top];
      if (this.drag) {
        const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
        this.drag.moved = Math.max(this.drag.moved, Math.abs(dx) + Math.abs(dy));
        this.rot = [this.drag.rot[0] + dx * 0.32, Math.max(-60, Math.min(60, this.drag.rot[1] - dy * 0.32)), 0];
        this.focus = null;
      }
    });
    c.addEventListener('pointerup', (e) => {
      const moved = this.drag ? this.drag.moved : 0;
      this.drag = null;
      if (moved < 6 && this.hover) this.onPick && this.onPick(this.hover);
    });
    c.addEventListener('pointerleave', () => { this.mouse = null; });
  }

  flyTo(item) {
    if (!item) { this.focus = null; return; }
    this.focus = [-item.coords[0], -item.coords[1] * 0.85];
  }

  resize() {
    const r = this.c.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.w = r.width;
    this.h = r.height;
    this.c.width = r.width * dpr;
    this.c.height = r.height * dpr;
    this.R = Math.min(r.width, r.height) * (r.width < 600 ? 0.34 : 0.42);
    this.dotScale = Math.max(0.8, Math.min(1.4, this.R / 260));
  }

  _loop(t) {
    if (!this.alive) return;
    requestAnimationFrame(this._loop);
    if (document.hidden || !this.visible) return;
    const dt = Math.min(0.05, (t - (this._last || t)) / 1000);
    this._last = t;
    if (this.focus) {
      let dl = this.focus[0] - this.rot[0];
      dl = ((dl + 540) % 360) - 180;
      this.rot[0] += dl * Math.min(1, dt * 3);
      this.rot[1] += (this.focus[1] - this.rot[1]) * Math.min(1, dt * 3);
    } else if (!this.drag) {
      this.rot[0] += this.vel * dt * 60 * 0.35;
    }
    this.draw(t / 1000);
  }

  draw(time) {
    const { ctx, w, h, R, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    this.proj.scale(R).translate([cx, cy]).rotate(this.rot);

    // atmosfer halesi
    const halo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.35);
    halo.addColorStop(0, 'rgba(212,175,55,0.22)');
    halo.addColorStop(0.4, 'rgba(193,18,31,0.07)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // küre gövdesi
    const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    body.addColorStop(0, '#2a1d1a');
    body.addColorStop(0.55, '#120c0c');
    body.addColorStop(1, '#070506');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // grid
    ctx.beginPath();
    this.path(this.grat);
    ctx.strokeStyle = 'rgba(212,175,55,0.07)';
    ctx.lineWidth = 0.6;
    ctx.stroke();

    // kara noktaları
    const center = [-this.rot[0], -this.rot[1]];
    const lg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    lg.addColorStop(0, '#ffe7a8');
    lg.addColorStop(0.5, '#e0b54a');
    lg.addColorStop(1, '#ff8a5c');
    ctx.fillStyle = lg;
    for (const p of this.dots) {
      const d = geoDistance(p, center);
      if (d > 1.57) continue;
      const xy = this.proj(p);
      if (!xy) continue;
      const shade = Math.cos(d);
      const s = (0.9 + shade * 1.5) * this.dotScale;
      ctx.globalAlpha = 0.22 + shade * 0.78;
      ctx.beginPath();
      ctx.arc(xy[0], xy[1], s / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // kenar parlaması
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    const rim = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R);
    rim.addColorStop(0, 'rgba(255,220,150,0)');
    rim.addColorStop(1, 'rgba(255,220,150,0.14)');
    ctx.fillStyle = rim;
    ctx.fill();
    ctx.strokeStyle = 'rgba(212,175,55,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // pinler
    let hover = null, best = 1e9;
    const pins = [];
    for (const it of this.items) {
      const d = geoDistance(it.coords, center);
      if (d > 1.5) continue;
      const xy = this.proj(it.coords);
      if (!xy) continue;
      pins.push({ it, xy, d });
      if (this.mouse) {
        const dd = Math.hypot(this.mouse[0] - xy[0], this.mouse[1] - xy[1]);
        if (dd < 22 && dd < best) { best = dd; hover = it; }
      }
    }
    if (hover !== this.hover) {
      this.hover = hover;
      this.c.style.cursor = hover ? 'pointer' : 'grab';
      this.onHover && this.onHover(hover);
    }
    for (const { it, xy, d } of pins) {
      const a = Math.max(0, Math.cos(d) * 1.2);
      const col = it.palette.a;
      const pulse = (time * 0.6 + it.year * 0.013) % 1;
      const active = hover === it || this.focused === it;
      ctx.globalAlpha = a;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(xy[0], xy[1], 4 + pulse * 18, 0, Math.PI * 2);
      ctx.globalAlpha = a * (1 - pulse) * 0.8;
      ctx.stroke();
      ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(xy[0], xy[1], 0, xy[0], xy[1], active ? 16 : 11);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.25, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(xy[0], xy[1], active ? 16 : 11, 0, Math.PI * 2);
      ctx.fill();
      // etiket
      const [side, dy] = LABEL[it.slug] || [1, -14];
      const lx = xy[0] + side * (active ? 30 : 24), ly = xy[1] + dy;
      ctx.globalAlpha = a * (active ? 1 : 0.85);
      ctx.strokeStyle = 'rgba(255,240,210,0.45)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(xy[0] + side * 5, xy[1] + Math.sign(dy) * 3);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.font = `${active ? 600 : 500} ${active ? 15 : 12}px "Fraunces Variable", Fraunces, serif`;
      ctx.textAlign = side < 0 ? 'right' : 'left';
      ctx.fillStyle = active ? '#fff' : 'rgba(246,239,228,0.92)';
      ctx.fillText(it.name, lx + side * 4, ly + 4);
      if (active) {
        ctx.font = '600 9.5px "Manrope Variable", Manrope, sans-serif';
        ctx.fillStyle = col;
        ctx.fillText(`${it.city.toLocaleUpperCase('tr-TR')} · ${it.year}`, lx + side * 4, ly + 19);
      }
    }
    ctx.globalAlpha = 1;
  }

  destroy() { this.alive = false; }
}

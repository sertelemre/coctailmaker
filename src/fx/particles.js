// Atmosfer parçacıkları: her dünyanın kendi havası var.
// motes: altın toz · petals: tropik yapraklar · fireflies: ateş böcekleri
// embers: şömine kıvılcımları · bubbles: şampanya kabarcıkları · rain: neon yağmur
// bokeh: şehir ışıkları · glitter: art deco ışıltısı

const rand = (a, b) => a + Math.random() * (b - a);

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

const SPEC = {
  motes: { n: 70, make: (W, H, P) => ({ x: rand(0, W), y: rand(0, H), r: rand(0.6, 2.2), vx: rand(-6, 6), vy: rand(-10, -2), ph: rand(0, 6.28), c: Math.random() < 0.8 ? [255, 226, 170] : P.b }) },
  petals: { n: 26, make: (W, H, P) => ({ x: rand(0, W), y: rand(-H, 0), r: rand(5, 11), vx: rand(8, 30), vy: rand(22, 48), ph: rand(0, 6.28), rot: rand(0, 6.28), vr: rand(-1.4, 1.4), c: Math.random() < 0.6 ? P.a : [255, 240, 245] }) },
  fireflies: { n: 46, make: (W, H, P) => ({ x: rand(0, W), y: rand(H * 0.3, H), r: rand(1.2, 2.8), vx: rand(-10, 10), vy: rand(-10, 4), ph: rand(0, 6.28), c: Math.random() < 0.5 ? [255, 214, 120] : [190, 255, 160] }) },
  embers: { n: 60, make: (W, H, P) => ({ x: rand(W * 0.2, W), y: rand(H * 0.5, H * 1.1), r: rand(0.8, 2.4), vx: rand(-8, 8), vy: rand(-60, -20), ph: rand(0, 6.28), life: rand(0, 1), c: Math.random() < 0.7 ? [255, 150, 60] : [255, 210, 120] }) },
  bubbles: { n: 60, make: (W, H, P) => ({ x: rand(0, W), y: rand(0, H * 1.2), r: rand(1.2, 5), vx: 0, vy: rand(-55, -18), ph: rand(0, 6.28), c: [255, 246, 220] }) },
  rain: { n: 140, make: (W, H, P) => ({ x: rand(-W * 0.2, W), y: rand(-H, H), r: rand(10, 26), vx: rand(70, 110), vy: rand(700, 1000), ph: 0, c: Math.random() < 0.3 ? P.a : [200, 210, 255] }) },
  bokeh: { n: 26, make: (W, H, P) => ({ x: rand(0, W), y: rand(0, H), r: rand(14, 60), vx: rand(-5, 5), vy: rand(-6, -1), ph: rand(0, 6.28), c: [P.a, P.b, P.c, [255, 220, 170]][Math.floor(rand(0, 4))] }) },
  glitter: { n: 80, make: (W, H, P) => ({ x: rand(0, W), y: rand(0, H), r: rand(1, 3.4), vx: rand(-3, 3), vy: rand(4, 14), ph: rand(0, 6.28), c: Math.random() < 0.75 ? [240, 205, 120] : [220, 235, 255] }) },
};

export class Particles {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.layers = []; // {type, list, alpha, target}
    this.enabled = true;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    this.dpr = dpr;
    this.W = innerWidth;
    this.H = innerHeight;
    this.c.width = this.W * dpr;
    this.c.height = this.H * dpr;
  }

  set(type, palette) {
    for (const l of this.layers) l.target = 0;
    if (!type || !SPEC[type]) return;
    const P = { a: hexToRgb(palette.a), b: hexToRgb(palette.b), c: hexToRgb(palette.c) };
    const area = (this.W * this.H) / (1440 * 900);
    const n = Math.round(SPEC[type].n * Math.max(0.45, Math.min(1.3, area)));
    const list = Array.from({ length: n }, () => SPEC[type].make(this.W, this.H, P));
    this.layers.push({ type, list, alpha: 0, target: 1, P });
  }

  _loop(t) {
    requestAnimationFrame(this._loop);
    if (document.hidden) return;
    const dt = Math.min(0.05, (t - (this._last || t)) / 1000);
    this._last = t;
    const ctx = this.ctx, W = this.W, H = this.H;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!this.enabled) return;
    const time = t / 1000;
    this.layers = this.layers.filter((l) => l.target > 0 || l.alpha > 0.01);
    for (const l of this.layers) {
      l.alpha += (l.target - l.alpha) * Math.min(1, dt * 1.6);
      this._draw(l, dt, time);
    }
  }

  _draw(l, dt, time) {
    const ctx = this.ctx, W = this.W, H = this.H, A = l.alpha;
    ctx.globalCompositeOperation = 'lighter';
    for (const p of l.list) {
      switch (l.type) {
        case 'motes': {
          p.x += (p.vx + Math.sin(time * 0.6 + p.ph) * 8) * dt;
          p.y += p.vy * dt;
          if (p.y < -10) { p.y = H + 10; p.x = rand(0, W); }
          if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
          const a = (0.35 + 0.35 * Math.sin(time * 1.3 + p.ph)) * A;
          glow(ctx, p.x, p.y, p.r * 3.2, p.c, a * 0.55);
          break;
        }
        case 'petals': {
          p.x += (p.vx + Math.sin(time + p.ph) * 22) * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
          if (p.y > H + 20) { p.y = -20; p.x = rand(-W * 0.2, W); }
          ctx.globalCompositeOperation = 'source-over';
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.abs(Math.sin(time * 1.6 + p.ph)) * 0.7 + 0.3);
          ctx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${0.75 * A})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          ctx.globalCompositeOperation = 'lighter';
          break;
        }
        case 'fireflies': {
          p.x += (p.vx + Math.sin(time * 0.8 + p.ph) * 14) * dt;
          p.y += (p.vy + Math.cos(time * 0.7 + p.ph) * 10) * dt;
          if (p.y < H * 0.2) p.vy = Math.abs(p.vy); if (p.y > H) p.vy = -Math.abs(p.vy);
          if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
          const a = Math.max(0, Math.sin(time * 1.7 + p.ph * 3)) ** 2 * A;
          glow(ctx, p.x, p.y, p.r * 6, p.c, a * 0.8);
          break;
        }
        case 'embers': {
          p.life += dt * 0.35;
          p.x += (p.vx + Math.sin(time * 2 + p.ph) * 18) * dt;
          p.y += p.vy * dt;
          if (p.life > 1 || p.y < -20) { p.life = 0; p.y = H + rand(0, 40); p.x = rand(W * 0.15, W); }
          const a = Math.sin(p.life * Math.PI) * (0.6 + 0.4 * Math.sin(time * 12 + p.ph)) * A;
          glow(ctx, p.x, p.y, p.r * 4, p.c, a);
          break;
        }
        case 'bubbles': {
          p.x += Math.sin(time * 3 + p.ph) * 12 * dt;
          p.y += p.vy * dt;
          if (p.y < -10) { p.y = H + 10; p.x = rand(0, W); }
          ctx.strokeStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${0.38 * A})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = `rgba(255,255,255,${0.5 * A})`;
          ctx.beginPath();
          ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.25, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'rain': {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > H + 30) { p.y = rand(-60, -10); p.x = rand(-W * 0.2, W); }
          ctx.strokeStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${0.22 * A})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.025, p.y - p.r);
          ctx.stroke();
          break;
        }
        case 'bokeh': {
          p.x += (p.vx + Math.sin(time * 0.3 + p.ph) * 4) * dt;
          p.y += p.vy * dt;
          if (p.y < -p.r) { p.y = H + p.r; p.x = rand(0, W); }
          const a = (0.08 + 0.06 * Math.sin(time * 0.8 + p.ph)) * A;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${a})`);
          g.addColorStop(0.75, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${a * 0.8})`);
          g.addColorStop(1, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'glitter': {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > H + 10) { p.y = -10; p.x = rand(0, W); }
          const tw = Math.max(0, Math.sin(time * 2.4 + p.ph * 5)) ** 6;
          const a = (0.15 + tw * 0.85) * A;
          star(ctx, p.x, p.y, p.r * (1 + tw * 2.2), p.c, a);
          break;
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}

function glow(ctx, x, y, r, c, a) {
  if (a <= 0.003) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
  g.addColorStop(0.35, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.45})`);
  g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function star(ctx, x, y, r, c, a) {
  if (a <= 0.01) return;
  ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 2);
  ctx.quadraticCurveTo(x, y, x + r * 2, y);
  ctx.quadraticCurveTo(x, y, x, y + r * 2);
  ctx.quadraticCurveTo(x, y, x - r * 2, y);
  ctx.quadraticCurveTo(x, y, x, y - r * 2);
  ctx.fill();
}

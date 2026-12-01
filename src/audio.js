// Doğal bar sesleri — dosya yok; her ses fiziksel modellerle örnek örnek sentezlenir.
//  · Sıvı: Minnaert kabarcık modeli (van den Doel). Her kabarcık yükselen frekanslı,
//    sönümlenen bir sinüs; binlercesi gerçek bir döküş sesi oluşturur. Kap doldukça
//    kabarcıklar küçülür → perde yükselir.
//  · Cam / buz / metal: kipsel (modal) sentez — her malzemenin kendi uyumsuz harmonikleri.
//  · Oda yankısı: üretilen dürtü yanıtıyla evrişim. Konum: sahnedeki x'e göre stereo.
let ctx = null, master = null, dry = null, wet = null;
const cache = new Map();
export const sound = { on: false };

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);
  dry = ctx.createGain();
  dry.gain.value = 0.86;
  dry.connect(master);
  const conv = ctx.createConvolver();
  conv.buffer = roomIR(1.35);
  wet = ctx.createGain();
  wet.gain.value = 0.2;
  wet.connect(conv).connect(master);
  return ctx;
}

export function setSound(on) {
  sound.on = on;
  if (on) { ensure(); ctx && ctx.resume(); }
}

const ok = () => sound.on && ensure() && ctx.state === 'running';
const R = Math.random;
const TAU = Math.PI * 2;

// ------------------------------------------------------------------ yardımcılar
function roomIR(sec) {
  const sr = ctx.sampleRate, n = Math.floor(sec * sr);
  const b = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const early = t < 0.06 && R() < 0.004 ? (R() - 0.5) * 3 : 0;
      d[i] = ((R() * 2 - 1) * Math.exp(-t * 4.2) + early) * (t < 0.004 ? t / 0.004 : 1);
    }
  }
  return b;
}

function buf(sec) {
  return new Float32Array(Math.max(1, Math.floor(sec * ctx.sampleRate)));
}

function toBuffer(data, norm = 0.9) {
  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  const k = peak > 0 ? norm / peak : 1;
  const b = ctx.createBuffer(1, data.length, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < data.length; i++) d[i] = data[i] * k;
  return b;
}

function fade(d, inS = 0.02, outS = 0.08) {
  const sr = ctx.sampleRate, a = Math.floor(inS * sr), z = Math.floor(outS * sr);
  for (let i = 0; i < a && i < d.length; i++) d[i] *= i / a;
  for (let i = 0; i < z && i < d.length; i++) d[d.length - 1 - i] *= i / z;
  return d;
}

// tek kabarcık (Minnaert): r metre
function bubble(d, t0, r, amp, rise = 0.1) {
  const sr = ctx.sampleRate;
  const f0 = 3.26 / r;
  const damp = 0.043 * f0 + 0.0014 * Math.pow(f0, 1.5);
  const i0 = Math.floor(t0 * sr);
  const len = Math.min(d.length - i0, Math.floor((4.5 / damp) * sr));
  let ph = R() * TAU;
  for (let k = 0; k < len; k++) {
    const tt = k / sr;
    ph += (TAU * f0 * (1 + rise * damp * tt)) / sr;
    d[i0 + k] += amp * Math.sin(ph) * Math.exp(-damp * tt) * (k < 8 ? k / 8 : 1);
  }
}

// kipsel darbe: oranlar, temel frekans, sönümler
function strike(d, t0, f, ratios, decays, amp, gains) {
  const sr = ctx.sampleRate, i0 = Math.floor(t0 * sr);
  ratios.forEach((r, j) => {
    const fr = f * r * (1 + (R() - 0.5) * 0.012);
    const dec = decays[j % decays.length];
    const g = amp * (gains ? gains[j] : 1 / (1 + j * 0.7));
    const len = Math.min(d.length - i0, Math.floor(dec * 6 * sr));
    let ph = R() * TAU;
    for (let k = 0; k < len; k++) {
      ph += (TAU * fr) / sr;
      d[i0 + k] += g * Math.sin(ph) * Math.exp(-k / sr / dec) * (k < 4 ? k / 4 : 1);
    }
  });
  // vuruş anının "tık"ı
  const n = Math.min(d.length - i0, Math.floor(0.002 * sr));
  for (let k = 0; k < n; k++) d[i0 + k] += amp * 0.6 * (R() * 2 - 1) * (1 - k / n);
}

// gürültü katmanı: basit tek kutuplu alçak/yüksek geçiren filtreyle
function noise(d, t0, dur, amp, lp = 0.2, hp = 0.02, env) {
  const sr = ctx.sampleRate, i0 = Math.floor(t0 * sr), n = Math.min(d.length - i0, Math.floor(dur * sr));
  let l = 0, h = 0, prev = 0;
  for (let k = 0; k < n; k++) {
    const x = R() * 2 - 1;
    l += lp * (x - l);
    h = (1 - hp) * (h + l - prev);
    prev = l;
    const e = env ? env(k / n) : 1;
    d[i0 + k] += amp * h * e;
  }
}

const MAT = {
  glass: { ratios: [1, 2.32, 4.25, 6.63], decays: [0.42, 0.25, 0.12, 0.06] },
  crystal: { ratios: [1, 2.36, 4.31, 6.8, 9.5], decays: [1.1, 0.7, 0.35, 0.18, 0.1] },
  tin: { ratios: [1, 2.76, 5.4, 8.93], decays: [0.11, 0.07, 0.045, 0.03] },
  ice: { ratios: [1, 1.9, 3.1], decays: [0.03, 0.02, 0.012] },
  wood: { ratios: [1, 2.6], decays: [0.06, 0.03] },
};

// ------------------------------------------------------------------ ses üreticileri
const make = {
  pour({ dur, target = 'glass', thick = false, fizz = false }) {
    const d = buf(dur + 0.4);
    const rate = thick ? 140 : 380;
    let t = 0.05;
    while (t < dur) {
      const p = t / dur;
      const ramp = Math.min(1, t / 0.12) * (p > 0.92 ? (1 - p) / 0.08 : 1);
      t += -Math.log(1 - R()) / (rate * (0.35 + 0.65 * ramp) + 1);
      // kap doldukça kabarcıklar küçülür (perde yükselir)
      const fill = 1 + p * (target === 'jigger' ? 0.25 : 0.7);
      const rmax = (thick ? 0.0075 : 0.0055) / fill, rmin = 0.0009 / fill;
      const r = rmin * Math.pow(rmax / rmin, Math.pow(R(), 1.7));
      bubble(d, t, r, 0.25 * Math.pow(r / rmax, 0.6) * (0.4 + R() * 0.6) * ramp, thick ? 0.05 : 0.12);
    }
    // akışın hışırtısı ve yüzeye çarpma
    noise(d, 0.04, dur, thick ? 0.05 : 0.09, 0.35, 0.04, (x) => Math.min(1, x * 12) * (x > 0.92 ? (1 - x) / 0.08 : 1));
    noise(d, 0.04, dur, 0.06, 0.06, 0.002, (x) => Math.min(1, x * 8) * (1 - x * 0.4));
    if (target === 'tin') for (let i = 0; i < 3; i++) strike(d, 0.05 + i * 0.02, 1150 + R() * 200, MAT.tin.ratios, [0.18, 0.1, 0.06, 0.04], 0.03);
    if (fizz) make._fizzInto(d, dur * 0.4, dur + 0.3, 0.6);
    return toBuffer(fade(d, 0.03, 0.18), 0.8);
  },
  _fizzInto(d, t0, t1, amp) {
    let t = t0;
    while (t < t1) {
      t += -Math.log(1 - R()) / 900;
      const r = 0.00018 + R() * 0.0005;
      bubble(d, t, r, amp * 0.05 * (0.3 + R()), 0.4);
    }
  },
  fizz({ dur }) {
    const d = buf(dur + 0.3);
    make._fizzInto(d, 0.02, dur, 1);
    noise(d, 0, dur, 0.012, 0.9, 0.5, (x) => 1 - x * 0.6);
    return toBuffer(fade(d, 0.05, 0.4), 0.35);
  },
  drip() {
    const d = buf(0.35);
    bubble(d, 0.01, 0.0026 + R() * 0.001, 0.6, 0.35);
    bubble(d, 0.03, 0.0012, 0.2, 0.2);
    noise(d, 0.005, 0.03, 0.05, 0.6, 0.2, (x) => 1 - x);
    return toBuffer(fade(d, 0.002, 0.08), 0.5);
  },
  plop() {
    const d = buf(0.5);
    bubble(d, 0.01, 0.0045, 0.6, 0.2);
    for (let i = 0; i < 6; i++) bubble(d, 0.03 + R() * 0.12, 0.0012 + R() * 0.0018, 0.15, 0.15);
    return toBuffer(fade(d, 0.002, 0.1), 0.45);
  },
  ice({ count = 5, kind = 'cubes', target = 'glass' }) {
    const crushed = kind === 'crushed', block = kind === 'block';
    const d = buf(1.6);
    const n = crushed ? 26 : block ? 2 : count;
    for (let i = 0; i < n; i++) {
      const t = 0.02 + (crushed ? R() * 0.7 : i * (0.07 + R() * 0.05));
      const m = target === 'tin' ? MAT.tin : MAT.glass;
      const base = target === 'tin' ? 900 + R() * 600 : (block ? 1500 : 2100) + R() * 1200;
      strike(d, t, base, m.ratios, m.decays, (crushed ? 0.08 : 0.3) * (0.5 + R() * 0.5));
      // buz-buz tıkırtısı ve sekme
      strike(d, t + 0.03 + R() * 0.05, 3800 + R() * 2400, MAT.ice.ratios, MAT.ice.decays, 0.09);
      if (!crushed && R() < 0.6) strike(d, t + 0.09 + R() * 0.06, base * 1.05, m.ratios, m.decays, 0.1);
    }
    if (block) { strike(d, 0.02, 220, MAT.wood.ratios, [0.09, 0.04], 0.5); noise(d, 0.02, 0.06, 0.2, 0.3, 0.05, (x) => 1 - x); }
    if (crushed) noise(d, 0.01, 0.8, 0.08, 0.5, 0.1, (x) => (1 - x) * Math.min(1, x * 10));
    return toBuffer(fade(d, 0.002, 0.3), 0.85);
  },
  shake({ dur, period = 0.13 }) {
    const d = buf(dur + 0.4);
    const beats = Math.floor(dur / (period / 2));
    for (let b = 0; b < beats; b++) {
      const t = 0.02 + b * (period / 2);
      const acc = 0.6 + 0.4 * Math.sin((b / beats) * Math.PI);
      // buzlar teneke duvara çarpar
      for (let k = 0; k < 4 + Math.floor(R() * 4); k++) {
        strike(d, t + R() * 0.03, 850 + R() * 900, MAT.tin.ratios, MAT.tin.decays, 0.12 * acc * (0.4 + R() * 0.6));
        if (R() < 0.5) strike(d, t + R() * 0.035, 3200 + R() * 2500, MAT.ice.ratios, MAT.ice.decays, 0.06 * acc);
      }
      // sıvının çalkalanması
      noise(d, t, period * 0.5, 0.22 * acc, 0.25, 0.03, (x) => Math.sin(x * Math.PI));
    }
    return toBuffer(fade(d, 0.02, 0.2), 0.9);
  },
  stir({ dur, ice = true }) {
    const d = buf(dur + 0.6);
    const rev = 0.48;
    for (let t = 0.05; t < dur; t += rev / 2 + (R() - 0.5) * 0.04) {
      strike(d, t, 2400 + R() * 500, MAT.crystal.ratios, MAT.crystal.decays.map((x) => x * 0.35), 0.06);
      if (ice) strike(d, t + 0.1, 1700 + R() * 900, MAT.glass.ratios, MAT.glass.decays, 0.05);
    }
    noise(d, 0, dur, 0.03, 0.08, 0.004, (x) => 0.6 + 0.4 * Math.sin(x * dur * (TAU / rev)));
    return toBuffer(fade(d, 0.08, 0.3), 0.55);
  },
  muddle({ n = 4, gap = 0.34 }) {
    const d = buf(n * gap + 0.5);
    for (let i = 0; i < n; i++) {
      const t = 0.02 + i * gap;
      strike(d, t, 110 + R() * 30, [1, 2.1], [0.09, 0.05], 0.7);
      strike(d, t, 420 + R() * 80, MAT.wood.ratios, MAT.wood.decays, 0.25);
      noise(d, t + 0.01, 0.09, 0.12, 0.7, 0.3, (x) => (1 - x) * (R() < 0.4 ? 1 : 0.3));
    }
    return toBuffer(fade(d, 0.002, 0.15), 0.8);
  },
  blend({ dur }) {
    const sr = ctx.sampleRate, d = buf(dur + 0.4), n = Math.floor(dur * sr);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, p = t / dur;
      const spin = Math.min(1, t / 0.35) * (p > 0.9 ? (1 - p) / 0.1 : 1);
      const f = (80 + 110 * spin) * (1 + 0.04 * Math.sin(t * 23) + (p < 0.5 ? 0.06 * Math.sin(t * 61) : 0));
      ph += (TAU * f) / sr;
      let s = 0;
      for (let h = 1; h <= 9; h++) s += Math.sin(ph * h) / (h * 1.3);
      d[i] += s * 0.18 * spin;
    }
    // buz kırılırken öğütme, sonra pürüzsüz vızıltı
    noise(d, 0.1, dur * 0.55, 0.35, 0.5, 0.08, (x) => (1 - x) * (0.4 + 0.6 * (R() < 0.3 ? 1 : 0.2)));
    noise(d, 0.1, dur, 0.12, 0.2, 0.02, (x) => Math.min(1, x * 6) * (x > 0.9 ? (1 - x) / 0.1 : 1));
    for (let i = 0; i < 40; i++) strike(d, 0.1 + R() * dur * 0.5, 1200 + R() * 2400, MAT.glass.ratios, [0.05, 0.03, 0.02, 0.01], 0.05);
    return toBuffer(fade(d, 0.05, 0.25), 0.8);
  },
  tap({ soft = false, material = 'glass' }) {
    const d = buf(0.8);
    const m = MAT[material] || MAT.glass;
    strike(d, 0.005, material === 'glass' ? 700 + R() * 300 : 1100, m.ratios, m.decays.map((x) => x * 0.45), soft ? 0.12 : 0.3);
    strike(d, 0.005, 160 + R() * 40, [1, 2.3], [0.05, 0.03], soft ? 0.1 : 0.25);
    return toBuffer(fade(d, 0.001, 0.2), soft ? 0.25 : 0.45);
  },
  lid() {
    const d = buf(0.7);
    strike(d, 0.005, 980, MAT.tin.ratios, [0.2, 0.12, 0.07, 0.04], 0.5);
    strike(d, 0.005, 140, [1, 2.2], [0.07, 0.04], 0.4);
    strike(d, 0.012, 2300, MAT.glass.ratios, MAT.glass.decays, 0.12);
    return toBuffer(fade(d, 0.001, 0.2), 0.6);
  },
  whoosh() {
    const sr = ctx.sampleRate, d = buf(0.9), n = d.length;
    let l = 0, prev = 0, h = 0;
    for (let i = 0; i < n; i++) {
      const p = i / n, lp = 0.02 + p * 0.25;
      const x = R() * 2 - 1;
      l += lp * (x - l);
      h = 0.97 * (h + l - prev);
      prev = l;
      d[i] = h * Math.sin(p * Math.PI) * 0.8 + (R() < 0.002 ? (R() - 0.5) * 0.8 : 0);
    }
    return toBuffer(fade(d, 0.05, 0.3), 0.55);
  },
  chime() {
    const d = buf(3.2);
    strike(d, 0.01, 1318, MAT.crystal.ratios, MAT.crystal.decays.map((x) => x * 1.4), 0.4);
    strike(d, 0.16, 1568, MAT.crystal.ratios, MAT.crystal.decays.map((x) => x * 1.4), 0.32);
    return toBuffer(fade(d, 0.001, 0.8), 0.5);
  },
};

function get(kind, opts, variants = 3) {
  const key = kind + JSON.stringify(opts) + Math.floor(R() * variants);
  if (!cache.has(key)) cache.set(key, make[kind](opts));
  return cache.get(key);
}

function play(kind, opts = {}, { pan = 0, gain = 1, rate = 1 } = {}) {
  if (!ok()) return;
  const src = ctx.createBufferSource();
  src.buffer = get(kind, opts);
  src.playbackRate.value = rate;
  const g = ctx.createGain();
  g.gain.value = gain;
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (p) p.pan.value = Math.max(-1, Math.min(1, pan));
  let node = src.connect(g);
  if (p) node = node.connect(p);
  node.connect(dry);
  node.connect(wet);
  src.start();
}

const q = (x, s = 0.1) => Math.max(s, Math.round(x / s) * s); // önbellek için süreleri yuvarla

export const sfx = {
  pour(dur = 1, { target = 'glass', thick = false, fizz = false, pan = 0 } = {}) { play('pour', { dur: q(dur), target, thick, fizz }, { pan }); },
  fizz(dur = 1.5, { pan = 0 } = {}) { play('fizz', { dur: q(dur, 0.5) }, { pan, gain: 0.8 }); },
  drip({ pan = 0 } = {}) { play('drip', {}, { pan, rate: 0.9 + R() * 0.25 }); },
  plop({ pan = 0 } = {}) { play('plop', {}, { pan }); },
  ice({ count = 5, kind = 'cubes', target = 'glass', pan = 0 } = {}) { play('ice', { count, kind, target }, { pan }); },
  shake(dur = 2, { period = 0.13, pan = 0 } = {}) { play('shake', { dur: q(dur), period }, { pan }); },
  stir(dur = 2, { ice = true, pan = 0 } = {}) { play('stir', { dur: q(dur, 0.5), ice }, { pan }); },
  muddle(n = 4, gap = 0.34, { pan = 0 } = {}) { play('muddle', { n, gap: q(gap, 0.02) }, { pan }); },
  blend(dur = 2, { pan = 0 } = {}) { play('blend', { dur: q(dur, 0.5) }, { pan, gain: 0.9 }); },
  tap({ soft = false, material = 'glass', pan = 0 } = {}) { play('tap', { soft, material }, { pan, rate: 0.92 + R() * 0.16 }); },
  lid({ pan = 0 } = {}) { play('lid', {}, { pan }); },
  whoosh({ pan = 0 } = {}) { play('whoosh', {}, { pan }); },
  chime() { play('chime', {}, { gain: 0.8 }, 1); },
  // eski arayüzle uyum
  clink(n = 5) { this.ice({ count: n }); },
  thump(n = 4, gap = 0.34) { this.muddle(n, gap); },
  pop() { this.tap({ soft: true }); },
  drop() { this.drip(); },
};

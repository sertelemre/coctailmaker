// Bar Sahnesi çizimleri — tamamı vektör, sahne koordinatı 1200x700, tezgâh y=560.
export const COUNTER = 560;

// Bardaklar: yerel orijin taban merkezi (0,0), yukarı negatif y.
export const GLASSES = {
  highball: {
    bowl: 'M-44,0 L-47,-215 L47,-215 L44,0 Z',
    inner: 'M-40,-14 L-43,-211 L43,-211 L40,-14 Z',
    base: 'M-44,0 L-44.6,-14 L44.6,-14 L44,0 Z',
    bottom: -14, top: -206, cap: 300, rimY: -215, rim: 47, fill: 0.86, dative: 'Bardağa',
  },
  rocks: {
    bowl: 'M-60,0 L-64,-118 L64,-118 L60,0 Z',
    inner: 'M-55,-20 L-59,-114 L59,-114 L55,-20 Z',
    base: 'M-60,0 L-60.7,-20 L60.7,-20 L60,0 Z',
    bottom: -20, top: -110, cap: 180, rimY: -118, rim: 64, cut: true, fill: 0.72, dative: 'Bardağa',
  },
  coupe: {
    bowl: 'M-78,-178 C-78,-124 -42,-108 0,-108 C42,-108 78,-124 78,-178 Z',
    inner: 'M-74,-176 C-74,-126 -40,-112 0,-112 C40,-112 74,-126 74,-176 Z',
    stem: [-3.5, -108, 7, 102], foot: [0, -3, 42, 5],
    bottom: -112, top: -174, cap: 160, rimY: -178, rim: 78, fill: 0.86, dative: 'Kadehe',
  },
  martini: {
    bowl: 'M-92,-206 L-4,-110 L4,-110 L92,-206 Z',
    inner: 'M-86,-202 L0,-115 L86,-202 Z',
    stem: [-3, -110, 6, 104], foot: [0, -3, 44, 5],
    bottom: -115, top: -200, cap: 140, rimY: -206, rim: 92, fill: 0.84, dative: 'Kadehe',
  },
  hurricane: {
    bowl: 'M-12,-32 C-48,-38 -56,-96 -46,-148 C-38,-190 -42,-232 -52,-272 L52,-272 C42,-232 38,-190 46,-148 C56,-96 48,-38 12,-32 Z',
    inner: 'M-11,-37 C-44,-42 -51,-96 -42,-148 C-34,-190 -38,-232 -47,-268 L47,-268 C38,-232 34,-190 42,-148 C51,-96 44,-42 11,-37 Z',
    stem: [-5, -33, 10, 27], foot: [0, -3, 38, 5],
    bottom: -37, top: -262, cap: 300, rimY: -272, rim: 52, fill: 0.88, dative: 'Bardağa',
  },
  wine: {
    bowl: 'M-8,-122 C-58,-126 -72,-180 -66,-232 C-63,-258 -57,-276 -53,-290 L53,-290 C57,-276 63,-258 66,-232 C72,-180 58,-126 8,-122 Z',
    inner: 'M-8,-127 C-54,-131 -67,-180 -61,-232 C-58,-257 -53,-274 -49,-286 L49,-286 C53,-274 58,-257 61,-232 C67,-180 54,-131 8,-127 Z',
    stem: [-3.5, -122, 7, 116], foot: [0, -3, 46, 5],
    bottom: -127, top: -282, cap: 300, rimY: -290, rim: 53, fill: 0.72, dative: 'Kadehe',
  },
  mug: {
    bowl: 'M-50,0 L-54,-150 L54,-150 L50,0 Z',
    inner: 'M-47,-10 L-51,-146 L51,-146 L47,-10 Z',
    bottom: -10, top: -138, cap: 300, rimY: -150, rim: 54, fill: 0.82, dative: 'Kupaya', opaque: 'copper',
    handle: 'M50,-120 C96,-118 96,-36 48,-34',
  },
  julep: {
    bowl: 'M-44,0 L-50,-160 L50,-160 L44,0 Z',
    inner: 'M-41,-10 L-47,-156 L47,-156 L41,-10 Z',
    bottom: -10, top: -150, cap: 300, rimY: -160, rim: 50, fill: 0.8, dative: 'Kupaya', opaque: 'silver',
  },
  irish: {
    bowl: 'M-44,-58 L-50,-224 L50,-224 L44,-58 Z',
    inner: 'M-40,-64 L-46,-220 L46,-220 L40,-64 Z',
    stem: [-5, -58, 10, 52], foot: [0, -3, 38, 5],
    bottom: -64, top: -212, cap: 260, rimY: -224, rim: 50, fill: 0.88, dative: 'Kadehe',
    handle: 'M48,-196 C92,-192 92,-96 46,-92',
  },
  flute: {
    bowl: 'M-5,-122 C-26,-128 -31,-200 -29,-304 L29,-304 C31,-200 26,-128 5,-122 Z',
    inner: 'M-5,-127 C-23,-133 -27,-200 -25,-300 L25,-300 C27,-200 23,-133 5,-127 Z',
    stem: [-3, -122, 6, 116], foot: [0, -3, 34, 5],
    bottom: -127, top: -296, cap: 200, rimY: -304, rim: 29, fill: 0.9, dative: 'Kadehe',
  },
};

// Karıştırma kapları: pivot = sağ ağız kenarı (döküş noktası)
export const VESSELS = {
  shaker: {
    bowl: 'M-36,0 L-48,-190 L48,-190 L36,0 Z',
    inner: 'M-31,-11 L-43,-186 L43,-186 L31,-11 Z',
    base: 'M-36,0 L-36.7,-11 L36.7,-11 L36,0 Z',
    bottom: -11, top: -180, cap: 340, rimY: -190, rim: 48, name: 'Shaker’a',
  },
  mixing: {
    bowl: 'M-52,0 L-56,-170 L56,-170 L52,0 Z',
    inner: 'M-46,-14 L-50,-166 L50,-166 L46,-14 Z',
    base: 'M-52,0 L-52.5,-14 L52.5,-14 L52,0 Z',
    bottom: -14, top: -160, cap: 260, rimY: -170, rim: 56, cut: true, name: 'Karıştırma bardağına',
  },
  blender: {
    bowl: 'M-40,-72 L-58,-300 L58,-300 L40,-72 Z',
    inner: 'M-36,-80 L-53,-295 L53,-295 L36,-80 Z',
    base: 'M-40,-72 L-40.6,-80 L40.6,-80 L40,-72 Z',
    bottom: -80, top: -288, cap: 420, rimY: -300, rim: 58, name: 'Blender’a',
  },
};

export function defs(pal = { b: '#ffd9a0', ink: '#1d1512' }) {
  return `
  <linearGradient id="st-glass" x1="0" x2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".22"/>
    <stop offset=".18" stop-color="#fff" stop-opacity=".06"/>
    <stop offset=".55" stop-color="#fff" stop-opacity=".02"/>
    <stop offset=".85" stop-color="#fff" stop-opacity=".1"/>
    <stop offset="1" stop-color="#fff" stop-opacity=".26"/>
  </linearGradient>
  <linearGradient id="st-shine" x1="0" x2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".5" stop-color="#fff" stop-opacity=".55"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="st-liqshade" x1="0" x2="1">
    <stop offset="0" stop-color="#000" stop-opacity=".28"/>
    <stop offset=".3" stop-color="#000" stop-opacity="0"/>
    <stop offset=".7" stop-color="#fff" stop-opacity=".08"/>
    <stop offset="1" stop-color="#000" stop-opacity=".3"/>
  </linearGradient>
  <linearGradient id="st-steel" x1="0" x2="1">
    <stop offset="0" stop-color="#6d737c"/><stop offset=".22" stop-color="#e9edf2"/><stop offset=".45" stop-color="#9aa1aa"/>
    <stop offset=".7" stop-color="#f4f6f8"/><stop offset="1" stop-color="#5b6068"/>
  </linearGradient>
  <linearGradient id="st-gold" x1="0" x2="1">
    <stop offset="0" stop-color="#7a5a1c"/><stop offset=".25" stop-color="#f3d58a"/><stop offset=".5" stop-color="#b8892e"/>
    <stop offset=".75" stop-color="#ffe7a8"/><stop offset="1" stop-color="#6e4f16"/>
  </linearGradient>
  <linearGradient id="st-wood" x1="0" x2="1">
    <stop offset="0" stop-color="#3b2312"/><stop offset=".4" stop-color="#8a5a33"/><stop offset=".7" stop-color="#6b4224"/><stop offset="1" stop-color="#2e1a0c"/>
  </linearGradient>
  <linearGradient id="st-ice" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#e8f6ff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/>
  </linearGradient>
 <linearGradient id="st-ice2" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#e8f6ff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity=".24"/>
  </linearGradient>
  <linearGradient id="st-counter" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${pal.ink}"/><stop offset="1" stop-color="#050404"/>
  </linearGradient>
  <radialGradient id="st-spot" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="${pal.b}" stop-opacity=".34"/><stop offset=".6" stop-color="${pal.b}" stop-opacity=".08"/><stop offset="1" stop-color="${pal.b}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="st-flame" cx=".5" cy=".7" r=".6">
    <stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd24a"/><stop offset=".7" stop-color="#ff7a1a" stop-opacity=".85"/><stop offset="1" stop-color="#ff3d00" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="st-cherry" cx=".35" cy=".35" r=".7">
    <stop offset="0" stop-color="#ff6b7a"/><stop offset=".45" stop-color="#b3001b"/><stop offset="1" stop-color="#4a000a"/>
  </radialGradient>
  <pattern id="st-cut" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <path d="M0,0 L14,0 M0,0 L0,14" stroke="#fff" stroke-opacity=".16" stroke-width="1"/>
  </pattern>
  <pattern id="st-frost" width="9" height="9" patternUnits="userSpaceOnUse">
    <circle cx="2" cy="3" r="1.1" fill="#fff" fill-opacity=".8"/><circle cx="7" cy="7" r=".8" fill="#fff" fill-opacity=".6"/><circle cx="6" cy="1.5" r=".5" fill="#fff" fill-opacity=".7"/>
  </pattern>
  <pattern id="st-mesh" width="4" height="4" patternUnits="userSpaceOnUse">
    <path d="M0,0 L4,4 M4,0 L0,4" stroke="#d9dde2" stroke-width=".6"/>
  </pattern>
  <filter id="st-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="st-bokeh" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="st-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
  <linearGradient id="st-reflfade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <mask id="st-reflmask" maskUnits="userSpaceOnUse" x="0" y="${COUNTER}" width="1200" height="${700 - COUNTER}">
    <rect x="0" y="${COUNTER}" width="1200" height="${700 - COUNTER}" fill="url(#st-reflfade)"/>
  </mask>`;
}

// Bardak gövdesi (sıvı katmanı ayrı eklenir)
export function glassBack(g) {
  let s = `<path d="${g.bowl}" fill="url(#st-glass)" fill-opacity=".9"/>`;
  return s;
}

const METAL = {
  copper: ['#5a2a12', '#c46a35', '#f0a16a', '#9a4a22', '#4a200c'],
  silver: ['#6d737c', '#dfe3e8', '#ffffff', '#a7adb5', '#5b6068'],
};
export function glassFront(g, id) {
  let s = '';
  if (g.opaque) {
    const c = METAL[g.opaque];
    s += `<linearGradient id="${id}-metal" x1="0" x2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".25" stop-color="${c[1]}"/><stop offset=".45" stop-color="${c[2]}"/><stop offset=".7" stop-color="${c[3]}"/><stop offset="1" stop-color="${c[4]}"/></linearGradient>`;
    if (g.handle) s += `<path d="${g.handle}" fill="none" stroke="url(#${id}-metal)" stroke-width="10" stroke-linecap="round"/>`;
    s += `<path d="${g.bowl}" fill="url(#${id}-metal)"/>`;
    if (g.opaque === 'silver') s += `<path d="${g.bowl}" fill="url(#st-frost)" opacity=".55"/>`;
    s += `<path d="M${-g.rim + 2},${g.rimY} L${g.rim - 2},${g.rimY}" stroke="${c[2]}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<g class="salt-rim" id="${id}-salt" opacity="0"><path d="M${-g.rim + 3},${g.rimY - 2} L${g.rim - 3},${g.rimY - 2}" stroke="#fff" stroke-width="7" stroke-dasharray="1.5 2.6" stroke-linecap="round"/></g>`;
    return s;
  }
  if (g.handle) s += `<path d="${g.handle}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="8" stroke-linecap="round"/>`;
  if (g.cut) s += `<path d="${g.bowl}" fill="url(#st-cut)"/>`;
  if (g.base) s += `<path d="${g.base}" fill="#fff" fill-opacity=".16"/>`;
  if (g.stem) {
    const [x, y, w, h] = g.stem;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#fff" fill-opacity=".28"/>`;
    const [cx, cy, rx, ry] = g.foot;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>`;
  }
  s += `<path d="${g.bowl}" fill="none" stroke="#fff" stroke-opacity=".62" stroke-width="2" stroke-linejoin="round"/>`;
  // parlama şeritleri
  const hx = -g.rim * 0.62;
  s += `<path d="M${hx},${g.rimY + 18} L${hx + (g.stem ? 8 : 3)},${(g.bottom + g.rimY) / 2 + 30}" stroke="url(#st-shine)" stroke-width="7" stroke-linecap="round" opacity=".7"/>`;
  s += `<path d="M${-g.rim + 2},${g.rimY} L${g.rim - 2},${g.rimY}" stroke="#fff" stroke-opacity=".85" stroke-width="2.4" stroke-linecap="round"/>`;
  s += saltRim(g, id);
  return s;
}
export function saltRim(g, id) {
  return `<g class="salt-rim" id="${id}-salt" opacity="0"><path d="M${-g.rim + 3},${g.rimY - 2} L${g.rim - 3},${g.rimY - 2}" stroke="#fff" stroke-width="7" stroke-dasharray="1.5 2.6" stroke-linecap="round"/><path d="M${-g.rim + 4},${g.rimY + 4} L${g.rim - 4},${g.rimY + 4}" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-dasharray="1 3.2" stroke-linecap="round"/></g>`;
}

export function tinArt() {
  return `<path d="M-53,-150 L-45,-338 L45,-338 L53,-150 Z" fill="url(#st-steel)"/>
    <path d="M-52,-170 L52,-170" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
    <path d="M-47,-320 L47,-320" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
    <path class="tin-frost" d="M-53,-150 L-45,-338 L45,-338 L53,-150 Z" fill="url(#st-frost)" opacity="0"/>`;
}

export function strainerArt(rim) {
  let coil = '';
  for (let i = -rim + 10; i < rim - 10; i += 7) coil += `M${i},4 q3.5,7 7,0 `;
  return `<path d="${coil}" fill="none" stroke="#c9ced5" stroke-width="2"/>
    <ellipse cx="0" cy="0" rx="${rim + 4}" ry="6" fill="url(#st-steel)"/>
    <path d="M${rim},-2 L${rim + 70},-14" stroke="url(#st-steel)" stroke-width="7" stroke-linecap="round"/>`;
}

export function fineStrainerArt() {
  return `<path d="M-26,0 L26,0 L2,38 L-2,38 Z" fill="url(#st-mesh)" stroke="#d9dde2" stroke-width="1.4"/>
    <ellipse cx="0" cy="0" rx="26" ry="4" fill="none" stroke="url(#st-steel)" stroke-width="3"/>
    <path d="M-26,0 L-86,-12" stroke="url(#st-steel)" stroke-width="5" stroke-linecap="round"/>`;
}

export function blenderBaseArt() {
  return `<path d="M-64,0 L-55,-72 L55,-72 L64,0 Z" fill="#17161a"/>
    <path d="M-55,-72 L55,-72 L56,-64 L-56,-64 Z" fill="url(#st-steel)"/>
    <circle cx="0" cy="-34" r="13" fill="url(#st-steel)"/><circle cx="0" cy="-34" r="5" fill="#222"/>
    <circle cx="-34" cy="-30" r="3" fill="#ff4d4d" class="blend-led"/><circle cx="34" cy="-30" r="3" fill="#4dff9a" opacity=".6"/>`;
}

export function blenderJarExtras() {
  return `<path d="M-52,-262 C-96,-252 -96,-132 -47,-118" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="9" stroke-linecap="round"/>
    <path d="M-14,-86 L14,-86 M-2,-92 L2,-80" stroke="url(#st-steel)" stroke-width="3" stroke-linecap="round"/>`;
}

export function blenderLidArt() {
  return `<rect x="-62" y="-313" width="124" height="14" rx="5" fill="#1c1b20"/><rect x="-16" y="-322" width="32" height="10" rx="3" fill="#2a2930"/>`;
}

// Cam ölçek (jigger): pivot = üst haznenin sağ dudağı (0,0)
export const JIGGER = { inner: 'M-43,3 L-3,3 L-17,47 L-29,47 Z', bottom: 47, top: 4, cap: 30, cx: -23 };
export function jiggerBack() {
  return `<path d="M-46,0 L0,0 L-16,50 L-30,50 Z" fill="url(#st-glass)"/>
    <path d="M-30,50 L-16,50 L-4,82 L-42,82 Z" fill="url(#st-glass)"/>`;
}
export function jiggerFront() {
  return `<path d="M-46,0 L0,0 L-16,50 L-30,50 Z" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M-30,50 L-16,50 L-4,82 L-42,82 Z" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M-47,-1 L1,-1" stroke="url(#st-gold)" stroke-width="4" stroke-linecap="round"/>
    <path d="M-31,50 L-15,50" stroke="url(#st-gold)" stroke-width="5" stroke-linecap="round"/>
    <path d="M-43,82 L-3,82" stroke="url(#st-gold)" stroke-width="4" stroke-linecap="round"/>
    <path d="M-38,26 L-32,26" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/><text x="-36" y="22" font-size="7" fill="#fff" fill-opacity=".8" font-family="Manrope Variable, Manrope, sans-serif">½</text>`;
}

// Şişeler: pivot = döküş ağzı (0,0), gövde +y yönünde
const BOTTLES = {
  tall: { H: 252, W: 62, nw: 20, nh: 70, sh: 36, glass: '#dfeff0', ga: 0.22, pourer: true },
  square: { H: 234, W: 70, nw: 22, nh: 56, sh: 16, glass: '#e6f1f6', ga: 0.24, pourer: true },
  round: { H: 212, W: 82, nw: 22, nh: 52, sh: 58, glass: '#d8c7b2', ga: 0.2, pourer: true },
  small: { H: 158, W: 52, nw: 17, nh: 42, sh: 22, glass: '#eef4f4', ga: 0.25, pourer: true },
  carafe: { H: 178, W: 66, nw: 28, nh: 40, sh: 42, glass: '#f2f8f8', ga: 0.16, lip: true },
  carton: { H: 126, W: 76, nw: 68, nh: 4, sh: 4, glass: '#e8dccb', ga: 1, can: true },
  soda: { H: 216, W: 54, nw: 18, nh: 72, sh: 40, glass: '#9fd4b8', ga: 0.38, cap: '#c9ced5' },
  champagne: { H: 264, W: 72, nw: 25, nh: 82, sh: 48, glass: '#173a22', ga: 0.95, foil: true },
  agave: { H: 226, W: 78, nw: 22, nh: 54, sh: 24, glass: '#eaf3ee', ga: 0.24, pourer: true },
  decanter: { H: 204, W: 94, nw: 26, nh: 46, sh: 22, glass: '#f0e6d6', ga: 0.2, pourer: true, cut: true },
  dasher: { H: 138, W: 50, nw: 16, nh: 30, sh: 20, glass: '#4a2a1a', ga: 0.6, dasher: true },
  cup: { cup: true, H: 46, W: 62 },
};

function bodyPath(b) {
  const w = b.W / 2, n = b.nw / 2, y0 = 14, y1 = 14 + b.nh, y2 = y1 + b.sh, H = b.H, r = Math.min(10, w * 0.3);
  return `M${-n},${y0} L${-n},${y1} C${-n},${y1 + b.sh * 0.55} ${-w},${y1 + b.sh * 0.3} ${-w},${y2} L${-w},${H - r} Q${-w},${H} ${-w + r},${H} L${w - r},${H} Q${w},${H} ${w},${H - r} L${w},${y2} C${w},${y1 + b.sh * 0.3} ${n},${y1 + b.sh * 0.55} ${n},${y1} L${n},${y0} Z`;
}

export function bottleSpec(type) {
  return BOTTLES[type] || BOTTLES.tall;
}

export function bottleArt(ing, uid, labelStyle) {
  const b = bottleSpec(ing.bottle);
  if (b.cup) {
    // espresso fincanı: pivot sağ dudak
    return `<g transform="translate(-31,0)">
      <path d="M-29,0 L29,0 C29,30 18,46 0,46 C-18,46 -29,30 -29,0 Z" fill="#f7f3ec"/>
      <path d="M28,10 C44,8 44,30 24,30" fill="none" stroke="#f7f3ec" stroke-width="6"/>
      <ellipse cx="0" cy="2" rx="27" ry="5" fill="${ing.color}"/>
      <ellipse cx="0" cy="2" rx="22" ry="3" fill="#7a4a24" opacity=".7"/>
      <path d="M-22,8 C-22,26 -14,38 -4,42" stroke="#fff" stroke-opacity=".8" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  }
  const path = bodyPath(b);
  const w = b.W / 2, y2 = 14 + b.nh + b.sh;
  const liqTop = y2 + (b.H - y2) * (b.can ? 0.2 : 0.22);
  const words = ing.label.split(' ');
  const lines = words.length > 1 && ing.label.length > 9 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [ing.label];
  const lh = Math.min(78, (b.H - y2) * 0.46);
  const ly = y2 + (b.H - y2) * 0.3;
  const ls = labelStyle;
  const fs = Math.min(9, (b.W - 16) / Math.max(...lines.map((l) => l.length)) * 1.45);
  let s = '';
  s += `<clipPath id="${uid}-clip"><path d="${path}"/></clipPath>`;
  s += `<path d="${path}" fill="${b.glass}" fill-opacity="${b.ga}"/>`;
  if (!b.can && b.ga < 0.9) s += `<rect clip-path="url(#${uid}-clip)" x="${-w}" y="${liqTop}" width="${b.W}" height="${b.H - liqTop}" fill="${ing.color}" opacity=".88"/>`;
  if (!b.can && b.ga < 0.9) s += `<rect clip-path="url(#${uid}-clip)" x="${-w}" y="${liqTop}" width="${b.W}" height="3" fill="#fff" opacity=".35"/>`;
  if (b.cut) s += `<path d="${path}" fill="url(#st-cut)"/>`;
  s += `<path d="${path}" fill="url(#st-liqshade)" opacity=".9"/>`;
  // etiket
  if (b.dasher) {
    s += `<rect x="${-w + 2}" y="${y2 - 6}" width="${b.W - 4}" height="${b.H - y2 - 4}" rx="3" fill="#f1e6cf"/>`;
    s += `<rect x="${-w + 6}" y="${y2}" width="${b.W - 12}" height="${b.H - y2 - 16}" rx="2" fill="none" stroke="#a5281b" stroke-width="1"/>`;
  } else {
    s += `<rect x="${-w + 7}" y="${ly}" width="${b.W - 14}" height="${lh}" rx="${b.can ? 0 : 3}" fill="${ls.bg}"/>`;
    s += `<rect x="${-w + 10}" y="${ly + 3}" width="${b.W - 20}" height="${lh - 6}" rx="2" fill="none" stroke="${ls.line}" stroke-width=".8"/>`;
  }
  const ty = (b.dasher ? y2 + (b.H - y2) / 2 - 6 : ly + lh / 2) - (lines.length - 1) * fs * 0.6;
  lines.forEach((l, i) => {
    s += `<text x="0" y="${ty + i * fs * 1.3}" font-size="${fs}" font-weight="700" letter-spacing="1" text-anchor="middle" dominant-baseline="middle" fill="${b.dasher ? '#7a1f12' : ls.ink}" font-family="Manrope Variable, Manrope, sans-serif">${l}</text>`;
  });
  s += `<text x="0" y="${(b.dasher ? y2 + 8 : ly + 10)}" font-size="5" letter-spacing="2" text-anchor="middle" fill="${b.dasher ? '#7a1f12' : ls.ink}" opacity=".7" font-family="Manrope Variable, Manrope, sans-serif">SIP ATLAS</text>`;
  // parlama
  s += `<path d="M${-w * 0.55},${y2 + 6} L${-w * 0.55},${b.H - 14}" stroke="#fff" stroke-opacity=".38" stroke-width="${Math.max(3, b.W * 0.07)}" stroke-linecap="round"/>`;
  s += `<path d="M${-b.nw * 0.22},18 L${-b.nw * 0.22},${14 + b.nh}" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>`;
  s += `<path d="${path}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/>`;
  // kapak / ağızlık
  if (b.pourer) {
    s += `<rect x="${-b.nw / 2 - 2}" y="9" width="${b.nw + 4}" height="9" rx="2" fill="#2b2b2f"/>`;
    s += `<path d="M-2.5,10 L-1.5,0 L1.5,0 L2.5,10 Z" fill="url(#st-steel)"/>`;
  } else if (b.foil) {
    s += `<path d="M${-b.nw / 2 - 1},0 L${b.nw / 2 + 1},0 L${b.nw / 2 + 2},${b.nh * 0.7} L${-b.nw / 2 - 2},${b.nh * 0.7} Z" fill="url(#st-gold)"/>`;
  } else if (b.lip) {
    s += `<path d="M${-b.nw / 2 - 3},14 L${b.nw / 2 + 2},14 L${b.nw / 2 + 2},10 L2,0 Z" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-opacity=".5"/>`;
  } else if (b.can) {
    s += `<rect x="${-w}" y="14" width="${b.W}" height="6" fill="url(#st-steel)"/><rect x="${-w}" y="${b.H - 6}" width="${b.W}" height="6" fill="url(#st-steel)"/>`;
  } else if (b.dasher) {
    s += `<rect x="${-b.nw / 2 - 1}" y="4" width="${b.nw + 2}" height="14" rx="2" fill="#f1e6cf"/><path d="M-2,4 L-1,0 L1,0 L2,4 Z" fill="#ccc"/>`;
  } else {
    s += `<rect x="${-b.nw / 2 - 1}" y="6" width="${b.nw + 2}" height="12" rx="2" fill="${b.cap || '#c9ced5'}"/>`;
  }
  return s;
}

export function iceCube(s) {
  return `<rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * 0.18}" fill="url(#st-ice)" stroke="#fff" stroke-opacity=".8" stroke-width="1.1"/>
    <path d="M${-s / 2 + s * 0.2},${-s / 2 + s * 0.22} L${s / 2 - s * 0.3},${-s / 2 + s * 0.22}" stroke="#fff" stroke-opacity=".9" stroke-width="${Math.max(1.4, s * 0.06)}" stroke-linecap="round"/>
    <path d="M${s / 2 - s * 0.18},${-s / 2 + s * 0.3} L${s / 2 - s * 0.18},${s / 2 - s * 0.35}" stroke="#fff" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>`;
}

export function iceShard(s, seed) {
  const pts = [];
  const n = 5 + Math.floor(seed * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + seed;
    const r = s * (0.45 + ((Math.sin(seed * 99 + i * 7.3) + 1) / 2) * 0.5);
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="url(#st-ice2)" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>`;
}

export function spoonArt() {
  let twist = '';
  for (let y = -300; y < -40; y += 9) twist += `M-2.6,${y} L2.6,${y + 5} `;
  return `<path d="M0,-8 L0,-322" stroke="url(#st-steel)" stroke-width="7" stroke-linecap="round"/>
    <path d="${twist}" stroke="#5b6068" stroke-width="1.2" opacity=".8"/>
    <ellipse cx="0" cy="-8" rx="10" ry="14" fill="url(#st-steel)"/>
    <circle cx="0" cy="-328" r="9" fill="url(#st-steel)"/>`;
}

export function muddlerArt() {
  return `<rect x="-11" y="-236" width="22" height="236" rx="10" fill="url(#st-wood)"/>
    <path d="M-11,-8 L11,-8 M-11,-3 L11,-3" stroke="#2b170a" stroke-width="2"/>
    <rect x="-8" y="-228" width="4" height="200" rx="2" fill="#fff" opacity=".18"/>`;
}

export function plateArt() {
  let dots = '';
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
    dots += `<circle cx="${(Math.cos(a) * r * 58).toFixed(1)}" cy="${(Math.sin(a) * r * 8 - 4).toFixed(1)}" r="${(0.8 + Math.random() * 1.4).toFixed(1)}" fill="#fff"/>`;
  }
  return `<ellipse cx="0" cy="0" rx="74" ry="13" fill="#2a2522"/><ellipse cx="0" cy="-3" rx="70" ry="11" fill="#d9d2c7"/><ellipse cx="0" cy="-4" rx="60" ry="8.5" fill="#f4f1ec"/>${dots}`;
}

export function boardArt() {
  return `<rect x="-62" y="-10" width="124" height="10" rx="3" fill="url(#st-wood)"/><rect x="-62" y="-10" width="124" height="2" fill="#fff" opacity=".15"/>`;
}

// Garnitürler: orijin = bardağa tutunma noktası
export function garnishArt(type) {
  switch (type) {
    case 'limeWheel':
    case 'orangeSlice': {
      const o = type === 'orangeSlice';
      const R = o ? 28 : 24;
      const rind = o ? '#e8741c' : '#5fa52a', pith = o ? '#ffe2b8' : '#eaf8c8', flesh = o ? '#ffa630' : '#c5e86a';
      let seg = '';
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; seg += `M0,0 L${(Math.cos(a) * (R - 5)).toFixed(1)},${(Math.sin(a) * (R - 5)).toFixed(1)} `; }
      return `<circle r="${R}" fill="${rind}"/><circle r="${R - 2.5}" fill="${pith}"/><circle r="${R - 4.5}" fill="${flesh}"/><path d="${seg}" stroke="${pith}" stroke-width="1.6"/><circle r="2.5" fill="${pith}"/><path d="M-${R * 0.5},-${R * 0.55} A${R * 0.7},${R * 0.7} 0 0 1 ${R * 0.2},-${R * 0.7}" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>`;
    }
    case 'limeWedge':
      return `<path d="M-24,0 A24,24 0 0 0 24,0 Z" fill="#5fa52a"/><path d="M-20.5,0 A20.5,20.5 0 0 0 20.5,0 Z" fill="#eaf8c8"/><path d="M-18,1 A18,18 0 0 0 18,1 Z" fill="#c5e86a"/><path d="M0,1 L0,18 M0,1 L-12,13 M0,1 L12,13" stroke="#eaf8c8" stroke-width="1.4"/>`;
    case 'pineapple':
      return `<path d="M12,-22 L4,-66 L20,-26 M20,-24 L26,-72 L28,-24 M28,-22 L46,-60 L34,-20" fill="#3f8f3a" stroke="#2c6b2a" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-8,6 Q14,-32 52,-10 L40,30 Q14,26 -8,6 Z" fill="#ffd75a"/><path d="M40,30 L52,-10 L58,-6 L46,34 Z" fill="#a8742b"/>
        <path d="M6,0 L40,6 M10,-10 L44,-2 M14,10 L36,18" stroke="#f0b93a" stroke-width="1.4"/>`;
    case 'cherry':
      return `<path d="M2,-4 Q6,-30 18,-44" stroke="#4b6b2a" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="0" cy="4" r="11" fill="url(#st-cherry)"/><ellipse cx="-4" cy="0" rx="3" ry="2" fill="#fff" opacity=".7"/>`;
    case 'olive':
      return `<path d="M0,0 L-74,74" stroke="url(#st-gold)" stroke-width="2.6" stroke-linecap="round"/><circle cx="0" cy="0" r="3" fill="url(#st-gold)"/>
        <ellipse cx="-50" cy="50" rx="13" ry="9.5" transform="rotate(-45 -50 50)" fill="#7d9a38"/><ellipse cx="-46" cy="46" rx="4" ry="3" transform="rotate(-45 -46 46)" fill="#c1121f"/><ellipse cx="-55" cy="50" rx="3" ry="1.6" transform="rotate(-45 -55 50)" fill="#fff" opacity=".5"/>`;
    case 'mint': {
      const leaf = (x, y, r, s = 1) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><path d="M0,0 C6,-9 18,-10 26,0 C18,10 6,9 0,0 Z" fill="#3faa55"/><path d="M0,0 C6,-9 18,-10 26,0" fill="#5cc46f"/><path d="M1,0 L22,0" stroke="#2a7a3c" stroke-width="1"/></g>`;
      return `<path d="M0,0 Q-3,-36 3,-70" stroke="#2f7d3b" stroke-width="3" fill="none" stroke-linecap="round"/>
        ${leaf(1, -24, -150, 0.9)}${leaf(0, -30, -30, 0.95)}${leaf(1, -46, -160, 0.85)}${leaf(2, -50, -20, 0.9)}${leaf(3, -66, -110, 0.8)}${leaf(3, -68, -70, 0.75)}`;
    }
    case 'lemonTwist':
    case 'orangeTwist': {
      const c = type === 'lemonTwist' ? ['#ffd84d', '#fff2a8'] : ['#ff8c2a', '#ffc27a'];
      const d = type === 'lemonTwist' ? 'M0,0 C16,8 20,22 8,30 C-6,38 -4,52 10,58 C24,64 22,80 8,88' : 'M0,0 C14,8 18,20 6,28 C-6,36 -2,48 10,52';
      return `<path d="${d}" stroke="${c[0]}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c[1]}" stroke-width="2" fill="none" stroke-linecap="round" transform="translate(-1,-1)"/>`;
    }
    case 'orangePeel':
      return `<path d="M-34,6 Q-4,-16 34,-2 Q4,14 -34,6 Z" fill="#f08a24"/><path d="M-30,5 Q-4,-11 30,-1" stroke="#ffc27a" stroke-width="2" fill="none"/><circle cx="-10" cy="1" r="1" fill="#c8641a"/><circle cx="8" cy="-2" r="1" fill="#c8641a"/><circle cx="18" cy="2" r="1" fill="#c8641a"/>`;
    case 'beans': {
      const bean = (x, y, r) => `<g transform="translate(${x},${y}) rotate(${r})"><ellipse rx="6.5" ry="9" fill="#3a2214"/><path d="M0,-7 Q-3,0 0,7" stroke="#1a0d06" stroke-width="1.6" fill="none"/><ellipse cx="-2.5" cy="-3" rx="1.5" ry="3" fill="#fff" opacity=".25"/></g>`;
      return `${bean(-16, 0, -70)}${bean(0, -2, 90)}${bean(16, 0, 70)}`;
    }
    case 'sugar':
      return `<rect x="-13" y="-13" width="26" height="26" rx="3" fill="#fbfaf7" stroke="#e2ddd3"/><path d="M-9,-9 L8,-9" stroke="#fff" stroke-width="2"/><circle cx="-4" cy="3" r="1" fill="#e6e0d4"/><circle cx="5" cy="6" r="1" fill="#e6e0d4"/>`;
    case 'mintLeaves': {
      const leaf = (x, y, r) => `<g transform="translate(${x},${y}) rotate(${r})"><path d="M-13,0 C-7,-8 7,-8 13,0 C7,8 -7,8 -13,0 Z" fill="#3faa55"/><path d="M-12,0 L12,0" stroke="#2a7a3c" stroke-width="1"/></g>`;
      return `<g class="leaves">${leaf(-18, -4, 20)}${leaf(4, -8, -15)}${leaf(18, -2, 35)}${leaf(-6, 4, -40)}${leaf(12, 6, 10)}${leaf(-22, 6, -10)}${leaf(0, -14, 70)}${leaf(24, -10, -60)}</g>`;
    }
    case 'lemonWheel': case 'grapefruit': {
      const L = type === 'lemonWheel';
      const R = L ? 24 : 30;
      const rind = L ? '#e6c229' : '#f08a5d', pith = L ? '#fff6cf' : '#ffe1d2', flesh = L ? '#ffe46b' : '#ff8a80';
      let seg = '';
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; seg += `M0,0 L${(Math.cos(a) * (R - 5)).toFixed(1)},${(Math.sin(a) * (R - 5)).toFixed(1)} `; }
      return `<circle r="${R}" fill="${rind}"/><circle r="${R - 2.5}" fill="${pith}"/><circle r="${R - 4.5}" fill="${flesh}"/><path d="${seg}" stroke="${pith}" stroke-width="1.6"/><circle r="2.5" fill="${pith}"/>`;
    }
    case 'lemonWedge': case 'orangeWedge': {
      const o = type === 'orangeWedge';
      return `<path d="M-24,0 A24,24 0 0 0 24,0 Z" fill="${o ? '#e8741c' : '#e6c229'}"/><path d="M-20.5,0 A20.5,20.5 0 0 0 20.5,0 Z" fill="${o ? '#ffe2b8' : '#fff6cf'}"/><path d="M-18,1 A18,18 0 0 0 18,1 Z" fill="${o ? '#ffa630' : '#ffe46b'}"/><path d="M0,1 L0,18 M0,1 L-12,13 M0,1 L12,13" stroke="${o ? '#ffe2b8' : '#fff6cf'}" stroke-width="1.4"/>`;
    }
    case 'lemonPeel':
      return `<path d="M-34,6 Q-4,-16 34,-2 Q4,14 -34,6 Z" fill="#e8c62a"/><path d="M-30,5 Q-4,-11 30,-1" stroke="#fff3a0" stroke-width="2" fill="none"/><circle cx="-10" cy="1" r="1" fill="#b8961a"/><circle cx="10" cy="-1" r="1" fill="#b8961a"/>`;
    case 'basil': {
      const leaf = (x, y, r, s = 1) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><path d="M0,0 C8,-12 24,-12 32,0 C24,12 8,12 0,0 Z" fill="#2f8f3a"/><path d="M0,0 C8,-12 24,-12 32,0" fill="#4caf50"/><path d="M1,0 L28,0" stroke="#1f6a2a" stroke-width="1"/></g>`;
      return `<path d="M0,0 Q-2,-34 2,-64" stroke="#2a6b2f" stroke-width="3" fill="none" stroke-linecap="round"/>${leaf(1, -22, -150, 1)}${leaf(0, -28, -30, 1)}${leaf(2, -48, -140, 0.9)}${leaf(2, -52, -40, 0.9)}${leaf(3, -64, -95, 0.8)}`;
    }
    case 'nutmeg': {
      let d = '';
      for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2, r = Math.random() * 26; d += `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r * 0.25).toFixed(1)}" r="${(0.6 + Math.random() * 1.2).toFixed(1)}" fill="${Math.random() < 0.5 ? '#7a4a22' : '#a0673a'}"/>`; }
      return d;
    }
    case 'raspberry': case 'blackberry': {
      const c = type === 'raspberry' ? ['#e0245e', '#ff6b8f', '#9a0f3a'] : ['#2b1030', '#6a3a7a', '#12060f'];
      let d = '';
      for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - (row % 2); i++) d += `<circle cx="${-9 + i * 6 + (row % 2) * 3}" cy="${-10 + row * 5.5}" r="3.6" fill="${c[0]}" stroke="${c[2]}" stroke-width=".6"/><circle cx="${-10 + i * 6 + (row % 2) * 3}" cy="${-11 + row * 5.5}" r="1" fill="${c[1]}"/>`;
      return `<path d="M0,-14 L0,-22" stroke="#4b6b2a" stroke-width="2"/>${d}`;
    }
    case 'celery':
      return `<path d="M-6,0 L-4,-150 L6,-150 L8,0 Z" fill="#a8d672"/><path d="M-2,-4 L0,-146 M3,-4 L4,-146" stroke="#7fb24a" stroke-width="1.2"/>
        <path d="M0,-150 C-18,-170 -24,-182 -14,-196 M2,-150 C10,-178 22,-184 26,-200 M1,-150 C2,-176 -4,-190 2,-206" stroke="#5c9a3a" stroke-width="3" fill="none"/>
        <ellipse cx="-14" cy="-196" rx="10" ry="6" fill="#6bb04a"/><ellipse cx="26" cy="-200" rx="10" ry="6" fill="#6bb04a"/><ellipse cx="2" cy="-208" rx="9" ry="6" fill="#7cc25a"/>`;
    case 'chili':
      return `<path d="M0,0 C10,-6 26,-4 40,8 C30,6 18,8 4,8 C-2,6 -2,2 0,0 Z" fill="#d7261e"/><path d="M4,2 C14,-1 26,0 34,5" stroke="#ff7a6a" stroke-width="1.5" fill="none"/><path d="M0,1 C-6,-2 -10,-8 -8,-14" stroke="#3f7a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'passionfruit':
      return `<ellipse cx="0" cy="0" rx="26" ry="9" fill="#5a2a5e"/><ellipse cx="0" cy="-1" rx="22" ry="7" fill="#ffd23f"/>${Array.from({ length: 16 }, (_, i) => `<circle cx="${(Math.cos(i * 2.4) * (4 + (i % 4) * 4)).toFixed(1)}" cy="${(Math.sin(i * 2.4) * (1 + (i % 4))).toFixed(1)}" r="1.4" fill="#2a1a0a"/>`).join('')}`;
    case 'ginger':
      return `<path d="M0,0 L-30,-40" stroke="url(#st-gold)" stroke-width="2.2"/><rect x="-26" y="-34" width="14" height="12" rx="3" transform="rotate(-50 -19 -28)" fill="#e7c77a" stroke="#c49a45"/><rect x="-16" y="-22" width="13" height="11" rx="3" transform="rotate(-40 -10 -16)" fill="#f0d48c" stroke="#c49a45"/>`;
    case 'basilLeaves': {
      const leaf = (x, y, r) => `<g transform="translate(${x},${y}) rotate(${r})"><path d="M-14,0 C-7,-9 7,-9 14,0 C7,9 -7,9 -14,0 Z" fill="#2f8f3a"/><path d="M-13,0 L13,0" stroke="#1f6a2a" stroke-width="1"/></g>`;
      return `<g class="leaves">${leaf(-16, -4, 15)}${leaf(6, -8, -20)}${leaf(18, 0, 30)}${leaf(-4, 5, -45)}${leaf(12, 6, 10)}${leaf(-22, 6, -10)}</g>`;
    }
    case 'limeChunks': {
      const ch = (x, y, r) => `<g transform="translate(${x},${y}) rotate(${r})"><path d="M-11,-8 L11,-8 L8,9 L-9,9 Z" fill="#c5e86a" stroke="#5fa52a" stroke-width="3"/></g>`;
      return `<g class="leaves">${ch(-18, -2, 10)}${ch(2, -6, -15)}${ch(18, 0, 25)}${ch(-6, 7, -30)}</g>`;
    }
    case 'berries': {
      const b = (x, y, c) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity=".35"/>`;
      return `<g class="leaves">${b(-16, 0, '#2b1030')}${b(-4, -5, '#e0245e')}${b(9, 1, '#2b1030')}${b(20, -4, '#c2185b')}${b(2, 7, '#6a1b3a')}</g>`;
    }
    case 'flame':
      return `<path d="M0,-46 C16,-24 14,0 0,6 C-14,0 -16,-24 0,-46 Z" fill="url(#st-flame)"/><path d="M0,-26 C7,-14 6,-2 0,2 C-6,-2 -7,-14 0,-26 Z" fill="#fff8d6"/>`;
    default:
      return '';
  }
}

// Fotoğrafı henüz üretilmemiş kokteyller için: doğru bardakta, doğru renkte, garnitürüyle
// zarif bir kokteyl çizimi (SVG). Kartlarda arka plan, haritada portal, sahnede afiş olarak kullanılır.
import * as A from '../stage/art.js';

const cache = new Map();

function place(type, g, lvl) {
  const R = g.rim, Y = g.rimY;
  switch (type) {
    case 'limeWheel': case 'lemonWheel': case 'orangeSlice': case 'grapefruit': return [R - 4, Y + 6, -10];
    case 'limeWedge': case 'lemonWedge': case 'orangeWedge': return [R - 8, Y + 2, 24];
    case 'pineapple': return [R - 12, Y + 8, 6];
    case 'cherry': return g.cap > 250 ? [R - 30, Y - 6, 0] : [-R * 0.3, Math.max(lvl + 30, g.bottom - 24), 0];
    case 'mint': case 'basil': return [-12, Y + 40, -6];
    case 'celery': return [-R * 0.25, Y + 70, -8];
    case 'orangePeel': case 'lemonPeel': return [R * 0.32, Y + 4, -26];
    case 'olive': return [R * 0.5, Y - 6, 0];
    case 'beans': case 'nutmeg': case 'passionfruit': return [0, lvl + 1, 0];
    case 'lemonTwist': return [R - 1, Y + 1, 0];
    case 'orangeTwist': return [R - 8, Y + 2, 0];
    case 'raspberry': case 'blackberry': return [R - 22, Y - 6, 0];
    case 'chili': return [R - 8, Y + 2, 28];
    case 'ginger': return [R * 0.45, Y - 4, 10];
    default: return [R - 6, Y + 4, 0];
  }
}

export function cocktailSVG(c) {
  if (cache.has(c.slug)) return cache.get(c.slug);
  const g = A.GLASSES[c.glass] || A.GLASSES.coupe;
  const id = `ga${c.slug.replace(/[^a-z0-9]/g, '')}`;
  const lvl = g.bottom - (g.bottom - g.top) * (g.fill || 0.82);
  const top = g.rimY - 70, w = 260;
  let liquid = `<clipPath id="${id}c"><path d="${g.inner}"/></clipPath>
    <g clip-path="url(#${id}c)">
      <rect x="-200" y="${lvl}" width="400" height="${g.bottom - lvl + 200}" fill="${c.final || c.palette.a}"/>
      <rect x="-200" y="${lvl}" width="400" height="${g.bottom - lvl + 200}" fill="url(#${id}s)"/>
      ${c.foam ? `<rect x="-200" y="${lvl}" width="400" height="10" fill="${c.foam}"/>` : ''}
      <rect x="-200" y="${lvl - 1}" width="400" height="2.5" fill="#fff" opacity=".5"/>
    </g>`;
  const garn = (c.garnish || []).map((t) => {
    const [x, y, r] = place(t, g, lvl);
    return `<g transform="translate(${x} ${y}) rotate(${r})">${A.garnishArt(t)}</g>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-w / 2} ${top} ${w} ${-top + 14}">
    <defs>${A.defs(c.palette)}
      <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".65" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
      <radialGradient id="${id}g" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="${c.palette.a}" stop-opacity=".55"/><stop offset="1" stop-color="${c.palette.a}" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="0" cy="${(g.rimY) / 2}" rx="${w * 0.48}" ry="${-g.rimY * 0.62}" fill="url(#${id}g)"/>
    <ellipse cx="0" cy="2" rx="${Math.max(36, g.rim * 0.9)}" ry="6" fill="#000" opacity=".45"/>
    <g>${A.glassBack(g)}${liquid}${A.glassFront(g, id)}${garn}</g>
  </svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}`;
  cache.set(c.slug, url);
  return url;
}

// tuvalde kullanmak için (harita portalları, WebGL afişi)
const imgCache = new Map();
export function cocktailImage(c) {
  if (imgCache.has(c.slug)) return imgCache.get(c.slug);
  const im = new Image();
  im.decoding = 'async';
  im.src = cocktailSVG(c);
  imgCache.set(c.slug, im);
  return im;
}

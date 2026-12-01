// İki dil: Türkçe (varsayılan, kök yollar) ve İngilizce (/en ile başlayan yollar).
export const lang = /^\/en(\/|$)/.test(location.pathname) ? 'en' : 'tr';
export const isEN = lang === 'en';
export const t = (tr, en) => (isEN ? en : tr);
document.documentElement.lang = lang;

const R = {
  home: ['/', '/en'],
  atlas: ['/atlas', '/en/atlas'],
  library: ['/kokteyller', '/en/cocktails'],
  timeline: ['/zaman', '/en/timeline'],
  guide: ['/rehber', '/en/guide'],
  credits: ['/kaynaklar', '/en/credits'],
};
const i = isEN ? 1 : 0;
export const P = {
  home: R.home[i], atlas: R.atlas[i], library: R.library[i], timeline: R.timeline[i], guide: R.guide[i], credits: R.credits[i],
  detail: (slug) => (isEN ? `/en/cocktail/${slug}` : `/kokteyl/${slug}`),
};

export function matchRoute(path) {
  const p = path.replace(/\/+$/, '') || '/';
  for (const [name, pair] of Object.entries(R)) if (pair.includes(p)) return { name, params: [] };
  const m = p.match(/^\/(?:kokteyl|en\/cocktail)\/([\w-]+)$/);
  if (m) return { name: 'detail', params: [m[1]] };
  return { name: 'notfound', params: [] };
}

// bulunduğun sayfanın öbür dildeki karşılığı
export function otherLangPath() {
  const r = matchRoute(location.pathname);
  const j = isEN ? 0 : 1;
  let path = r.name === 'detail' ? (j ? `/en/cocktail/${r.params[0]}` : `/kokteyl/${r.params[0]}`) : R[r.name] ? R[r.name][j] : R.home[j];
  return path + location.search;
}

const TAGS = {
  ferah: 'refreshing', 'ekşi': 'sour', 'tatlı': 'sweet', 'acı': 'bitter', 'köpüklü': 'sparkling', 'kremalı': 'creamy', tropik: 'tropical',
  sert: 'strong', kahveli: 'coffee', 'çikolatalı': 'chocolate', otsu: 'herbal', meyveli: 'fruity', 'baharatlı': 'spiced', 'dumanlı': 'smoky',
  'sıcak': 'hot', tuzlu: 'salty',
};
const SPIRITS = {
  cin: 'gin', rom: 'rum', viski: 'whisky', burbon: 'bourbon', 'çavdar viskisi': 'rye', 'iskoç viskisi': 'Scotch', 'İskoç viskisi': 'Scotch', 'irlanda viskisi': 'Irish whiskey', 'İrlanda viskisi': 'Irish whiskey',
  votka: 'vodka', tekila: 'tequila', mezcal: 'mezcal', brendi: 'brandy', konyak: 'cognac', pisco: 'pisco', 'cachaça': 'cachaça',
  'köpüklü şarap': 'sparkling wine', 'şarap': 'wine', vermut: 'vermouth', 'likör': 'liqueur', aperatif: 'aperitivo', sherry: 'sherry', porto: 'port', absent: 'absinthe',
  'şarap & köpüklü': 'wine & sparkling', 'likör & aperatif': 'liqueur & aperitivo',
};
export const tag = (x) => (isEN ? TAGS[x] || x : x);
export const spirit = (x) => (isEN ? SPIRITS[x] || SPIRITS[x?.toLocaleLowerCase('tr')] || x : x);
export const fmtYear = (y) => String(y);

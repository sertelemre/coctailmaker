import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/manrope';
import './styles/main.css';
import './styles/pages.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { cocktails, bySlug, loadManifest, hasScene, sceneUrl, posterCanvasAsync } from './data/all.js';
import { sceneFx } from './data/scenes.js';
import { WorldGL, hexToRgb01 } from './gl/world.js';
import { Particles } from './fx/particles.js';
import { runIntro } from './intro.js';
import { HomeView } from './views/home.js';
import { AtlasView } from './views/atlas.js';
import { LibraryView } from './views/library.js';
import { TimelineView } from './views/timeline.js';
import { GuideView } from './views/guide.js';
import { CreditsView } from './views/credits.js';
import { Detail } from './detail.js';
import { SearchPanel } from './search.js';
import { sound, setSound } from './audio.js';
import { t, P, isEN, matchRoute, otherLangPath } from './i18n.js';

gsap.registerPlugin(ScrollTrigger);
window.gsap = gsap;

// ---------------------------------------------------------------- tarayıcı yakınlaştırmasını kapat
// (iki parmak / ctrl+tekerlek sayfayı değil atlası yakınlaştırır)
window.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0', '_'].includes(e.key)) e.preventDefault();
});
document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1 && !e.target.closest('.atlas')) e.preventDefault(); }, { passive: false });

// ---------------------------------------------------------------- çekirdek
const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true, prevent: (node) => !!node.closest && !!node.closest('.atlas--full, .search, .no-lenis') });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();

const world = new WorldGL(document.getElementById('gl'));
const particles = new Particles(document.getElementById('fx'));
const setGL = (on) => document.body.classList.toggle('gl-on', !!on);

// sahne dokusu: görsel varsa onu, yoksa paletten afiş
const sceneLoads = new Map();
function ensureScene(c) {
  if (sceneLoads.has(c.slug)) return sceneLoads.get(c.slug);
  const p = hasScene(c.slug) ? world.load(c.slug, sceneUrl(c.slug), sceneFx[c.slug]) : posterCanvasAsync(c).then((cv) => world.loadCanvas(c.slug, cv, sceneFx[c.slug]));
  sceneLoads.set(c.slug, p);
  return p;
}

const ctx = {
  world, particles, lenis, setGL, ensureScene,
  go: (url, opts) => navigate(url, opts),
  setWorld: async (c) => {
    await ensureScene(c);
    world.show(c.slug, { accent: hexToRgb01(c.palette.a) });
    particles.set(c.particles, c.palette);
    document.documentElement.style.setProperty('--accent', c.palette.a);
    document.documentElement.style.setProperty('--accent2', c.palette.b);
  },
  syncSound: () => syncSound(),
  route: 'day',
};

// ---------------------------------------------------------------- yönlendirme (gerçek URL'ler)
const TITLES = {
  home: t('Sip Atlas — Kokteyllerin Görsel Dünya Atlası', 'Sip Atlas — A Visual World Atlas of Cocktails'),
  atlas: t('Atlas — Sip Atlas', 'Atlas — Sip Atlas'),
  library: t('Tüm Kokteyller — Sip Atlas', 'All Cocktails — Sip Atlas'),
  timeline: t('Zaman Çizelgesi — Sip Atlas', 'Timeline — Sip Atlas'),
  guide: t('Ölçü & Teknik Rehberi — Sip Atlas', 'Measures & Techniques — Sip Atlas'),
  credits: t('Görsel kaynakları — Sip Atlas', 'Image credits — Sip Atlas'),
  notfound: t('Bulunamadı — Sip Atlas', 'Not found — Sip Atlas'),
};
const match = (path) => { const r = matchRoute(path); return { ...r, title: TITLES[r.name] }; };

// eski #/k/slug bağlantılarını yeni adrese taşı
const legacy = location.hash.match(/^#\/k\/([\w-]+)/);
if (legacy) history.replaceState({}, '', P.detail(legacy[1]));
else if (location.hash === '#/') history.replaceState({}, '', '/');

const viewEl = document.getElementById('view');
let current = null; // { name, view, key }
let routing = false, pending = null;
const veil = document.createElement('div');
veil.className = 'veil';
document.body.appendChild(veil);

function saveScroll() {
  const st = history.state || {};
  history.replaceState({ ...st, scroll: lenis.scroll }, '');
}

export function navigate(url, { replace = false, dive = null } = {}) {
  const u = new URL(url, location.origin);
  if (u.pathname + u.search === location.pathname + location.search && current) return;
  saveScroll();
  history[replace ? 'replaceState' : 'pushState']({ scroll: 0 }, '', u.pathname + u.search + u.hash);
  render({ dive });
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
  const href = a.getAttribute('href');
  if (!href || !href.startsWith('/') || href.startsWith('//')) return;
  e.preventDefault();
  if (a.dataset.scroll && location.pathname === href.split('#')[0]) {
    if (a.dataset.scroll === 'top') { lenis.scrollTo(0, { duration: 1.4 }); return; }
    const t = document.getElementById(a.dataset.scroll);
    if (t) { lenis.scrollTo(t, { duration: 1.4 }); return; }
  }
  navigate(href);
});
window.addEventListener('popstate', () => render({ pop: true }));

async function render({ pop = false, dive = null, first = false } = {}) {
  if (routing) { pending = { pop }; return; }
  routing = true;
  const r = match(location.pathname);
  const c = r.name === 'detail' ? bySlug[r.params[0]] : null;
  const key = r.name + (c ? c.slug : '');
  // perde
  if (!first) {
    veil.style.setProperty('--veil', c ? c.palette.a : '#0a0708');
    if (!dive) await gsap.fromTo(veil, { clipPath: 'circle(0% at 50% 50%)', opacity: 1 }, { clipPath: 'circle(75% at 50% 50%)', duration: 0.6, ease: 'power3.in' });
  }
  if (current) { current.view.destroy(); current = null; }
  ScrollTrigger.getAll().forEach((t) => t.kill());
  viewEl.innerHTML = '';
  const el = document.createElement('div');
  el.className = `page page-${r.name}`;
  viewEl.appendChild(el);
  document.body.dataset.page = r.name;
  document.body.classList.remove('is-detail');
  world.dim = 0;
  world.zoom = 1;
  setGL(false);
  particles.set(null);
  document.querySelectorAll('.nav-links a').forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === location.pathname || (r.name === 'detail' && a.getAttribute('href') === P.library)));
  const lb = document.querySelector('.lang-toggle');
  if (lb) lb.setAttribute('href', otherLangPath());

  let view;
  if (r.name === 'home') view = new HomeView(el, ctx);
  else if (r.name === 'atlas') view = new AtlasView(el, ctx);
  else if (r.name === 'library') view = new LibraryView(el, ctx);
  else if (r.name === 'timeline') view = new TimelineView(el, ctx);
  else if (r.name === 'guide') view = new GuideView(el, ctx);
  else if (r.name === 'credits') view = new CreditsView(el, ctx);
  else if (r.name === 'detail' && c) {
    document.body.classList.add('is-detail');
    setGL(true);
    ctx.setWorld(c);
    view = new Detail(el, c, ctx);
  } else {
    el.innerHTML = `<section class="notfound"><p class="eyebrow"><span class="eyebrow-line"></span>404</p><h1 class="section-title">${t('Bu kadeh <em>boş</em>.', 'This glass is <em>empty</em>.')}</h1><p class="section-sub">${t('Aradığın sayfa yok. Belki atlasta başka bir dünya bekliyordur.', 'The page you are looking for does not exist. Another world may be waiting on the atlas.')}</p><div class="hero-cta"><a class="btn btn-gold" href="${P.atlas}" data-hover><span>${t('Atlasa git', 'Open the atlas')}</span><i>→</i></a><a class="btn btn-ghost" href="${P.home}" data-hover><span>${t('Ana sayfa', 'Home')}</span><i>↩</i></a></div></section>`;
    view = { destroy() {}, mount() {} };
  }
  current = { name: r.name, view, key };
  document.title = c ? `${c.name} — Sip Atlas` : r.title;
  const md = document.querySelector('meta[name=description]');
  if (md && c) md.setAttribute('content', `${c.name} — ${c.tagline} ${c.intro}`);
  lenis.scrollTo(pop ? (history.state && history.state.scroll) || 0 : 0, { immediate: true, force: true });
  view.mount && view.mount();
  ScrollTrigger.refresh();
  view.intro && view.intro({ first, dive });
  if (dive) dive.finish && dive.finish();
  else if (!first) gsap.to(veil, { opacity: 0, duration: 0.6, ease: 'power2.out', delay: 0.05 });
  routing = false;
  if (pending) { const p = pending; pending = null; render(p); }
}

// ---------------------------------------------------------------- statik metinler (dil)
(() => {
  const nav = document.querySelector('.nav-links');
  if (nav) nav.innerHTML = `<a href="${P.atlas}" data-hover>Atlas</a><a href="${P.library}" data-hover>${t('Kokteyller', 'Cocktails')}</a><a href="${P.timeline}" data-hover>${t('Zaman', 'Timeline')}</a><a href="${P.guide}" data-hover>${t('Rehber', 'Guide')}</a>`;
  document.querySelector('.nav-logo').setAttribute('href', P.home);
  const tools = document.querySelector('.nav-tools');
  const lb = document.createElement('a');
  lb.className = 'lang-toggle';
  lb.href = otherLangPath();
  lb.setAttribute('data-hover', '');
  lb.setAttribute('aria-label', t('Switch to English', 'Türkçeye geç'));
  lb.innerHTML = `<span class="${isEN ? '' : 'is-on'}">TR</span><i></i><span class="${isEN ? 'is-on' : ''}">EN</span>`;
  lb.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); location.href = otherLangPath(); });
  tools.prepend(lb);
  const st = document.querySelector('.search-toggle span');
  if (st) st.textContent = t('Ara', 'Search');
  const snd = document.querySelector('.sound-toggle span');
  if (snd) snd.textContent = t('Ses', 'Sound');
  document.querySelector('.sound-toggle')?.setAttribute('aria-label', t('Sesi aç/kapat', 'Toggle sound'));
  document.querySelector('.search-toggle')?.setAttribute('aria-label', t('Ara (⌘K)', 'Search (⌘K)'));
  if (isEN) {
    const tx = (sel, v) => { const e = document.querySelector(sel); if (e) e.innerHTML = v; };
    tx('.intro-load-text', 'Setting up the bar');
    tx('.intro-eyebrow', 'A visual world atlas of cocktails');
    tx('.intro-foot', `${cocktails.length} cocktails · one atlas · five centuries`);
    document.querySelector('meta[name=description]').setAttribute('content', 'Every official IBA cocktail, where it was born. A cinematic cocktail atlas with history, recipes and step-by-step bar scenes.');
  } else {
    const f = document.querySelector('.intro-foot');
    if (f) f.textContent = `${cocktails.length} kokteyl · tek atlas · beş yüzyıl`;
  }
})();

// ---------------------------------------------------------------- arama
const searchPanel = new SearchPanel({ go: (u) => navigate(u) });
ctx.search = searchPanel;
document.querySelectorAll('[data-search]').forEach((b) => b.addEventListener('click', () => searchPanel.openPanel()));

// ---------------------------------------------------------------- açılış
const onHome = location.pathname === '/' || location.pathname === '/en' || location.pathname === '/en/';
const skipIntro = /[?&]skip/.test(location.search) || !onHome || sessionStorage.getItem('sip-seen') === '1';
world.load('intro', '/img/intro/wall.jpg', sceneFx.intro).then(() => { if (!skipIntro) world.set('intro'); requestAnimationFrame(() => document.body.classList.add('gl-ready')); });

// stiller ve fontlar hazır olunca sayfayı tek seferde göster (ilk yüklemede dağınıklık olmasın)
const markReady = () => document.documentElement.classList.add('is-ready');
Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1600))]).then(() => requestAnimationFrame(markReady));

async function boot() {
  await loadManifest();
  if (skipIntro) {
    document.getElementById('intro').style.display = 'none';
    document.body.classList.remove('is-intro');
    lenis.start();
    render({ first: true });
    if (localStorage.getItem('sip-age') !== '1' && !/[?&]skip/.test(location.search)) ageGate();
    return;
  }
  // açılış sırasında ilk dünyaları yükle
  const pct = document.querySelector('.intro-pct');
  const first = cocktails.filter((c) => c.featured);
  let n = 0;
  (async () => {
    for (const c of first) {
      await ensureScene(c);
      n++;
      if (pct) pct.textContent = `${Math.round((n / first.length) * 100)}%`;
      if (n === first.length) { const t = document.querySelector('.intro-load-text'); if (t) t.textContent = isEN ? 'The bar is ready' : 'Bar hazır'; }
    }
  })();
  const intro = runIntro({
    onCovered: () => {
      sessionStorage.setItem('sip-seen', '1');
      document.body.classList.remove('is-intro');
      lenis.start();
      render({ first: true });
    },
  });
  intro.promise.then((side) => { ctx.route = side === 'stir' ? 'night' : 'day'; syncRoute(); current && current.view.setRoute && current.view.setRoute(ctx.route); });
}
boot();

function ageGate() {
  const g = document.createElement('div');
  g.className = 'agegate';
  g.innerHTML = `<div class="ag-card"><p class="eyebrow"><span class="eyebrow-line"></span>Sip Atlas</p><h2>${t('18 yaşından <em>büyük müsün?</em>', 'Are you <em>18 or older?</em>')}</h2><p>${t('Bu atlas alkollü içkiler hakkındadır ve 18 yaş ve üzeri ziyaretçiler içindir.', 'This atlas is about alcoholic drinks and is intended for visitors aged 18 and over.')}</p><div class="ag-btns"><button type="button" class="btn btn-gold" data-age="1"><span>${t('Evet, 18+', 'Yes, 18+')}</span><i>→</i></button><button type="button" class="btn btn-ghost" data-age="0"><span>${t('Hayır', 'No')}</span></button></div></div>`;
  document.body.appendChild(g);
  lenis.stop();
  gsap.from(g.querySelector('.ag-card'), { y: 30, opacity: 0, duration: 0.8, ease: 'expo.out' });
  g.addEventListener('click', (e) => {
    const b = e.target.closest('[data-age]');
    if (!b) return;
    if (b.dataset.age === '1') {
      localStorage.setItem('sip-age', '1');
      lenis.start();
      gsap.to(g, { opacity: 0, duration: 0.4, onComplete: () => g.remove() });
    } else {
      g.querySelector('.ag-card p:not(.eyebrow)').textContent = t('O zaman kadehler biraz beklesin. Sip Atlas 18 yaş ve üzeri içindir.', 'Then the glasses will have to wait. Sip Atlas is for ages 18 and over.');
      g.querySelector('.ag-btns').remove();
    }
  });
}

// ---------------------------------------------------------------- araç çubuğu
function syncRoute() {}

const soundBtn = document.querySelector('.sound-toggle');
function syncSound() {
  soundBtn.classList.toggle('is-on', sound.on);
  current && current.view.syncSound && current.view.syncSound();
}
soundBtn.addEventListener('click', () => { setSound(!sound.on); syncSound(); });

let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  document.body.classList.toggle('is-scrolled', scroll > 40);
  document.body.classList.toggle('nav-hide', scroll > lastY + 2 && scroll > 400);
  if (scroll < lastY - 2) document.body.classList.remove('nav-hide');
  lastY = scroll;
});

document.addEventListener('visibilitychange', () => { if (document.hidden) gsap.ticker.sleep(); else gsap.ticker.wake(); });

if (import.meta.env.DEV) window.__sip = { get view() { return current && current.view; }, get detail() { return current && current.view; }, world, lenis, navigate, search: searchPanel };

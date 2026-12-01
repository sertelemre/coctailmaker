import { gsap } from 'gsap';
import { Atlas, REGIONS, KMAX } from '../atlas/atlas.js';
import { cocktails, bySlug, hasScene, sceneUrl, thumbUrl, posterStyle, categoryName, cities } from '../data/all.js';
import { esc } from '../search.js';
import { t, lang, P } from '../i18n.js';

// Portaldan sahneye dalış: portal büyüyüp ekranı kaplar, detay sayfası aynı sahneyle açılır.
export function diveInto(ctx, atlas, item, node) {
  const rect = atlas.root.getBoundingClientRect();
  const x = rect.left + (node ? node.x : rect.width / 2), y = rect.top + (node ? node.y : rect.height / 2);
  const r = node && node.r ? node.r : 24;
  const d = document.createElement('div');
  d.className = 'dive';
  d.setAttribute('style', hasScene(item.slug) ? `background-image:url(${sceneUrl(item.slug)})` : posterStyle(item));
  d.style.setProperty('--ring', item.palette.a);
  document.body.appendChild(d);
  const big = Math.hypot(innerWidth, innerHeight) * 2.2;
  atlas.flyTo({ lon: item.coords[0], lat: item.coords[1], k: Math.min(KMAX, Math.max(atlas.view.k * 2.4, 14)) }, 1.15);
  ctx.ensureScene(item);
  gsap.set(d, { left: x, top: y, width: r * 2, height: r * 2, xPercent: -50, yPercent: -50 });
  gsap.to(d, {
    width: big, height: big, duration: 1.1, ease: 'power3.in', delay: 0.05,
    onComplete: () => ctx.go(P.detail(item.slug), { dive: { finish: () => gsap.to(d, { opacity: 0, duration: 0.9, delay: 0.25, ease: 'power2.out', onComplete: () => d.remove() }) } }),
  });
}

export function tipHTML(item) {
  return `<span class="tip-img" style="${hasScene(item.slug) ? `background-image:url(${thumbUrl(item.slug)})` : posterStyle(item)}"></span>
    <span class="tip-body"><b>${esc(item.name)}</b><em>${esc(item.city)} · ${item.year}</em><span>${esc(item.tagline)}</span><small>${t('Dokun · içine dal', 'Touch · dive in')}</small></span>`;
}

export class AtlasView {
  constructor(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    const topCities = cities.filter((g) => g.list.length >= 3).slice(0, 7);
    el.innerHTML = `
    <section class="atlas-page no-lenis">
      <div class="atlas-stage" data-cursor=""></div>
      <div class="atlas-vignette"></div>
      <header class="atlas-head">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t('Kokteyl Atlası', 'The Cocktail Atlas')}</p>
        <h1 class="atlas-title"><span class="at-region">${REGIONS[0].name}</span></h1>
        <p class="atlas-sub">${t(
          `<b class="at-count">${cocktails.length}</b> kokteyl · <b>${cities.length}</b> şehir · bir portala dokun, içine dal`,
          `<b class="at-count">${cocktails.length}</b> cocktails · <b>${cities.length}</b> cities · touch a portal to dive in`,
        )}</p>
      </header>
      <nav class="atlas-regions" aria-label="${t('Bölgeler', 'Regions')}">
        ${REGIONS.map((r) => `<button type="button" data-region="${r.id}" data-hover>${r.name}</button>`).join('')}
        <i></i>
        ${topCities.map((g) => `<button type="button" class="is-city" data-city="${esc(g.city)}" data-hover>${esc(g.city)} <sup>${g.list.length}</sup></button>`).join('')}
      </nav>
      <aside class="atlas-panel">
        <button type="button" class="ap-toggle" data-hover>${t('<b class="ap-count">0</b> kokteyl görünüyor', '<b class="ap-count">0</b> cocktails in view')} <i>⌃</i></button>
        <ol class="ap-list"></ol>
      </aside>
      <div class="atlas-zoom">
        <button type="button" data-z="in" aria-label="${t('Yakınlaştır', 'Zoom in')}" data-hover>+</button>
        <button type="button" data-z="out" aria-label="${t('Uzaklaştır', 'Zoom out')}" data-hover>−</button>
        <button type="button" data-z="home" aria-label="${t('Tüm dünya', 'Whole world')}" data-hover>◎</button>
      </div>
      <p class="atlas-hint">${t('Tekerlek / iki parmak: yakınlaş · Sürükle: gez · Çift tık: odaklan', 'Scroll / pinch: zoom · Drag: explore · Double-click: focus')}</p>
      <div class="atlas-tip" hidden></div>
    </section>`;
  }

  mount() {
    const el = this.el;
    const stage = el.querySelector('.atlas-stage');
    const tip = el.querySelector('.atlas-tip');
    const params = new URLSearchParams(location.search);
    const focus = bySlug[params.get('odak')];
    const saved = JSON.parse(sessionStorage.getItem('sip-atlas-view') || 'null');
    const start = focus ? { lon: focus.coords[0] - 40, lat: 25, k: 1 } : saved || { lon: -35, lat: 26, k: 1.05 };
    this.atlas = new Atlas(stage, cocktails, {
      mode: 'full', ...start,
      onView: (v, visible) => this._onView(v, visible),
      onHover: (h) => {
        if (!h || !h.item) { tip.hidden = true; return; }
        tip.hidden = false;
        tip.innerHTML = tipHTML(h.item);
        tip.style.setProperty('--a', h.item.palette.a);
        const r = stage.getBoundingClientRect();
        const nx = h.node.x, ny = h.node.y;
        tip.style.left = `${Math.min(r.width - 340, nx + 34)}px`;
        tip.style.top = `${Math.max(90, ny - 40)}px`;
      },
      onDive: (item, node) => diveInto(this.ctx, this.atlas, item, node),
    });
    if (focus) setTimeout(() => this.atlas.focus(focus, 16), 400);

    el.querySelector('.atlas-regions').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.region) { const r = REGIONS.find((x) => x.id === b.dataset.region); this.atlas.flyTo({ lon: r.center[0], lat: r.center[1], k: r.k }); }
      if (b.dataset.city) { const g = cities.find((x) => x.city === b.dataset.city); this.atlas.flyTo({ lon: g.coords[0], lat: g.coords[1], k: 16 }); }
    });
    el.querySelector('.atlas-zoom').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const a = this.atlas;
      if (b.dataset.z === 'home') a.flyTo({ lon: a.view.lon, lat: 24, k: 1 });
      else a.zoomAt([a.cx, a.cy], b.dataset.z === 'in' ? 2 : 0.5, true);
    });
    const list = el.querySelector('.ap-list');
    list.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-slug]'); this.atlas.setHighlight(b ? bySlug[b.dataset.slug] : null); });
    list.addEventListener('pointerleave', () => this.atlas.setHighlight(null));
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-slug]');
      if (!b) return;
      const it = bySlug[b.dataset.slug];
      const node = (this.atlas.nodes || []).find((n) => n.type === 'portal' && n.item === it);
      if (node && this.atlas.view.k > 8) diveInto(this.ctx, this.atlas, it, node);
      else this.atlas.focus(it, 16);
    });
    el.querySelector('.ap-toggle').addEventListener('click', () => el.querySelector('.atlas-panel').classList.toggle('is-open'));
    this.keys = (e) => {
      if (/input|textarea/i.test(document.activeElement?.tagName || '') || document.body.classList.contains('is-search')) return;
      const a = this.atlas;
      if (e.key === '+' || e.key === '=') a.zoomAt([a.cx, a.cy], 1.6, true);
      if (e.key === '-') a.zoomAt([a.cx, a.cy], 0.62, true);
    };
    window.addEventListener('keydown', this.keys);
  }

  _onView(v, visible) {
    sessionStorage.setItem('sip-atlas-view', JSON.stringify({ lon: v.lon, lat: v.lat, k: v.k }));
    clearTimeout(this._t);
    this._t = setTimeout(() => {
      const el = this.el;
      const reg = this.atlas.regionAt();
      const title = el.querySelector('.at-region');
      const name = v.k > 9 && visible && visible.length && new Set(visible.map((c) => c.city)).size === 1 ? visible[0].city : reg.name;
      if (title.textContent !== name) {
        gsap.to(title, { yPercent: -60, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => { title.textContent = name; gsap.fromTo(title, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }); } });
      }
      el.querySelectorAll('[data-region]').forEach((b) => b.classList.toggle('is-on', b.dataset.region === reg.id));
      const vis = [...new Set(visible || [])].sort((a, b) => a.name.localeCompare(b.name, lang));
      el.querySelector('.ap-count').textContent = vis.length;
      const key = vis.map((c) => c.slug).join(',');
      if (key !== this._listKey) {
        this._listKey = key;
        el.querySelector('.ap-list').innerHTML = vis.slice(0, 80).map((c) => `<li><button type="button" data-slug="${c.slug}" style="--a:${c.palette.a}" data-hover>
          <span class="ap-img" style="${hasScene(c.slug) ? `background-image:url(${thumbUrl(c.slug)})` : posterStyle(c)}"></span>
          <span class="ap-txt"><b>${esc(c.name)}</b><em>${esc(c.city)} · ${c.year} · ${esc(categoryName(c.iba))}</em></span></button></li>`).join('');
      }
    }, 140);
  }

  intro() {
    const el = this.el;
    gsap.from(el.querySelectorAll('.atlas-head > *, .atlas-regions button'), { y: 20, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.03, delay: 0.1 });
    gsap.from(el.querySelectorAll('.atlas-panel, .atlas-zoom, .atlas-hint'), { opacity: 0, x: 20, duration: 0.9, ease: 'expo.out', delay: 0.3 });
    gsap.from(el.querySelector('.atlas-stage'), { opacity: 0, scale: 0.92, duration: 1.6, ease: 'expo.out' });
  }

  destroy() {
    window.removeEventListener('keydown', this.keys);
    this.atlas && this.atlas.destroy();
  }
}

import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { cocktails, categoryName, hasScene, thumbUrl, posterStyle, popRank } from '../data/all.js';
import { search, norm, esc } from '../search.js';
import { strengthDots } from '../util.js';
import { t, lang, P, tag, spirit } from '../i18n.js';

gsap.registerPlugin(Flip);

const FAM = {
  cin: ['cin'], rom: ['rom'], viski: ['viski', 'burbon', 'çavdar viskisi', 'iskoç viskisi', 'i̇skoç viskisi', 'İskoç viskisi', 'irlanda viskisi', 'İrlanda viskisi'],
  votka: ['votka'], tekila: ['tekila', 'mezcal'], brendi: ['brendi', 'konyak'], pisco: ['pisco'], cachaça: ['cachaça'],
  'şarap & köpüklü': ['şarap', 'köpüklü şarap', 'sherry', 'porto', 'vermut'], 'likör & aperatif': ['likör', 'aperatif', 'absent'],
};
export const methodOf = (c) => {
  const a = (c.steps || []).map((s) => s.a);
  if (a.includes('blend')) return 'Blender';
  if (a.includes('shake')) return 'Çalkala';
  if ((c.steps || []).some((s) => s.a === 'stir' && s.in === 'vessel')) return 'Karıştır';
  return 'İnşa';
};
// yöntem değerleri Türkçe anahtardır (filtre ve URL); ekranda dile göre gösterilir
const METHOD_EN = { Blender: 'Blended', 'Çalkala': 'Shaken', 'Karıştır': 'Stirred', 'İnşa': 'Built' };
export const methodName = (m) => t(m, METHOD_EN[m] || m);
const eraOf = (y) => (y < 1900 ? '1900 öncesi' : y < 1950 ? '1900–1949' : y < 2000 ? '1950–1999' : '2000 sonrası');
const ERA_EN = { '1900 öncesi': 'Before 1900', '2000 sonrası': 'Since 2000' };
const eraName = (v) => t(v, ERA_EN[v] || v);
const cmp = (a, b) => a.name.localeCompare(b.name, lang);
const famsOf = (c) => Object.keys(FAM).filter((f) => (c.spirit || []).some((s) => FAM[f].includes(s) || FAM[f].includes(s.toLocaleLowerCase('tr'))));

const GROUPS = [
  { key: 'kategori', title: t('Kategori', 'Category'), values: ['unforgettables', 'contemporary', 'newera'], label: categoryName, test: (c, v) => c.iba === v },
  { key: 'icki', title: t('Ana içki', 'Base spirit'), values: Object.keys(FAM), label: spirit, test: (c, v) => famsOf(c).includes(v) },
  { key: 'tat', title: t('Tat', 'Flavor'), values: ['ferah', 'ekşi', 'tatlı', 'acı', 'köpüklü', 'kremalı', 'tropik', 'sert', 'kahveli', 'otsu', 'meyveli', 'baharatlı'], label: tag, test: (c, v) => (c.flavor || []).includes(v) },
  { key: 'yontem', title: t('Yöntem', 'Method'), values: ['Çalkala', 'Karıştır', 'İnşa', 'Blender'], label: methodName, test: (c, v) => methodOf(c) === v },
  { key: 'donem', title: t('Dönem', 'Era'), values: ['1900 öncesi', '1900–1949', '1950–1999', '2000 sonrası'], label: eraName, test: (c, v) => eraOf(c.year) === v },
];

export class LibraryView {
  constructor(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    const p = new URLSearchParams(location.search);
    this.q = p.get('q') || '';
    this.sort = p.get('sirala') || 'populer';
    this.sel = {};
    for (const g of GROUPS) this.sel[g.key] = new Set((p.get(g.key) || '').split(',').filter(Boolean));
    el.innerHTML = `
    <section class="lib">
      <header class="lib-head">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t('IBA resmî listesi', 'The official IBA list')}</p>
        <h1 class="section-title">${t(`<em>${cocktails.length}</em> kokteyl, <br />bir kütüphane`, `<em>${cocktails.length}</em> cocktails, <br />one library`)}</h1>
        <label class="lib-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          <input type="search" placeholder="${t('İsim, malzeme, şehir, his… (ör. cin limon, 1920, köpüklü)', 'Name, ingredient, city, mood… (e.g. gin lemon, 1920, sparkling)')}" value="${esc(this.q)}" aria-label="${t('Kütüphanede ara', 'Search the library')}" /></label>
      </header>
      <div class="lib-filters">
        ${GROUPS.map((g) => `<div class="lf-group" data-g="${g.key}"><span class="lf-title">${g.title}</span>${g.values.map((v) => `<button type="button" class="chip" data-v="${esc(v)}" data-hover>${esc(g.label ? g.label(v) : v)}</button>`).join('')}</div>`).join('')}
        <div class="lf-bar">
          <p class="lib-count"></p>
          <div class="lf-sort"><span>${t('Sırala', 'Sort')}</span>
            ${[['populer', t('Popüler', 'Popular')], ['az', 'A–Z'], ['yil', t('Yıl', 'Year')], ['sert', t('Sertlik', 'Strength')]].map(([k, label]) => `<button type="button" data-sort="${k}" class="${this.sort === k ? 'is-on' : ''}" data-hover>${label}</button>`).join('')}
          </div>
          <button type="button" class="lf-clear" data-hover>${t('Filtreleri temizle', 'Clear filters')}</button>
        </div>
      </div>
      <div class="lib-grid">
        ${cocktails.map((c) => `
          <a class="lib-card" href="${P.detail(c.slug)}" data-slug="${c.slug}" style="--a:${c.palette.a};--b:${c.palette.b};--c:${c.palette.c}" data-hover data-cursor="${t('Gir', 'Enter')}">
            <span class="lc-img" style="${hasScene(c.slug) ? `background-image:url(${thumbUrl(c.slug)})` : posterStyle(c)}"></span>
            <span class="lc-glow"></span>
            <span class="lc-top"><em>${esc(categoryName(c.iba))}</em><span>${c.year}</span></span>
            <span class="lc-body">
              <b class="lc-name">${esc(c.name)}</b>
              <span class="lc-meta">${esc(c.city)}, ${esc(c.country)} · ${esc(c.glassName)}</span>
              <span class="lc-tags">${(c.flavor || []).slice(0, 3).map((f) => `<i>${esc(tag(f))}</i>`).join('')}${strengthDots(c.strength)}</span>
            </span>
          </a>`).join('')}
      </div>
      <p class="lib-empty" hidden>${t('Bu filtrelere uyan kokteyl yok.', 'No cocktail matches these filters.')} <button type="button" class="lf-clear" data-hover>${t('Temizle', 'Clear')}</button></p>
    </section>`;
  }

  mount() {
    const el = this.el;
    this.cards = new Map([...el.querySelectorAll('.lib-card')].map((a) => [a.dataset.slug, a]));
    el.querySelectorAll('.lf-group').forEach((g) => {
      const key = g.dataset.g;
      g.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('is-on', this.sel[key].has(b.dataset.v)));
      g.addEventListener('click', (e) => {
        const b = e.target.closest('[data-v]');
        if (!b) return;
        const s = this.sel[key];
        if (s.has(b.dataset.v)) s.delete(b.dataset.v); else s.add(b.dataset.v);
        b.classList.toggle('is-on');
        this.apply(true);
      });
    });
    el.querySelectorAll('[data-sort]').forEach((b) => b.addEventListener('click', () => {
      this.sort = b.dataset.sort;
      el.querySelectorAll('[data-sort]').forEach((x) => x.classList.toggle('is-on', x === b));
      this.apply(true);
    }));
    el.querySelectorAll('.lf-clear').forEach((b) => b.addEventListener('click', () => {
      for (const k in this.sel) this.sel[k].clear();
      this.q = '';
      el.querySelector('.lib-search input').value = '';
      el.querySelectorAll('.lf-group [data-v]').forEach((x) => x.classList.remove('is-on'));
      this.apply(true);
    }));
    const input = el.querySelector('.lib-search input');
    input.addEventListener('input', () => { clearTimeout(this._t); this._t = setTimeout(() => { this.q = input.value; this.apply(true); }, 120); });
    // hafif 3B eğim
    el.querySelector('.lib-grid').addEventListener('pointermove', (e) => {
      const card = e.target.closest('.lib-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, { rotateY: x * 8, rotateX: -y * 8, duration: 0.5, ease: 'power2.out' });
    });
    el.querySelector('.lib-grid').addEventListener('pointerout', (e) => {
      const card = e.target.closest('.lib-card');
      if (card && !card.contains(e.relatedTarget)) gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'power2.out' });
    });
    this.apply(false);
  }

  apply(animate) {
    const el = this.el;
    let list = cocktails;
    let scores = null;
    if (this.q.trim()) {
      const r = search(this.q, { limit: 200 });
      scores = new Map(r.map((x) => [x.c.slug, x.score]));
      list = r.map((x) => x.c);
    }
    for (const g of GROUPS) {
      const s = this.sel[g.key];
      if (s.size) list = list.filter((c) => [...s].some((v) => g.test(c, v)));
    }
    if (!scores || this.sort !== 'populer') {
      const by = { populer: (a, b) => popRank(a.slug) - popRank(b.slug) || cmp(a, b), az: cmp, yil: (a, b) => a.year - b.year, sert: (a, b) => b.strength - a.strength || cmp(a, b) }[this.sort];
      list = [...list].sort(by);
    }
    const grid = el.querySelector('.lib-grid');
    const state = animate ? Flip.getState([...this.cards.values()]) : null;
    const show = new Set(list.map((c) => c.slug));
    for (const [slug, a] of this.cards) a.style.display = show.has(slug) ? '' : 'none';
    for (const c of list) grid.appendChild(this.cards.get(c.slug));
    if (state) Flip.from(state, { duration: 0.65, ease: 'power3.inOut', absolute: true, stagger: 0.008, onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5 }), onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.35 }) });
    el.querySelector('.lib-count').innerHTML = t(`<b>${list.length}</b> / ${cocktails.length} kokteyl`, `<b>${list.length}</b> / ${cocktails.length} cocktails`);
    el.querySelector('.lib-empty').hidden = list.length > 0;
    // URL'yi güncelle (paylaşılabilir filtreler)
    const p = new URLSearchParams();
    if (this.q.trim()) p.set('q', this.q.trim());
    for (const g of GROUPS) if (this.sel[g.key].size) p.set(g.key, [...this.sel[g.key]].join(','));
    if (this.sort !== 'populer') p.set('sirala', this.sort);
    const qs = p.toString();
    history.replaceState(history.state, '', `${P.library}${qs ? `?${qs}` : ''}`);
  }

  intro() {
    gsap.from(this.el.querySelectorAll('.lib-head > *'), { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07 });
    gsap.from(this.el.querySelectorAll('.lf-group, .lf-bar'), { y: 20, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.05, delay: 0.2 });
    const vis = [...this.el.querySelectorAll('.lib-card')].filter((a) => a.style.display !== 'none').slice(0, 16);
    gsap.from(vis, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.04, delay: 0.3 });
  }

  destroy() {}
}

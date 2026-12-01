import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Atlas } from '../atlas/atlas.js';
import { cocktails, bySlug, popular, hasScene, thumbUrl, posterStyle, cities, hasGuide } from '../data/all.js';
import { splitChars, strengthDots, titleFit } from '../util.js';
import { esc } from '../search.js';
import { inventory as pantry, canMake } from '../data/pantry.js';
import { diveInto, tipHTML } from './atlas.js';
import { t, P, tag } from '../i18n.js';

const pad = (n) => String(n).padStart(2, '0');
const MOODS = [
  ['ferah', '#2ec4b6', t('Serin, hafif, yaz gibi', 'Cool, light, pure summer')],
  ['ekşi', '#c7f464', t('Narenciyenin keskin dengesi', 'The bright edge of citrus')],
  ['tatlı', '#ff9fc4', t('Yumuşak ve tatlı uçlar', 'Soft, rounded, gently sweet')],
  ['acı', '#e63946', t('Bitter, aperatif, karakter', 'Bitters, aperitivo, character')],
  ['köpüklü', '#f7e7b4', t('Şampanya, soda, kabarcık', 'Champagne, soda, bubbles')],
  ['kremalı', '#f3d9b1', t('İpeksi, kadifemsi doku', 'Silken, velvety texture')],
  ['tropik', '#ff9f1c', t('Ada, rom, ananas', 'Islands, rum, pineapple')],
  ['sert', '#c8742a', t('Güçlü, karıştırılmış, gece', 'Bold, stirred, after dark')],
  ['kahveli', '#a47148', t('Espresso ve gece yarısı', 'Espresso and midnight')],
  ['otsu', '#7bdc8f', t('Nane, fesleğen, şifalı otlar', 'Mint, basil, garden herbs')],
  ['meyveli', '#ff4d8d', t('Böğürtlen, kızılcık, şeftali', 'Blackberry, cranberry, peach')],
  ['baharatlı', '#ff6b35', t('Zencefil, biber, bitter', 'Ginger, pepper, bitters')],
];
const nCocktails = (n) => t(`${n} kokteyl`, `${n} cocktail${n === 1 ? '' : 's'}`);
const card = (c) => `<a class="mini-card" href="${P.detail(c.slug)}" style="--a:${c.palette.a};--b:${c.palette.b}" data-hover data-cursor="${t('Gir', 'Enter')}">
  <span class="mc-img" style="${hasScene(c.slug) ? `background-image:url(${thumbUrl(c.slug)})` : posterStyle(c)}"></span>
  <span class="mc-name">${esc(c.name)}</span><span class="mc-meta">${esc(c.city)} · ${c.year}</span></a>`;

export class HomeView {
  constructor(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    this.route = ctx.route || 'day';
    this.idx = -1;
    this.mood = 'ferah';
    this.have = new Set(['cin', 'lime-suyu', 'seker-surubu']);
    this.triggers = [];
    const shelf = pantry.filter((p) => ['ana', 'likor', 'aperatif', 'meyvesuyu', 'surup', 'gazli'].includes(p.group)).slice(0, 18);
    el.innerHTML = `
    <section class="home-hero">
      <div class="hero-atlas"></div>
      <div class="hero-shade"></div>
      <header class="hero-kicker"><span>Sip Atlas</span><i></i><span>${t('Kokteyllerin dünya atlası', 'A world atlas of cocktails')}</span><i></i><span>${t('Cilt I', 'Volume I')}</span></header>
      <div class="hero-copy">
        <h1 class="hero-title">${t(
          '<span class="ht-line"><span>Dünyanın bütün</span></span><span class="ht-line"><span>kokteylleri,</span></span><span class="ht-line"><span><em>doğdukları yerde.</em></span></span>',
          '<span class="ht-line"><span>Every cocktail</span></span><span class="ht-line"><span>in the world,</span></span><span class="ht-line"><span><em>where it was born.</em></span></span>',
        )}</h1>
        <p class="hero-sub">${t('IBA’nın resmî listesindeki her kokteyl, doğduğu şehirde. Küreyi çevir, bir şehre yaklaş, bir kadehe dokun ve içine gir.', 'Every cocktail on the IBA’s official list, set in the city that created it. Spin the globe, draw close to a city, touch a glass and step inside.')}</p>
        <div class="hero-actions">
          <a class="hero-link" href="${P.atlas}" data-hover><span>${t('Atlası aç', 'Open the atlas')}</span><i></i></a>
          <button class="hero-link is-soft" type="button" data-search data-hover><span>${t('Kokteyl ara', 'Find a cocktail')}</span><kbd>⌘K</kbd></button>
        </div>
      </div>
      <dl class="hero-index">
        <div><dt>${t('Kokteyl', 'Cocktails')}</dt><dd>${cocktails.length}</dd></div>
        <div><dt>${t('Şehir', 'Cities')}</dt><dd>${cities.length}</dd></div>
        <div><dt>${t('İlk kayıt', 'Earliest')}</dt><dd>${Math.min(...cocktails.map((c) => c.year))}</dd></div>
        <div><dt>${t('En yeni', 'Latest')}</dt><dd>${Math.max(...cocktails.map((c) => c.year))}</dd></div>
      </dl>
      <p class="hero-now"><span>${t('Haritada', 'On the map')}</span><b class="hn-name">${t('Bir şehrin üzerine gel', 'Hover over a city')}</b></p>
      <div class="hero-tip atlas-tip" hidden></div>
    </section>

    <section class="worlds" id="worlds" style="height:${12 * 100 + 40}vh">
      <div class="worlds-sticky">
        <div class="worlds-shade"></div>
        <div class="worlds-frame">
          <header class="worlds-top">
            <p class="worlds-route"></p>
            <p class="worlds-count"><span class="wc-cur">01</span><span class="wc-sep"></span><span class="wc-tot">12</span></p>
          </header>
          <div class="worlds-panels"></div>
        </div>
        <nav class="worlds-nav" aria-label="${t('Öne çıkan dünyalar', 'Featured worlds')}"></nav>
      </div>
    </section>

    <section class="moods" id="moods">
      <header class="sec-head">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t('Ruh hâline göre', 'By mood')}</p>
        <h2 class="section-title">${t('Bu akşam <em>nasıl</em> hissediyorsun?', 'How are you <em>feeling</em> tonight?')}</h2>
      </header>
      <div class="mood-orbs">${MOODS.map(([m, col, d]) => `<button type="button" class="orb" data-mood="${m}" style="--c:${col}" data-hover><span class="orb-ball"></span><b>${tag(m)}</b><small>${d}</small></button>`).join('')}</div>
      <p class="mood-count"></p>
      <div class="mood-row no-lenis"></div>
    </section>

    <section class="pantry" id="pantry">
      <div class="pantry-copy">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t('Elindekilerle', 'From your shelf')}</p>
        <h2 class="section-title">${t('Barında ne <em>var?</em>', 'What’s in your <em>bar?</em>')}</h2>
        <p class="section-sub">${t('Rafındaki şişeleri seç; elindekilerle yapabileceğin kokteyller anında belirsin.', 'Choose the bottles on your shelf, and every cocktail they can make appears in an instant.')}</p>
        <div class="pantry-shelf">${shelf.map((p) => `<button type="button" class="chip chip-ing" data-k="${p.key}" style="--col:${p.color}" data-hover><i></i>${esc(p.label)}</button>`).join('')}</div>
        <button type="button" class="btn btn-ghost pantry-more" data-hover><span>${t('Tüm malzemeler', 'All ingredients')}</span><i>+</i></button>
      </div>
      <div class="pantry-result">
        <p class="pantry-count"></p>
        <div class="pantry-grid"></div>
      </div>
    </section>

    <section class="parade">
      <header class="sec-head center">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t('Tam liste', 'The complete list')}</p>
        <h2 class="section-title">${t(`<em>${cocktails.length}</em> efsane, tek atlas`, `<em>${cocktails.length}</em> legends, one atlas`)}</h2>
      </header>
      <div class="parade-row r1"><div class="parade-track">${[...cocktails.slice(0, Math.ceil(cocktails.length / 2)), ...cocktails.slice(0, Math.ceil(cocktails.length / 2))].map(card).join('')}</div></div>
      <div class="parade-row r2"><div class="parade-track">${[...cocktails.slice(Math.ceil(cocktails.length / 2)), ...cocktails.slice(Math.ceil(cocktails.length / 2))].map(card).join('')}</div></div>
      <div class="center"><a class="btn btn-gold" href="${P.library}" data-hover><span>${t('Tüm kokteyller', 'All cocktails')}</span><i>→</i></a></div>
    </section>

    <section class="doors">
      <a class="door door-time" href="${P.timeline}" data-hover data-cursor="${t('Gir', 'Enter')}">
        <span class="door-bg">${['mojito', 'old-fashioned', 'negroni', 'espresso-martini'].map((s) => bySlug[s]).filter(Boolean).map((c) => `<i style="${hasScene(c.slug) ? `background-image:url(${thumbUrl(c.slug)})` : posterStyle(c)}"></i>`).join('')}</span>
        <span class="door-shade"></span>
        <span class="door-txt"><span class="eyebrow">${t('Zaman çizelgesi', 'Timeline')}</span><b>${t('Dört yüzyılın kadehleri', 'Four centuries in a glass')}</b><em>${t('1586’dan bugüne, on yıl on yıl', 'From 1586 to today, decade by decade')}</em></span>
        <span class="door-arrow">→</span>
      </a>
      <a class="door door-guide" href="${P.guide}" data-hover data-cursor="${t('Gir', 'Enter')}">
        <span class="door-bg">${hasGuide('shake') ? '<i style="background-image:url(/img/guide/shake.jpg)"></i>' : `<i style="${posterStyle(bySlug['daiquiri'] || cocktails[0])}"></i>`}</span>
        <span class="door-shade"></span>
        <span class="door-txt"><span class="eyebrow">${t('Barmen rehberi', 'The bartender’s guide')}</span><b>${t('Ölçü & teknik', 'Measure & technique')}</b><em>${t('Shot, jigger, çalkala, karıştır, ez', 'Shot, jigger, shake, stir, muddle')}</em></span>
        <span class="door-arrow">→</span>
      </a>
    </section>

    <footer class="footer">
      <div class="footer-big" aria-hidden="true">Sip <em>Atlas</em></div>
      <div class="footer-row">
        <p>${t('IBA resmî kokteyl listesi · Görseller Codex ile üretildi', 'The official IBA cocktail list · Imagery created with Codex')}</p>
        <p>${t('Sorumlulukla tadını çıkar · 18+', 'Please enjoy responsibly · 18+')}</p>
        <a href="${P.home}" data-scroll="top" data-hover>${t('Başa dön ↑', 'Back to top ↑')}</a>
      </div>
    </footer>`;
    this.renderWorlds();
  }

  get order() { return popular.slice(0, 12); }

  renderWorlds() {
    const list = this.order;
    const el = this.el;
    el.querySelector('.worlds-panels').innerHTML = list.map((c, i) => `
      <article class="wp" data-i="${i}" style="--a:${c.palette.a};--b:${c.palette.b};--c:${c.palette.c}">
        <p class="wp-meta"><span>${esc(c.city)}, ${esc(c.country)}</span><i></i><span>${c.year}</span></p>
        <h2 class="wp-title" style="${titleFit(c.name)}">${splitChars(c.name)}</h2>
        <p class="wp-tag">${esc(c.tagline)}</p>
        <p class="wp-world">${esc(c.world)}</p>
        <dl class="wp-facts">
          <div><dt>${t('Yöntem', 'Method')}</dt><dd>${esc(c.method)}</dd></div>
          <div><dt>${t('Bardak', 'Glass')}</dt><dd>${esc(c.glassName)}</dd></div>
          <div><dt>${t('Sertlik', 'Strength')}</dt><dd>${strengthDots(c.strength)}</dd></div>
        </dl>
        <a class="btn btn-gold wp-cta" href="${P.detail(c.slug)}" data-hover><span>${t('Bu dünyaya gir', 'Step into this world')}</span><i>→</i></a>
      </article>`).join('');
    el.querySelector('.worlds-nav').innerHTML = list.map((c, i) => `<button type="button" data-i="${i}" style="--a:${c.palette.a}" data-hover><span>${esc(c.name)}</span><i></i></button>`).join('');
    el.querySelector('.worlds-route').innerHTML = t('<span>En çok tercih edilenler</span> dünyanın en sevilen on iki klasiği', '<span>Most ordered</span> the world’s twelve best-loved classics');
    el.querySelector('.wc-tot').textContent = pad(list.length);
    this.idx = -1;
    gsap.set(el.querySelectorAll('.wp'), { autoAlpha: 0 });
  }

  mount() {
    const el = this.el;
    // --- atlas kahraman alanı
    const tip = el.querySelector('.hero-tip');
    const stage = el.querySelector('.hero-atlas');
    const wide = innerWidth > 900;
    this.atlas = new Atlas(stage, cocktails, {
      mode: 'preview', cx: wide ? 0.66 : 0.5, cy: wide ? 0.52 : 0.4, lon: -40, lat: 24, k: 1,
      onHover: (h) => {
        const now = el.querySelector('.hn-name');
        if (h && h.cluster) now.textContent = `${h.cluster.label} · ${nCocktails(h.cluster.n)}`;
        if (!h || !h.item) { tip.hidden = true; return; }
        now.textContent = `${h.item.name} · ${h.item.city}, ${h.item.year}`;
        tip.hidden = false;
        tip.innerHTML = tipHTML(h.item);
        tip.style.left = `${Math.min(innerWidth - 340, h.node.x + 30)}px`;
        tip.style.top = `${Math.max(90, h.node.y - 40)}px`;
      },
      onDive: (item, node) => diveInto(this.ctx, this.atlas, item, node),
    });
    this.triggers.push(ScrollTrigger.create({ trigger: el.querySelector('.home-hero'), start: 'top bottom', end: 'bottom top', onToggle: (s) => { this.atlas.paused = !s.isActive; } }));

    // --- öne çıkan dünyalar
    const worlds = el.querySelector('#worlds');
    const n = this.order.length;
    this.worldsST = ScrollTrigger.create({
      trigger: worlds, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => { const i = Math.min(n - 1, Math.floor(s.progress * n)); if (i !== this.idx) this.setWorld(i); },
    });
    this.triggers.push(this.worldsST);
    this.triggers.push(ScrollTrigger.create({
      trigger: worlds, start: 'top 85%', end: 'bottom 15%',
      onToggle: (s) => {
        this.ctx.setGL(s.isActive);
        if (s.isActive && this.idx < 0) this.setWorld(0);
        if (!s.isActive) this.ctx.particles.set(null);
        else if (this.idx >= 0) { const c = this.order[this.idx]; this.ctx.particles.set(c.particles, c.palette); }
      },
    }));
    el.querySelector('.worlds-nav').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const st = this.worldsST;
      this.ctx.lenis.scrollTo(st.start + ((+b.dataset.i + 0.5) / n) * (st.end - st.start), { duration: 1.4 });
    });

    // --- ruh hâli
    el.querySelector('.mood-orbs').addEventListener('click', (e) => { const b = e.target.closest('[data-mood]'); if (b) this.setMood(b.dataset.mood); });
    this.setMood(this.mood, true);
    // --- elindekiler
    el.querySelector('.pantry-shelf').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      if (this.have.has(b.dataset.k)) this.have.delete(b.dataset.k); else this.have.add(b.dataset.k);
      this.renderPantry();
    });
    el.querySelector('.pantry-more').addEventListener('click', () => { this.ctx.search.setMode('elimde'); this.ctx.search.openPanel(); });
    this.renderPantry(true);
    el.querySelectorAll('[data-search]').forEach((b) => b.addEventListener('click', () => this.ctx.search.openPanel()));

    // --- açılış animasyonları
    el.querySelectorAll('.sec-head, .pantry-copy, .doors .door').forEach((h) => {
      const t = gsap.from(h.children.length && !h.classList.contains('door') ? h.children : h, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 85%' } });
      this.triggers.push(t.scrollTrigger);
    });
    const orbs = gsap.from(el.querySelectorAll('.orb'), { scale: 0.4, opacity: 0, duration: 1, ease: 'back.out(1.6)', stagger: 0.04, scrollTrigger: { trigger: el.querySelector('.mood-orbs'), start: 'top 85%' } });
    this.triggers.push(orbs.scrollTrigger);
    const fb = gsap.from(el.querySelector('.footer-big'), { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el.querySelector('.footer'), start: 'top 90%' } });
    this.triggers.push(fb.scrollTrigger);
  }

  intro() {
    const el = this.el;
    gsap.timeline()
      .from(el.querySelectorAll('.ht-line > span'), { yPercent: 110, rotate: 3, duration: 1.4, ease: 'expo.out', stagger: 0.12 }, 0.15)
      .from(el.querySelectorAll('.hero-kicker > *, .hero-sub, .hero-actions > *'), { y: 18, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.06 }, 0.4)
      .from(el.querySelector('.hero-atlas'), { opacity: 0, scale: 0.9, duration: 2.2, ease: 'expo.out' }, 0)
      .from(el.querySelectorAll('.hero-index > div, .hero-now'), { opacity: 0, y: 14, duration: 0.9, ease: 'power3.out', stagger: 0.07 }, 0.9);
  }

  setWorld(i) {
    const list = this.order;
    const c = list[i];
    const prev = this.idx;
    this.idx = i;
    const panels = this.el.querySelectorAll('.wp');
    const old = panels[prev], cur = panels[i];
    const dir = prev < 0 || i > prev ? 1 : -1;
    if (old) gsap.to(old, { autoAlpha: 0, y: -40 * dir, duration: 0.45, ease: 'power2.in' });
    gsap.killTweensOf(cur);
    gsap.set(cur, { autoAlpha: 1, y: 0 });
    gsap.timeline()
      .fromTo(cur.querySelector('.wp-meta'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.15)
      .fromTo(cur.querySelectorAll('.ch'), { yPercent: 115 * dir, rotate: 8 * dir, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.03 }, 0.2)
      .fromTo(cur.querySelectorAll('.wp-tag, .wp-world, .wp-facts, .wp-cta'), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.07 }, 0.45);
    this.el.querySelectorAll('.worlds-nav button').forEach((b, k) => b.classList.toggle('is-on', k === i));
    this.el.querySelector('.wc-cur').textContent = pad(i + 1);
    this.ctx.setWorld(c);
  }

  setRoute(r) {
    // açılıştaki seçim ruh hâlini belirler: çalkala → ferah, karıştır → sert
    this.setMood(r === 'night' ? 'sert' : 'ferah');
  }

  setMood(m, first = false) {
    this.mood = m;
    const el = this.el;
    el.querySelectorAll('.orb').forEach((o) => o.classList.toggle('is-on', o.dataset.mood === m));
    const list = cocktails.filter((c) => (c.flavor || []).includes(m)).sort((a, b) => (b.featured - a.featured) || a.year - b.year);
    const mood = MOODS.find((x) => x[0] === m);
    el.querySelector('.moods').style.setProperty('--mood', mood[1]);
    el.querySelector('.mood-count').innerHTML = t(`<b>${list.length}</b> ${m} kokteyl`, `<b>${list.length}</b> ${tag(m)} cocktail${list.length === 1 ? '' : 's'}`);
    const row = el.querySelector('.mood-row');
    const fill = () => {
      row.innerHTML = list.map(card).join('') || `<p class="sl-empty">${t('Bu ruh hâli için henüz kokteyl yok.', 'No cocktails for this mood yet.')}</p>`;
      row.scrollLeft = 0;
      gsap.fromTo(row.children, { y: 40, opacity: 0, rotate: 2 }, { y: 0, opacity: 1, rotate: 0, duration: 0.8, ease: 'expo.out', stagger: 0.035 });
    };
    if (first || !row.children.length) fill();
    else gsap.to(row.children, { y: -20, opacity: 0, duration: 0.25, stagger: 0.01, onComplete: fill });
  }

  renderPantry(first) {
    const el = this.el;
    el.querySelectorAll('.pantry-shelf [data-k]').forEach((b) => b.classList.toggle('is-on', this.have.has(b.dataset.k)));
    const res = this.have.size ? canMake([...this.have]) : [];
    const full = res.filter((r) => r.miss === 0);
    const near = res.filter((r) => r.miss === 1);
    el.querySelector('.pantry-count').innerHTML = this.have.size
      ? t(
        `<b>${full.length}</b> kokteyli şimdi yapabilirsin${near.length ? ` · <span>${near.length} tanesine tek malzeme eksik</span>` : ''}`,
        `<b>${full.length}</b> cocktail${full.length === 1 ? '' : 's'} you can make right now${near.length ? ` · <span>${near.length} more ${near.length === 1 ? 'is' : 'are'} one ingredient away</span>` : ''}`,
      )
      : t('Rafından birkaç şişe seç.', 'Pick a few bottles from your shelf.');
    const grid = el.querySelector('.pantry-grid');
    grid.innerHTML = [...full, ...near].slice(0, 8).map((r) => card(r.c).replace('</a>', `${r.miss ? `<span class="mc-miss">+ ${esc(r.missing[0])}</span>` : `<span class="mc-ok">${t('Hazır', 'Ready')}</span>`}</a>`)).join('');
    if (!first) gsap.fromTo(grid.children, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.03 });
  }

  destroy() {
    this.triggers.forEach((t) => t && t.kill());
    this.atlas && this.atlas.destroy();
  }
}

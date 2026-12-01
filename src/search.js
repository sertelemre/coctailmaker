// Arama motoru + ⌘K arama paneli.
import { gsap } from 'gsap';
import { cocktails, bySlug, categoryName, hasScene, sceneUrl, posterStyle, popular, popRank } from './data/all.js';
import { formatAmount } from './data/cocktails.js';
import { t, isEN, P, tag, spirit } from './i18n.js';

// ------------------------------------------------------------------ normalizasyon
export function norm(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’'`´]/g, '')
    .replace(/[^a-z0-9#.\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SYN = {
  gin: 'cin', whisky: 'viski', whiskey: 'viski', bourbon: 'burbon', rye: 'cavdar', scotch: 'iskoc', rum: 'rom', ron: 'rom', rhum: 'rom',
  tequila: 'tekila', vodka: 'votka', brandy: 'brendi', cognac: 'konyak', lemon: 'limon', mint: 'nane', sugar: 'seker',
  champagne: 'sampanya', prosecco: 'prosecco', coffee: 'kahve', espresso: 'espresso', orange: 'portakal', egg: 'yumurta', cream: 'krema',
  sweet: 'tatli', sour: 'eksi', bitter: 'aci', fizzy: 'kopuklu', sparkling: 'kopuklu', bubbly: 'kopuklu', strong: 'sert', fresh: 'ferah',
  honey: 'bal', ginger: 'zencefil', pineapple: 'ananas', coconut: 'hindistan', cranberry: 'kizilcik', tomato: 'domates', basil: 'feslegen',
  shaken: 'calkala', shake: 'calkala', stirred: 'karistir', stir: 'karistir', tropical: 'tropik', fruity: 'meyveli', herbal: 'otsu',
  spicy: 'baharatli', creamy: 'kremali', smoky: 'dumanli', hot: 'sicak', salty: 'tuzlu', chocolate: 'cikolata', wine: 'sarap',
  vermouth: 'vermut', absinthe: 'absent', peach: 'seftali', grapefruit: 'greyfurt', cherry: 'kiraz', olive: 'zeytin', apple: 'elma',
  summer: 'ferah', yaz: 'ferah', gece: 'sert', winter: 'sicak', kis: 'sicak', classic: 'unutulmaz', klasik: 'unutulmaz',
  nyc: 'new york', usa: 'abd', america: 'abd', amerika: 'abd', england: 'ingiltere', uk: 'ingiltere', cuba: 'kuba', italy: 'italya',
  france: 'fransa', mexico: 'meksika', brazil: 'brezilya', peru: 'peru',
  // İngilizce sorgular için ek eş anlamlılar (değer = Türkçe karşılık)
  refreshing: 'ferah', refresh: 'ferah', spiced: 'baharatli', spice: 'baharat', irish: 'irlanda', liqueur: 'likor', liqueurs: 'likor',
  aperitivo: 'aperatif', aperitif: 'aperatif', port: 'porto', juice: 'suyu', syrup: 'surup', tonic: 'tonik', cola: 'kola', salt: 'tuz',
  pepper: 'biber', cinnamon: 'tarcin', nutmeg: 'muskat', almond: 'badem', raspberry: 'ahududu', blackberry: 'bogurtlen',
  strawberry: 'cilek', passion: 'carkifelek', elderflower: 'murver', cucumber: 'salatalik', celery: 'kereviz', vanilla: 'vanilya',
  blended: 'blender', blend: 'blender', built: 'insa', night: 'sert', unforgettable: 'unutulmaz', unforgettables: 'unutulmaz',
  contemporary: 'cagdas', germany: 'almanya', spain: 'ispanya', japan: 'japonya', singapore: 'singapur', ireland: 'irlanda',
  scotland: 'iskocya', london: 'londra', venice: 'venedik', florence: 'floransa', rome: 'roma', milan: 'milano', canada: 'kanada',
  australia: 'avustralya', holland: 'hollanda', netherlands: 'hollanda', jamaica: 'jamaika',
};
// İngilizce sürümde içerik İngilizcedir: Türkçe sorgular da İngilizce karşılıklarını arasın
const SYN_TR_EN = {
  cin: 'gin', viski: 'whisky whiskey', burbon: 'bourbon', cavdar: 'rye', iskoc: 'scotch', rom: 'rum', tekila: 'tequila', votka: 'vodka',
  brendi: 'brandy', konyak: 'cognac', limon: 'lemon', nane: 'mint', seker: 'sugar', sampanya: 'champagne', kahve: 'coffee',
  portakal: 'orange', yumurta: 'egg', krema: 'cream', bal: 'honey', zencefil: 'ginger', ananas: 'pineapple', hindistan: 'coconut',
  kizilcik: 'cranberry', domates: 'tomato', feslegen: 'basil', calkala: 'shaken shake', karistir: 'stirred stir', sarap: 'wine',
  vermut: 'vermouth', absent: 'absinthe', seftali: 'peach', greyfurt: 'grapefruit', kiraz: 'cherry', zeytin: 'olive', elma: 'apple',
  likor: 'liqueur', surup: 'syrup', suyu: 'juice', klasik: 'unutulmaz unforgettables', unutulmaz: 'unforgettables',
  abd: 'usa', amerika: 'usa america', ingiltere: 'england uk', kuba: 'cuba', italya: 'italy', fransa: 'france', meksika: 'mexico',
  brezilya: 'brazil', almanya: 'germany', ispanya: 'spain', japonya: 'japan', singapur: 'singapore', irlanda: 'ireland irish',
  iskocya: 'scotland', londra: 'london', venedik: 'venice', floransa: 'florence', roma: 'rome', milano: 'milan', kanada: 'canada',
  avustralya: 'australia', hollanda: 'netherlands', jamaika: 'jamaica',
};
const synOf = (tok) => [SYN[tok], isEN ? SYN_TR_EN[tok] : null].filter(Boolean).join(' ');

const W = { name: 12, ing: 6, label: 4, spirit: 7, flavor: 6, place: 6, cat: 3, glass: 3, tagline: 1.5, intro: 1, story: 0.6 };

function lev1(a, b) {
  // en fazla 1 düzenleme mesafesi mi?
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++e > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else { i++; j++; }
  }
  return e + (a.length - i) + (b.length - j) <= 1;
}

const index = cocktails.map((c) => {
  const f = {
    name: norm(c.name),
    // İngilizce sürümde Türkçe malzeme adları (nameTr) ve İngilizce tat/içki adları da aranır
    ing: norm(c.ingredients.map((i) => (i.nameTr ? `${i.name} ${i.nameTr}` : i.name)).join(' ')),
    label: norm(c.ingredients.map((i) => i.label).join(' ')),
    spirit: norm((c.spirit || []).map((x) => (isEN ? `${x} ${spirit(x)}` : x)).join(' ')),
    flavor: norm((c.flavor || []).map((x) => (isEN ? `${x} ${tag(x)}` : x)).join(' ')),
    place: norm(`${c.city} ${c.country}`),
    cat: norm(`${categoryName(c.iba)} ${c.method} ${c.iba || ''}`),
    glass: norm(`${c.glassName} ${c.glass}`),
    tagline: norm(`${c.tagline} ${c.world}`),
    intro: norm(c.intro),
    story: norm(c.story.map((s) => `${s.title} ${s.text}`).join(' ')),
  };
  const words = {};
  for (const k in f) words[k] = f[k].split(' ');
  return { c, f, words };
});

function tokenize(q) {
  const raw = norm(q).split(' ').filter(Boolean);
  const out = [];
  for (const t of raw) { const syn = synOf(t); out.push(syn ? [t, ...norm(syn).split(' ')] : [t]); }
  return out;
}

function scoreToken(entry, alts) {
  let best = 0, where = null;
  for (const t of alts) {
    if (/^\d{4}$/.test(t)) {
      const y = +t;
      if (entry.c.year === y) { best = Math.max(best, 9); where = 'yıl'; }
      else if (Math.floor(entry.c.year / 10) === Math.floor(y / 10)) { best = Math.max(best, 4); where = where || 'dönem'; }
      continue;
    }
    const m = t.match(/^(\d{3,4})(ler|lar|s)?$/);
    if (m && m[1].length === 4 && (m[2] || '').length) {
      const d = Math.floor(+m[1] / 10);
      if (Math.floor(entry.c.year / 10) === d) { best = Math.max(best, 6); where = 'dönem'; }
      continue;
    }
    for (const k in W) {
      const field = entry.f[k];
      if (!field) continue;
      let s = 0;
      if (field === t) s = 1.4;
      else if (entry.words[k].some((w) => w.startsWith(t))) s = 1;
      else if (t.length >= 3 && field.includes(t)) s = 0.55;
      else if (t.length >= 4 && entry.words[k].some((w) => w.length >= 4 && lev1(w.slice(0, t.length + 1), t))) s = 0.42;
      if (s * W[k] > best) { best = s * W[k]; where = k; }
    }
  }
  return [best, where];
}

// eşleşme nedeni etiketleri (anahtarlar dahili; görünen ad dile göre)
const WHERE_TR = isEN
  ? { name: 'name', ing: 'ingredient', label: 'ingredient', spirit: 'spirit', flavor: 'flavor', place: 'place', cat: 'category', glass: 'glass', tagline: 'world', intro: 'profile', story: 'story', 'yıl': 'year', 'dönem': 'era' }
  : { name: 'ad', ing: 'malzeme', label: 'malzeme', spirit: 'içki', flavor: 'tat', place: 'yer', cat: 'kategori', glass: 'bardak', tagline: 'dünya', intro: 'tanım', story: 'hikâye', 'yıl': 'yıl', 'dönem': 'dönem' };

export function search(q, { limit = 60 } = {}) {
  const toks = tokenize(q);
  if (!toks.length) return [];
  const res = [];
  for (const e of index) {
    let total = 0, hit = 0;
    const why = new Set();
    for (const alts of toks) {
      const [s, w] = scoreToken(e, alts);
      if (s > 0) { hit++; total += s; why.add(WHERE_TR[w] || w); }
    }
    if (!hit) continue;
    const coverage = hit / toks.length;
    const score = total * (0.35 + 0.65 * coverage * coverage) + Math.max(0, 0.6 - popRank(e.c.slug) * 0.015);
    res.push({ c: e.c, score, why: [...why], full: coverage === 1 });
  }
  res.sort((a, b) => b.score - a.score);
  return res.slice(0, limit);
}

import { inventory, byKey, canMake, GROUPS, PRESETS } from './data/pantry.js';
export { inventory as pantry, canMake };

// ------------------------------------------------------------------ arama paneli
const MOODS = ['ferah', 'ekşi', 'tatlı', 'acı', 'köpüklü', 'kremalı', 'tropik', 'sert', 'kahveli', 'otsu', 'meyveli', 'baharatlı'];
const SPIRITS = ['cin', 'rom', 'viski', 'burbon', 'votka', 'tekila', 'brendi', 'pisco', 'cachaça', 'köpüklü şarap'];
// sıvı damla ölçüsü (formatAmount Türkçe "damla" döndürür)
const amountOf = (g) => (isEN && g.dashes ? `${g.dashes} dash${g.dashes === 1 ? '' : 'es'}` : formatAmount(g, 'ml'));
const PH_SEARCH = t('Kokteyl, malzeme, şehir, dönem ya da his…', 'Cocktail, ingredient, city, era or mood…');
const PH_PANTRY = t('Malzeme ara: cin, lime, nane…', 'Find an ingredient: gin, lime, mint…');

export class SearchPanel {
  constructor({ go }) {
    this.go = go;
    this.mode = 'ara';
    this.have = new Set(JSON.parse(localStorage.getItem('sip-have') || '[]'));
    this.sel = 0;
    this.el = document.createElement('div');
    this.el.className = 'search';
    this.el.hidden = true;
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-label', t('Ara', 'Search'));
    this.el.innerHTML = `
      <div class="search-bg"></div>
      <div class="search-panel">
        <div class="search-top">
          <div class="search-tabs" role="tablist">
            <button type="button" data-mode="ara" class="is-on" role="tab">${t('Ara', 'Search')}</button>
            <button type="button" data-mode="elimde" role="tab">${t('Elimdekiler', 'My bar')}</button>
          </div>
          <button type="button" class="search-close" aria-label="${t('Kapat', 'Close')}"><span>Esc</span>✕</button>
        </div>
        <label class="search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
          <input type="search" autocomplete="off" spellcheck="false" placeholder="${PH_SEARCH}" aria-label="${t('Ara', 'Search')}" />
          <kbd>⌘K</kbd>
        </label>
        <div class="search-chips"></div>
        <div class="search-body">
          <div class="search-list" role="listbox"></div>
          <aside class="search-preview" aria-live="polite"></aside>
        </div>
      </div>`;
    document.body.appendChild(this.el);
    this.input = this.el.querySelector('input');
    this.list = this.el.querySelector('.search-list');
    this.preview = this.el.querySelector('.search-preview');
    this.chips = this.el.querySelector('.search-chips');
    this.bg = this.el.querySelector('.search-bg');
    this._bind();
  }

  _bind() {
    this.input.addEventListener('input', () => this.render());
    this.el.querySelector('.search-close').addEventListener('click', () => this.close());
    this.el.addEventListener('pointerdown', (e) => { if (e.target === this.el || e.target === this.bg) this.close(); });
    this.el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => this.setMode(b.dataset.mode)));
    const toggleKey = (k) => { if (this.have.has(k)) this.have.delete(k); else this.have.add(k); this.saveHave(); };
    this.chips.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (this.mode === 'ara') {
        const v = b.dataset.q;
        const cur = this.input.value.trim();
        this.input.value = cur && !norm(cur).split(' ').includes(norm(v)) ? `${cur} ${v}` : v;
        this.render();
        this.input.focus();
      } else {
        if (b.dataset.k) toggleKey(b.dataset.k);
        if (b.dataset.clear !== undefined) { this.have.clear(); this.saveHave(); }
        if (b.dataset.preset !== undefined) { PRESETS[+b.dataset.preset][1].forEach((k) => byKey[k] && this.have.add(k)); this.saveHave(); }
        this.render(true);
      }
    });
    this.list.addEventListener('click', (e) => {
      if (this.mode !== 'elimde') return;
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.k) toggleKey(b.dataset.k);
      if (b.dataset.all) {
        const items = inventory.filter((x) => x.group === b.dataset.all);
        const allOn = items.every((x) => this.have.has(x.key));
        items.forEach((x) => (allOn ? this.have.delete(x.key) : this.have.add(x.key)));
        this.saveHave();
      }
      this.render(true);
    });
    this.list.addEventListener('pointermove', (e) => {
      const it = e.target.closest('[data-i]');
      if (it && +it.dataset.i !== this.sel) this.select(+it.dataset.i, false);
    });
    this.list.addEventListener('click', (e) => {
      const it = e.target.closest('[data-i]');
      if (it && this.mode === 'ara') this.open(this.results[+it.dataset.i]);
    });
    this.preview.addEventListener('click', (e) => {
      if (e.target.closest('.pr-row')) { this.close(); return; }
      const b = e.target.closest('[data-go]');
      if (!b) return;
      this.close();
      this.go(b.dataset.go);
    });
    document.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === 'k') { e.preventDefault(); this.toggle(); return; }
      if (k === '/' && !this.isOpen && !/input|textarea/i.test(document.activeElement?.tagName || '')) { e.preventDefault(); this.openPanel(); return; }
      if (!this.isOpen) return;
      if (k === 'escape') { e.preventDefault(); this.close(); }
      else if (k === 'arrowdown') { e.preventDefault(); this.select(Math.min((this.results?.length || 1) - 1, this.sel + 1)); }
      else if (k === 'arrowup') { e.preventDefault(); this.select(Math.max(0, this.sel - 1)); }
      else if (k === 'enter' && this.results && this.results[this.sel]) { e.preventDefault(); this.open(this.results[this.sel]); }
      else if (k === 'tab') { e.preventDefault(); this.setMode(this.mode === 'ara' ? 'elimde' : 'ara'); }
    });
  }

  get isOpen() { return !this.el.hidden; }
  toggle() { this.isOpen ? this.close() : this.openPanel(); }

  openPanel(q = '') {
    this.el.hidden = false;
    document.body.classList.add('is-search');
    if (q) this.input.value = q;
    this.render();
    gsap.fromTo(this.el.querySelector('.search-panel'), { y: 24, opacity: 0, scale: 0.98 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'expo.out' });
    gsap.fromTo(this.el, { opacity: 0 }, { opacity: 1, duration: 0.35 });
    setTimeout(() => this.input.focus(), 30);
  }

  close() {
    if (!this.isOpen) return;
    gsap.to(this.el, { opacity: 0, duration: 0.25, onComplete: () => { this.el.hidden = true; document.body.classList.remove('is-search'); } });
  }

  setMode(m) {
    this.mode = m;
    this.el.classList.toggle('is-pantry', m === 'elimde');
    this.el.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('is-on', b.dataset.mode === m));
    this.input.placeholder = m === 'ara' ? PH_SEARCH : PH_PANTRY;
    this.input.value = '';
    this.render();
    this.input.focus();
  }

  saveHave() { localStorage.setItem('sip-have', JSON.stringify([...this.have])); }

  render(keepScroll = false) {
    const q = this.input.value.trim();
    this.el.classList.toggle('is-pantry', this.mode === 'elimde');
    if (this.mode === 'ara') {
      // çipler görünen dilde arar (İngilizce etiketler dizinde de var)
      this.chips.innerHTML = [...MOODS.map((m) => `<button type="button" data-q="${esc(tag(m))}" class="chip chip-mood">${esc(tag(m))}</button>`), '<i></i>', ...SPIRITS.map((m) => `<button type="button" data-q="${esc(spirit(m))}" class="chip">${esc(spirit(m))}</button>`)].join('');
      this.results = q ? search(q).map((r) => ({ ...r, kind: 'r' })) : popular.slice(0, 24).map((c) => ({ c, why: popRank(c.slug) < 9 ? [`#${popRank(c.slug) + 1}`] : [], kind: 'f' }));
      this.list.innerHTML = (q ? '' : `<p class="sl-head">${t('En çok tercih edilenler', 'Most ordered')}</p>`) + (this.results.length ? this.results.map((r, i) => this.row(r, i, q)).join('') : `<p class="sl-empty">${t(
        `“${esc(q)}” için bir şey bulamadık. Bir malzeme ya da his dene: <em>ferah</em>, <em>cin</em>, <em>1920</em>…`,
        `Nothing found for “${esc(q)}”. Try an ingredient or a mood: <em>refreshing</em>, <em>gin</em>, <em>1920</em>…`,
      )}</p>`);
    } else {
      const nq = norm(q);
      const keep = this.list.scrollTop;
      this.chips.innerHTML = (this.have.size
        ? [...this.have].map((k) => byKey[k]).filter(Boolean).map((x) => `<button type="button" class="chip chip-ing is-on" data-k="${x.key}" style="--col:${x.color}"><i></i>${esc(x.label)}<b>✕</b></button>`).join('') + `<button type="button" class="chip chip-clear" data-clear>${t('Hepsini temizle', 'Clear all')}</button><i></i>`
        : `<span class="pt-hint">${t('Hızlı başla:', 'Quick start:')}</span>`) + PRESETS.map(([name], i) => `<button type="button" class="chip chip-preset" data-preset="${i}">+ ${esc(name)}</button>`).join('');
      // görünen ad ya da kanonik (Türkçe) anahtarla eşleş: iki dilde de çalışır
      const match = (x) => !nq || norm(x.label).includes(nq) || x.key.replace(/-/g, ' ').includes(nq);
      this.list.innerHTML = GROUPS.map(([g, title, emo]) => {
        const items = inventory.filter((x) => x.group === g && match(x));
        if (!items.length) return '';
        const sel = items.filter((x) => this.have.has(x.key)).length;
        return `<section class="pg"><header><span class="pg-emo">${emo}</span><b>${title}</b><em>${sel ? t(`${sel} seçili`, `${sel} selected`) : `${items.length}`}</em><button type="button" class="pg-all" data-all="${g}">${sel === items.length ? t('Hiçbiri', 'None') : t('Hepsi', 'All')}</button></header>
          <div class="pg-items">${items.map((x) => `<button type="button" class="pi ${this.have.has(x.key) ? 'is-on' : ''}" data-k="${x.key}" style="--col:${x.color}" aria-pressed="${this.have.has(x.key)}"><i></i><span>${esc(x.label)}</span><small>${x.count}</small></button>`).join('')}</div></section>`;
      }).join('') || `<p class="sl-empty">${t(`“${esc(q)}” adında bir malzeme yok.`, `No ingredient called “${esc(q)}”.`)}</p>`;
      this.list.scrollTop = keep;
      const res = this.have.size ? canMake([...this.have]) : [];
      const sections = [[0, t('Şimdi yapabilirsin', 'Ready to make')], [1, t('Bir malzeme eksik', 'One ingredient short')], [2, t('İki malzeme eksik', 'Two ingredients short')]];
      this.preview.innerHTML = this.have.size
        ? `<div class="pr-wrap">${sections.map(([m, title]) => {
            const r = res.filter((x) => x.miss === m).slice(0, 60);
            if (!r.length) return '';
            return `<section class="pr"><h4>${title} <b>${r.length}</b></h4>${r.map((x) => `<a class="pr-row" href="${P.detail(x.c.slug)}" style="--a:${x.c.palette.a}"><span class="sl-img" style="${hasScene(x.c.slug) ? `background-image:url(/img/thumbs/${x.c.slug}.jpg)` : posterStyle(x.c)}"></span><span class="pr-t"><b>${esc(x.c.name)}</b><em>${x.miss ? `+ ${esc(x.missing.join(', '))}` : t('Her şey elinde', 'You have everything')}</em></span></a>`).join('')}</section>`;
          }).join('') || `<p class="sl-empty">${t('Bu malzemelerle henüz tam bir tarif çıkmıyor. Birkaç şişe daha ekle.', 'No complete recipe with these just yet. Add a few more bottles.')}</p>`}</div>`
        : `<div class="pr-wrap"><p class="sl-empty">${t('Barındaki şişeleri ve mutfağındaki malzemeleri seç. Yapabileceğin kokteyller burada anında belirsin.', 'Choose the bottles in your bar and the ingredients in your kitchen. The cocktails you can make will appear here instantly.')}</p></div>`;
      this.results = [];
      if (!keepScroll) gsap.fromTo(this.list.querySelectorAll('.pg'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.03, ease: 'power2.out' });
      return;
    }
    this.sel = 0;
    this.select(0, false);
    gsap.fromTo(this.list.querySelectorAll('.sl-row'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.012, ease: 'power2.out' });
  }

  row(r, i, q) {
    const c = r.c;
    const img = hasScene(c.slug) ? `background-image:url(/img/thumbs/${c.slug}.jpg)` : posterStyle(c);
    const badge = r.kind === 'ok' ? `<b class="sl-badge ok">${t('Yapabilirsin', 'You can make it')}</b>` : r.kind === 'm' ? `<b class="sl-badge">${t('Neredeyse', 'Almost')}</b>` : '';
    return `<div class="sl-row" data-i="${i}" role="option" style="--a:${c.palette.a};--b:${c.palette.b}">
      <span class="sl-img" style="${img}"></span>
      <span class="sl-main"><span class="sl-name">${hl(c.name, q)}</span><span class="sl-meta">${esc(c.city)} · ${c.year} · ${esc((c.spirit || []).map(spirit).join(', '))}</span></span>
      <span class="sl-why">${badge}${r.why.slice(0, 2).map((w) => `<em>${esc(w)}</em>`).join('')}</span>
    </div>`;
  }

  select(i, scroll = true) {
    this.sel = i;
    const rows = this.list.querySelectorAll('.sl-row');
    rows.forEach((r, k) => r.classList.toggle('is-sel', k === i));
    if (scroll && rows[i]) rows[i].scrollIntoView({ block: 'nearest' });
    const r = this.results && this.results[i];
    if (!r) { this.preview.innerHTML = ''; this.bg.style.backgroundImage = ''; return; }
    const c = r.c;
    const img = hasScene(c.slug) ? `background-image:url(${sceneUrl(c.slug)})` : posterStyle(c);
    this.bg.setAttribute('style', img);
    this.preview.style.setProperty('--a', c.palette.a);
    this.preview.style.setProperty('--b', c.palette.b);
    this.preview.innerHTML = `
      <div class="sp-img" style="${img}"></div>
      <div class="sp-body">
        <p class="sp-meta">${esc(c.city)}, ${esc(c.country)} · ${c.year} · ${esc(categoryName(c.iba))}</p>
        <h3>${esc(c.name)}</h3>
        <p class="sp-tag">${esc(c.tagline)}</p>
        <ul class="sp-ings">${c.ingredients.map((g) => `<li style="--col:${g.color}"><i></i>${esc(g.name)}<span>${esc(amountOf(g))}</span></li>`).join('')}</ul>
        <div class="sp-btns"><button type="button" class="btn btn-gold" data-go="${P.detail(c.slug)}" data-hover><span>${t('Dünyasına gir', 'Enter its world')}</span><i>→</i></button><button type="button" class="btn btn-ghost" data-go="${P.atlas}?odak=${c.slug}" data-hover><span>${t('Haritada', 'On the map')}</span><i>◎</i></button></div>
      </div>`;
  }

  open(r) {
    if (!r) return;
    this.close();
    this.go(P.detail(r.c.slug));
  }
}

function esc(s) { return String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }
function hl(name, q) {
  if (!q) return esc(name);
  const toks = norm(q).split(' ').filter((t) => t.length > 1);
  const n = norm(name);
  let mask = new Array(name.length).fill(false);
  for (const t of toks) {
    let i = n.indexOf(t);
    while (i >= 0) { for (let k = i; k < i + t.length && k < mask.length; k++) mask[k] = true; i = n.indexOf(t, i + 1); }
  }
  // norm uzunluğu adla aynı değilse (ör. özel karakterler) vurgulama yapma
  if (n.length !== name.length) return esc(name);
  let out = '', on = false;
  [...name].forEach((ch, i) => {
    if (mask[i] && !on) { out += '<mark>'; on = true; }
    if (!mask[i] && on) { out += '</mark>'; on = false; }
    out += esc(ch);
  });
  return out + (on ? '</mark>' : '');
}
export { esc };

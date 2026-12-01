import { gsap } from 'gsap';
import { cocktails, hasScene, thumbUrl, posterStyle, categoryName } from '../data/all.js';
import { esc } from '../search.js';
import { t, lang, P } from '../i18n.js';

const eraKey = (y) => (y < 1800 ? Math.floor(y / 100) * 100 : Math.floor(y / 10) * 10);
const eraName = (k) => t(`${k}’ler`, `${k}s`);
const ERA_NOTE = {
  1500: t('Korsanlar, şeker kamışı ve ilk karışımlar', 'Pirates, sugar cane and the first mixtures'),
  1800: t('Kokteyl kelimesi doğuyor', 'The word “cocktail” is born'),
  1850: t('Altın çağın ilk barmenleri', 'The first bartenders of the golden age'),
  1860: t('Vermut ve bitter salonlara giriyor', 'Vermouth and bitters enter the saloons'),
  1870: t('Büyük otel barları', 'The grand hotel bars'),
  1880: t('Klasiklerin kuruluşu', 'The classics take shape'),
  1890: t('Yüzyıl sonu zarafeti', 'Fin-de-siècle elegance'),
  1900: t('Altın çağın zirvesi', 'The height of the golden age'),
  1910: t('Savaş ve şampanya', 'War and champagne'),
  1920: t('Yasak yılları: kokteyl Avrupa’ya kaçıyor', 'Prohibition: the cocktail flees to Europe'),
  1930: t('Yasağın sonu, tiki’nin doğuşu', 'Repeal, and the birth of tiki'),
  1940: t('Savaş yılları ve rom', 'The war years, and rum'),
  1950: t('Tatil, otel barları, Hawaii', 'Holidays, hotel bars, Hawaii'),
  1960: t('Jet sosyete', 'The jet set'),
  1970: t('Disko ve renkli kadehler', 'Disco and colorful glasses'),
  1980: t('Londra ve New York yeniden doğuyor', 'London and New York are reborn'),
  1990: t('Martini kadehleri ve ekran ikonları', 'Martini glasses and screen icons'),
  2000: t('Zanaat kokteyl rönesansı', 'The craft cocktail renaissance'),
  2010: t('Yeni klasikler', 'The new classics'),
};

export class TimelineView {
  constructor(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    const groups = new Map();
    for (const c of [...cocktails].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, lang))) {
      const k = eraKey(c.year);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(c);
    }
    const first = Math.min(...cocktails.map((c) => c.year));
    const span = new Date().getFullYear() - first;
    el.innerHTML = `
    <section class="tl-page">
      <header class="tl-hero">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t(`${span} yıl · ${cocktails.length} kadeh`, `${span} years · ${cocktails.length} cocktails`)}</p>
        <h1 class="section-title">${t('Dört yüzyılın <em>kadehleri</em>', 'Four centuries <em>in a glass</em>')}</h1>
        <p class="section-sub">${t('Bir korsan efsanesinden yeni dönem klasiklerine. Kaydırdıkça yüzyıllar akar; her kadeh kendi dünyasına açılır.', 'From a pirate’s legend to the classics of the new era. Scroll and the centuries flow past; every glass opens onto a world of its own.')}</p>
      </header>
      <div class="eras">
        <div class="eras-line"><i></i></div>
        ${[...groups.entries()].map(([k, list]) => `
          <section class="era">
            <div class="era-head"><h2 class="era-year">${eraName(k)}</h2><p class="era-note">${esc(ERA_NOTE[k] || ERA_NOTE[Math.floor(k / 50) * 50] || '')}</p><span class="era-n">${t(`${list.length} kokteyl`, `${list.length} cocktail${list.length === 1 ? '' : 's'}`)}</span></div>
            <div class="era-items">
              ${list.map((c) => `
                <a class="era-card" href="${P.detail(c.slug)}" style="--a:${c.palette.a};--b:${c.palette.b}" data-hover data-cursor="${t('Gir', 'Enter')}">
                  <span class="ec-img" style="${hasScene(c.slug) ? `background-image:url(${thumbUrl(c.slug)})` : posterStyle(c)}"></span>
                  <span class="ec-body"><span class="ec-year">${c.year}</span><b>${esc(c.name)}</b><em>${esc(c.city)}, ${esc(c.country)}</em><span class="ec-tag">${esc(c.tagline)}</span><small>${esc(categoryName(c.iba))}</small></span>
                </a>`).join('')}
            </div>
          </section>`).join('')}
      </div>
    </section>`;
  }

  mount() {
    const el = this.el;
    const line = gsap.fromTo(el.querySelector('.eras-line i'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el.querySelector('.eras'), start: 'top 60%', end: 'bottom 60%', scrub: true } });
    this.triggers = [line.scrollTrigger];
    el.querySelectorAll('.era').forEach((era) => {
      const t = gsap.timeline({ scrollTrigger: { trigger: era, start: 'top 80%' } });
      t.from(era.querySelector('.era-year'), { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out' })
        .from(era.querySelectorAll('.era-note, .era-n'), { y: 16, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 0.1)
        .from(era.querySelectorAll('.era-card'), { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.15);
      this.triggers.push(t.scrollTrigger);
    });
  }

  intro() {
    gsap.from(this.el.querySelectorAll('.tl-hero > *'), { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 });
  }

  destroy() { (this.triggers || []).forEach((t) => t && t.kill()); }
}

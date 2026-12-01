import { gsap } from 'gsap';
import { cocktails, hasGuide, sprite } from '../data/all.js';
import { shotLabel } from '../data/cocktails.js';
import * as A from '../stage/art.js';
import { esc } from '../search.js';
import { methodOf } from './library.js';
import { t, isEN, P } from '../i18n.js';

const UNITS = [
  ['shot', '1 shot', '30 ml', t('Bir jigger dolusu. “2 shot cin” = 60 ml. Sip Atlas’taki tüm tarifler bu ölçüyle hesaplanır.', 'One full jigger. “2 shots of gin” = 60 ml. Every recipe in Sip Atlas is measured this way.'), 1],
  ['halfshot', '½ shot', '15 ml', t('Jigger’ın yarı çizgisi. Şuruplar, narenciye suları ve likörler çoğu zaman bu ölçüdedir.', 'The jigger’s halfway line. Syrups, citrus juices and liqueurs are most often poured to this mark.'), 0.5],
  ['barspoon', t('1 bar kaşığı', '1 bar spoon'), '5 ml', t('Uzun, burgulu bar kaşığının bir ölçüsü. Karıştırırken de aynı kaşığı kullanırsın.', 'One measure of the long, twisted bar spoon, the same spoon you stir with.'), 0.17],
  ['dash', t('1 damla', '1 dash'), '≈ 1 ml', t('Bitter şişesinin ağzından tek, kararlı bir silkeleme. Az ama belirleyici.', 'A single, decisive flick from the neck of a bitters bottle. Small, yet defining.'), 0.04],
];
// [anahtar, ad, yöntem (methodOf değeri, Türkçe anahtar), açıklama]
const TECH = [
  ['shake', t('Çalkala', 'Shake'), 'Çalkala', t('Narenciye, krema ya da yumurta akı varsa: buzla 10–15 saniye sertçe. Havalandırır, soğutur, köpürtür.', 'Whenever there is citrus, cream or egg white: hard, over ice, for 10–15 seconds. It aerates, chills and builds foam.')],
  ['stir', t('Karıştır', 'Stir'), 'Karıştır', t('Yalnızca içkilerden oluşan kokteyller (Martini, Manhattan, Negroni) karıştırılır: berrak, ipeksi ve soğuk.', 'Spirit-only cocktails (Martini, Manhattan, Negroni) are stirred: crystal clear, silky and cold.')],
  ['build', t('İnşa et', 'Build'), 'İnşa', t('Doğrudan servis bardağında, buzun üzerine katman katman. Spritz, Mojito, Cuba Libre.', 'Straight into the serving glass, layer by layer over ice. Spritz, Mojito, Cuba Libre.')],
  ['muddle', t('Ez', 'Muddle'), null, t('Nane, şeker ya da meyveyi bastırarak aromayı serbest bırak. Ezmek, parçalamak değildir.', 'Press mint, sugar or fruit to release their aromas. To muddle is to coax, not to crush.')],
  ['blend', t('Blender', 'Blend'), 'Blender', t('Kırık buzla pürüzsüz ve kremsi. Piña Colada gibi tropik klasikler için.', 'Smooth and creamy with crushed ice. For tropical classics like the Piña Colada.')],
];
const GLASS_TR = {
  highball: 'Highball / Collins', rocks: 'Rocks / Old Fashioned', coupe: 'Coupe', martini: 'Martini', hurricane: 'Hurricane',
  wine: t('Şarap kadehi', 'Wine glass'), flute: t('Flüt', 'Flute'), mug: t('Bakır kupa', 'Copper mug'), julep: t('Julep kupası', 'Julep cup'), irish: t('İrlanda kahvesi kadehi', 'Irish coffee glass'),
};

// İngilizcede birden fazla shot çoğul: "1½ shots"
const shots = (s) => (isEN && / shot$/.test(s) && !/^(1|½|¼|¾|⅓) shot$/.test(s) ? `${s}s` : s);
const inN = (n) => t(`${n} kokteylde`, `in ${n} cocktail${n === 1 ? '' : 's'}`);

function jiggerSVG(f) {
  const h = 46 * Math.min(1, f);
  return `<svg viewBox="0 0 80 100" class="unit-jig"><path d="M14 8h52L48 58H32z" class="uj-cup"/><clipPath id="ujc${Math.round(f * 100)}"><path d="M16 10h48L47 56H33z"/></clipPath><rect class="uj-liq" clip-path="url(#ujc${Math.round(f * 100)})" x="10" y="${56 - h}" width="60" height="${h}"/><path d="M32 58h16l10 34H22z" class="uj-cup"/><path d="M12 8h56M30 58h20M20 92h40" class="uj-gold"/></svg>`;
}

function glassSVG(type) {
  const g = A.GLASSES[type];
  if (!g) return '';
  const top = g.rimY - 20;
  return `<svg viewBox="-110 ${top} 220 ${-top + 12}" class="gl-svg"><g>${A.glassBack(g)}${A.glassFront(g, 'gd-' + type)}</g></svg>`;
}

export class GuideView {
  constructor(el, ctx) {
    this.el = el;
    this.ctx = ctx;
    const glassCount = {};
    for (const c of cocktails) glassCount[c.glass] = (glassCount[c.glass] || []).concat(c);
    const techCount = {};
    for (const c of cocktails) { const m = methodOf(c); techCount[m] = (techCount[m] || 0) + 1; }
    const muddleCount = cocktails.filter((c) => (c.steps || []).some((s) => s.a === 'muddle')).length;
    el.innerHTML = `
    <svg width="0" height="0" style="position:absolute"><defs>${A.defs()}</defs></svg>
    <section class="guide-page">
      <header class="gp-hero">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t('Barmen sözlüğü', 'The bartender’s lexicon')}</p>
        <h1 class="section-title">${t('Ölçü & <em>teknik</em>', 'Measure & <em>technique</em>')}</h1>
        <p class="section-sub">${t(`Bar Sahnesi’ndeki her hareketin bir adı ve bir ölçüsü var. Bir kez öğren; ${cocktails.length} kokteylin hepsini evde yap.`, `Every move in the Bar Scene has a name and a measure. Learn them once, and make all ${cocktails.length} cocktails at home.`)}</p>
      </header>

      <div class="gp-units">
        ${UNITS.map(([k, name, ml, d, f]) => `
          <article class="gp-unit ${hasGuide(k) ? 'has-photo' : ''}">
            <div class="gu-media">${hasGuide(k) ? `<img src="/img/guide/${k}.jpg" alt="${esc(name)}" loading="lazy" />` : jiggerSVG(f)}</div>
            <div class="gu-body"><b>${name}</b><span>${ml}</span><p>${d}</p></div>
          </article>`).join('')}
      </div>

      <section class="gp-conv">
        <div class="gc-copy">
          <p class="eyebrow"><span class="eyebrow-line"></span>${t('Çevirici', 'Converter')}</p>
          <h2 class="section-title small">${t('Kaç <em>shot?</em>', 'How many <em>shots?</em>')}</h2>
          <p class="section-sub">${t('Tarifte ml mi yazıyor, oz mu? Kaydır, jigger’lar dolsun.', 'Does the recipe say ml or oz? Slide, and watch the jiggers fill.')}</p>
        </div>
        <div class="gc-tool">
          <div class="gc-read"><b class="gc-ml">45</b><span>ml</span><i>=</i><b class="gc-shot">${shots('1½ shot')}</b><i>=</i><b class="gc-oz">1.52</b><span>oz</span></div>
          <input type="range" min="5" max="120" step="5" value="45" class="gc-range" aria-label="${t('Mililitre', 'Millilitres')}" />
          <div class="gc-jiggers"></div>
        </div>
      </section>

      <header class="gp-sub"><p class="eyebrow"><span class="eyebrow-line"></span>${t('Teknikler', 'Techniques')}</p><h2 class="section-title small">${t('Beş <em>hareket</em>', 'Five <em>moves</em>')}</h2></header>
      <div class="gp-tech">
        ${TECH.map(([k, name, m, d]) => `
          <article class="gp-t ${hasGuide(k) ? 'has-photo' : ''}">
            <div class="gt-media">${hasGuide(k) ? `<img src="/img/guide/${k}.jpg" alt="${esc(name)}" loading="lazy" />` : `<span class="gt-fallback">${name}</span>`}</div>
            <div class="gt-body"><b>${name}</b><p>${d}</p><small>${inN(m ? techCount[m] || 0 : muddleCount)}</small></div>
          </article>`).join('')}
      </div>

      <header class="gp-sub"><p class="eyebrow"><span class="eyebrow-line"></span>${t('Cam dolap', 'The glass cabinet')}</p><h2 class="section-title small">${t('Doğru <em>bardak</em>', 'The right <em>glass</em>')}</h2></header>
      <div class="gp-glasses">
        ${Object.keys(GLASS_TR).filter((g) => glassCount[g]).map((g) => {
          const sp = sprite(`sp-g-${g}`);
          return `<article class="gp-g">
            <div class="gg-media">${sp ? `<img src="${sp.src}" alt="" loading="lazy" />` : glassSVG(g)}</div>
            <b>${GLASS_TR[g]}</b>
            <p>${glassCount[g].slice(0, 4).map((c) => `<a href="${P.detail(c.slug)}" data-hover>${esc(c.name)}</a>`).join(', ')}${glassCount[g].length > 4 ? ` +${glassCount[g].length - 4}` : ''}</p>
          </article>`;
        }).join('')}
      </div>
    </section>`;
  }

  mount() {
    const el = this.el;
    const range = el.querySelector('.gc-range');
    const upd = () => {
      const ml = +range.value;
      el.querySelector('.gc-ml').textContent = ml;
      const sl = shotLabel(ml);
      el.querySelector('.gc-shot').textContent = shots(sl.endsWith('ml') ? `${(ml / 30).toFixed(2).replace(/\.?0+$/, '')} shot` : sl);
      el.querySelector('.gc-oz').textContent = (ml / 29.57).toFixed(2);
      const full = Math.floor(ml / 30), rest = (ml % 30) / 30;
      const arr = [...Array(full).fill(1), ...(rest > 0 ? [rest] : [])];
      el.querySelector('.gc-jiggers').innerHTML = arr.map((f) => jiggerSVG(f)).join('');
    };
    range.addEventListener('input', upd);
    upd();
    this.triggers = [];
    el.querySelectorAll('.gp-unit, .gp-t, .gp-g, .gp-sub, .gp-conv').forEach((x, i) => {
      const t = gsap.from(x, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', delay: (i % 4) * 0.05, scrollTrigger: { trigger: x, start: 'top 88%' } });
      this.triggers.push(t.scrollTrigger);
    });
  }

  intro() {
    gsap.from(this.el.querySelectorAll('.gp-hero > *'), { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 });
  }

  destroy() { (this.triggers || []).forEach((t) => t && t.kill()); }
}

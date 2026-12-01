import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatAmount } from './data/cocktails.js';
import { cocktails, categoryName, hasScene, sceneUrl, posterStyle, hasHist, histUrl, hasArchive, archiveUrl, credit, isCommonsPhoto } from './data/all.js';
import { Stage } from './stage/stage.js';
import { splitChars, strengthDots, fmtTime, titleFit } from './util.js';
import { sound, setSound } from './audio.js';
import { t, P, isEN } from './i18n.js';

const esc = (x) => String(x || '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
// Görsel kaynağı satırı: yazar · lisans (Wikimedia Commons sayfasına bağlantı)
export function creditLine(cr) {
  if (!cr) return '';
  return `<a class="credit" href="${esc(cr.page)}" target="_blank" rel="noopener">${esc(cr.author)} · ${esc(cr.license)}</a>`;
}
// Hikâye bölümü görseli: gerçek arşiv görseli > Codex canlandırması > afiş
function chapterFig(c, s, k) {
  const n = k + 1;
  if (hasArchive(c.slug, n)) {
    const cr = credit(`archive/${c.slug}-${n}`) || {};
    const cap = t(cr.caption_tr, cr.caption_en) || s.title;
    return `<figure class="chapter-img is-archive">
              <div class="ci-frame" style="--bg:url(${archiveUrl(c.slug, n)})"><img src="${archiveUrl(c.slug, n)}" alt="${esc(cap)}" loading="lazy" /></div>
              <figcaption><b>${t('Arşiv', 'Archive')}</b> · ${esc(cap)}${cr.date ? ` · ${esc(cr.date)}` : ''}<br>${creditLine(cr)}</figcaption>
            </figure>`;
  }
  const h = hasHist(c.slug, n);
  return `<figure class="chapter-img">
              <div class="ci-frame ${h ? '' : 'is-poster'}" ${h ? '' : `style="${posterStyle(c)}"`}>
                ${h ? `<img src="${histUrl(c.slug, n)}" alt="${esc(s.title)} — ${t('canlandırma', 'illustration')}" loading="lazy" />` : `<span class="ci-year">${s.year}</span>`}
              </div>
              <figcaption>${h ? t('Canlandırma', 'Illustration') : t('Görsel hazırlanıyor', 'Image in progress')} · ${s.year}</figcaption>
            </figure>`;
}

const GEN = {
  'pina-colada': 'nın', mojito: 'nun', daiquiri: 'nin', 'mai-tai': 'nin', margarita: 'nın', 'aperol-spritz': 'in',
  'french-75': 'in', cosmopolitan: 'ın', 'espresso-martini': 'nin', negroni: 'nin', martini: 'nin', 'old-fashioned': 'ın',
};

export class Detail {
  constructor(el, c, ctx) {
    this.el = el;
    this.c = c;
    this.ctx = ctx;
    this.unit = localStorage.getItem('sip-unit') || 'ml';
    this.triggers = [];
    this.render();
  }

  render() {
    const c = this.c;
    const i = cocktails.indexOf(c);
    const next = cocktails[(i + 1) % cocktails.length];
    const prev = cocktails[(i - 1 + cocktails.length) % cocktails.length];
    this.next = next;
    const el = this.el;
    el.style.setProperty('--a', c.palette.a);
    el.style.setProperty('--b', c.palette.b);
    el.style.setProperty('--c', c.palette.c);
    el.style.setProperty('--deep', c.palette.ink);
    el.innerHTML = `
    <section class="d-hero">
      <div class="d-hero-shade"></div>
      <a class="d-back" href="${P.library}" data-hover><i>←</i><span>${t('Tüm kokteyller', 'All cocktails')}</span></a>
      <div class="d-hero-text">
        <p class="d-meta"><span>${c.city}, ${c.country}</span><i></i><span>${c.year}</span>${c.iba ? `<i></i><span>${categoryName(c.iba)}</span>` : ''}</p>
        <h1 class="d-title" style="${titleFit(c.name)}">${splitChars(c.name)}</h1>
        <p class="d-tag">${c.tagline}</p>
        <p class="d-intro">${c.intro}</p>
        <dl class="d-facts">
          <div><dt>${t('Yöntem', 'Method')}</dt><dd>${c.method}</dd></div>
          <div><dt>${t('Bardak', 'Glass')}</dt><dd>${c.glassName}</dd></div>
          <div><dt>${t('Sertlik', 'Strength')}</dt><dd>${strengthDots(c.strength)}</dd></div>
          <div><dt>${t('Dünya', 'World')}</dt><dd>${c.world.split(' · ')[0]}</dd></div>
        </dl>
        ${isCommonsPhoto(c.slug) ? `<p class="d-credit">${t('Fotoğraf', 'Photo')}: ${creditLine(credit(`photos/${c.slug}`))}</p>` : ''}
        <div class="d-cta">
          <button class="btn btn-gold" type="button" data-jump="bar" data-hover><span>${t('Bar Sahnesini izle', 'Watch the bar scene')}</span><i>▶</i></button>
          <button class="btn btn-ghost" type="button" data-jump="story" data-hover><span>${t('Hikâyeyi oku', 'Read the story')}</span><i>↓</i></button>
          <a class="btn btn-ghost" href="${P.atlas}?odak=${c.slug}" data-hover><span>${t('Haritada gör', 'See on the map')}</span><i>◎</i></a>
        </div>
      </div>
      <nav class="d-sib">
        <a href="${P.detail(prev.slug)}" data-hover><i>←</i><span>${prev.name}</span></a>
        <a href="${P.detail(next.slug)}" data-hover><span>${next.name}</span><i>→</i></a>
      </nav>
    </section>

    <section class="d-story" id="story">
      <header class="d-sec-head">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t('Hikâye', 'Story')}</p>
        <h2 class="section-title">${isEN ? `How <em>${c.name}</em> came to be` : GEN[c.slug] ? `${c.name}’${GEN[c.slug]} <em>yolculuğu</em>` : `${c.name} <em>hikâyesi</em>`}</h2>
      </header>
      <div class="chapters">
        <div class="ch-line"><i></i></div>
        ${c.story.map((s, k) => `
          <article class="chapter ${k % 2 ? 'is-right' : ''}">
            ${chapterFig(c, s, k)}
            <div class="chapter-body">
              <div class="chapter-year" aria-hidden="true">${s.year}</div>
              <span class="chapter-n">${String(k + 1).padStart(2, '0')}</span>
              <h3>${s.title}</h3>
              <p>${s.text}</p>
            </div>
          </article>`).join('')}
      </div>
    </section>

    <section class="d-bar" id="bar">
      <header class="d-sec-head">
        <p class="eyebrow"><span class="eyebrow-line"></span>${t('Bar Sahnesi', 'The bar scene')}</p>
        <h2 class="section-title">${t('Adım adım', 'Step by step:')} <em>${c.name}</em></h2>
        <p class="section-sub">${t('Her shot, her buz küpü, her çalkalama. Oynat, durdur, istediğin adıma atla.', 'Every shot, every ice cube, every shake. Play, pause, jump to any step.')}</p>
      </header>
      <div class="bar-wrap">
        <div class="player">
          <div class="stage">
            <div class="stage-bg" style="${hasScene(c.slug) ? `background-image:url(${sceneUrl(c.slug)})` : posterStyle(c)}"></div>
            <div class="stage-mount"></div>
            <div class="stage-caption" aria-live="polite"><span class="sc-num"></span><p class="sc-text"></p></div>
            <div class="stage-done">
              <div class="sd-photo" style="${hasScene(c.slug) ? `background-image:url(${sceneUrl(c.slug)})` : posterStyle(c)}"></div>
              <div class="sd-text"><p class="eyebrow">${t('Afiyet olsun', 'Cheers')}</p><h3>${c.name}</h3><p>${c.garnishText}</p>
                <div class="sd-btns"><button class="btn btn-gold" type="button" data-replay data-hover><span>${t('Tekrar izle', 'Watch again')}</span><i>↺</i></button><a class="btn btn-ghost" href="${P.detail(next.slug)}" data-hover><span>${t('Sıradaki', 'Next')}: ${next.name}</span><i>→</i></a></div>
              </div>
            </div>
            <button class="stage-bigplay" type="button" data-hover aria-label="${t('Oynat', 'Play')}"><span class="bp-ring"></span><i>▶</i><b>${t('Bar Sahnesini başlat', 'Start the bar scene')}</b></button>
          </div>
          <div class="controls">
            <button class="ctl-play" type="button" aria-label="${t('Oynat / duraklat', 'Play / pause')}" data-hover><i class="ic-play">▶</i><i class="ic-pause">❚❚</i></button>
            <div class="ctl-bar" data-hover><div class="ctl-marks"></div><div class="ctl-fill"></div><div class="ctl-knob"></div></div>
            <span class="ctl-time">0:00 / 0:00</span>
            <button class="ctl-speed" type="button" data-hover>1×</button>
            <button class="ctl-sound ${sound.on ? 'is-on' : ''}" type="button" data-hover aria-label="${t('Ses', 'Sound')}">${sound.on ? t('Ses açık', 'Sound on') : t('Ses kapalı', 'Sound off')}</button>
            <button class="ctl-full" type="button" data-hover aria-label="${t('Tam ekran', 'Fullscreen')}"><svg viewBox="0 0 20 20" width="16" height="16"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
          </div>
          <ol class="steps"></ol>
        </div>
        <aside class="recipe">
          <div class="recipe-col">
          <div class="recipe-head">
            <h3>${t('Tarif', 'Recipe')}</h3>
            <div class="unit-toggle" role="group" aria-label="${t('Birim', 'Unit')}">
              ${['ml', 'shot', 'oz'].map((u) => `<button type="button" data-unit="${u}" class="${u === this.unit ? 'is-on' : ''}" data-hover>${u}</button>`).join('')}
            </div>
          </div>
          <ul class="ings">
            ${c.ingredients.map((g) => `<li style="--col:${g.color}"><span class="ing-dot"></span><span class="ing-name">${g.name}</span><span class="ing-amt" data-ing="${g.id}">${formatAmount(g, this.unit)}</span></li>`).join('')}
          </ul>
          </div>
          <div class="recipe-col">
          <div class="recipe-meta">
            <div><dt>${t('Bardak', 'Glass')}</dt><dd>${c.glassName}</dd></div>
            <div><dt>${t('Süsleme', 'Garnish')}</dt><dd>${c.garnishText}</dd></div>
          </div>
          <div class="tip"><b>${t('Barmen sırrı', 'Bartender’s secret')}</b><p>${c.tip}</p></div>
          <p class="recipe-note">${t('1 shot = 30 ml · Shot birimi Türkiye’deki bar alışkanlığına göre hesaplanır.', '1 shot = 30 ml · 1 oz ≈ 29.6 ml.')}</p>
          </div>
        </aside>
      </div>
    </section>

    <section class="d-next">
      <a class="next-card" href="${P.detail(next.slug)}" style="--na:${next.palette.a};--nb:${next.palette.b}" data-hover data-cursor="${t('Gir', 'Enter')}">
        <span class="next-img" style="${hasScene(next.slug) ? `background-image:url(${sceneUrl(next.slug)})` : posterStyle(next)}"></span>
        <span class="next-shade"></span>
        <span class="next-text">
          <span class="eyebrow">${t('Sıradaki dünya', 'Next world')}</span>
          <span class="next-name" style="${titleFit(next.name, 70, 86)}">${next.name}</span>
          <span class="next-meta">${next.city} · ${next.year} — ${next.tagline}</span>
        </span>
        <span class="next-arrow">→</span>
      </a>
      <p class="d-foot"><a href="${P.credits}" data-hover>${t('Görsel kaynakları', 'Image credits')}</a></p>
    </section>`;
  }

  mount() {
    const el = this.el, c = this.c;
    // sahne oynatıcısı
    const stepsEl = el.querySelector('.steps');
    const caption = el.querySelector('.stage-caption');
    const fill = el.querySelector('.ctl-fill');
    const knob = el.querySelector('.ctl-knob');
    const timeEl = el.querySelector('.ctl-time');
    const stageEl = el.querySelector('.stage');
    const playBtn = el.querySelector('.ctl-play');
    this.stage = new Stage(el.querySelector('.stage-mount'), c, {
      onStep: (i, st) => {
        stepsEl.querySelectorAll('li').forEach((li, k) => { li.classList.toggle('is-on', k === i); li.classList.toggle('is-done', k < i); });
        caption.querySelector('.sc-num').textContent = `${String(i + 1).padStart(2, '0')} / ${String(this.stage ? this.stage.steps.length : 0).padStart(2, '0')}`;
        const tx = caption.querySelector('.sc-text');
        gsap.killTweensOf(tx);
        gsap.fromTo(tx, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' });
        tx.textContent = st.text;
        const li = stepsEl.children[i];
        if (li) stepsEl.scrollTo({ left: li.offsetLeft - stepsEl.clientWidth / 2 + li.offsetWidth / 2, behavior: 'smooth' });
      },
      onTime: (t, d) => {
        const p = d ? t / d : 0;
        fill.style.transform = `scaleX(${p})`;
        knob.style.left = `${p * 100}%`;
        timeEl.textContent = `${fmtTime(t)} / ${fmtTime(d)}`;
        const playing = this.stage && this.stage.tl.isActive();
        playBtn.classList.toggle('is-playing', !!playing);
        stageEl.classList.toggle('is-done', p >= 0.999);
      },
    });
    const S = this.stage;
    stepsEl.innerHTML = S.steps.map((s, i) => `<li><button type="button" data-step="${i}" data-hover><span class="st-n">${String(i + 1).padStart(2, '0')}</span><span class="st-t">${s.title}</span></button></li>`).join('');
    el.querySelector('.ctl-marks').innerHTML = S.steps.map((s) => `<i style="left:${(s.t0 / S.duration) * 100}%"></i>`).join('');
    // başlamadan önce tezgâhın hazır hâlini göster
    S.seek(S.steps[0].t1 - 0.01);
    S.onStep(0, S.steps[0]);
    S.onTime(0, S.duration);

    const start = () => {
      if (!stageEl.classList.contains('is-started')) { stageEl.classList.add('is-started'); S.seek(0); }
      S.play();
    };
    el.querySelector('.stage-bigplay').addEventListener('click', start);
    playBtn.addEventListener('click', () => { if (!stageEl.classList.contains('is-started')) start(); else S.toggle(); });
    el.querySelector('[data-replay]').addEventListener('click', () => { S.seek(0); S.play(); });
    stepsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; stageEl.classList.add('is-started'); S.goStep(+b.dataset.step); });
    const speedBtn = el.querySelector('.ctl-speed');
    const speeds = [1, 1.5, 2, 0.5];
    let si = 0;
    speedBtn.addEventListener('click', () => { si = (si + 1) % speeds.length; S.speed(speeds[si]); speedBtn.textContent = `${speeds[si]}×`.replace('0.5', '½'); });
    const fullBtn = el.querySelector('.ctl-full');
    const player = el.querySelector('.player');
    if (!(player.requestFullscreen || player.webkitRequestFullscreen)) fullBtn.hidden = true;
    fullBtn.addEventListener('click', () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (player.requestFullscreen || player.webkitRequestFullscreen).call(player);
    });
    const sndBtn = el.querySelector('.ctl-sound');
    sndBtn.addEventListener('click', () => { setSound(!sound.on); this.ctx.syncSound(); });
    this._syncSound = () => { sndBtn.classList.toggle('is-on', sound.on); sndBtn.textContent = sound.on ? t('Ses açık', 'Sound on') : t('Ses kapalı', 'Sound off'); };

    // ilerleme çubuğunda sarma
    const bar = el.querySelector('.ctl-bar');
    let scrub = null;
    const seekAt = (e) => {
      const r = bar.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      S.seek(p * S.duration, scrub && scrub.wasPlaying);
    };
    bar.addEventListener('pointerdown', (e) => {
      stageEl.classList.add('is-started');
      scrub = { wasPlaying: S.tl.isActive() };
      S.pause();
      bar.setPointerCapture(e.pointerId);
      seekAt(e);
    });
    bar.addEventListener('pointermove', (e) => { if (scrub) { S.seek((() => { const r = bar.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * S.duration; })()); } });
    bar.addEventListener('pointerup', () => { if (scrub && scrub.wasPlaying) S.play(); scrub = null; });

    // görünürlük: otomatik oynat
    this.io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        this.stageVisible = en.isIntersecting;
        S.setVisible(en.isIntersecting);
        if (en.isIntersecting && en.intersectionRatio > 0.55 && !this.autoplayed) {
          this.autoplayed = true;
          start();
        }
        if (!en.isIntersecting && S.tl.isActive()) { this.pausedByScroll = true; S.pause(); }
        if (en.isIntersecting && this.pausedByScroll) { this.pausedByScroll = false; S.play(); }
      });
    }, { threshold: [0, 0.55] });
    this.io.observe(stageEl);

    // birim seçici
    el.querySelectorAll('[data-unit]').forEach((b) => b.addEventListener('click', () => {
      this.unit = b.dataset.unit;
      localStorage.setItem('sip-unit', this.unit);
      el.querySelectorAll('[data-unit]').forEach((x) => x.classList.toggle('is-on', x === b));
      el.querySelectorAll('.ing-amt').forEach((a) => {
        const g = c.ingredients.find((x) => x.id === a.dataset.ing);
        gsap.fromTo(a, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 });
        a.textContent = formatAmount(g, this.unit);
      });
    }));

    el.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => {
      const t = el.querySelector('#' + b.dataset.jump);
      this.ctx.lenis.scrollTo(t, { offset: b.dataset.jump === 'bar' ? -20 : 0, duration: 1.6 });
    }));

    // GL kararma: kaydırdıkça sahne geri çekilir
    const gl = this.ctx.world;
    this.triggers.push(ScrollTrigger.create({
      trigger: el.querySelector('.d-hero'), start: 'top top', end: 'bottom top', scrub: true,
      onUpdate: (self) => { gl.dim = self.progress * 0.62; gl.zoom = 1 + self.progress * 0.08; },
    }));
    this.triggers.push(ScrollTrigger.create({
      trigger: el.querySelector('.d-bar'), start: 'top bottom', end: 'top 30%', scrub: true,
      onUpdate: (self) => { gl.dim = 0.62 + self.progress * 0.26; },
    }));
    // hikâye bölümleri
    el.querySelectorAll('.chapter').forEach((ch) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ch, start: 'top 78%', toggleActions: 'play none none reverse' } });
      tl.from(ch.querySelectorAll('.chapter-body > *'), { y: 30, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.07 }, 0.1);
      const frame = ch.querySelector('.ci-frame');
      tl.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.4, ease: 'expo.inOut' }, 0);
      this.triggers.push(tl.scrollTrigger);
      const img = frame.querySelector('img');
      if (img) {
        const p = gsap.fromTo(img, { yPercent: -8, scale: 1.15 }, { yPercent: 8, scale: 1.05, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } });
        this.triggers.push(p.scrollTrigger);
      }
    });
    const line = gsap.fromTo(el.querySelector('.ch-line i'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el.querySelector('.chapters'), start: 'top 70%', end: 'bottom 70%', scrub: true } });
    this.triggers.push(line.scrollTrigger);
    el.querySelectorAll('.d-sec-head').forEach((h) => {
      const t = gsap.from(h.children, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 82%' } });
      this.triggers.push(t.scrollTrigger);
    });
    const r = gsap.from(el.querySelectorAll('.recipe > *'), { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: el.querySelector('.recipe'), start: 'top 80%' } });
    this.triggers.push(r.scrollTrigger);
    const nx = gsap.from(el.querySelector('.next-card'), { clipPath: 'inset(12% 8% 12% 8% round 28px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el.querySelector('.d-next'), start: 'top 85%' } });
    this.triggers.push(nx.scrollTrigger);
    ScrollTrigger.refresh();
  }

  syncSound() { this._syncSound && this._syncSound(); }

  intro() {
    const el = this.el;
    const tl = gsap.timeline();
    tl.from(el.querySelector('.d-meta'), { y: 20, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.15)
      .from(el.querySelectorAll('.d-title .ch'), { yPercent: 120, rotate: 10, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.035 }, 0.2)
      .from(el.querySelectorAll('.d-tag, .d-intro, .d-facts, .d-cta'), { y: 28, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.55)
      .from(el.querySelectorAll('.d-back, .d-sib'), { opacity: 0, duration: 0.8 }, 0.8);
    return tl;
  }

  destroy() {
    this.triggers.forEach((t) => t && t.kill());
    this.triggers = [];
    this.io && this.io.disconnect();
    this.stage && this.stage.destroy();
    this.el.innerHTML = '';
  }
}

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cocktails, bySlug, routes } from './data/cocktails.js';
import { Globe } from './globe.js';
import { splitChars, strengthDots, titleFit } from './util.js';

gsap.registerPlugin(ScrollTrigger);

const pad = (n) => String(n).padStart(2, '0');

export class Home {
  constructor(el, ctx) {
    this.el = el;
    this.ctx = ctx; // { world, particles, go, lenis }
    this.route = 'day';
    this.idx = -1;
    this.render();
  }

  get order() { return routes[this.route].map((s) => bySlug[s]); }

  render() {
    const byYear = [...cocktails].sort((a, b) => a.year - b.year);
    this.el.innerHTML = `
    <section class="hero" id="top">
      <div class="hero-glow"></div>
      <div class="hero-text">
        <p class="eyebrow"><span class="eyebrow-line"></span>Kokteyllerin görsel atlası · 1586 — 1988</p>
        <h1 class="hero-title"><span class="ht-line"><span>Bir kadehte</span></span><span class="ht-line"><span><em>dünya</em> turu.</span></span></h1>
        <p class="hero-sub">On iki efsane kokteyl, on iki dünya, beş yüz yıllık hikâye. Her tarifi bir barmenin ellerinden, shot shot izle.</p>
        <div class="hero-cta">
          <a class="btn btn-gold" href="#/" data-goto="worlds" data-hover><span>Yolculuğa başla</span><i>↓</i></a>
          <button class="btn btn-ghost" type="button" data-random data-hover><span>Rastgele bir dünya</span><i>✦</i></button>
        </div>
        <dl class="hero-stats">
          <div><dt>12</dt><dd>efsane tarif</dd></div>
          <div><dt>11</dt><dd>şehir</dd></div>
          <div><dt>402</dt><dd>yıllık zaman çizgisi</dd></div>
        </dl>
      </div>
      <div class="hero-globe" data-cursor="Sürükle">
        <div class="hero-aurora"></div>
        <canvas class="globe-canvas"></canvas>
        <div class="globe-card" hidden><img alt="" /><div><b></b><span></span></div></div>
        <p class="globe-hint">Küreyi sürükle · bir şehre dokun</p>
      </div>
      <a class="hero-scroll" href="#/" data-goto="worlds" data-hover><span>Kaydır</span><i></i></a>
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee-track">${[...cocktails, ...cocktails].map((c) => `<span>${c.name}</span><b>✦</b>`).join('')}</div></div>

    <section class="worlds" id="worlds" style="height:${cocktails.length * 100 + 40}vh">
      <div class="worlds-sticky">
        <div class="worlds-shade"></div>
        <div class="worlds-panels"></div>
        <nav class="worlds-nav" aria-label="Dünyalar"></nav>
        <div class="worlds-count"><span class="wc-cur">01</span><span class="wc-sep"></span><span class="wc-tot">${pad(cocktails.length)}</span></div>
        <div class="worlds-route"></div>
      </div>
    </section>

    <section class="timeline" id="timeline">
      <div class="tl-head">
        <p class="eyebrow"><span class="eyebrow-line"></span>402 yıl, 12 durak</p>
        <h2 class="section-title">Zamanın <em>kadehleri</em></h2>
        <p class="section-sub">Bir korsan efsanesinden Manhattan’ın pembe saatine. Kaydırdıkça yüzyıllar akar.</p>
      </div>
      <div class="tl-viewport">
        <div class="tl-track">
          <div class="tl-line"><i></i></div>
          ${byYear.map((c, i) => `
            <a class="tl-card ${i % 2 ? 'is-low' : ''}" href="#/k/${c.slug}" style="--a:${c.palette.a};--b:${c.palette.b}" data-hover data-cursor="Gir">
              <span class="tl-year">${c.year}</span>
              <span class="tl-dot"></span>
              <span class="tl-img"><img src="/img/thumbs/${c.slug}.jpg" alt="${c.name}" loading="lazy" /></span>
              <span class="tl-name">${c.name}</span>
              <span class="tl-city">${c.city}, ${c.country}</span>
            </a>`).join('')}
        </div>
      </div>
    </section>

    <section class="guide" id="guide">
      <div class="guide-head">
        <p class="eyebrow"><span class="eyebrow-line"></span>Barmen sözlüğü</p>
        <h2 class="section-title">Ölçü & <em>teknik</em></h2>
        <p class="section-sub">Bar Sahnesi’ndeki her hareketin bir adı ve bir ölçüsü var.</p>
      </div>
      <div class="guide-units">
        ${[
          ['1 shot', '30 ml', 'Bir jigger dolusu. “2 shot cin” = 60 ml.', 1],
          ['½ shot', '15 ml', 'Jigger’ın yarı çizgisi; şurup ve narenciye için.', 0.5],
          ['1 bar kaşığı', '5 ml', 'Uzun, burgulu kaşığın bir ölçüsü.', 0.17],
          ['1 damla', '≈ 1 ml', 'Bitter şişesinden tek, kararlı bir silkeleme.', 0.05],
        ].map(([t, ml, d, f]) => `
          <div class="unit" style="--f:${f}">
            <svg viewBox="0 0 80 100" class="unit-jig"><path d="M14 8h52L48 58H32z" class="uj-cup"/><clipPath id="uj${t.length}${ml.length}"><path d="M16 10h48L47 56H33z"/></clipPath><rect class="uj-liq" clip-path="url(#uj${t.length}${ml.length})" x="10" y="${56 - 46 * f}" width="60" height="${46 * f}"/><path d="M32 58h16l10 34H22z" class="uj-cup"/><path d="M12 8h56M30 58h20M20 92h40" class="uj-gold"/></svg>
            <b>${t}</b><span>${ml}</span><p>${d}</p>
          </div>`).join('')}
      </div>
      <div class="guide-tech">
        ${[
          ['shake', 'Çalkala', 'Narenciye, krema veya yumurta varsa: buzla sertçe. Havalandırır, köpürtür.'],
          ['stir', 'Karıştır', 'Sadece içkilerden oluşan kokteyller: berrak, ipeksi ve soğuk.'],
          ['build', 'İnşa et', 'Doğrudan servis bardağında, katman katman.'],
          ['muddle', 'Ez', 'Nane ya da şekeri bastırarak aromayı serbest bırak.'],
          ['blend', 'Blender', 'Kırık buzla pürüzsüz, kremsi ve donmuş.'],
        ].map(([k, t, d]) => `<div class="tech tech-${k}"><div class="tech-ico">${techIcon(k)}</div><b>${t}</b><p>${d}</p></div>`).join('')}
      </div>
    </section>

    <footer class="footer">
      <div class="footer-big" aria-hidden="true">Sip <em>Atlas</em></div>
      <div class="footer-row">
        <p>Görseller Codex ile üretildi · Tüm animasyonlar gerçek zamanlı çiziliyor.</p>
        <p>Sorumlulukla tadını çıkar · 18+</p>
        <a href="#/" data-goto="top" data-hover>Başa dön ↑</a>
      </div>
    </footer>`;

    this.panelsEl = this.el.querySelector('.worlds-panels');
    this.navEl = this.el.querySelector('.worlds-nav');
    this.renderWorlds();
    this.bind();
  }

  renderWorlds() {
    const list = this.order;
    this.panelsEl.innerHTML = list.map((c, i) => `
      <article class="wp" data-i="${i}" style="--a:${c.palette.a};--b:${c.palette.b};--c:${c.palette.c}">
        <p class="wp-meta"><span>${c.city}, ${c.country}</span><i></i><span>${c.year}</span></p>
        <h2 class="wp-title" style="${titleFit(c.name)}">${splitChars(c.name)}</h2>
        <p class="wp-tag">${c.tagline}</p>
        <p class="wp-world">${c.world}</p>
        <dl class="wp-facts">
          <div><dt>Yöntem</dt><dd>${c.method}</dd></div>
          <div><dt>Bardak</dt><dd>${c.glassName}</dd></div>
          <div><dt>Sertlik</dt><dd>${strengthDots(c.strength)}</dd></div>
        </dl>
        <a class="btn btn-gold wp-cta" href="#/k/${c.slug}" data-hover><span>Bu dünyaya gir</span><i>→</i></a>
      </article>`).join('');
    this.navEl.innerHTML = list.map((c, i) => `<button type="button" data-i="${i}" style="--a:${c.palette.a}" data-hover><span>${c.name}</span><i></i></button>`).join('');
    this.el.querySelector('.worlds-route').innerHTML = this.route === 'day'
      ? '<span>Gündüz rotası</span> güneşten gece yarısına'
      : '<span>Gece rotası</span> şömineden gün doğumuna';
    this.idx = -1;
    gsap.set(this.panelsEl.querySelectorAll('.wp'), { autoAlpha: 0 });
  }

  bind() {
    const el = this.el;
    // küre
    const gc = el.querySelector('.globe-canvas');
    const card = el.querySelector('.globe-card');
    this.globe = new Globe(gc, cocktails, {
      onPick: (c) => this.ctx.go(`#/k/${c.slug}`),
      onHover: (c) => {
        if (!c) { card.hidden = true; return; }
        card.hidden = false;
        card.querySelector('img').src = `/img/thumbs/${c.slug}.jpg`;
        card.querySelector('b').textContent = c.name;
        card.querySelector('span').textContent = `${c.city} · ${c.year}`;
        card.style.setProperty('--a', c.palette.a);
      },
    });
    this.globe.visible = true;
    this._resize = () => this.globe.resize();
    window.addEventListener('resize', this._resize);

    el.querySelector('[data-random]').addEventListener('click', () => {
      const c = cocktails[Math.floor(Math.random() * cocktails.length)];
      this.ctx.go(`#/k/${c.slug}`);
    });
    this.navEl.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      this.scrollToWorld(+b.dataset.i);
    });
  }

  scrollToWorld(i) {
    const st = this.worldsST;
    if (!st) return;
    const y = st.start + ((i + 0.5) / this.order.length) * (st.end - st.start);
    this.ctx.lenis.scrollTo(y, { duration: 1.4 });
  }

  // ScrollTrigger'lar (görünür olduğunda kurulur)
  mount() {
    const el = this.el;
    this.triggers = [];
    const worlds = el.querySelector('#worlds');
    this.worldsST = ScrollTrigger.create({
      trigger: worlds,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const n = this.order.length;
        const i = Math.min(n - 1, Math.floor(self.progress * n));
        if (i !== this.idx) this.setWorld(i);
      },
      onToggle: (self) => this.ctx.setGL(self.isActive || (self.progress > 0 && self.progress < 1)),
    });
    this.triggers.push(this.worldsST);
    this.triggers.push(ScrollTrigger.create({
      trigger: worlds, start: 'top 85%', end: 'bottom 15%',
      onToggle: (self) => {
        this.ctx.setGL(self.isActive);
        if (self.isActive && this.idx < 0) this.setWorld(0);
        if (!self.isActive) this.ctx.particles.set(null);
        else if (this.idx >= 0) { const c = this.order[this.idx]; this.ctx.particles.set(c.particles, c.palette); }
      },
    }));
    // küre görünürlüğü
    this.triggers.push(ScrollTrigger.create({
      trigger: el.querySelector('.hero'), start: 'top bottom', end: 'bottom top',
      onToggle: (self) => { this.globe.visible = self.isActive; },
    }));
    // zaman çizelgesi: yatay kaydırma
    const vp = el.querySelector('.tl-viewport');
    const track = el.querySelector('.tl-track');
    const tw = gsap.to(track, {
      x: () => -(track.scrollWidth - vp.clientWidth + 80),
      ease: 'none',
      scrollTrigger: {
        trigger: el.querySelector('.timeline'), start: 'top top', end: () => `+=${track.scrollWidth}`, pin: true, scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: (self) => el.querySelector('.tl-line i').style.transform = `scaleX(${self.progress})`,
      },
    });
    this.triggers.push(tw.scrollTrigger);
    el.querySelectorAll('.tl-card').forEach((card) => {
      const t = gsap.from(card, { opacity: 0, y: card.classList.contains('is-low') ? 60 : -60, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: card, containerAnimation: tw, start: 'left 92%', toggleActions: 'play none none reverse' } });
      this.triggers.push(t.scrollTrigger);
    });
    // rehber
    el.querySelectorAll('.unit, .tech').forEach((u, i) => {
      const t = gsap.from(u, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', delay: (i % 5) * 0.06, scrollTrigger: { trigger: u, start: 'top 88%' } });
      this.triggers.push(t.scrollTrigger);
    });
    el.querySelectorAll('.unit').forEach((u) => {
      const liq = u.querySelector('.uj-liq');
      const f = +getComputedStyle(u).getPropertyValue('--f');
      const t = gsap.fromTo(liq, { attr: { y: 56, height: 0 } }, { attr: { y: 56 - 46 * f, height: 46 * f }, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: u, start: 'top 80%' } });
      this.triggers.push(t.scrollTrigger);
    });
    const fb = gsap.from(el.querySelector('.footer-big'), { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el.querySelector('.footer'), start: 'top 85%' } });
    this.triggers.push(fb.scrollTrigger);
    ScrollTrigger.refresh();
  }

  unmount() {
    (this.triggers || []).forEach((t) => t && t.kill());
    this.triggers = [];
    this.worldsST = null;
  }

  heroIn() {
    const el = this.el;
    const tl = gsap.timeline();
    tl.from(el.querySelectorAll('.ht-line > span'), { yPercent: 110, rotate: 3, duration: 1.4, ease: 'expo.out', stagger: 0.12 }, 0.1)
      .from(el.querySelectorAll('.hero .eyebrow, .hero-sub, .hero-cta, .hero-stats'), { y: 24, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08 }, 0.35)
      .from(el.querySelector('.hero-globe'), { scale: 0.7, opacity: 0, rotate: -12, duration: 2, ease: 'expo.out' }, 0)
      .from(el.querySelector('.hero-scroll'), { opacity: 0, y: 20, duration: 0.8 }, 1.1)
      .from(el.querySelector('.marquee'), { opacity: 0, duration: 1 }, 1);
    return tl;
  }

  setWorld(i) {
    const list = this.order;
    const c = list[i];
    const prev = this.idx;
    this.idx = i;
    const panels = this.panelsEl.querySelectorAll('.wp');
    const old = panels[prev];
    const cur = panels[i];
    const dir = prev < 0 || i > prev ? 1 : -1;
    if (old) {
      gsap.killTweensOf(old.querySelectorAll('*'));
      gsap.to(old, { autoAlpha: 0, y: -40 * dir, duration: 0.5, ease: 'power2.in' });
    }
    gsap.killTweensOf(cur);
    gsap.set(cur, { autoAlpha: 1, y: 0 });
    const chars = cur.querySelectorAll('.ch');
    const tl = gsap.timeline();
    tl.fromTo(cur.querySelector('.wp-meta'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.15)
      .fromTo(chars, { yPercent: 115 * dir, rotate: 8 * dir, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.03 }, 0.2)
      .fromTo(cur.querySelectorAll('.wp-tag, .wp-world, .wp-facts, .wp-cta'), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.07 }, 0.45);
    this.navEl.querySelectorAll('button').forEach((b, k) => b.classList.toggle('is-on', k === i));
    this.el.querySelector('.wc-cur').textContent = pad(i + 1);
    this.ctx.setWorld(c);
  }

  setRoute(route) {
    if (route === this.route) return;
    this.route = route;
    this.renderWorlds();
    if (this.worldsST && this.worldsST.isActive) {
      const n = this.order.length;
      this.setWorld(Math.min(n - 1, Math.floor(this.worldsST.progress * n)));
    }
  }

  destroy() {
    this.unmount();
    this.globe && this.globe.destroy();
    window.removeEventListener('resize', this._resize);
  }
}

function techIcon(k) {
  switch (k) {
    case 'shake': return '<svg viewBox="0 0 64 64"><g class="ti-shake"><path d="M22 58h20l4-36H18z" class="ti-fill"/><path d="M20 22h24l-2-12H22z" class="ti-metal"/><path d="M26 10h12V5H26z" class="ti-metal"/></g></svg>';
    case 'stir': return '<svg viewBox="0 0 64 64"><path d="M14 58h36l3-36H11z" class="ti-fill"/><g class="ti-stir"><path d="M32 4v46" class="ti-spoon"/><ellipse cx="32" cy="51" rx="3" ry="4" class="ti-metal"/></g></svg>';
    case 'build': return '<svg viewBox="0 0 64 64"><path d="M18 60h28l2-48H16z" class="ti-glass"/><rect x="18" y="44" width="28" height="15" class="ti-l1"/><rect x="18" y="32" width="28" height="12" class="ti-l2"/><rect x="18" y="22" width="28" height="10" class="ti-l3"/></svg>';
    case 'muddle': return '<svg viewBox="0 0 64 64"><path d="M14 60h36l2-30H12z" class="ti-fill"/><g class="ti-muddle"><rect x="27" y="2" width="10" height="50" rx="4" class="ti-wood"/></g><path d="M20 56c4-4 8-4 12 0s8 4 12 0" class="ti-leaf"/></svg>';
    case 'blend': return '<svg viewBox="0 0 64 64"><path d="M20 50h24l6-42H14z" class="ti-glass"/><g class="ti-blend"><path d="M24 42c4-10 12-10 16 0" class="ti-swirl"/><path d="M22 32c6-8 14-8 20 0" class="ti-swirl"/></g><path d="M16 50h32l4 12H12z" class="ti-base"/></svg>';
  }
  return '';
}

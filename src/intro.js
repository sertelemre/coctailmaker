// Açılış — yaş sorusu. Düğme, kristal bir bardak.
// Sağa çek (EVET): bardak döner, kamera kadehin içine dalar ve site rengin içinden belirir.
// Sola çek (HAYIR): bardak geri sekip nazik bir not gösterir.
import { gsap } from 'gsap';
import { sfx } from './audio.js';
import { t, isEN } from './i18n.js';

export function runIntro({ onProgress, onCovered }) {
  const root = document.getElementById('intro');
  const knob = root.querySelector('.knob');
  const track = root.querySelector('.track');
  const hand = root.querySelector('.intro-hand');
  const flood = document.getElementById('flood');
  const blobsG = flood.querySelector('.flood-blobs');
  const swirl = flood.querySelector('.flood-swirl');
  const labels = root.querySelectorAll('.toggle-label');
  let x = 0, max = 90, done = false, dragging = null;
  const q = root.querySelector('.intro-q');
  const hintEl = root.querySelector('.intro-hint');
  // index.html'deki erişilebilirlik etiketleri Türkçe; İngilizce sürümde çevir
  if (isEN) {
    root.setAttribute('aria-label', 'Opening');
    root.querySelector('.toggle')?.setAttribute('aria-label', 'Are you 18 or older?');
    knob.setAttribute('aria-label', 'Drag the glass');
  }
  labels[0].textContent = t('HAYIR', 'NO');
  labels[1].textContent = t('EVET', 'YES');
  q.innerHTML = t('Önce bir soru: <em>18 yaşından büyük müsün?</em>', 'First, a question: <em>are you 18 or older?</em>');
  hintEl.innerHTML = t('<span>←</span> hayır &nbsp;·&nbsp; bardağı sürükle &nbsp;·&nbsp; evet <span>→</span>', '<span>←</span> no &nbsp;·&nbsp; drag the glass &nbsp;·&nbsp; yes <span>→</span>');

  const setX = gsap.quickSetter(knob, 'x', 'px');
  const setR = gsap.quickSetter(knob, 'rotation', 'deg');
  const measure = () => { max = (track.clientWidth - knob.clientWidth) / 2 + 8; };
  measure();
  window.addEventListener('resize', measure);

  const render = () => {
    setX(x);
    setR(x * 1.25);
    const k = x / max;
    labels[0].style.opacity = 0.55 + Math.max(0, -k) * 0.45;
    labels[1].style.opacity = 0.55 + Math.max(0, k) * 0.45;
    knob.setAttribute('aria-valuenow', k.toFixed(2));
  };

  // giriş koreografisi
  const tlIn = gsap.timeline({ delay: 0.15 });
  tlIn.from('.intro-brand, .intro-load', { y: -20, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1 })
    .from('.intro-eyebrow', { y: 14, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.2)
    .from(track, { scale: 0.86, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.3)
    .from(labels, { x: (i) => (i ? 30 : -30), opacity: 0, duration: 1, ease: 'expo.out' }, 0.45)
    .from(knob, { y: -260, rotation: -200, opacity: 0, duration: 1.3, ease: 'bounce.out' }, 0.55)
    .from('.intro-q, .intro-hint, .intro-foot', { y: 16, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 0.9);

  // el ipucu
  let hint;
  const startHint = () => {
    const kr = knob.getBoundingClientRect();
    const hx = kr.left + kr.width * 0.62, hy = kr.top + kr.height * 0.72;
    gsap.set(hand, { x: innerWidth * 0.75, y: innerHeight * 0.95, opacity: 0, scale: 1 });
    const proxy = { v: 0 };
    hint = gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 0.6 });
    hint.to(hand, { opacity: 1, duration: 0.3 })
      .to(hand, { x: hx, y: hy, duration: 1, ease: 'power3.inOut' }, 0)
      .to(hand, { scale: 0.86, duration: 0.15 })
      .to(proxy, { v: -0.42, duration: 0.7, ease: 'power2.inOut', onUpdate: () => { if (!dragging) { x = proxy.v * max; render(); gsap.set(hand, { x: hx + x }); } } })
      .to(proxy, { v: 0.32, duration: 0.8, ease: 'power2.inOut', onUpdate: () => { if (!dragging) { x = proxy.v * max; render(); gsap.set(hand, { x: hx + x }); } } })
      .to(proxy, { v: 0, duration: 0.6, ease: 'back.out(2)', onUpdate: () => { if (!dragging) { x = proxy.v * max; render(); gsap.set(hand, { x: hx + x }); } } })
      .to(hand, { scale: 1, duration: 0.15 })
      .to(hand, { x: innerWidth * 0.8, y: innerHeight * 1.05, opacity: 0, duration: 0.9, ease: 'power2.in' });
  };
  tlIn.call(startHint, null, 1.8);
  const stopHint = () => { if (hint) { hint.kill(); hint = null; gsap.to(hand, { opacity: 0, duration: 0.2 }); } };

  // sürükleme
  knob.addEventListener('pointerdown', (e) => {
    if (done) return;
    stopHint();
    measure();
    dragging = { x0: e.clientX, start: x };
    knob.setPointerCapture(e.pointerId);
    knob.classList.add('is-grab');
    gsap.killTweensOf(knob);
  });
  knob.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const raw = dragging.start + (e.clientX - dragging.x0);
    x = Math.max(-max, Math.min(max, raw));
    render();
  });
  const release = () => {
    if (!dragging) return;
    dragging = null;
    knob.classList.remove('is-grab');
    if (x < -max * 0.42) commit('no');
    else if (x > max * 0.42) commit('yes');
    else {
      const p = { v: x };
      gsap.to(p, { v: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)', onUpdate: () => { x = p.v; render(); } });
    }
  };
  knob.addEventListener('pointerup', release);
  knob.addEventListener('pointercancel', release);
  knob.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') commit('no');
    if (e.key === 'ArrowRight') commit('yes');
  });
  labels.forEach((b) => b.addEventListener('click', () => { stopHint(); commit(b.dataset.side); }));

  let resolveFn;
  const promise = new Promise((r) => (resolveFn = r));

  function commit(side) {
    if (done) return;
    stopHint();
    if (side !== 'yes') return refuse();
    done = true;
    localStorage.setItem('sip-age', '1');
    root.classList.add('is-chosen');
    const p = { v: x };
    const tl = gsap.timeline();
    tl.to(p, { v: max, duration: 0.38, ease: 'power3.out', onUpdate: () => { x = p.v; render(); } });
    tl.to(labels[1], { scale: 1.12, color: '#9a5a12', duration: 0.3 }, 0.2);
    // sakin bir karıştırma, sonra kadehe dalış
    tl.call(() => sfx.stir(0.9));
    tl.to(knob, { rotation: '+=220', duration: 0.95, ease: 'power2.inOut' });
    tl.call(() => dive());
    tl.call(() => resolveFn('yes'), null, '+=1.2');
  }

  function refuse() {
    const p = { v: x };
    const tl = gsap.timeline();
    tl.to(p, { v: -max, duration: 0.35, ease: 'power3.out', onUpdate: () => { x = p.v; render(); } });
    tl.to(knob, { keyframes: { x: [-max - 6, -max + 6, -max - 4, -max + 3, -max] }, duration: 0.4 });
    tl.call(() => { q.innerHTML = t('O zaman kadehler biraz beklesin. <em>Sip Atlas 18 yaş ve üzeri içindir.</em>', 'Then the glasses will have to wait. <em>Sip Atlas is for those aged 18 and over.</em>'); });
    tl.to(p, { v: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)', onUpdate: () => { x = p.v; render(); } }, '+=0.6');
  }

  // Kadehe dalış: bardak yaklaşır, bulanıklaşır ve kokteylin rengine erir
  function dive() {
    const r = knob.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const big = Math.hypot(innerWidth, innerHeight) * 2.4;
    const tone = ['#c0601c', '#6b2a08', '#1e0a03'];
    flood.style.display = 'block';
    flood.style.opacity = '1';
    gsap.set(swirl, {
      display: 'block', left: cx, top: cy, width: r.width, height: r.height, xPercent: -50, yPercent: -50, opacity: 0, scale: 1, rotation: 0,
      background: `radial-gradient(circle at 46% 42%, ${tone[0]} 0%, ${tone[1]} 45%, ${tone[2]} 100%)`, filter: 'blur(0px)',
    });
    const others = root.querySelectorAll('.intro-top, .intro-eyebrow, .toggle-label, .track-hole, .intro-q, .intro-hint, .intro-foot');
    const zoom = big / r.width;
    const tl = gsap.timeline({ onComplete: covered });
    tl.call(() => sfx.whoosh());
    tl.to(others, { opacity: 0, filter: 'blur(6px)', duration: 0.55, ease: 'power2.in' }, 0)
      .to(track, { boxShadow: 'none', background: 'transparent', duration: 0.5 }, 0)
      .to(knob, { scale: zoom * 0.35, duration: 1.25, ease: 'power3.in', transformOrigin: '50% 50%' }, 0.05)
      .to(knob.querySelector('.knob-glass'), { filter: 'blur(10px) saturate(1.4)', duration: 1.1, ease: 'power2.in' }, 0.2)
      .to(knob.querySelector('.knob-shadow'), { opacity: 0, duration: 0.3 }, 0)
      .to(swirl, { opacity: 1, width: big, height: big, duration: 1.1, ease: 'power3.in' }, 0.35)
      .to(document.getElementById('gl'), { filter: 'blur(8px) saturate(0.6) brightness(0.8)', duration: 1.1, ease: 'power2.in' }, 0);
  }

  function covered() {
    root.style.display = 'none';
    gsap.set(document.getElementById('gl'), { clearProps: 'filter' });
    onCovered && onCovered();
    // renk yavaşça çözülür; site rengin içinden belirir
    gsap.fromTo(swirl, { scale: 1, filter: 'blur(0px)' }, { scale: 1.25, filter: 'blur(30px)', duration: 1.4, ease: 'power2.out' });
    gsap.fromTo(flood, { opacity: 1 }, {
      opacity: 0, duration: 1.3, ease: 'power2.inOut', delay: 0.15,
      onComplete: () => { flood.style.display = 'none'; swirl.style.display = 'none'; blobsG.innerHTML = ''; },
    });
  }

  return { promise, setProgress: (p) => onProgress && onProgress(p) };
}

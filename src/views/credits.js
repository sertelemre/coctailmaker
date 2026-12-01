// Görsel kaynakları: Wikimedia Commons'tan alınan serbest lisanslı fotoğraf ve arşiv görselleri.
import { gsap } from 'gsap';
import { allCredits, bySlug } from '../data/all.js';
import { t, P } from '../i18n.js';

const esc = (x) => String(x || '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);

export class CreditsView {
  constructor(el) {
    this.el = el;
    const items = Object.entries(allCredits()).map(([path, cr]) => {
      const m = path.match(/^(photos|archive)\/(.+?)(?:-(\d+))?$/);
      const slug = m ? (m[1] === 'archive' ? m[2] : m[2]) : '';
      const c = bySlug[slug];
      const what = m && m[1] === 'archive'
        ? `${c ? c.name : slug} · ${t('hikâye', 'story')} ${m[3]}${cr.date ? ` · ${esc(cr.date)}` : ''}`
        : `${c ? c.name : slug} · ${t('kokteyl fotoğrafı', 'cocktail photo')}`;
      const cap = t(cr.caption_tr, cr.caption_en);
      return `<figure>
        <a class="cg-img" href="${c ? P.detail(slug) : '#'}" style="background-image:url(/img/${path}.jpg)" data-hover aria-label="${esc(c ? c.name : slug)}"></a>
        <figcaption><b>${what}</b>${cap ? `${esc(cap)}<br>` : ''}<a class="credit" href="${esc(cr.page)}" target="_blank" rel="noopener">${esc(cr.author)} · ${esc(cr.license)}</a></figcaption>
      </figure>`;
    });
    el.innerHTML = `<section class="credits-page">
      <p class="eyebrow"><span class="eyebrow-line"></span>${t('Görsel kaynakları', 'Image credits')}</p>
      <h1>${t('Gerçek fotoğraflar, <em>gerçek arşivler</em>', 'Real photographs, <em>real archives</em>')}</h1>
      <p>${t(
        'Atlastaki sinematik sahneler, bar sahnesi nesneleri ve “canlandırma” etiketli hikâye görselleri yapay zekâ ile üretildi. Aşağıdaki fotoğraflar ve arşiv görselleri ise Wikimedia Commons’tan, kamu malı ya da Creative Commons lisanslarıyla kullanılıyor. Her birinin yazarı ve lisansı kaynak sayfasına bağlıdır.',
        'The cinematic scenes, the bar-scene props and story images labelled “illustration” were generated with AI. The photographs and archival images below come from Wikimedia Commons and are used under public-domain or Creative Commons licences; each links to its source page with author and licence.',
      )}</p>
      ${items.length ? `<div class="credits-grid">${items.join('')}</div>` : `<p>${t('Henüz harici görsel yok.', 'No external images yet.')}</p>`}
    </section>`;
  }
  mount() {}
  intro() { gsap.from(this.el.querySelectorAll('.credits-page > *, .credits-grid figure'), { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.025 }); }
  destroy() {}
}

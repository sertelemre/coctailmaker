export function splitChars(text) {
  return text
    .split(' ')
    .map((w) => `<span class="wd">${[...w].map((ch) => `<span class="ch">${ch}</span>`).join('')}</span>`)
    .join('<span class="sp"> </span>');
}

export function strengthDots(n, max = 5) {
  return `<span class="dots" aria-label="${n}/${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
}

export function fmtTime(s) {
  s = Math.max(0, s);
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

// En uzun kelimeye göre başlık boyutu (vw cinsinden üst sınır)
export function titleFit(name, desk = 54, mob = 86) {
  const L = Math.max(...name.split(' ').map((w) => w.length));
  return `--fit:${(desk / (L * 0.52)).toFixed(2)};--fitm:${(mob / (L * 0.52)).toFixed(2)}`;
}

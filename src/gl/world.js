// WorldGL — tam ekran sahne motoru.
// Her dünya bir fotoğraf + o dünyaya özel shader hareketi (su, ışık huzmesi,
// ateş titreşimi, ışıltı, yağmur, sıcak hava, rüzgâr). Dünyalar arası geçiş
// sıvı gibi akan bir gürültü maskesiyle yapılır.

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform vec2 uResA, uResB, uRes, uMouse, uFocusA, uFocusB;
uniform vec4 uFxA, uFxB;   // x: su, y: huzme, z: ateş, w: ışıltı
uniform vec4 uFx2A, uFx2B; // x: yağmur, y: sıcak hava, z: rüzgâr
uniform vec4 uWaterA, uWaterB; // su bölgesi (x0,y0,x1,y1) görsel uv
uniform float uMix, uTime, uDim, uZoom, uGrain, uSeedA, uSeedB;
uniform vec3 uAccent;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }

vec2 cover(vec2 uv, vec2 img, vec2 focus){
  float rs = uRes.x / uRes.y, ri = img.x / img.y;
  vec2 sc = rs > ri ? vec2(1., ri / rs) : vec2(rs / ri, 1.);
  vec2 c = clamp(focus, sc * .5, 1. - sc * .5);
  return (uv - .5) * sc + c;
}

vec2 rainDrops(vec2 uv, float t){
  vec2 a = vec2(uRes.x / uRes.y, 1.);
  vec2 st = uv * a * vec2(9., 2.2);
  st.y += t * .22;
  vec2 id = floor(st);
  vec2 gv = fract(st) - .5;
  float n = hash(id);
  float x = (n - .5) * .7;
  float y = -sin(t * .9 + n * 6.2831 + sin(t * .9 + n * 6.2831) * .5) * .38;
  vec2 dp = (gv - vec2(x, y)) / vec2(1., 2.2);
  float d = length(dp);
  float drop = smoothstep(.07, .035, d);
  float trail = smoothstep(.03, .0, abs(gv.x - x)) * smoothstep(-.05, .05, gv.y - y) * smoothstep(.5, y, gv.y) * .5;
  // sabit minik damlalar
  vec2 st2 = uv * a * 34.;
  vec2 id2 = floor(st2);
  vec2 g2 = fract(st2) - .5;
  float n2 = hash(id2 + 3.1);
  float small = smoothstep(.16, .06, length(g2 - (vec2(hash(id2), n2) - .5) * .6)) * step(.72, n2);
  return dp * drop * 1.6 + g2 * small * .025 + vec2(0., trail * .004);
}

vec3 world(sampler2D t, vec2 res, vec2 focus, vec4 fx, vec4 fx2, vec4 wr, float seed, vec2 uv0){
  vec2 uv = uv0;
  float z = uZoom * (1.04 + .025 * sin(uTime * .061 + seed));
  uv = (uv - .5) / z + .5;
  uv += vec2(sin(uTime * .043 + seed), cos(uTime * .037 + seed * 1.7)) * .006;
  float depth = 1. - uv.y;
  uv += uMouse * .014 * (.35 + depth);

  // yağmur camı
  if (fx2.x > 0.) uv += rainDrops(uv0, uTime) * fx2.x * .9;
  // sıcak hava dalgası (üst bölge)
  if (fx2.y > 0.) uv.x += sin(uv.y * 70. + uTime * 2.6) * .0016 * fx2.y * smoothstep(.45, .8, uv.y);
  // rüzgâr (palmiye gölgeleri)
  if (fx2.z > 0.) {
    vec2 w = vec2(fbm(uv * 2.2 + vec2(uTime * .22, 0.)), fbm(uv * 2.2 + vec2(0., uTime * .19) + 4.)) - .5;
    uv += w * .03 * fx2.z;
  }

  vec2 iuv = cover(uv, res, focus);
  // su yüzeyi kırılması
  float wm = 0.;
  if (fx.x > 0.) {
    wm = smoothstep(wr.x - .04, wr.x + .04, iuv.x) * (1. - smoothstep(wr.z - .06, wr.z + .02, iuv.x))
       * smoothstep(wr.y - .02, wr.y + .03, iuv.y) * (1. - smoothstep(wr.w - .03, wr.w + .01, iuv.y));
    float k = (wr.w - iuv.y) * 120. + 20.;
    iuv.x += sin(iuv.y * k * 3.2 + uTime * 1.6 + sin(iuv.x * 40. + uTime)) * .0018 * wm * fx.x;
    iuv.y += sin(iuv.x * 90. + uTime * 1.3) * .0009 * wm * fx.x;
  }

  vec3 col = texture2D(t, iuv).rgb;
  float lum = dot(col, vec3(.299, .587, .114));

  // su parıltıları
  if (fx.x > 0.) {
    float g = pow(noise(vec2(iuv.x * 260., iuv.y * 900. - uTime * 2.)), 16.) * smoothstep(.45, .85, lum);
    col += g * wm * fx.x * 2.6 * vec3(1., .95, .8);
  }
  // ışık huzmeleri
  if (fx.y > 0.) {
    vec2 o = vec2(-.15, 1.15);
    vec2 d = uv0 - o;
    float ang = atan(d.y, d.x);
    float r = length(d);
    float rays = fbm(vec2(ang * 9., uTime * .08)) * smoothstep(1.6, .2, r);
    rays = pow(rays, 2.2) * 1.6;
    col += rays * fx.y * .22 * vec3(1., .86, .6);
  }
  // ateş / meşale titreşimi
  if (fx.z > 0.) {
    float m = smoothstep(.55, .92, col.r) * smoothstep(.12, .45, col.r - col.b);
    float fl = noise(vec2(uTime * 7.5, iuv.y * 6.)) * .6 + noise(vec2(uTime * 13., iuv.x * 9.)) * .4;
    col *= 1. + fx.z * m * (fl - .45) * .55;
    col += fx.z * m * .05 * vec3(1., .45, .1) * sin(uTime * 3. + iuv.x * 20.);
  }
  // ışıltı / bokeh parlaması
  if (fx.w > 0.) {
    float tw = pow(noise(iuv * vec2(220., 160.) + uTime * 1.7), 10.) * smoothstep(.62, .95, lum);
    col += tw * fx.w * 3.2 * vec3(1., .92, .78);
  }
  return col;
}

void main(){
  vec2 uv = vUv;
  float n = fbm(uv * 2.6 + vec2(uTime * .05, -uTime * .04));
  float f = (1. - uv.y) * .32 + uv.x * .28 + n * .62;
  float prog = uMix * 1.5 - .24;
  float m = smoothstep(prog - .055, prog + .055, f); // 1 => A
  float edge = 1. - abs(m * 2. - 1.);
  vec2 disp = vec2(n - .5, .5 - n) * edge * .09;

  vec3 a = world(uA, uResA, uFocusA, uFxA, uFx2A, uWaterA, uSeedA, uv + disp * (1. - m));
  vec3 col = a;
  if (uMix > 0.001) {
    vec3 b = world(uB, uResB, uFocusB, uFxB, uFx2B, uWaterB, uSeedB, uv - disp * m);
    col = mix(b, a, m);
    col += uAccent * pow(edge, 3.) * .55;
  }

  // ton, vinyet, kararma, film greni
  col = pow(col, vec3(.97));
  col = mix(col, col * col * (3. - 2. * col), .18);
  float v = smoothstep(1.25, .35, length((uv - .5) * vec2(1.15, 1.)));
  col *= mix(.62, 1., v);
  col *= 1. - uDim;
  col += (hash(uv * uRes + fract(uTime) * 91.) - .5) * uGrain;
  gl_FragColor = vec4(col, 1.);
}`;

const FX_DEFAULT = { water: 0, rays: 0, fire: 0, sparkle: 0, rain: 0, heat: 0, wind: 0, waterRect: [0, 0, 0, 0], focus: [0.5, 0.5] };

export class WorldGL {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    this.gl = gl;
    this.ok = !!gl;
    this.tex = new Map();
    this.pending = new Map();
    this.mix = 0;
    this.dim = 0;
    this.zoom = 1;
    this.mouse = [0, 0];
    this.mouseT = [0, 0];
    this.accent = [1, 0.8, 0.4];
    this.time = Math.random() * 100;
    this.a = null;
    this.b = null;
    this.visible = true;
    if (!this.ok) return;
    this._init();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => {
      this.mouseT = [(e.clientX / innerWidth - 0.5) * 2, -(e.clientY / innerHeight - 0.5) * 2];
    });
    this._loop = this._loop.bind(this);
    requestAnimationFrame(this._loop);
  }

  _init() {
    const gl = this.gl;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    this.prog = prog;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    const names = ['uA', 'uB', 'uResA', 'uResB', 'uRes', 'uMouse', 'uFocusA', 'uFocusB', 'uFxA', 'uFxB', 'uFx2A', 'uFx2B', 'uWaterA', 'uWaterB', 'uMix', 'uTime', 'uDim', 'uZoom', 'uGrain', 'uSeedA', 'uSeedB', 'uAccent'];
    for (const n of names) this.u[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(this.u.uA, 0);
    gl.uniform1i(this.u.uB, 1);
    // 1x1 boş doku
    this.blank = this._makeTex(null);
  }

  _makeTex(img, preFlipped = false) {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !preFlipped);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([10, 7, 8]));
    return t;
  }

  load(key, url, fx = {}) {
    if (this.tex.has(key)) return Promise.resolve(this.tex.get(key));
    if (this.pending.has(key)) return this.pending.get(key);
    const make = (src, w, h, flipped) => {
      const entry = { key, tex: this.ok ? this._makeTex(src, flipped) : null, w, h, fx: { ...FX_DEFAULT, ...fx }, seed: Math.random() * 50 };
      this.tex.set(key, entry);
      return entry;
    };
    // Görseli ana iş parçacığını kilitlemeden çöz (createImageBitmap), olmazsa <img>
    const viaImg = () => new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = async () => {
        try { await img.decode(); } catch (e) { /* yoksay */ }
        resolve(make(img, img.naturalWidth, img.naturalHeight, false));
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
    const p = (window.createImageBitmap
      ? fetch(url).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: 'flipY' })).then((bmp) => make(bmp, bmp.width, bmp.height, true))
      : viaImg()
    ).catch(viaImg);
    this.pending.set(key, p);
    return p;
  }

  // Görsel yerine bir tuvalden doku (sahne görseli henüz üretilmemiş kokteyller için)
  loadCanvas(key, canvas, fx = {}) {
    if (this.tex.has(key)) return Promise.resolve(this.tex.get(key));
    const entry = { key, tex: this.ok ? this._makeTex(canvas, false) : null, w: canvas.width, h: canvas.height, fx: { ...FX_DEFAULT, ...fx }, seed: Math.random() * 50 };
    this.tex.set(key, entry);
    return Promise.resolve(entry);
  }

  // Anında göster (geçişsiz)
  set(key) {
    const e = this.tex.get(key);
    if (!e) return;
    this.a = e;
    this.b = null;
    this.mix = 0;
  }

  // Sıvı geçişle göster
  async show(key, { duration = 1.6, accent } = {}) {
    const e = this.tex.get(key) || (await this.pending.get(key));
    if (!e) return;
    if (accent) this.accent = accent;
    if (!this.a) { this.set(key); return; }
    if (this.a === e && !this.b) return;
    if (this.tween) this.tween.kill();
    if (this.b && this.mix > 0.5) this.a = this.b; // yarım kalan geçişi tamamla
    this.b = e;
    this.mix = 0;
    const gsap = window.gsap;
    this.tween = gsap.to(this, {
      mix: 1, duration, ease: 'power2.inOut',
      onComplete: () => { this.a = this.b; this.b = null; this.mix = 0; },
    });
    return this.tween;
  }

  resize() {
    if (!this.ok) return;
    const dpr = Math.min(window.devicePixelRatio || 1, innerWidth > 1600 ? 1.25 : 1.5);
    const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    this.canvas.width = w;
    this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);
  }

  _bindEntry(e, unit, sfx) {
    const gl = this.gl, u = this.u;
    gl.activeTexture(unit === 0 ? gl.TEXTURE0 : gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, e ? e.tex : this.blank);
    const fx = e ? e.fx : FX_DEFAULT;
    gl.uniform2f(u['uRes' + sfx], e ? e.w : 1, e ? e.h : 1);
    gl.uniform2f(u['uFocus' + sfx], fx.focus[0], fx.focus[1]);
    gl.uniform4f(u['uFx' + sfx], fx.water, fx.rays, fx.fire, fx.sparkle);
    gl.uniform4f(u['uFx2' + sfx], fx.rain, fx.heat, fx.wind, 0);
    gl.uniform4f(u['uWater' + sfx], ...fx.waterRect);
    gl.uniform1f(u['uSeed' + sfx], e ? e.seed : 0);
  }

  _loop(t) {
    requestAnimationFrame(this._loop);
    if (!this.ok || !this.visible || document.hidden) return;
    const dt = Math.min(0.05, (t - (this._last || t)) / 1000);
    this._last = t;
    this.time += dt;
    this.mouse[0] += (this.mouseT[0] - this.mouse[0]) * 0.04;
    this.mouse[1] += (this.mouseT[1] - this.mouse[1]) * 0.04;
    const gl = this.gl, u = this.u;
    this._bindEntry(this.a, 0, 'A');
    this._bindEntry(this.b, 1, 'B');
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.uMouse, this.mouse[0], this.mouse[1]);
    gl.uniform1f(u.uMix, this.b ? this.mix : 0);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform1f(u.uDim, this.dim);
    gl.uniform1f(u.uZoom, this.zoom);
    gl.uniform1f(u.uGrain, 0.035);
    gl.uniform3f(u.uAccent, ...this.accent);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
}

export function hexToRgb01(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
}

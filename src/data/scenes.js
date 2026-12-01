// Her dünyanın shader hareket ayarları. waterRect: görsel uv (alt-sol orijin).
// focus: dar (dikey) ekranlarda kadrajın merkezleneceği nokta (kokteyl sağda).
const F = [0.74, 0.5];

export const sceneFx = {
  'pina-colada': { water: 1, sparkle: 0.35, waterRect: [0.0, 0.2, 0.84, 0.46], focus: [0.84, 0.5] },
  mojito: { rays: 1, focus: F },
  daiquiri: { rays: 0.9, sparkle: 0.2, focus: F },
  'mai-tai': { water: 1, fire: 0.9, waterRect: [0.0, 0.0, 0.52, 0.5], focus: F },
  margarita: { heat: 0.9, rays: 0.35, focus: F },
  'aperol-spritz': { water: 1, sparkle: 0.3, waterRect: [0.0, 0.0, 0.42, 0.6], focus: [0.78, 0.5] },
  'french-75': { sparkle: 1, focus: F },
  cosmopolitan: { sparkle: 0.9, focus: F },
  'espresso-martini': { rain: 1, sparkle: 0.25, focus: F },
  negroni: { rays: 0.8, focus: F },
  martini: { sparkle: 1, focus: F },
  'old-fashioned': { fire: 1.1, focus: F },
  intro: { wind: 1, focus: [0.5, 0.5] },
};

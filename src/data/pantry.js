// "Elimdekiler": malzeme adlarını kanonik, gruplanmış bir bar envanterine çevirir.
import { cocktails } from './all.js';
import { t, isEN, lang } from '../i18n.js';

const n = (s) => String(s || '').toLocaleLowerCase('tr')
  .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`]/g, '');

export const GROUPS = [
  ['ana', t('Ana içkiler', 'Base spirits'), '🥃'],
  ['likor', t('Likörler', 'Liqueurs'), '🍸'],
  ['aperatif', t('Aperatif, vermut & bitter', 'Aperitifs, vermouth & bitters'), '🍷'],
  ['sarap', t('Şarap & köpüklü', 'Wine & sparkling'), '🥂'],
  ['meyvesuyu', t('Meyve suları & püreler', 'Juices & purées'), '🍋'],
  ['surup', t('Şuruplar & tatlandırıcılar', 'Syrups & sweeteners'), '🍯'],
  ['gazli', t('Gazlı içecekler', 'Sodas & mixers'), '🫧'],
  ['sut', t('Krema & yumurta', 'Cream & egg'), '🥚'],
  ['meyve', t('Taze meyveler', 'Fresh fruit'), '🍊'],
  ['ot', t('Otlar & baharatlar', 'Herbs & spices'), '🌿'],
  ['sebze', t('Sebzeler & soslar', 'Vegetables & sauces'), '🌶️'],
  ['diger', t('Kahve & diğer', 'Coffee & more'), '☕'],
];

// [kalıp, anahtar, Türkçe ad, grup, İngilizce ad] — ilk eşleşen kazanır.
// Kalıplar her zaman malzemenin Türkçe adına uygulanır (İngilizce sürümde all.js onu nameTr'de saklar);
// böylece anahtarlar iki dilde de aynı kalır, yalnızca görünen ad değişir.
const R = [
  [/hindistan cevizi/, 'hindistan-cevizi', 'Hindistan cevizi kreması', 'sut', 'Coconut cream'],
  [/old tom/, 'old-tom-cin', 'Old Tom cin', 'ana', 'Old Tom gin'],
  [/zencefil birasi|zencefilli bira|ginger beer/, 'ginger-beer', 'Ginger beer', 'gazli', 'Ginger beer'],
  [/ginger ale/, 'ginger-ale', 'Ginger ale', 'gazli', 'Ginger ale'],
  [/\bcin\b|london dry|\bgin\b/, 'cin', 'Cin', 'ana', 'Gin'],
  [/vanilyali votka/, 'vanilyali-votka', 'Vanilyalı votka', 'ana', 'Vanilla vodka'],
  [/narenciyeli votka|citron/, 'citron-votka', 'Narenciyeli votka', 'ana', 'Citrus vodka'],
  [/votka|vodka/, 'votka', 'Votka', 'ana', 'Vodka'],
  [/mezcal/, 'mezcal', 'Mezcal', 'ana', 'Mezcal'],
  [/tekila|tequila/, 'tekila', 'Tekila', 'ana', 'Tequila'],
  [/cachaca/, 'cachaca', 'Cachaça', 'ana', 'Cachaça'],
  [/pisco/, 'pisco', 'Pisco', 'ana', 'Pisco'],
  [/grappa/, 'grappa', 'Grappa', 'ana', 'Grappa'],
  [/calvados/, 'calvados', 'Calvados', 'ana', 'Calvados'],
  [/kayisi/, 'kayisi-likoru', 'Kayısı brendisi', 'likor', 'Apricot brandy'],
  [/seftali brendi/, 'seftali-brendisi', 'Şeftali brendisi', 'likor', 'Peach brandy'],
  [/seftali likor|schnapps/, 'seftali-likoru', 'Şeftali likörü', 'likor', 'Peach liqueur'],
  [/seftali pure/, 'seftali-puresi', 'Beyaz şeftali püresi', 'meyvesuyu', 'White peach purée'],
  [/kiraz likor|cherry brandy/, 'kiraz-likoru', 'Kiraz likörü', 'likor', 'Cherry liqueur'],
  [/konyak|brendi|cognac/, 'konyak', 'Konyak / brendi', 'ana', 'Cognac / brandy'],
  [/absent|pernod|anason/, 'absent', 'Absent / anason', 'ana', 'Absinthe / anise'],
  [/islay|lagavulin/, 'islay', 'Islay viskisi (füme)', 'ana', 'Islay whisky (smoky)'],
  [/iskoc|scotch/, 'iskoc', 'İskoç viskisi', 'ana', 'Scotch whisky'],
  [/irlanda/, 'irlanda', 'İrlanda viskisi', 'ana', 'Irish whiskey'],
  [/cavdar|\brye\b/, 'cavdar', 'Çavdar viskisi', 'ana', 'Rye whiskey'],
  [/burbon|bourbon/, 'burbon', 'Burbon', 'ana', 'Bourbon'],
  [/agricole/, 'agricole', 'Rhum agricole', 'ana', 'Rhum agricole'],
  [/beyaz rom|aguardiente|ron blanco/, 'beyaz-rom', 'Beyaz rom', 'ana', 'White rum'],
  [/koyu|fume|yillanmis|jamaika|blackstrap|demerara romu|goslings|altin|harman|profundo/, 'koyu-rom', 'Koyu / yıllanmış rom', 'ana', 'Dark / aged rum'],
  [/kuba romu/, 'beyaz-rom', 'Beyaz rom', 'ana', 'White rum'],
  [/\brom\b|romu/, 'koyu-rom', 'Koyu / yıllanmış rom', 'ana', 'Dark / aged rum'],
  [/triple sec|cointreau|grand marnier|curacao/, 'portakal-likoru', 'Portakal likörü (Cointreau, Triple Sec)', 'likor', 'Orange liqueur (Cointreau, triple sec)'],
  [/maraschino/, 'maraschino', 'Maraschino', 'likor', 'Maraschino'],
  [/sari chartreuse/, 'chartreuse-sari', 'Sarı Chartreuse', 'likor', 'Yellow Chartreuse'],
  [/chartreuse/, 'chartreuse', 'Yeşil Chartreuse', 'likor', 'Green Chartreuse'],
  [/benedictine/, 'benedictine', 'Bénédictine', 'likor', 'Bénédictine'],
  [/drambuie/, 'drambuie', 'Drambuie', 'likor', 'Drambuie'],
  [/amaretto/, 'amaretto', 'Amaretto', 'likor', 'Amaretto'],
  [/kahve likor|cafe liqueur/, 'kahve-likoru', 'Kahve likörü', 'likor', 'Coffee liqueur'],
  [/kakao/, 'kakao-likoru', 'Kakao likörü', 'likor', 'Crème de cacao'],
  [/nane likor|menthe/, 'nane-likoru', 'Nane likörü', 'likor', 'Crème de menthe'],
  [/violet/, 'violette', 'Crème de violette', 'likor', 'Crème de violette'],
  [/cassis|frenk/, 'cassis', 'Crème de cassis', 'likor', 'Crème de cassis'],
  [/bogurtlen likor|mure/, 'mure', 'Böğürtlen likörü', 'likor', 'Blackberry liqueur'],
  [/ahududu likor/, 'ahududu-likoru', 'Ahududu likörü', 'likor', 'Raspberry liqueur'],
  [/findik/, 'findik-likoru', 'Fındık likörü', 'likor', 'Hazelnut liqueur'],
  [/papatya likor|papatya.*kordiyal/, 'papatya-likoru', 'Papatya likörü', 'likor', 'Chamomile liqueur'],
  [/passion fruit likor|carkifelek likor/, 'carkifelek-likoru', 'Çarkıfelek likörü', 'likor', 'Passion fruit liqueur'],
  [/murver/, 'murver', 'Mürver çiçeği', 'likor', 'Elderflower'],
  [/yenibahar/, 'yenibahar', 'Yenibahar likörü', 'likor', 'Allspice dram'],
  [/campari|bitter rosso/, 'campari', 'Campari / kırmızı bitter', 'aperatif', 'Campari / red bitter'],
  [/aperol|aperitivo/, 'aperol', 'Aperol', 'aperatif', 'Aperol'],
  [/kuru vermut|dry vermouth/, 'kuru-vermut', 'Kuru vermut', 'aperatif', 'Dry vermouth'],
  [/vermut|vermouth/, 'tatli-vermut', 'Tatlı kırmızı vermut', 'aperatif', 'Sweet red vermouth'],
  [/lillet/, 'lillet', 'Lillet Blanc', 'aperatif', 'Lillet Blanc'],
  [/cynar/, 'cynar', 'Cynar', 'aperatif', 'Cynar'],
  [/fernet/, 'fernet', 'Fernet', 'aperatif', 'Fernet'],
  [/amaro/, 'amaro', 'Amaro', 'aperatif', 'Amaro'],
  [/peychaud/, 'peychaud', 'Peychaud’s bitter', 'aperatif', 'Peychaud’s bitters'],
  [/portakal bit/, 'portakal-bitteri', 'Portakal bitteri', 'aperatif', 'Orange bitters'],
  [/angostura|aromatik bitter|aromatic bitters|amargo/, 'angostura', 'Angostura / aromatik bitter', 'aperatif', 'Angostura / aromatic bitters'],
  [/sherry/, 'sherry', 'Sherry', 'aperatif', 'Sherry'],
  [/porto|tawny/, 'porto', 'Porto', 'aperatif', 'Port'],
  [/sampanya|prosecco|kopuklu sarap|brut|champagne/, 'kopuklu', 'Şampanya / prosecco', 'sarap', 'Champagne / prosecco'],
  [/beyaz sarap/, 'beyaz-sarap', 'Kuru beyaz şarap', 'sarap', 'Dry white wine'],
  [/kirmizi sarap/, 'kirmizi-sarap', 'Kırmızı şarap', 'sarap', 'Red wine'],
  [/lime suyu/, 'lime-suyu', 'Lime suyu', 'meyvesuyu', 'Lime juice'],
  [/limon suyu/, 'limon-suyu', 'Limon suyu', 'meyvesuyu', 'Lemon juice'],
  [/portakal suyu/, 'portakal-suyu', 'Portakal suyu', 'meyvesuyu', 'Orange juice'],
  [/ananas suyu/, 'ananas-suyu', 'Ananas suyu', 'meyvesuyu', 'Pineapple juice'],
  [/kizilcik/, 'kizilcik-suyu', 'Kızılcık suyu', 'meyvesuyu', 'Cranberry juice'],
  [/greyfurt gazoz/, 'greyfurt-gazozu', 'Greyfurt gazozu', 'gazli', 'Grapefruit soda'],
  [/greyfurt suyu/, 'greyfurt-suyu', 'Greyfurt suyu', 'meyvesuyu', 'Grapefruit juice'],
  [/domates/, 'domates-suyu', 'Domates suyu', 'meyvesuyu', 'Tomato juice'],
  [/seker kamisi suyu/, 'kamis-suyu', 'Şeker kamışı suyu', 'meyvesuyu', 'Sugar cane juice'],
  [/carkifelek pure|passion fruit pure/, 'carkifelek-puresi', 'Çarkıfelek püresi', 'meyvesuyu', 'Passion fruit purée'],
  [/donn/, 'donns-mix', 'Donn’s Mix (greyfurt & tarçın)', 'meyvesuyu', 'Donn’s Mix (grapefruit & cinnamon)'],
  [/demerara seker/, 'demerara-surubu', 'Demerara şurubu', 'surup', 'Demerara syrup'],
  [/\bbal\b/, 'bal', 'Bal / bal şurubu', 'surup', 'Honey / honey syrup'],
  [/agave/, 'agave', 'Agave şurubu', 'surup', 'Agave syrup'],
  [/grenadin/, 'grenadin', 'Grenadin', 'surup', 'Grenadine'],
  [/orgeat|badem/, 'orgeat', 'Orgeat (badem şurubu)', 'surup', 'Orgeat (almond syrup)'],
  [/ahududu suru/, 'ahududu-surubu', 'Ahududu şurubu', 'surup', 'Raspberry syrup'],
  [/carkifelek suru|passion.*suru/, 'carkifelek-surubu', 'Çarkıfelek şurubu', 'surup', 'Passion fruit syrup'],
  [/falernum/, 'falernum', 'Falernum', 'surup', 'Falernum'],
  [/seker suru|surup 1:1|sade surup/, 'seker-surubu', 'Şeker şurubu', 'surup', 'Simple syrup'],
  [/seker/, 'seker', 'Şeker (toz, küp, pudra)', 'surup', 'Sugar (granulated, cube, powdered)'],
  [/soda/, 'soda', 'Soda', 'gazli', 'Soda water'],
  [/kola/, 'kola', 'Kola', 'gazli', 'Cola'],
  [/tonik/, 'tonik', 'Tonik', 'gazli', 'Tonic water'],
  [/yumurta/, 'yumurta', 'Yumurta', 'sut', 'Egg'],
  [/krema/, 'krema', 'Krema', 'sut', 'Cream'],
  [/lime/, 'lime', 'Lime', 'meyve', 'Lime'],
  [/limon/, 'limon', 'Limon', 'meyve', 'Lemon'],
  [/portakal cicegi/, 'portakal-cicegi', 'Portakal çiçeği suyu', 'diger', 'Orange flower water'],
  [/portakal/, 'portakal', 'Portakal', 'meyve', 'Orange'],
  [/ananas/, 'ananas', 'Ananas', 'meyve', 'Pineapple'],
  [/nane/, 'nane', 'Taze nane', 'ot', 'Fresh mint'],
  [/feslegen/, 'feslegen', 'Taze fesleğen', 'ot', 'Fresh basil'],
  [/zencefil/, 'zencefil', 'Taze zencefil', 'ot', 'Fresh ginger'],
  [/karanfil/, 'karanfil', 'Karanfil', 'ot', 'Cloves'],
  [/vanilya/, 'vanilya', 'Vanilya', 'ot', 'Vanilla'],
  [/kereviz/, 'kereviz-tuzu', 'Kereviz tuzu & karabiber', 'sebze', 'Celery salt & black pepper'],
  [/tuz/, 'tuz', 'Tuz', 'ot', 'Salt'],
  [/biber/, 'aci-biber', 'Acı kırmızı biber', 'sebze', 'Hot chili pepper'],
  [/worcestershire/, 'worcestershire', 'Worcestershire sosu', 'sebze', 'Worcestershire sauce'],
  [/tabasco|aci sos/, 'tabasco', 'Acı sos (Tabasco)', 'sebze', 'Hot sauce (Tabasco)'],
  [/espresso/, 'espresso', 'Espresso', 'diger', 'Espresso'],
  [/kahve/, 'kahve', 'Sıcak kahve', 'diger', 'Hot coffee'],
];

// display: kalıba uymayan malzemelerde gösterilecek ad (İngilizce sürümde çevrilmiş ad)
function canon1(name, display = name) {
  const clean = n(name).replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [re, key, tr, group, en] of R) if (re.test(clean)) return { key, label: t(tr, en || tr), group };
  const raw = display.replace(/\(.*?\)/g, '').trim();
  return { key: 'x:' + clean, label: raw, group: /likor/.test(clean) ? 'likor' : 'diger' };
}

// "Burbon ya da Çavdar Viskisi" → [burbon, cavdar]: biri yeterli
export function canon(ing) {
  const name = ing.nameTr || ing.name; // eşleştirme her zaman Türkçe adla
  const optional = /isteğe bağlı|isteğe bagli|yanında/i.test(name);
  const base = name.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
  const parts = base.split(/\s+ya da\s+|\s*\/\s*/).filter(Boolean);
  // İngilizce görünen adlar: parça sayısı tutarsa parça parça, yoksa bütün ad
  let shown = parts;
  if (isEN && ing.nameTr && ing.name) {
    const eb = ing.name.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
    const ep = eb.split(/\s+or\s+|\s*\/\s*/i).filter(Boolean);
    shown = ep.length === parts.length ? ep : parts.map(() => eb);
  }
  const alts = [];
  parts.forEach((p, i) => {
    const c = canon1(p, shown[i]);
    if (!alts.some((a) => a.key === c.key)) alts.push(c);
  });
  return { alts, optional, skip: /^su$|buz/i.test(name.trim()) };
}

// envanter: kanonik malzemeler, gruplanmış, kullanım sayısıyla
export const inventory = (() => {
  const m = new Map();
  for (const c of cocktails) {
    for (const i of c.ingredients) {
      const { alts, skip } = canon(i);
      if (skip) continue;
      for (const a of alts) {
        if (!m.has(a.key)) m.set(a.key, { ...a, count: 0, color: i.color, sprite: i.sprite });
        m.get(a.key).count++;
      }
    }
  }
  return [...m.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, lang));
})();
export const byKey = Object.fromEntries(inventory.map((x) => [x.key, x]));

export function canMake(haveKeys) {
  const have = new Set(haveKeys);
  const out = [];
  for (const c of cocktails) {
    let got = 0;
    const missing = [];
    for (const i of c.ingredients) {
      const { alts, optional, skip } = canon(i);
      if (skip || optional) continue;
      if (alts.some((a) => have.has(a.key))) got++;
      else missing.push(alts.map((a) => a.label).join(' / '));
    }
    if (!got) continue;
    out.push({ c, miss: missing.length, missing, got });
  }
  out.sort((a, b) => a.miss - b.miss || b.got - a.got);
  return out;
}

export const PRESETS = [
  [t('Ev barı', 'Home bar'), ['cin', 'votka', 'beyaz-rom', 'limon-suyu', 'lime-suyu', 'seker-surubu', 'soda', 'angostura']],
  [t('İtalyan aperitivo', 'Italian aperitivo'), ['cin', 'campari', 'tatli-vermut', 'aperol', 'kopuklu', 'soda', 'portakal']],
  [t('Tropik', 'Tropical'), ['beyaz-rom', 'koyu-rom', 'lime-suyu', 'ananas-suyu', 'hindistan-cevizi', 'portakal-likoru', 'orgeat', 'nane', 'seker-surubu']],
  [t('Viski kulübü', 'Whisky club'), ['burbon', 'cavdar', 'tatli-vermut', 'angostura', 'seker', 'limon-suyu', 'yumurta']],
];

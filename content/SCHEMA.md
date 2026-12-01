# Sip Atlas — kokteyl veri şeması (içerik yazarları için)

Sip Atlas, Türkçe, lüks ve sinematik bir kokteyl atlası. Her kokteylin:
- bir **sahne fotoğrafı** (kendi dünyası: tropik ada, Art Deco bar, Paris, şömineli kütüphane…),
- 3–4 bölümlük, **her bölümü bir görselle** anlatılan bir **tarihi**,
- IBA resmî tarifi,
- ve adım adım oynatılan bir **Bar Sahnesi** animasyonu (şişeler, jigger, shaker, buz, garnitür) var.

Görevin: sana verilen kokteyllerin her biri için aşağıdaki şemaya uyan bir JSON nesnesi üretmek.

## Kurallar

1. **Tarif = IBA resmî tarifi.** Her kokteylin IBA sayfasını (sana verilen URL) aç; malzemeleri, miktarları (ml), yöntemi ve garnitürü oradan al. "dash", "drops", "bar spoon", "top up" gibi ifadeleri aşağıdaki alanlara çevir.
2. **Tarih doğru olmalı.** Yalnızca iyi belgelenmiş bilgileri kesin dille yaz (yıl, yer, kişi, kitap). Kökeni tartışmalı ya da efsane olan anlatıları "efsaneye göre", "anlatılır", "iddiaya göre" diye işaretle. Bilmediğin şeyi uydurma: emin değilsen 4 yerine 3 bölüm yaz. İstersen IBA sayfası, Difford's Guide, Wikipedia gibi kaynaklara bak; kullandığın kaynak URL'lerini `sources` dizisine yaz (sitede gösterilmez, benim kontrolüm için).
3. **Gerçek kişiler:** isimleri tarihsel bilgi olarak anabilirsin, ama görsel istemlerinde (imgPrompt, scenePrompt) tanınabilir yüz, gerçek kişi, marka adı, logo veya okunabilir yazı **isteme**. İnsanlar varsa "arkadan görünen", "uzaktan", "yüzü görünmeyen" de.
4. **Dil:** Kullanıcıya görünen tüm metinler doğal, akıcı, lüks bir Türkçe ile (örnekteki ton). Görsel istemleri İngilizce.
5. Ürettiğin dosya geçerli JSON olsun (yorum yok, sondaki virgül yok).

## Alanlar

```jsonc
{
  "slug": "corpse-reviver-2",           // IBA URL'sindeki son parça
  "name": "Corpse Reviver #2",          // IBA'daki adı (Türkçeleştirme)
  "iba": "unforgettables" | "contemporary" | "newera",
  "year": 1930,                         // ilk belgelenme / doğum yılı (sayı). Kesin değilse en iyi tahmin; story'de dürüstçe anlat.
  "city": "Londra", "country": "İngiltere",          // Türkçe
  "coords": [-0.13, 51.51],             // [boylam, enlem] — doğduğu şehir
  "spirit": ["cin"],                    // ana içki(ler): cin, rom, viski, burbon, çavdar viskisi, İskoç viskisi, İrlanda viskisi, votka, tekila, mezcal, brendi, konyak, pisco, cachaça, köpüklü şarap, şarap, vermut, likör, aperatif, sherry, porto, absent
  "flavor": ["ekşi", "ferah"],          // 2–4 etiket: ekşi, tatlı, acı, ferah, kremalı, köpüklü, sert, meyveli, otsu, baharatlı, kahveli, çikolatalı, tropik, dumanlı, sıcak, tuzlu
  "tagline": "Ölüleri dirilten zarif bir tonik.",      // 3–7 kelimelik şiirsel tek cümle
  "world": "1930'lar Londra oteli · Art Deco bar · sabah ışığı",   // sahne dünyası, " · " ile 3 parça
  "palette": { "a": "#hex canlı vurgu", "b": "#hex AÇIK vurgu (koyu zeminde okunur, parlaklığı yüksek)", "c": "#hex ikincil", "ink": "#hex çok koyu ton" },
  "fx": { "rays": 0.8 },                // sahne hareketi, 1–2 anahtar: water (su yüzeyi sol-altta), rays (ışık huzmesi), fire (ateş/meşale/şömine), sparkle (ışıltı, şehir ışıkları, avize), rain (camda yağmur), heat (sıcak hava). Değer 0.3–1.1
  "particles": "motes",                 // motes (altın toz) | petals (yaprak/çiçek) | fireflies | embers (şömine kıvılcımı) | bubbles (köpüklü içkiler) | rain | bokeh (şehir ışıkları) | glitter (art deco)
  "method": "Çalkala",                  // Türkçe kısa: Çalkala, Karıştır, İnşa, Ez & İnşa, Blender, Çalkala & Tamamla, Sert Çalkala, Kuru Çalkala…
  "glass": "coupe",                     // highball | rocks | coupe | martini | hurricane | wine | flute | mug (bakır kupa) | julep (metal julep kupası) | irish (İrlanda kahvesi kadehi)
  "glassName": "Coupe",                 // Türkçe ad
  "strength": 3,                        // 1–5 (alkol hissi)
  "route": "day" | "night",            // gündüz/tropik/ferah mı, gece/lüks/sert mi
  "intro": "…",                         // 1–2 cümle tanıtım
  "scenePrompt": "…",                   // İngilizce. Örnekteki gibi: önce mekân (yer, dönem, ışık, renkler), sonra ön planda kokteylin kendisi (doğru bardak, doğru renk, doğru garnitür). Lüks, renkli, sinematik. 2–3 cümle.
  "story": [                            // 3–4 bölüm, kronolojik
    { "year": "1930", "title": "Savoy", "text": "2–3 cümle, doğru bilgi…", "imgPrompt": "İngilizce, döneme uygun arşiv/fotoğraf stili tarifi (ör. 'A 1930s sepia photograph of…', 'A 19th century oil painting of…', 'A 1970s Kodachrome photograph of…', modern dönem için 'A modern cinematic photograph of…'). Yüz yok, yazı yok, marka yok." }
  ],
  "ingredients": [
    { "id": "gin", "name": "London Dry Cin", "label": "LONDON DRY", "color": "#eef6fb", "sprite": "sp-b-gin", "ml": 30 },
    { "id": "absinthe", "name": "Absent", "label": "ABSINTHE", "color": "#b8e08a", "sprite": "sp-b-absinthe", "dashes": 1, "spritePrompt": "A tall glass bottle of pale green absinthe with a stainless steel pourer spout and a plain label without letters." },
    { "id": "egg", "name": "Yumurta Akı", "label": "EGG WHITE", "color": "#f7f3e8", "sprite": "sp-b-eggwhite", "ml": 30 },
    { "id": "sugar", "name": "Şeker Küpü", "label": "ŞEKER", "color": "#ffffff", "kind": "solid", "count": 1, "unit": "küp" }
  ],
  "garnish": ["orangeTwist"],           // 0–2 adet, aşağıdaki listeden
  "garnishText": "Portakal kabuğu",
  "steps": [ … aşağıya bak … ],
  "final": "#hex — bardaktaki son kokteyl rengi",
  "foam": "#hex",                       // yalnızca köpüklü (yumurta akı, krema üstü, espresso kreması) içkilerde
  "tip": "Barmen sırrı: 1–2 cümle, gerçekten işe yarar bir ipucu.",
  "sources": ["https://iba-world.com/…", "…"]
}
```

### Malzeme alanları
- `ml` sıvılar için (IBA'daki ml). `dashes` bitter/damla için (ml yerine). Katılar için `kind: "solid"`, `count`, `unit` (yaprak, küp, dilim…).
- `fizz: true` gazlı/köpüklü (soda, şampanya, prosecco, ginger beer, kola, tonik).
- `color`: o sıvının bardaktaki gerçekçi rengi (hex).
- `sprite`: şişe/kap görseli. **Önce mevcut listeden seç**; aynı ürün türü varsa onu kullan:
  `sp-b-white-rum` (beyaz rom), `sp-b-jamaica` (koyu/yıllanmış rom), `sp-b-agricole` (rhum agricole/altın rom), `sp-b-gin`, `sp-b-vodka`, `sp-b-citron-vodka`, `sp-b-tequila`, `sp-b-bourbon` (burbon/viski karafı), `sp-b-triple` (triple sec/Cointreau), `sp-b-curacao`, `sp-b-campari` (kırmızı bitter), `sp-b-aperol`, `sp-b-vermouth-rosso`, `sp-b-vermouth-dry`, `sp-b-kahlua` (kahve likörü), `sp-b-champagne`, `sp-b-prosecco`, `sp-b-soda` (soda), `sp-b-lime`, `sp-b-lemon`, `sp-b-pineapple`, `sp-b-cranberry` (bu dördü sürahi/karaf), `sp-b-syrup` (şeker şurubu), `sp-b-orgeat`, `sp-b-coco` (hindistan cevizi kreması kutusu), `sp-b-bitters` (Angostura/aromatik bitter), `sp-b-water`, `sp-b-espresso` (espresso fincanı).
  Listede yoksa yeni anahtar uydur (`sp-b-` ile başlasın, kısa, küçük harf, tire) ve `spritePrompt` yaz: tek nesne, İngilizce, "A … bottle/carafe/jug of … with a stainless steel pourer spout and a plain label without letters." Meyve suları için "A clear glass carafe with a lip, filled with …". Yumurta akı: `sp-b-eggwhite` ("A small clear glass ramekin filled with fresh egg white"). Krema: `sp-b-cream` ("A small white porcelain cream jug filled with fresh heavy cream"). Sıcak kahve: `sp-b-coffee` ("A glass coffee pot of hot black coffee"). Aynı yeni anahtarı başka kokteylde tekrar kullanabilirsin (aynı spritePrompt).

### Garnitür anahtarları
`limeWheel, limeWedge, lemonWheel, lemonWedge, lemonTwist (uzun spiral), lemonPeel (geniş kabuk), orangeSlice, orangeWedge, orangePeel, orangeTwist, cherry, olive, pineapple, mint (dal), basil (dal), beans (3 kahve çekirdeği), nutmeg (üstüne rendelenmiş muskat), raspberry, blackberry, celery, chili, passionfruit (yarım), ginger (şekerlenmiş zencefil), grapefruit (dilim)`

### Kap (vessel)
`"vessel": "shaker" | "mixing" | "blender" | "glass"` — çalkalanan içkilerde shaker, karıştırılanlarda mixing, servis bardağında inşa edilenlerde glass.

### Bar Sahnesi adımları (`steps`)
Sırayla, gerçek hazırlanışı anlatan bir senaryo. Her adım bir nesne:

| a | alanlar | anlamı |
|---|---|---|
| `pour` | `ing`, `to: "vessel"\|"glass"` | jigger ile ölçerek dök (ml'si olan sıvılar). Metin otomatik üretilir, `text` opsiyonel. |
| `top` | `ing`, `to?: "glass"\|"vessel"`, `text` | şişeden doğrudan dök (soda, şampanya, ginger beer, yumurta akı, krema…). |
| `float` | `ing`, `text` | bar kaşığının sırtından üstte ayrı katman (Irish coffee kreması, New York Sour şarabı, koyu rom yüzdürme). |
| `dash` | `ing`, `text` | bitter damlası / çok küçük miktar (≤10 ml) / absent ile çalkalama (rinse). |
| `drop` | `ing`, `item: "mint"\|"sugar"\|"basil"\|"lime"\|"berries"`, `text` | katı malzemeyi bardağa/kaba bırak (nane, şeker küpü, fesleğen, lime parçaları, böğürtlen). `ing` bir solid malzeme olmalı. |
| `ice` | `kind: "cubes"\|"crushed"\|"block"`, `to: "vessel"\|"glass"`, `text` | buz. |
| `muddle` | `text` | servis bardağında ez. (kapta ezmek gerekiyorsa da kullan; sahne bardakta ezer) |
| `shake` | `text`, `hard?: true`, `dry?: true` | çalkala (shaker kabında olmalı). `dry: true` = buzsuz ilk çalkalama (yumurta akı). |
| `stir` | `in: "vessel"\|"glass"`, `text` | bar kaşığıyla karıştır (swizzle için de). |
| `blend` | `text` | blender. |
| `strain` | `text`, `double?: true` | kaptan servis bardağına süz (shake/stir sonrası). |
| `dump` | `text` | kaptan buzuyla birlikte boşalt. |
| `rim` | `kind: "salt"\|"sugar"`, `text` | bardağın kenarını tuz/şekerle kapla (ilk adımlardan biri). |
| `garnish` | `text`, `flame?: true` | garnitürü yerleştir (son adım). |

Kurallar: `vessel` "glass" ise shake/strain/dump kullanma. Çalkalanan içkilerde sıra genelde: pour… → ice → shake → strain → (top) → garnish. Kuru çalkalama: pour… → shake{dry} → ice → shake → strain. Her `pour/top/float/dash` bir malzemeye (`ing` = malzemenin `id`'si) işaret eder ve her sıvı malzeme en az bir kez kullanılmalı. `pour` adımları ml'si olan malzemeler için; tek bir adımda tüm ml dökülür.

## Örnek (Daiquiri)

```json
{
  "slug": "daiquiri", "name": "Daiquiri", "iba": "unforgettables", "year": 1898,
  "city": "Daiquirí", "country": "Küba", "coords": [-75.63, 19.92],
  "spirit": ["rom"], "flavor": ["ekşi", "ferah"],
  "tagline": "Üç malzeme, kusursuz denge.",
  "world": "1930’lar Havana kantini · tavan vantilatörleri · mercan duvarlar",
  "palette": { "a": "#ff5a5f", "b": "#c7f464", "c": "#ffe8cc", "ink": "#2b0b0c" },
  "fx": { "rays": 0.9, "sparkle": 0.2 }, "particles": "motes",
  "method": "Çalkala", "glass": "coupe", "glassName": "Coupe", "strength": 3, "route": "day",
  "intro": "Rom, lime ve şeker. Barmenlerin “ustalık testi” dediği, sadeliğin en zor hâli.",
  "scenePrompt": "An elegant 1930s Havana cantina bar interior: rich red and coral walls, polished mahogany bar with brass rails, slowly turning ceiling fans, art deco lamps, tall open windows with bright Caribbean light and palm silhouettes outside. In the foreground on the bar: a classic coupe glass Daiquiri, pale cloudy lime-white, with a thin lime wheel on the rim, frosty and fresh.",
  "story": [
    { "year": "1898", "title": "Maden kasabası", "text": "Küba’nın doğusundaki Daiquirí demir madenlerinde çalışan Amerikalı mühendis Jennings Cox’un, misafirleri için cin bitince eldeki rom, lime ve şekerle bu içkiyi yaptığı anlatılır.", "imgPrompt": "An 1898 vintage sepia photograph of a tropical iron mining camp on the coast of eastern Cuba, wooden mine buildings, rail tracks, palm trees, beach and green hills, aged paper texture, archival look." },
    { "year": "1909", "title": "Washington’a yolculuk", "text": "Bir deniz kuvvetleri doktoru tarifi Washington’daki Army and Navy Club’a taşıdı. Kulübün bugün hâlâ bu içkiye adanmış bir salonu var.", "imgPrompt": "A 1909 sepia photograph of an elegant Washington gentlemen's club lounge: leather armchairs, wood paneling, naval paintings and ship models, a coupe of pale cocktail on a side table, archival texture." }
  ],
  "ingredients": [
    { "id": "rum", "name": "Beyaz Rom", "label": "RON BLANCO", "color": "#f4efe2", "sprite": "sp-b-white-rum", "ml": 60 },
    { "id": "lime", "name": "Taze Lime Suyu", "label": "LIME", "color": "#d7f08a", "sprite": "sp-b-lime", "ml": 20 },
    { "id": "syrup", "name": "Şeker Şurubu", "label": "ŞURUP 1:1", "color": "#f8f3ea", "sprite": "sp-b-syrup", "ml": 15 }
  ],
  "garnish": ["limeWheel"], "garnishText": "İnce lime çarkı",
  "vessel": "shaker",
  "steps": [
    { "a": "pour", "ing": "rum", "to": "vessel" },
    { "a": "pour", "ing": "lime", "to": "vessel" },
    { "a": "pour", "ing": "syrup", "to": "vessel" },
    { "a": "ice", "kind": "cubes", "to": "vessel", "text": "Shaker’ı küp buzla doldur" },
    { "a": "shake", "text": "12 saniye boyunca sertçe çalkala" },
    { "a": "strain", "double": true, "text": "Soğutulmuş coupe bardağa çift süzgeçle süz" },
    { "a": "garnish", "text": "Lime çarkıyla süsle" }
  ],
  "final": "#eef4cf", "foam": "#f9fbea",
  "tip": "Coupe bardağı önceden dondurucuda soğut. Daiquiri’nin tamamı ilk üç dakikanın tadındadır.",
  "sources": ["https://iba-world.com/iba-cocktail/daiquiri/"]
}
```

Sahne çeşitliliği önemli: her kokteyle doğduğu yere ve ruhuna uygun, birbirinden farklı, lüks ve renkli bir dünya ver (aynı "dark bar" sahnesini tekrar etme). Sahne istemleri, kokteyli ön planda doğru bardakta ve doğru garnitürle anlatsın.

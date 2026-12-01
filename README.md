# Sip Atlas — Kokteyllerin Görsel Dünya Atlası

IBA’nın resmî listesindeki **102 kokteylin tamamı**, doğdukları yerde. Her kokteylin kendi dünyası,
görsel bir tarihi, tarifi ve adım adım izlenebilen bir **Bar Sahnesi** var. Türkçe ve İngilizce.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5188
npm run build      # dist/ klasörüne üretim derlemesi
npm run preview    # derlemeyi önizle
```

Adresler: `/`, `/atlas`, `/kokteyller`, `/kokteyl/<slug>`, `/zaman`, `/rehber`, `/kaynaklar`;
İngilizcesi `/en`, `/en/atlas`, `/en/cocktails`, `/en/cocktail/<slug>`, `/en/timeline`, `/en/guide`, `/en/credits`.

## Neler var

- **Açılış**: kristal bardaktan bir anahtar. Önce “18 yaşından büyük müsün?” diye sorar, sonra
  SHAKE / STIR seçtirir; seçim yapılınca kamera bardağın içine dalar.
- **Atlas**: yakınlaştırılabilir dünya haritası. Bölgeler, şehirler, 102 kokteyl; tıklayınca o dünyaya dalarsın.
- **Arama (⌘K)**: yazım hatası toleranslı arama ve “Elimdekiler” modu (gruplanmış malzemelerden yapabileceğin kokteyller).
- **Kokteyl sayfası**: sinematik sahne, dört bölümlük hikâye, tarif (ml / shot / oz) ve Bar Sahnesi.
- **Bar Sahnesi**: tarif, ileri geri sarılabilen bir videoya derlenir. Şişe jigger’a döker, buz düşer,
  shaker çalkalanır, garnitür yerine uçar. Kamera her adımda hareketi takip eder; sesler fiziksel modelle sentezlenir.
  Codex’in ürettiği dekupe görseller (bardak, şişe, alet, garnitür, mermer tezgâh) bir kokteylin tamamı için
  hazır olduğunda sahne otomatik olarak **foto gerçekçi moda** geçer (`?foto=1` eldekilerle zorlar, `?foto=0` kapatır).
- **Zaman çizelgesi**, **ölçü & teknik rehberi** ve **görsel kaynakları** sayfaları.

## Yapı

```
src/
  main.js              yönlendirme, Lenis, katmanlar, yaş sorusu
  i18n.js              TR / EN: t(), yollar, etiket çevirileri
  intro.js             açılış anahtarı ve dalış geçişi
  views/               ana sayfa, atlas, kütüphane, zaman, rehber, kaynaklar
  detail.js            kokteyl sayfası
  search.js            arama paneli ve “Elimdekiler”
  atlas/atlas.js       harita motoru (d3-geo)
  stage/stage.js       tarif → GSAP zaman çizelgesi derleyicisi (Bar Sahnesi)
  stage/photo.js       foto gerçekçi sprite katmanı
  stage/art.js         vektör çizimler (sprite yokken)
  data/                kokteyl verisi, malzeme sözlüğü, görsel manifesti yardımcıları
content/               102 kokteylin içeriği (TR) ve çevirileri (en/)
public/img/            web’e hazır görseller ve manifest.json
tools/                 görsel üretim kuyruğu ve işleme betikleri
```

## Görseller

**Codex ile üretilenler** (sahneler, hikâye canlandırmaları, sahne nesneleri):

```bash
python3 tools/build-queue.py      # eksik görsellerden öncelik sıralı tools/queue.tsv
nohup python3 tools/imagequeue.py > tools/queue.out 2>&1 &   # kota dolunca bekleyip devam eder
touch tools/QUEUE_STOP            # kuyruğu durdurur
```

Her görsel `raw/` klasörüne iner ve `tools/optimize.py` ile `public/img/` altına işlenir
(cam ve buz siyah fondan parlaklık→saydamlık, diğer nesneler beyaz fondan dekupe).

**Wikimedia Commons’tan alınanlar** (gerçek kokteyl fotoğrafları ve arşiv görselleri):
`content/commons-photos.json` ve `content/commons-history.json` listelerindeki dosyalar
`tools/commons.py` ile indirilir. Yalnızca kamu malı, CC0, CC BY ve CC BY-SA lisanslar kabul edilir;
yazar ve lisans bilgisi görselin yanında ve `/kaynaklar` sayfasında gösterilir.

## Yayın

Cloudflare Workers (statik varlıklar, SPA yönlendirmesi): `wrangler.jsonc`.

```bash
npm run build && npx wrangler deploy
```

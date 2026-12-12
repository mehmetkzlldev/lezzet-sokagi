# Kanıt: Hikâye 007 — Mağaza ekran görüntüleri (2026-12-12)

**Üretim**: `node scripts/store-shots.cjs` (yayın yapısı, `vite preview`), Chromium + NVIDIA GeForce RTX 4060 (Direct3D 11).
**Çıktı**: `production/store/screenshots/<boyut>/<dil>/NN-ad.png`, toplam 30 dosya.

| Boyut | Piksel | Sahne | Dil |
|---|---|---|---|
| `iphone-6.9` | 1320×2868 | 01-mutfak, 02-sokak, 03-gece, 04-mevsim, 05-dukkan | tr, en |
| `iphone-6.5` | 1284×2778 | aynı 5 sahne | tr, en |
| `android-phone` | 1080×1920 | aynı 5 sahne | tr, en |

iPad 13" görselleri de çekilmişti; proje sahibi iOS'ta iPad desteğini kapatınca (2026-12-12) setten çıkarıldı.

Piksel boyutları betik tarafından PNG başlığından okunup doğrulandı; hiçbir çekimde konsol hatası yok.

## Gözden geçirme (art-director)

İlk çekimde bulunan ve giderilen sorunlar:
- **Ön planda ışık zinciri direği** kadrajı ortadan bölüyordu, **güvercin sürüsü** kameranın dibinden geçerken iri ve kaba görünüyordu.
  Çözüm: kamera dükkân merkezinden 1,75 birim kaydırılıp %80 uzaklığa getirildi (oyuncunun parmakla yaptığı yakınlaştırmanın
  aynısı); çekim güvercinler yere konunca yapılıyor.
- **Alt yarı boş yol** (uzun telefon oranı): yakınlaştırmayla dükkân ve kalabalık kadrajı dolduruyor.
- **Dar Android ekranında** komşu dükkânın gelir etiketi sol kenarda yarım kalıyordu: kaydırma 0,9 birime indirildi.
- **İngilizcede yüzde Türkçe biçimdeydi** ("%54 · demand +%1"): oyunda düzeltildi (`percent()`), artık "54% · demand +1%".

Son hâl: her sahnede açık pencere, öğretici balonu ya da hata ayıklama izi yok. Gece sahnesinde pencereler ve ışıklar yanıyor;
mevsim sahnesinde Kış Şenliği süsleri ve kar var. Dükkân paneli tente başlığıyla tam görünüyor.

## Bilinen eksik

- **Tablette mutfak (mesai) ekranı telefon boyutunda kalıyor**: iOS'ta iPad desteği kapatıldı; Android tabletlerde sürüyor.
  Kusur kaydı: `production/qa/bugs/BUG-001-ipad-mutfak-duzeni.md`.
- Görsel üstü tanıtım başlıkları ve çerçeveli görseller bu hikâyenin kapsamı dışında.

**Gerçek cihazda çekilmedi**; görüntüler masaüstü Chromium'un mobil görünüm taklidinden.

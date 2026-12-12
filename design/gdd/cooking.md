# Mutfak: pişirme oyunu (mesai) — Design Document

> **Status**: Approved (uygulandı: `src/game/cook.ts`, `src/game/kitchens.ts`, `src/ui/cook.ts`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Sokak yaşar, Okunur ekonomi

## Summary

Oyunun özü. Oyuncu bir dükkânın mutfağında mesaiye girer: müşteriler tezgâha gelip sipariş verir;
oyuncu pişirir, tabağa alır, malzemeleri ekler ve sabırları bitmeden teslim eder. Sokak (3D) hangi
mutfağa gireceğini seçtiği ve kazancını yatırdığı merkezdir.

## 1. Overview

Zaman yönetimi türünde, özgün bir Türk sokak lezzetleri pişirme oyunu. 14 mutfak (8 ana dükkân + 6 semt
dükkânı), her birinde 10 gün. Her gün ~1–2 dakikalık bir mesaidir.

## 2. Player Fantasy

"Tezgâhın arkasındaki usta benim": fırını ben yakarım, simidi yanmadan ben alırım, dürümü ben sararım.
Kalabalık bastırdığında elim hızlanır; kimseyi eli boş göndermem.

## 3. Detailed Design

### 3.1 Core Mechanics

- **Müşteri**: tezgâhta 3–4 yer. Her müşteri 1–3 kalemlik sipariş verir (yemek ve içecek), sabır çubuğu azalır.
- **Pişirici** (fırın, ızgara, tava, döner ocağı, tost makinesi): boş göze dokun → pişer → hazır olunca
  dokun → tabağa gider. Bekletilirse yanar; yanan atılır.
- **Hazır temel** (ekmek, lavaş, külah, kâse): dokununca boş tabağa konur.
- **Malzeme**: dokununca, bekleyen bir siparişe götüren tabağa eklenir. Bazı malzemeler de pişer (döner eti, ızgara balık, kokoreç).
- **İçecek**: kendiliğinden dolar; dolu bardağa dokununca isteyen müşteriye gider.
- **Tabak**: bir siparişle birebir eşleşince parlar; dokununca o müşteriye verilir. Yanlış tabak çöpe atılır.
- **Ödeme**: sipariş tamamlanınca müşteri öder; kalan sabrına göre bahşiş, art arda memnun müşteriye kombo.
- **Yıldız**: günün tüm siparişlerinin (bahşişsiz) değerinin %50 / %80 / %100'ü → 1 / 2 / 3 yıldız.
  En az 1 yıldızla gün geçilir; ilk kez kazanılan her yıldız 1 nazar boncuğu verir.
- **Mutfak geliştirmeleri** (dükkân başına, 3 kademe): hızlı ocak, ek göz, ek tabak, rahat sandalyeler, şık servis.
- **İlk mesailer**: sıradaki en yararlı hamle yazıyla ve parlayan çerçeveyle gösterilir.

### 3.2 State and Data

`GameState.cook[dükkân] = { day, stars[] }`, `GameState.cookUp[dükkân]`. Mesainin kendisi kayda yazılmaz.
Mutfaklar veri olarak `KITCHENS` içinde: temeller, malzemeler, içecekler, yemekler (açıldıkları günle).

### 3.2b Görsel dil

Özgün, elle çizilmiş resimli görünüm (zaman yönetimi / pişirme türünün ortak teknikleri; başka bir oyunun
çizimi ya da karakteri kullanılmaz): kalın mürekkep konturu (#4a3328), sıcak ve soluk renkler, düzensiz
köşeli kâğıt kartlar, kâğıt greni, çizimlerde hafif titreme (`#ck-wobble` süzgeci; hareket azaltma
tercihinde kapalı). Yemek resmi `dishArt(temel, malzemeler)` ile katman katman çizilir; müşteri yüzü
`portrait(tohum, ruh hâli)` ile üretilir (ten, saç, başörtüsü, kasket, gözlük, bıyık, sakal, küpe).

### 3.3 Integration Points

Mesai parası dükkânın o anki fiyatına bağlıdır: seviye, geliştirme ve yıldızlar mesaiyi de zenginleştirir.
Mesai sürerken sokaktaki elle servis müşterileri bekletilir; pasif kazanç akmaya devam eder. İlk açılış
doğrudan Simit Tezgâhı'nın 1. gününde başlar.

## 4. Formulas

- Yemek değeri `1 + 0,4 × malzeme sayısı`; içecek `0,6`.
- Bahşiş `sipariş değeri × 0,3 × kalan sabır oranı`; kombo `+%10 × (kombo − 1)`, 7 sn pencere, en çok 5.
- Para `değer × dükkân fiyatı × 8 × (1 + 0,15 × şık servis)`.
- Gün `d`: müşteri `6 + 2d`, aralık `max(3,2; 8,5 − 0,55d)` sn, sabır `max(17; 30 − 1,2d)` sn
  (çok kalemli siparişte kalem başına +%25), sipariş en çok 1 / 2 / 3 kalem (1. / 2–4. / 5+. gün), yer 3 → 4.
- Siparişteki her malzeme sabra +1,6 sn, sonraki müşterinin gelişine +0,55 sn ekler (çok malzemeli yemek daha çok dokunuş ister).
- Yanma: pişme süresinin 2,2 katı kadar bekleyince.
- Geliştirme maliyeti `dükkân açılış maliyeti × {40, 120, 80, 30, 60} × 6^kademe`.

## 5. Edge Cases

- Boş tabak yokken temel konamaz; kimsenin istemediği tabak verilemez (uyarı gösterilir).
- Aynı temel + aynı malzemeli iki yemek tanımlanamaz (veri testi).
- Mesai bırakılırsa kazanç sayılmaz. Yıldızsız biten gün geçilmez ama kazancı verilir.
- Kayıtta bilinmeyen mutfak, sınır dışı gün/yıldız/geliştirme değerleri ayıklanır.

## 6. Dependencies

Ekonomi (dükkân fiyatı), Kayıt, Arayüz, Ses.

## 7. Tuning Knobs

`COOK` (değerler, bahşiş, kombo, yanma, yıldız eşikleri, ödeme çarpanı, geliştirmeler), `levelDef`, `KITCHENS`.

## 8. Acceptance Criteria

- [x] Pişirme, yanma, tabak, malzeme, içecek, sabır, ödeme, yıldız kuralları (12 birim testi).
- [x] Her siparişi yetiştiren bot 3 yıldız alır (birim).
- [x] İlk açılışta ipuçlarını izleyen oyuncu ilk mesaiyi yıldızla bitirir (uçtan uca).
- [x] Farklı yapıdaki mutfaklar (pişen malzeme, 5 malzeme, pişirmesiz) ipuçlarıyla oynanır (uçtan uca).
- [ ] Gerçek telefonda dokunma rahatlığı ve zorluk hissi (proje sahibi).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Zorluk (müşteri hızı, sabır) telefonda nasıl hissettiriyor?

### Flagged Follow-Up Work

Mutfağa özel sesler (cızırtı, zil), yanınca duman efekti, günlere özel hedefler (ör. "hiç yakma").

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | İlk sürüm: proje sahibi oyunun özünün yemek yapma olmasını istedi |
| 2026-12-12 | Görsel yeniden tasarım (proje sahibi ilk hâlini beğenmedi): elle çizilmiş resimli görünüm. Tezgâhın arkasında sokak sahnesi ve büyük müşteri portreleri, malzemesi üstünde görünen yemek resimleri, tuğla fırın / ızgara / tava gövdeleri, kesme tahtasında tabaklar, çelik malzeme kapları, kâğıt dokusu ve çizgi titremesi süzgeci. Zorluk: sabır ve müşteri aralığı siparişteki malzeme sayısına göre uzar |

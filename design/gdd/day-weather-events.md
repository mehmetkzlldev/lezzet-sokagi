# Gün-gece, hava, özel olaylar ve siparişler — Design Document

> **Status**: Approved (uygulamadan geriye dönük: `Game.tick`, `curveAt`, `nightAmount`, `clockText`, `EVENTS`, `Game.catchSpecial`, `Game.tickOrder`, `ORDER_KINDS`, `DAY_LENGTH`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Sokak yaşar, Okunur ekonomi

## Summary

Sokakta zaman akar: 6 dakikalık bir oyun günü sabah 06:00'da başlar, her dükkânın talebi günün saatine
göre değişir, gece ışıklar yanar. Hava birkaç dakikada bir döner ve dükkânları farklı etkiler (yağmurda
çay, kışın künefe, güneşte dondurma). Arada özel olaylar (maç çıkışı, turist kafilesi, yakalanacak
eleştirmen) ve süreli toplu siparişler gelir.

## 1. Overview

| Sistem | Ne zaman | Etki |
|---|---|---|
| Gün döngüsü | Sürekli; 1 oyun günü = 360 sn | Her dükkânın 4 dilimli gün eğrisi; gece bonusu |
| Hava | 90–210 sn'de bir yeniden seçilir | Dükkâna göre talep çarpanı (güneş, bulut, yağmur, kar) |
| Özel olay | Olay yokken 80–190 sn'de bir | Talep ×2–2,5 ya da dokunulacak özel müşteri |
| Toplu sipariş | Sipariş yokken 90–200 sn'de bir | Süre içinde hedef sayıda servis → para ve boncuk |

Yeni oyuncuyu boğmamak için olaylar öğretici bitince ya da 240 sn oyundan sonra, siparişler öğretici
bitince ya da 300 sn oyundan sonra başlar.

## 2. Player Fantasy

"Sokağın bir saati, bir havası var." Sabah simitçinin önü kalabalıktır, gece midyeci ve kokoreççi parlar;
yağmur başlayınca çay ocağına koşulur. Maç çıkışında sokak taşar; düğün siparişine yetişmek için oyuncu
çalışan ekler, elle servis eder, Bereket'i yakar.

## 3. Detailed Design

### 3.1 Core Mechanics

**Gün döngüsü**
- `dayT` 0..1 arası akar; `dayT = 0` saat 06:00'dır. Saat metni 10 dakikaya yuvarlanır (`clockText`).
- Gün bitince (`dayT` sıfıra dönünce) gün sonu raporu yazılır ve Günün Lezzeti yeniden seçilir (bkz. `street-management.md`, `shops.md`).
- Her dükkânın 4 değerli eğrisi vardır: sabah (09:00), öğleden sonra (15:00), akşam (21:00), gece (03:00); aradaki saatler yumuşak geçişle hesaplanır.

| Dükkân | Sabah / Öğle / Akşam / Gece | Yağmur | Kar | Güneş |
|---|---|---|---|---|
| Simit Tezgâhı | 1,7 / 1,0 / 0,75 / 0,55 | 0,9 | 0,95 | 1,05 |
| Çay Ocağı | 1,45 / 1,0 / 1,15 / 0,6 | 1,7 | 2,1 | 0,9 |
| Mısır Arabası | 0,6 / 1,2 / 1,4 / 0,8 | 0,7 | 0,85 | 1,3 |
| Midyeci | 0,45 / 0,8 / 1,3 / 1,65 | 0,8 | 0,6 | 1,2 |
| Dönerci | 0,6 / 1,65 / 1,1 / 0,85 | 1,0 | 1,15 | 1,0 |
| Lahmacun Fırını | 0,55 / 1,5 / 1,25 / 0,7 | 1,1 | 1,2 | 0,95 |
| Kumpirci | 0,4 / 1,0 / 1,5 / 1,1 | 0,85 | 1,25 | 1,15 |
| Künefeci | 0,35 / 0,85 / 1,5 / 1,3 | 1,25 | 1,6 | 0,9 |
| Balık Ekmekçi (semt) | 0,5 / 1,5 / 1,35 / 0,65 | 0,8 | 0,75 | 1,25 |
| Kokoreççi (semt) | 0,3 / 0,8 / 1,3 / 1,6 | 0,95 | 1,1 | 1,0 |
| Baklavacı (semt) | 0,6 / 1,2 / 1,4 / 0,8 | 1,15 | 1,3 | 0,95 |
| Turşucu (semt) | 0,7 / 1,35 / 1,25 / 0,7 | 1,0 | 1,2 | 1,1 |
| Dondurmacı (semt) | 0,4 / 1,4 / 1,5 / 0,7 | 0,6 | 0,45 | 1,6 |
| Waffle Büfesi (semt) | 0,45 / 0,95 / 1,55 / 1,05 | 0,9 | 1,15 | 1,1 |

Bulutlu havada çarpan 1'dir.

**Hava**
- Süre dolunca yeni hava rastgele seçilir; aynıysa olay yayılmaz.
- Kış aylarında (Aralık, Ocak, Şubat): güneş %40, bulut %22, yağmur %13, kar %25.
- Diğer aylarda: güneş %55, bulut %25, yağmur %20; kar yağmaz.

**Özel olaylar (`EVENTS`)**

| Olay | Süre | Etki |
|---|---|---|
| Maç Çıkışı | 40 sn | Tüm talep ×2,5 |
| Turist Kafilesi | 60 sn | Tüm talep ×2 |
| Gurme Eleştirmen | 25 sn | Sokakta görünür; yakalanırsa 120 sn'lik kazanç + 2 boncuk |
| Cömert Müşteri | 20 sn | Yakalanırsa 60 sn'lik kazanç, %35 olasılıkla 1 boncuk |

- Yalnızca bir dükkân açıksa havuzda sadece yakalanan olaylar vardır (talep olayı tek dükkânda anlamsız).
- Yakalanan olay hemen biter; `specials`, eleştirmende ayrıca `critics` sayacı artar, günlük görevin `events` adımı ilerler.

**Toplu siparişler (`ORDER_KINDS`)**
- Açık dükkânlardan biri rastgele seçilir; tür (okul gezisi, düğün, ofis toplantısı, futbol takımı, vapur yolcuları,
  mahalle iftarı, film ekibi, turist rehberi) yalnız görünümdür.
- Süre 60, 70, 80 ya da 90 sn; hedef, o dükkânın o anki servis hızının %115–140'ı kadar müşteridir (en az 8):
  oyuncunun bir hamle (çalışan, elle servis, Bereket) yapmasını ister.
- Elle servis edilen her müşteri ilerlemeye +1 ekler.
- Hedef tutarsa ödül: ortalama kazancın 90 sn'liği (en az 50) ve 2–4 boncuk; süre dolarsa sipariş kaçar.

### 3.2 State and Data

`GameState`: `dayT`, `weather`, `weatherT`, `event`, `eventT`, `nextEventT`, `order` (`shop`, `kind`, `target`,
`progress`, `timeLeft`, `total`, `gems`), `nextOrderT`; sayaçlar `stats.specials`, `stats.critics`, `stats.orders`.

### 3.3 Integration Points

- Ekonomi: `computeRates` gün eğrisi, hava, olay çarpanı ve gece bonusunu uygular.
- Süsler ve mevsimler: `night` bonusunu artırır (bkz. `decor-upgrades.md`, `seasons.md`).
- 3D sahne: gökyüzü, ışık, yanan pencereler, yağmur ve kar parçacıkları (`weather.ts`), özel müşteri modeli.
- Arayüz: saat ve hava göstergesi, olay ve sipariş bildirimleri, sipariş çubuğu.
- Görevler ve başarımlar: `events`, `orders`, `critics` sayaçları.

## 4. Formulas

- Gün ilerlemesi: `dayT ← (dayT + dt / 360) mod 1`; saat `= (6 + 24 × dayT) mod 24`.
- Gün eğrisi: `x = ((dayT − 0,125) mod 1) × 4`, `a = ⌊x⌋`, `b = a + 1 (mod 4)`, `k = (1 − cos(π(x − a))) / 2`,
  `eğri = (c_a(1 − k) + c_b k) / ortalama(c)`. Ortalaması 1'dir (birim testi).
- Gece miktarı `g(dayT)`: 21:00–05:00 → 1; 18:00–21:00 → `(saat − 18) / 3`; 05:00–07:00 → `1 − (saat − 5) / 2`; gündüz 0.
- Anlık talep: `talep = taban × eğri(dayT) × hava_d × olayÇarpanı × (1 + night × g(dayT))` (diğer çarpanlar `economy.md`).
- Sipariş hedefi: `hedef = max(8, ⌈servis/sn × süre × (1,15 + 0,25u)⌉)`, `u ∈ [0,1)`, `süre ∈ {60, 70, 80, 90}`.
- Sipariş ödülü: `para = max(50, ortalamaKazanç/sn × 90)`, `boncuk = 2 + ⌊3u⌋`.
- Yakalama ödülü: `para = max(ortalamaKazanç/sn, 1) × saniye × tapÇarpanı` (eleştirmen 120 sn, cömert 60 sn).

Örnek: Çay Ocağı, saat 09:00, karlı. `eğri = 1,45 / 1,05 ≈ 1,38`, `hava = 2,1`; gece bonusu yok. Taban talebi
1 müşteri/sn olsaydı anlık talep `≈ 2,9` olur. Aynı saatte güneşte `≈ 1,24`.

## 5. Edge Cases

- `dayT` geri sarılırsa (yeni gün) gün sonu raporu bir kez yazılır; Günün Lezzeti yalnızca en az iki dükkân açıkken seçilir.
- Olay sürerken yeni olay seçilmez; olay bitince sayaç yeniden başlar.
- Siparişin dükkânı süre içinde kapanamaz (dükkânlar kapanmaz); taşınınca sipariş ve olay silinir (`prestige`).
- Yakalanabilir olmayan olayda `catchSpecial()` `null` döner, hiçbir şey değişmez.
- Çevrimdışı hesapta gün, hava ve olay yok sayılır; gece bonusu ortalama 0,4 ile eklenir.
- Kar kış dışındaki aylarda doğal olarak yağmaz; mevsim önizlemesi (`?debug`) bunu elle değiştirebilir.

## 6. Dependencies

Ekonomi (talep formülü), Süsler (gece bonusu), Mevsimler (gece ve talep), Elle servis (sipariş ilerlemesi),
Sokak yönetimi (gün sonu raporu), 3D sahne, Arayüz, Görevler ve başarımlar.

## 7. Tuning Knobs

| Düğme | Yer | Güvenli aralık | Etki |
|---|---|---|---|
| `DAY_LENGTH` (360 sn) | data.ts | 240–600 | Gün-gece temposu; kısa gün eğrileri anlamsızlaştırır |
| `SHOPS[].curve`, `.rain`, `.snow`, `.sun` | data.ts | Eğri 0,3–1,8; hava 0,4–2,2 | Dükkânların kişiliği |
| Hava süresi (90 + 120u sn) ve olasılıklar | sim.ts | Süre 60–300 sn | Havanın ne sık döndüğü |
| `EVENTS[].duration`, `.demandMult` | data.ts | Süre 15–90 sn, çarpan 1,5–3 | Olay heyecanı |
| Olay aralığı (80 + 110u sn) | sim.ts | 60–300 sn | Olay sıklığı |
| Sipariş süresi, hedef payı (1,15–1,40), ödül (90 sn, 2–4 boncuk) | sim.ts | Pay 1,05–1,6 | Siparişin zorluğu ve değeri |
| Başlangıç gecikmeleri (240 / 300 sn) | sim.ts | 120–600 sn | Yeni oyuncu yükü |

## 8. Acceptance Criteria

- [x] Gün eğrisinin ortalaması 1; gece miktarı 0..1; saat metni biçimi (birim testleri).
- [x] Sipariş zamanında biterse ödül verir, süre dolarsa kaçar (birim testi).
- [x] Bereket ve Günün Lezzeti çarpanları (birim testi).
- [ ] Hava olasılıkları ve olay havuzu (tek dükkânda yalnız yakalanan olaylar) için birim testi yok (bkz. açık sorular).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Hava ve olaylar `Math.random` kullanıyor; testte tohumlanamıyor. Rastgele kaynağı enjekte edilsin mi?

### Flagged Follow-Up Work

- Hava olasılıkları ve olay havuzu için birim testi (rastgele kaynağı enjekte edilince).
- Hava seçimi cihaz saatinin ayına bakıyor (`new Date()`); kış etkinliği ile kar olasılığı ayrı yerlerde tanımlı, tek kaynağa alınabilir.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | Koddan geriye dönük ilk sürüm (hikâye `tasarim-belgeleri/story-002`) |

# Ekonomi — Design Document

> **Status**: Approved (uygulamadan geriye dönük: `src/game/economy.ts`, `src/game/data.ts`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Okunur ekonomi

## Summary

Her dükkânın saniyelik kazancı, hizmet edilen müşteri sayısı ile müşteri başına fiyatın çarpımıdır.
Hizmet edilen müşteri, talep ile kapasiteden küçük olanıdır.

## 1. Overview

Ekonomi saf işlevlerden oluşur: durum (`GameState`) ve bağlam (gün saati, hava, olay, mevsim)
verilir, her dükkân için talep, kapasite, fiyat ve kazanç döner. Çizim ya da zamanlayıcı bilmez;
oyun, denge betiği ve testler aynı işlevleri kullanır.

## 2. Player Fantasy

"Dükkânımı tanıyorum." Kuyruk uzadığında çalışan almam, tezgâh boş kaldığında müşteri çekmem
gerektiğini görürüm; doğru hamle hemen karşılığını verir.

## 3. Detailed Design

### 3.1 Core Mechanics

- Dükkân seviyesi fiyatı doğrusal artırır; 25, 50, 100, 200… seviyelerde fiyat ×2 ve talep +%10.
- Çalışan sayısı kapasiteyi belirler (en çok 8); usta eğitimi hızı ve fiyatı artırır (5 kademe).
- Tarifler (15. ve 60. seviye) talebi artırır.
- Süsler tüm talebi, bazıları gece talebini artırır.
- Gün eğrisi, hava, özel olay, Günün Lezzeti, mevsim ve Bereket anlık çarpanlardır.
- Müdürü olan dükkânın kazancı paraya, olmayanınki sınırlı kasaya akar.

### 3.2 State and Data

Dükkân başına: `level`, `staff`, `manager`, `register`, `mastery`. Tanımlar `SHOPS` (9 dükkân;
9.'su semte göre değişir), `DECOR`, `UPGRADES`, `SEASONS` içindedir.

### 3.3 Integration Points

`Game.refresh()` her karede oranları yeniden hesaplar; arayüz ve sahne `game.rates` okur.
Çevrimdışı kazanç ve zaman atlama "ortalama" bağlamı kullanır (gün, hava ve olay yok sayılır).

## 4. Formulas

- `ms = milestoneCount(level)`
- `fiyat = taban × level × 2^ms × gelirÇarpanı × (1 + 0,1 × yıldız) × (Bereket ? 2 : 1) × (GününLezzeti ? 1,5 : 1) × (1 + 0,08 × ustalık)`
- `kapasite = (çalışan / hazırlamaSüresi) × hızÇarpanı × (1 + 0,15 × ustalık)`
- `talep = taban × süsÇarpanı × talepÇarpanı × (1 + 0,1 × ms) × (1 + 0,1 × (tarif − 1)) × mevsim × günEğrisi × hava × olay × (1 + gece × geceMiktarı)`
- `hizmet = min(talep, kapasite)`, `kazanç = hizmet × fiyat`
- Seviye maliyeti: `maliyet × büyüme^level` (n seviye için geometrik toplam)
- Çalışan maliyeti: `tabanÇalışan × 4,2^(çalışan − 1)`; usta eğitimi: `maliyet × 400 × 6^kademe`
- Kasa sınırı: `kazanç × 30 sn × kasaÇarpanı` (en az 10)
- Yıldız: `floor(sqrt(turKazancı / 1,6e10) × 10)`, yıldız başına +%10 kalıcı kazanç

## 5. Edge Cases

- Kapalı dükkân (seviye 0) sıfır üretir ve Günün Lezzeti olamaz.
- Çalışan 8'de, ustalık 5'te maliyet sonsuzdur; satın alma reddedilir.
- Çevrimdışı süre negatif ya da sayı değilse sıfır sayılır; üst sınır geliştirmelerle uzar.
- Bozuk ya da kurcalanmış kayıt alan alan doğrulanır (`migrate`).

## 6. Dependencies

Yukarı akış yok. Aşağı akış: tüm oyun kuralları (`sim.ts`), arayüz, sahnedeki kuyruklar.

## 7. Tuning Knobs

| Düğme | Yer | Güvenli aralık | Etki |
|---|---|---|---|
| Dükkân `cost`, `growth`, `price`, `prep`, `demand` | `SHOPS` | komşu dükkânla ~×15 maliyet, ~×3,75 fiyat | İlerleme hızı |
| `STAFF_GROWTH` (4,2) | data.ts | 3–5 | Çalışan almanın değeri |
| `MASTERY_SPEED` / `MASTERY_PRICE` | data.ts | 0,1–0,2 / 0,05–0,1 | Geç oyun derinliği |
| `RECIPE_DEMAND` (0,1), `RECIPE_LEVELS` | data.ts | 0,05–0,15 | Orta oyun hedefleri |
| `PRESTIGE_DIV` (1,6e10) | economy.ts | — | İlk taşınma zamanı |
| Mevsim çarpanları | `SEASONS` | 1,0–1,5 | Etkinlik hissi |

Değişiklikten sonra `npm run balance` çalıştırılır.

## 8. Acceptance Criteria

- [x] Hizmet edilen müşteri hiçbir zaman talebi ya da kapasiteyi aşmaz (birim testi).
- [x] Para hiçbir eylem sırasında negatif ya da sayı dışı olmaz (1 saatlik rastgele oyun testi).
- [x] Kusursuz oynayan bot ilk taşınmaya 60–90 dakikada ulaşır (`scripts/balance.ts`).
- [x] Her formül için en az bir birim testi vardır (`tests/economy.test.ts`, `tests/sim.test.ts`).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Mağaza sürümünde gelir modeli olacak mı (ödüllü reklam, satın alma)?

### Flagged Follow-Up Work

Geç oyun (3. semt sonrası) dengesi botla ölçülmedi.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | Koddan geriye dönük ilk sürüm |

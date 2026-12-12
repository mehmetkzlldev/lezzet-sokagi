# Mevsim etkinlikleri, hedefler ve rozetler — Design Document

> **Status**: Approved (uygulamadan geriye dönük: `SEASONS`, `seasonFor`, `SEASON_GOALS`, `Game.claimSeasonGoal`, `buildSeasonDecor`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Sokak yaşar

## Summary

Gerçek takvime bağlı beş etkinlik sokağı süsler, bazı lezzetlerin talebini artırır ve etkinlik
boyunca hizmet edilen müşteriye göre üç kademe ödül verir; son kademe kalıcı mevsim rozetidir.

## 1. Overview

| Etkinlik | Tarih | Genel talep | Gece | Öne çıkan dükkânlar |
|---|---|---|---|---|
| Kış Şenliği | 15 Aralık – 7 Ocak | ×1,10 | +0,2 | çay ×1,3, künefe ×1,2, kumpir, kokoreç ×1,15 |
| Ramazan Akşamları | Ramazan ayı (30 gün) | ×1,00 | +0,6 | künefe, baklava ×1,3, çay ×1,2, lahmacun ×1,15 |
| Bahar Şenliği | 1 Nisan – 15 Mayıs | ×1,15 | — | simit, turşu, waffle ×1,15 |
| Yaz Festivali | 1 Temmuz – 31 Ağustos | ×1,05 | +0,3 | dondurma ×1,4, mısır, midye ×1,3, balık ×1,25 |
| Hasat Zamanı | 1 Ekim – 15 Kasım | ×1,10 | — | kumpir ×1,25, mısır ×1,2, döner, baklava ×1,15 |

Ramazan, kışla çakışırsa önceliklidir.

## 2. Player Fantasy

"Sokağım da takvimle yaşıyor." Aralıkta fenerler yanar, ekimde tezgâhlar balkabağıyla dolar.

## 3. Detailed Design

### 3.1 Core Mechanics

- Etkinlik, uygulama açılışında ve takvim günü değişince `seasonFor(tarih)` ile belirlenir.
- Sahnede mevsim süsleri kurulur: kış ve Ramazan'da gece ışıyan fenerler, baharda bayrak ve
  çiçek, yazda festival çadırları, sonbaharda balkabağı ve hasat kasaları (CC0 modeller).
- Hedefler: 500 / 5.000 / 30.000 müşteri → 5 / 10 / 25 nazar boncuğu; sonuncusu rozet.
- Rozetler kalıcıdır ve taşınmada silinmez; Görevler panelinde beşlik koleksiyon.

### 3.2 State and Data

`seasonRun = { key, served, claimed }` (key: `etkinlik-yıl`; kış ocakta önceki yılın anahtarını
kullanır), `badges: string[]`.

### 3.3 Integration Points

Ekonomi bağlamına `season` verilir (talep ve gece çarpanı). Sokak panelinde etkinlik kartı ve
hedef çubuğu, dükkân panelinde o dükkânın mevsim bonusu gösterilir.

## 4. Formulas

- `talep ×= mevsim.talep × mevsim.dükkân[id] (yoksa 1)`
- `geceBonusu = süsGecesi + mevsim.gece`; `talep ×= 1 + geceBonusu × geceMiktarı(saat)`
- Ramazan başlangıçları (yaklaşık, ±1 gün): 2026-02-18, 2027-02-08, 2028-01-28, 2029-01-16,
  2030-01-06, 2030-12-26, 2031-12-15

## 5. Edge Cases

- Etkinlik yokken müşteri sayılmaz ve ödül alınamaz.
- Aynı etkinlik yeni yılda başlarsa ilerleme sıfırlanır; rozet ikinci kez eklenmez.
- Kayıtta bozuk `seasonRun` / `badges` doğrulanır (bilinmeyen rozet atılır).
- 2031 sonrası Ramazan tarihleri tabloda yok: o yıldan sonra Ramazan etkinliği açılmaz.

## 6. Dependencies

Ekonomi, Kayıt, 3D sahne (süsler), Arayüz (kart, rozetler).

## 7. Tuning Knobs

| Düğme | Yer | Güvenli aralık |
|---|---|---|
| `SEASONS[].demand`, `.shops`, `.night` | data.ts | 1,0–1,5 / 1,0–1,5 / 0–1 |
| `SEASON_GOALS` | data.ts | Son hedef, etkinlik süresi içinde düzenli oynayana ulaşılabilir olmalı |

## 8. Acceptance Criteria

- [x] Tarih aralıkları ve Ramazan önceliği doğru (birim testi).
- [x] Hedefler sırayla alınır, son hedef rozet verir, rozet tekrarlanmaz (birim testi).
- [x] Beş mevsimin süsleri kurulur ve etkinlik bitince kaldırılır, bellek sızıntısı yok (uçtan uca + ölçüm).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Mevsime özel satın alınabilir süsler olsun mu?

### Flagged Follow-Up Work

Ramazan tablosunu 2031 sonrasına uzatmak.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | Koddan geriye dönük ilk sürüm |

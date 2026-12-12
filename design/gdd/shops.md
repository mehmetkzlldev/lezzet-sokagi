# Dükkânlar, çalışan, müdür, ustalık ve tarifler — Design Document

> **Status**: Approved (uygulamadan geriye dönük: `SHOPS`, `Game.buyLevels/hire/hireManager/train/collect`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Okunur ekonomi

## Summary

Dokuz dükkân sırayla açılır. Her dükkânda dört yatırım yolu vardır: seviye (fiyat), çalışan
(kapasite), usta eğitimi (hız + fiyat) ve müdür (otomatik toplama). Tarifler seviyeyle açılır.

## 1. Overview

Simit → Çay Ocağı → Mısır Arabası → Midyeci → Dönerci → Lahmacun Fırını → Kumpirci → Künefeci →
semt dükkânı. Bir dükkân ancak öncekiler açıkken açılabilir (sokakta sıradaki arsa).

## 2. Player Fantasy

"Tezgâhımı tanıyorum": ustam yetiştikçe tezgâhım hızlanır, menüm uzar, kuyruğum kısalır.

## 3. Detailed Design

### 3.1 Core Mechanics

- **Seviye**: ×1, ×10 ya da Maks alınır. 25, 50, 100, 200 … 1000 ve sonrasında her 100 seviyede
  fiyat ×2, talep +%10; sahnede tezgâh süslenir (bayrak, ışıklı tabela, altın yıldız).
- **Çalışan**: en çok 8. Sahnede en çok 3 çalışan görünür.
- **Usta eğitimi**: 5 kademe (Çırak → Kalfa → Usta → Baş Usta → Üstat → Efsane Usta).
- **Müdür**: kasayı kendisi toplar; müdürsüz dükkânın kazancı kasada birikir (30 sn'lik sınır).
- **Tarif defteri**: 3 tarif; 1., 15. ve 60. seviyede. Açılan tarif menü panosuna yazılır.
- **Günün Lezzeti**: her oyun gününde açık bir dükkân seçilir: fiyat ×1,5, talep ×1,25.

### 3.2 State and Data

Dükkân başına `level`, `staff`, `manager`, `register`, `mastery`. Tanım: `SHOPS[i]` (fiyat,
hazırlama süresi, talep, maliyet, büyüme, çalışan/müdür maliyeti, gün eğrisi, hava çarpanları,
renk, tente). Menü: `MENU[id]`.

### 3.3 Integration Points

Sahne: tezgâh modeli, kuyruk, çalışanlar, seviye süsü, menü panosu (tarif sayısı değişince
tezgâh yeniden kurulur). Arayüz: dükkân paneli ve dükkân listesi.

## 4. Formulas

Bkz. `design/gdd/economy.md` §4. Ek: usta eğitimi `maliyet × 400 × 6^kademe`; tarif talebi
`1 + 0,1 × (açıkTarif − 1)`.

## 5. Edge Cases

- Kapalı dükkân eğitilemez, çalışan ya da müdür alamaz.
- Tek alımda iki tarif eşiği aşılırsa ikisi de duyurulur.
- Günün Lezzeti kapanmış dükkânda kalamaz (`-1`'e döner).

## 6. Dependencies

Ekonomi, 3D sahne, Arayüz.

## 7. Tuning Knobs

`SHOPS[]` değerleri, `MAX_STAFF` (8), `STAFF_GROWTH` (4,2), `MASTERY_*`, `RECIPE_LEVELS`,
`RECIPE_DEMAND`, `SPECIAL_PRICE` / `SPECIAL_DEMAND`.

## 8. Acceptance Criteria

- [x] Para yetmezse hiçbir alım yapılmaz; üst sınırda alım reddedilir (birim testi).
- [x] Usta eğitimi kapasiteyi ×1,15, fiyatı ×1,08 artırır (birim testi).
- [x] Tarif eşikleri ve menü panosu yenilenmesi doğru (birim + uçtan uca test).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Yok.

### Flagged Follow-Up Work

Sahnede 3'ten fazla çalışanın görünmemesi bilinçli (performans); gerçek cihazda yeniden bakılabilir.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | Koddan geriye dönük ilk sürüm |

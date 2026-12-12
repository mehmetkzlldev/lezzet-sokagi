# Elle servis — Design Document

> **Status**: Approved (uygulandı: `Game.tickHand`, `Game.serveByHand`, `World.syncHand`, `UI.updateOrders`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Sokak yaşar, Okunur ekonomi

## Summary

Çalışanların yetişemediği müşteriler tezgâhın önünde bekler; başlarında siparişleri ve sabır halkası
görünür. Oyuncu siparişe dokunarak servis eder: hızlı servis bahşiş, art arda servis kombo kazandırır.
Sabrı biten müşteri kızıp gider. Çalışan aldıkça bekleyen azalır, servis onlara geçer.

## 1. Overview

Oyunun etkin katmanıdır: kendiliğinden işleyen ekonominin (çalışan kapasitesi) üstüne, oyuncunun
elleriyle yetiştiği fazla talep eklenir. Boşta bırakılan oyun eskisi gibi kazanır; oynayan oyuncu
belirgin biçimde daha hızlı ilerler.

## 2. Player Fantasy

"Tezgâhın başındayım": kalabalık geldiğinde kolları sıvayıp tek tek yetiştiriyorum; büyüdükçe
çalışanlarım devralıyor, ben yeni tezgâhlara koşuyorum.

## 3. Detailed Design

### 3.1 Core Mechanics

- Bir dükkânın fazla talebi `max(0, talep − kapasite)` tezgâha bekleyen müşteri olarak gelir
  (dükkân başına en çok 0,7 müşteri/sn ve aynı anda en çok 4 kişi).
- Müşteri açık tariflerden birini ister; 2. ve 3. tarif daha pahalıdır (baloncukta ★).
- Dokununca: fiyat × tarif çarpanı × (1 + bahşiş) × (1 + kombo). Para doğrudan cebe girer.
- Sabır 14 sn; halka yeşil → sarı → kırmızı. Biten müşteri gider (kaybedilen müşteri sayılır).
- Öğretici: ilk adım 3 elle servis; ikinci adım kasa toplama ve seviye.

### 3.2 State and Data

`Game.waiting[dükkân]: HandCustomer[]` (kayda yazılmaz). İstatistikler: `handServed`, `lost`, `bestCombo`.
Ayarlar: `HAND`, `RECIPE_PRICE` (`src/game/data.ts`).

### 3.3 Integration Points

Sahne yalnızca kameraya yakın tezgâhların bekleyenlerini kişi olarak gösterir (sol yarı); çalışanların
kuyruğu sağ yarıdadır ve en çok 3 kişidir. Sipariş ilerlemesine, görevlere ve başarımlara sayılır.

## 4. Formulas

- `gelişHızı = min(max(0, talep − kapasite), 0,7)` müşteri/sn
- `bahşiş = 0,5 × max(0, 1 − bekleme / sabır)`
- `kombo`: 3 sn içinde art arda servis +1 (en çok 10); kazanç çarpanı `1 + 0,1 × (kombo − 1)`
- `kazanç = fiyat × [1; 1,4; 2][tarif] × (1 + bahşiş) × kombo çarpanı`

## 5. Edge Cases

- Kapasite talebi karşılıyorsa bekleyen olmaz (çalışanlar yetişiyor).
- Kapalı dükkâna müşteri gelmez; taşınınca bekleyenler ve kombo sıfırlanır.
- Aynı müşteriye iki kez servis edilemez; kamera uzaktayken bekleyenler mantıkta sürer, dönünce yerinde görünür.

## 6. Dependencies

Ekonomi (talep, kapasite, fiyat), Dükkânlar (tarifler), 3D sahne, Arayüz.

## 7. Tuning Knobs

`HAND.patience`, `HAND.maxWaiting`, `HAND.maxRate`, `HAND.tipMax`, `HAND.comboWindow/Step/Max`, `RECIPE_PRICE`.

## 8. Acceptance Criteria

- [x] Fazla talep bekleyen müşteriye dönüşür, sınır aşılmaz; kapasite yetiyorsa bekleyen yok (birim).
- [x] Bahşiş, kombo, sabır, sipariş ilerlemesi, taşınmada temizlik (birim).
- [x] Siparişe dokununca servis, öğretici 3 serviste ilerler (uçtan uca).
- [x] Uzun oturumda bellek dengede (ölçüm).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Yok.

### Flagged Follow-Up Work

Telefonda dokunma hedeflerinin rahatlığı gerçek cihazda denenmeli.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | İlk sürüm (proje sahibinin "oynanabilir değil" geri bildirimi üzerine) |
| 2026-12-12 | Oynanabilirlik turu: yakın kamera, hızlı işlem çubuğu (Topla / Seviye / Çalışan-Müdür / Aç), 🎯 hedef, üstte kısa öğretici, ayrık sipariş baloncukları, kasa baloncuğu yalnızca toplar, özel müşteri tezgâhların önünde dolaşır |

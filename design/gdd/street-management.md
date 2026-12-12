# Sokak yönetimi: fiyat politikası, memnuniyet, gün sonu raporu — Design Document

> **Status**: Approved (ilk dilim uygulandı)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Okunur ekonomi

## Summary

Her dükkânın fiyatı (Ucuz / Normal / Pahalı) oyuncunun kararıdır; müşteri memnuniyeti servis
kalitesine göre değişir ve talebi etkiler. Her oyun günü sonunda rapor, kararların sonucunu gösterir.

## 1. Overview

Elle servisin üstüne yönetim katmanı: oyuncu dar boğaza göre fiyatı ayarlar, kaçan müşterileri
azaltmaya çalışır, raporla en iyi ve en sorunlu tezgâhını görür.

## 2. Player Fantasy

"Esnafın aklı": kuyruk varsa fiyatı yükseltirim, tezgâh boşsa indiririm; müşterim memnunsa çoğalır.

## 3. Detailed Design

### 3.1 Core Mechanics

- **Fiyat politikası** (dükkân başına): Ucuz fiyat ×0,8 talep ×1,35; Normal ×1; Pahalı fiyat ×1,3 talep ×0,72.
  Kapasite dar boğazsa pahalı, talep dar boğazsa ucuz daha çok kazandırır.
- **Memnuniyet** (0–100, başlangıç 70): bahşişli hızlı servis +0,6, kaçan müşteri −4; dakikada 1,5 puan
  başlangıca doğru döner. Talep çarpanı ×0,85 ile ×1,15 arası.
- **Gün sonu raporu**: kazanç, müşteri, elle servis, kaçan, günün yıldızı, en çok müşteri kaçıran tezgâh
  ve öneri. Bildirim olarak gelir; Dükkânlar panelinin başında durur.

### 3.2 State and Data

`shops[i].tier` (0..2), `shops[i].sat` (0..100) kayıtta; rapor kayıtta tutulmaz (`Game.lastReport`).
Ayarlar: `PRICE_TIERS`, `SATISFACTION`.

### 3.3 Integration Points

Ekonomide fiyat ve talep çarpanı; elle servis memnuniyeti değiştirir; arayüzde dükkân paneli ve Dükkânlar paneli.

## 4. Formulas

- `fiyat ×= PRICE_TIERS[tier].price`, `talep ×= PRICE_TIERS[tier].demand × (0,85 + 0,3 × memnuniyet/100)`

## 5. Edge Cases

- Kapalı dükkânda fiyat değiştirilemez; aynı politika yeniden seçilmez.
- Eski kayıtlar Normal ve 70 memnuniyetle gelir; bozuk değerler sınırlanır.
- Hiç kazanılmayan günün raporu gösterilmez.

## 6. Dependencies

Ekonomi, Elle servis, Arayüz.

## 7. Tuning Knobs

`PRICE_TIERS`, `SATISFACTION.*`.

## 8. Acceptance Criteria

- [x] Politikalar fiyatı ve talebi doğru çarpar; kuyrukta pahalı, boştayken ucuz kârlı (birim).
- [x] Memnuniyet artar, düşer, dengeye döner, talebi etkiler; kayıt doğrulaması (birim).
- [x] Gün sonu raporu doğru sayar (birim); panelde görünür, seçici çalışır (uçtan uca).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Sonraki dilim: tezgâh yerini kendin seçme, rakip tezgâh olayları, açılış saatleri.

### Flagged Follow-Up Work

Geç oyunda memnuniyetin etkisi botla ölçülmedi.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | İlk dilim |

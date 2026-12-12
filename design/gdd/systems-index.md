# Systems Index: Lezzet Sokağı

> **Status**: Approved
> **Created**: 2026-12-12
> **Last Updated**: 2026-12-12
> **Source Concept**: design/gdd/game-concept.md

---

## Overview

Oyun, saf bir ekonomi çekirdeğinin (talep ↔ kapasite) üstüne kurulu ilerleme, canlılık ve sunum
sistemlerinden oluşur. Bütün sistemler uygulanmış durumdadır; tasarım belgeleri koddan geriye
dönük yazılıyor (önce ekonomi).

---

## Systems Enumeration

| # | System Name | Category | Priority | Status | Design Doc | Depends On |
|---|-------------|----------|----------|--------|------------|------------|
| 1 | Ekonomi (talep, kapasite, fiyat, maliyet) | Core | MVP | Implemented | design/gdd/economy.md | — |
| 2 | Kayıt ve kayıt taşıma | Core | MVP | Implemented | design/gdd/save.md | Ekonomi |
| 3 | Dükkânlar, çalışan, müdür | Gameplay | MVP | Implemented | design/gdd/shops.md | Ekonomi |
| 4 | Usta eğitimi | Progression | MVP | Implemented | design/gdd/shops.md | Dükkânlar |
| 5 | Tarif defteri | Progression | MVP | Implemented | design/gdd/shops.md | Dükkânlar |
| 6 | Sokak süsleri | Progression | MVP | Implemented | design/gdd/decor-upgrades.md | Ekonomi |
| 7 | Esnaf Defteri (geliştirmeler) | Progression | MVP | Implemented | design/gdd/decor-upgrades.md | Ekonomi |
| 8 | Gün-gece ve hava | Gameplay | MVP | Implemented | design/gdd/day-weather-events.md | Ekonomi |
| 9 | Mevsim etkinlikleri, hedefler, rozetler | Gameplay | Vertical Slice | Implemented | design/gdd/seasons.md | Ekonomi, Gün-gece |
| 10 | Özel olaylar ve siparişler | Gameplay | MVP | Implemented | design/gdd/day-weather-events.md | Dükkânlar |
| 11 | Günün Lezzeti ve Bereket | Gameplay | MVP | Implemented | design/gdd/shops.md | Ekonomi |
| 12 | Taşınma (prestij) ve semt dükkânı | Progression | MVP | Implemented | design/gdd/prestige.md | Ekonomi, Dükkânlar |
| 13 | Çevrimdışı kazanç | Economy | MVP | Implemented | design/gdd/save.md | Ekonomi, Kayıt |
| 14 | Günlük görevler, başarımlar, giriş ödülü | Meta | MVP | Implemented | design/gdd/meta.md | hepsi |
| 15 | Kedi albümü, köpekler, kuşlar | Meta | Vertical Slice | Implemented | design/gdd/meta.md | Sahne |
| 16 | 3D sahne (modeller, ışık, su, kalabalık) | Presentation | MVP | Implemented | — | Dükkânlar, Süsler |
| 17 | Arayüz (HUD, paneller, öğretici) | UI | MVP | Implemented | — | hepsi |
| 18 | Ses (efekt, müzik, ortam) | Audio | MVP | Implemented | — | — |
| 19 | Platform köprüsü (kayıt, bildirim, titreşim, paylaşım) | Core | MVP | Implemented | — | Kayıt |
| 20 | Elle servis (bekleyen müşteri, bahşiş, kombo) | Gameplay | MVP | Implemented | design/gdd/hand-service.md | Ekonomi, Dükkânlar |
| 21 | Sokak yönetimi (fiyat politikası, memnuniyet, gün sonu raporu) | Gameplay | MVP | Implemented | design/gdd/street-management.md | Ekonomi, Elle servis |
| 22 | Mutfak: pişirme oyunu (mesai, 14 mutfak × 10 gün) | Gameplay | MVP | Implemented | design/gdd/cooking.md | Ekonomi, Kayıt |

---

## Categories

Core, Gameplay, Progression, Economy, Meta, Presentation, UI, Audio.

---

## Priority Tiers

MVP: ilk oynanabilir sürümde olan her şey. Vertical Slice: sonradan eklenen zenginleştirmeler.

---

## Dependency Map

### Foundation Layer (no dependencies)

Ekonomi, Ses.

### Core Layer (depends on foundation)

Kayıt, Dükkânlar, Gün-gece ve hava, Platform köprüsü.

### Feature Layer (depends on core)

Ustalık, Tarifler, Süsler, Geliştirmeler, Mevsimler, Olaylar ve siparişler, Taşınma, Çevrimdışı kazanç.

### Presentation Layer (depends on features)

3D sahne, Arayüz.

### Polish Layer (depends on everything)

Görevler, başarımlar, kedi albümü.

---

## Recommended Design Order

Geriye dönük belgeleme: Ekonomi, Taşınma, Mevsimler, Dükkânlar, Kayıt tamam. Sırada: olaylar ve siparişler, süsler ve geliştirmeler, sahne, arayüz.

---

## Circular Dependencies

Yok. `src/game/` hiçbir sunum katmanını içe aktarmaz (bkz. docs/architecture/adr-0001-katmanli-mimari.md).

---

## High-Risk Systems

3D sahne (telefon performansı ölçülmedi), Platform köprüsü (gerçek cihazda denenmedi).

---

## Progress Tracker

| Ölçü | Değer |
|---|---|
| Uygulanan sistem | 19 / 19 |
| Tasarım belgesi kapsanan | 10 / 19 (5 belge) |
| Birim testi | 48 |
| Uçtan uca adım | 53 |

---

## Next Steps

Kalan sistemlerin tasarım belgeleri `/reverse-document` ile koddan çıkarılacak.

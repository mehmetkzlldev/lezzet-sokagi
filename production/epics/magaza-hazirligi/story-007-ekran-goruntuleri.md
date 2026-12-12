# Story 007: Mağaza ekran görüntüleri (otomatik çekim)

> **Epic**: Mağaza hazırlığı
> **Status**: Complete
> **Layer**: Presentation
> **Type**: Visual/Feel
> **Estimate**: M
> **Manifest Version**: N/A — `docs/architecture/control-manifest.md` yok
> **Last Updated**: 2026-12-12

## Context

**GDD**: `design/gdd/game-concept.md`
**Requirement**: `TR-store-???` (TR kayıt defterinde bu sistem için kayıt yok)

**ADR Governing Implementation**: N/A — oyun koduna dokunmaz; yapı çıktısını çeker
**ADR Decision Summary**: N/A
**ADR Version**: N/A

**Engine**: Web (Vite 8.4.2; three ^0.187.0) | **Risk**: LOW
**Engine Notes**: Playwright 1.64.1 (VERSION.md sabiti); yazılım GL'de kare hızı düşük, çekimden önce sahnenin durulması beklenir.

---

## Acceptance Criteria

- [x] `scripts/store-shots.cjs` hazır kayıtlarla 5 sahneyi (mutfak, sokak gündüz, sokak gece, mevsim etkinliği,
  dükkân paneli) Türkçe ve İngilizce çeker.
- [x] Boyutlar: iPhone 6,9" (1320×2868), iPhone 6,5" (1284×2778), iPad 13" (2064×2752; iOS projesi iPad'i de
  destekliyor: `TARGETED_DEVICE_FAMILY = "1,2"`), Android telefon (1080×1920);
  çıktı `production/store/screenshots/<boyut>/<dil>/NN-ad.png`.
- [x] Görüntülerde açık pencere, öğretici balonu, hata ayıklama izi ve konsol hatası yoktur; her görsel elle
  gözden geçirilir ve kanıt dosyasına not düşülür.

---

## Implementation Notes

- `tests/e2e/smoke.cjs` içindeki kayıt tohumlama (`addInitScript`) yöntemi kullanılır.
- Gün saati ve mevsim `__game` kancalarıyla sabitlenir (`?debug`); çekim yayın yapısında kancasız görünümle aynı olmalı.

---

## Out of Scope

- Görsel üstü pazarlama başlıkları ve çerçeveli tanıtım görselleri (sonraki sprint).
- Tanıtım videosu.

---

## Files

- `scripts/store-shots.cjs`
- `production/store/screenshots/**`

---

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

---

## Test Evidence

**Story Type**: Visual/Feel
**Required evidence**: Görüntüler `production/store/screenshots/` + `production/qa/evidence/story-007-ekran-goruntuleri-evidence.md`.

**Status**: [x] 2026-12-12 — 30 görüntü ve gözden geçirme: `production/qa/evidence/story-007-ekran-goruntuleri-evidence.md`.
iPad 13" boyutu, proje sahibinin iOS'ta iPad desteğini kapatma kararıyla (BUG-001) kapsamdan çıktı.

---

## Dependencies

- Depends on: None
- Unlocks: None

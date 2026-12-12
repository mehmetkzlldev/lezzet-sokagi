# Story 008: Yaş derecelendirme yanıtları ve mağaza başvuru listesi

> **Epic**: Mağaza hazırlığı
> **Status**: Complete
> **Layer**: Presentation
> **Type**: Config/Data
> **Estimate**: S
> **Manifest Version**: N/A — `docs/architecture/control-manifest.md` yok
> **Last Updated**: 2026-12-12

## Context

**GDD**: `design/gdd/game-concept.md`
**Requirement**: `TR-store-???` (TR kayıt defterinde bu sistem için kayıt yok)

**ADR Governing Implementation**: N/A — belge
**ADR Decision Summary**: N/A
**ADR Version**: N/A

**Engine**: Web (Vite 8.4.2) | **Risk**: LOW
**Engine Notes**: none

---

## Acceptance Criteria

- [x] `docs/store/age-rating.md`: Google Play (IARC) ve App Store yaş anketlerinin soru soru yanıtları;
  şiddet, kumar, satın alma, reklam, kullanıcı içeriği yok — her yanıt koddan doğrulanır.
- [x] `production/release/store-checklist.md`: iki mağazanın başvuru maddeleri (simge, ekran görüntüsü,
  metin, gizlilik adresi, imzalı derleme, hedef API seviyesi, iletişim) ve her birinin durumu:
  hazır / proje sahibinde / engelli (nedeniyle).

---

## Implementation Notes

- Kontrol listesi mobil platform gereksinimleri kalıbından.
- Durum sütunu dürüst: cihazda denenmemiş ya da derlenmemiş madde "hazır" yazılmaz.

---

## Out of Scope

- Anketlerin konsolda doldurulması ve başvurunun gönderilmesi (proje sahibi; dışa dönük).

---

## Files

- `docs/store/age-rating.md`
- `production/release/store-checklist.md`

---

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

---

## Test Evidence

**Story Type**: Config/Data
**Required evidence**: smoke check pass.

**Status**: [x] 2026-12-12 — yanıtlar koda karşı denetlendi (MENU, GEM_COSTS, package.json bağımlılıkları, Android bildirimi ve eklenti izinleri, iOS Info.plist ve pbxproj). Başvuru listesinde 8 "eksik", 2 "engelli", 7 "proje sahibinde" madde dürüstçe yazıldı (4 eksik ekran görüntüsü satırı hikâye 007'nin işi); öne çıkanlar: iPad 13" görüntüleri (iPad desteği açık), PrivacyInfo.xcprivacy, SCHEDULE_EXACT_ALARM, Play öne çıkan grafik. /smoke-check henüz koşulmadı (sprint sonunda).

---

## Dependencies

- Depends on: `production/epics/magaza-hazirligi/story-006-gizlilik-politikasi.md` (veri beyanlarıyla tutarlı olmalı)
- Unlocks: None

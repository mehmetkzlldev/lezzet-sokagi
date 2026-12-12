# Story 002: Gün-gece, hava, özel olaylar ve siparişler belgesi

> **Epic**: Tasarım belgeleri
> **Status**: Complete
> **Layer**: Feature
> **Type**: Config/Data
> **Estimate**: S
> **Manifest Version**: N/A — `docs/architecture/control-manifest.md` yok
> **Last Updated**: 2026-12-12

## Context

**GDD**: `design/gdd/day-weather-events.md` (bu hikâye yazar)
**Requirement**: `TR-daynight-???`, `TR-events-???` (TR kayıt defterinde kayıt yok)

**ADR Governing Implementation**: N/A — koddan geriye dönük belge; kod değişmez
**ADR Decision Summary**: N/A
**ADR Version**: N/A

**Engine**: Web (Vite 8.4.2) | **Risk**: LOW
**Engine Notes**: none

---

## Acceptance Criteria

- [x] `design/gdd/day-weather-events.md`: 7 bölüm (Overview → Acceptance Criteria, Formulas dahil); değerler
  `DAY_LENGTH`, `EVENTS`, `ORDER_KINDS`, `BOOST_DURATION`, `BOOST_COOLDOWN` ve hava modülüyle birebir.
- [x] Hava ve gün saatinin talebe etkisi formülle yazılır; olay ve sipariş aralıkları (`nextEventT`, `nextOrderT`) açıklanır.
- [x] `systems-index.md` 8 ve 10 numaralı satırlar güncellenir; `gdd-structure-check.sh` temiz.

---

## Implementation Notes

- Kod ile belge çelişirse kod doğrudur; çelişki "Açık sorular" bölümüne yazılır.

---

## Out of Scope

- Story 001, 003. Hava görselleri (`src/three/weather.ts`) yalnız bağımlılık olarak anılır.

---

## Files

- `design/gdd/day-weather-events.md`, `design/gdd/systems-index.md`

---

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

---

## Test Evidence

**Story Type**: Config/Data
**Required evidence**: `gdd-structure-check.sh` temiz çıktısı.

**Status**: [x] 2026-12-12 — `gdd-structure-check.sh design/gdd/day-weather-events.md`: 8 bölümün 8'i var. Tablo değerleri koddan okundu (node ile `src/game/data.ts` içinden), örnek hesaplar betikle doğrulandı. Kod ile belge çelişkisi bulunmadı; eksik testler belgenin açık sorularında.

---

## Dependencies

- Depends on: None
- Unlocks: None

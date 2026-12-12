# Story 001: Sokak süsleri ve Esnaf Defteri belgesi

> **Epic**: Tasarım belgeleri
> **Status**: Complete
> **Layer**: Feature
> **Type**: Config/Data
> **Estimate**: S
> **Manifest Version**: N/A — `docs/architecture/control-manifest.md` yok
> **Last Updated**: 2026-12-12

## Context

**GDD**: `design/gdd/decor-upgrades.md` (bu hikâye yazar)
**Requirement**: `TR-decor-???`, `TR-upgrades-???` (TR kayıt defterinde kayıt yok)

**ADR Governing Implementation**: N/A — koddan geriye dönük belge; kod değişmez
**ADR Decision Summary**: N/A
**ADR Version**: N/A

**Engine**: Web (Vite 8.4.2) | **Risk**: LOW
**Engine Notes**: none

---

## Acceptance Criteria

- [x] `design/gdd/decor-upgrades.md`: Overview, Player Fantasy, Detailed Rules, Formulas, Edge Cases,
  Dependencies, Acceptance Criteria; değerler `DECOR` ve `UPGRADES` (`src/game/data.ts`) ile birebir.
- [x] Her formül değişkenleriyle yazılır ve bir birim testine ya da koddaki işleve bağlanır.
- [x] `design/gdd/systems-index.md` 6 ve 7 numaralı satırların Design Doc sütunu güncellenir;
  belge yapı denetimi eksik bölüm bildirmez.

---

## Implementation Notes

- Biçim: `design/gdd/seasons.md` gibi; başlıkta "uygulamadan geriye dönük" ve kaynak işlev adları.
- Kod ile belge çelişirse kod doğrudur; çelişki belgenin "Açık sorular" bölümüne yazılır, kod değiştirilmez.

---

## Out of Scope

- Story 002, 003: diğer sistemler. Denge değişikliği.

---

## Files

- `design/gdd/decor-upgrades.md`, `design/gdd/systems-index.md`

---

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

---

## Test Evidence

**Story Type**: Config/Data
**Required evidence**: `gdd-structure-check.sh` temiz çıktısı.

**Status**: [x] 2026-12-12 — `gdd-structure-check.sh design/gdd/decor-upgrades.md`: 8 bölümün 8'i var. Tablo değerleri koddan okundu (node ile `src/game/data.ts` içinden), örnek hesaplar betikle doğrulandı. Kod ile belge çelişkisi bulunmadı; eksik testler belgenin açık sorularında.

---

## Dependencies

- Depends on: None
- Unlocks: None

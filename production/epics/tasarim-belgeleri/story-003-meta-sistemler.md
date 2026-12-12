# Story 003: Görevler, başarımlar, giriş ödülü ve kedi albümü belgesi

> **Epic**: Tasarım belgeleri
> **Status**: Complete
> **Layer**: Feature
> **Type**: Config/Data
> **Estimate**: S
> **Manifest Version**: N/A — `docs/architecture/control-manifest.md` yok
> **Last Updated**: 2026-12-12

## Context

**GDD**: `design/gdd/meta.md` (bu hikâye yazar)
**Requirement**: `TR-meta-???` (TR kayıt defterinde kayıt yok)

**ADR Governing Implementation**: N/A — koddan geriye dönük belge; kod değişmez
**ADR Decision Summary**: N/A
**ADR Version**: N/A

**Engine**: Web (Vite 8.4.2) | **Risk**: LOW
**Engine Notes**: none

---

## Acceptance Criteria

- [x] `design/gdd/meta.md`: 7 bölüm (Formulas dahil); değerler `TASK_POOL`, `ACHIEVEMENTS`, `LOGIN_REWARDS`,
  `CAT_NAMES` ve `GEM_COSTS` ile birebir.
- [x] Günlük görev seçimi, giriş serisinin kırılması ve sıfırlanma saati kenar durumlarıyla yazılır.
- [x] `systems-index.md` 14 ve 15 numaralı satırlar güncellenir; `gdd-structure-check.sh` temiz.

---

## Implementation Notes

- Kod ile belge çelişirse kod doğrudur; çelişki "Açık sorular" bölümüne yazılır.

---

## Out of Scope

- Story 001, 002. Yeni başarım ya da görev eklemek.

---

## Files

- `design/gdd/meta.md`, `design/gdd/systems-index.md`

---

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

---

## Test Evidence

**Story Type**: Config/Data
**Required evidence**: `gdd-structure-check.sh` temiz çıktısı.

**Status**: [x] 2026-12-12 — `gdd-structure-check.sh design/gdd/meta.md`: 8 bölümün 8'i var. Tablo değerleri koddan okundu (node ile `src/game/data.ts` içinden), örnek hesaplar betikle doğrulandı. Kod ile belge çelişkisi bulunmadı; eksik testler belgenin açık sorularında.

---

## Dependencies

- Depends on: None
- Unlocks: None

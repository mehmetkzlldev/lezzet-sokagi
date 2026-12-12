# Story 006: Gizlilik politikası, veri beyanları ve oyun içi bağlantı

> **Epic**: Mağaza hazırlığı
> **Status**: Complete
> **Layer**: Presentation
> **Type**: UI
> **Estimate**: M
> **Manifest Version**: N/A — `docs/architecture/control-manifest.md` yok
> **Last Updated**: 2026-12-12

## Context

**GDD**: `design/gdd/save.md` (verinin nerede tutulduğu)
**Requirement**: `TR-store-???` (TR kayıt defterinde bu sistem için kayıt yok)

**ADR Governing Implementation**: ADR-0001: Mantık, sahne ve arayüzün katmanlara ayrılması
**ADR Decision Summary**: Oyun kuralları `src/game/` içinde saf TypeScript; sahne ve arayüz bu katmanı okur, tersi olmaz.
**ADR Version**: 2026-12-12

**Engine**: Web (Vite 8.4.2) | **Risk**: LOW
**Engine Notes**: none

---

## Acceptance Criteria

- [x] `docs/store/privacy-policy-tr.md` ve `-en.md`: toplanan veri, saklandığı yer, üçüncü taraflar, çocuklar,
  iletişim. Her iddia koddan doğrulanır (ağ isteği yok: CSP `connect-src 'self' data: blob:`; kayıt cihazda).
- [x] `docs/store/data-safety.md`: Google Play "Veri güvenliği" ve App Store "Uygulama gizliliği" formlarının
  soru soru yanıtları, gerekçesiyle.
- [x] Ayarlar panelinde "Gizlilik" satırı politikayı oyun içinde, ağ olmadan, seçili dilde açar; kapatılabilir,
  klavyeyle erişilir, dokunma hedefi ≥44 px; uçtan uca testle sınanır.

---

## Implementation Notes

- Metin tek kaynaktan: `docs/store/privacy-policy-*.md` yapı sırasında içe alınır (Vite `?raw`), elle kopya yok.
- Arayüz metinleri `src/i18n.ts` üzerinden; panel `src/ui/panels/settings.ts`.

---

## Out of Scope

- Politikanın bir web adresinde yayınlanması (mağazalar adres ister): dışa dönük iş, proje sahibinde.
- Story 008: yaş derecelendirme.

---

## Files

- `docs/store/privacy-policy-tr.md`, `docs/store/privacy-policy-en.md`, `docs/store/data-safety.md`
- `src/ui/panels/settings.ts`, `src/i18n.ts`, `src/ui/style.css`
- `tests/e2e/smoke.cjs`

---

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

---

## Test Evidence

**Story Type**: UI
**Required evidence**: Gizlilik ekranının TR ve EN ekran görüntüsü `production/qa/evidence/` içinde.

**Status**: [x] 2026-12-12 — Ekran görüntüleri ve gözden geçirme: `production/qa/evidence/story-006-gizlilik-politikasi-evidence.md`.
Birim testi `tests/policy.test.ts` (2); uçtan uca 6 adım (açılır, ≥44 px, ağ isteği yok, Geri, klavye/Escape, İngilizce):
87/87 geçti (RTX 4060 ve yazılım GL ile ayrı ayrı). Ek düzeltmeler: Ayarlar'daki sürüm `package.json`'dan geliyor
(önce elle "v1.1" yazıyordu), "3D modeller" satırı yerelleştirildi.

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/magaza-hazirligi/story-008-yas-derecelendirme.md`

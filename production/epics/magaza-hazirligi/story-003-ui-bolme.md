# Story 003: `ui.ts` dosyasını panellere bölmek

> **Epic**: Mağaza hazırlığı
> **Status**: Done
> **Layer**: Presentation
> **Type**: UI
> **Estimate**: M
> **Last Updated**: 2026-12-12

## Context

`src/ui/ui.ts` 1.343 satıra ulaşmıştı; panel kodları ana arayüzle iç içeydi (ADR-0001 "Neutral").

## Acceptance Criteria

- [x] Panel kurucuları `src/ui/panels/` altında, sahibine göre ayrı dosyalarda.
- [x] Paneller arayüzü yalnızca `PanelHost` sözleşmesi üzerinden görür (`panels/host.ts`).
- [x] Davranış değişmez: tür denetimi, 48 birim testi, 54 uçtan uca adım geçer; panel görüntüleri aynı.
- [x] Döngüsel içe aktarma yok.

## Implementation Notes

- Taşıma bir betikle mekanik yapıldı (`this.` → `ui.`), sonra kullanılmayan içe aktarmalar ayıklandı.
- Baş programcı incelemesi (bağımsız ajan): taşınan gövdeler özgün kodla satır satır karşılaştırıldı,
  davranış değişikliği bulunmadı. Önerilerinden üçü uygulandı: `world` olabilir-boş türlendi,
  `panelShop` ve `buyMode` panellere salt okunur, kullanılmayan `open` sözleşmeden çıktı.
- Uygulanmayan öneri: `REDUCED_MOTION` içe aktarılınca `matchMedia` çağırır; panel birim testi
  yazılırsa tembel okumaya çevrilmeli (şimdilik panel testi yok).

## Out of Scope

Panel görünümü ya da davranışında değişiklik.

## Files

`src/ui/ui.ts` (1.343 → ~800 satır), `src/ui/dom.ts`, `src/ui/panels/{host,shop,street,ledger,tasks,move,settings}.ts`

## QA Test Cases

`npx tsc --noEmit`, `npm test`, `node tests/e2e/smoke.cjs`; dükkân, taşın, sokak ve görevler panelinin ekran görüntüsü.

## Test Evidence

2026-12-12: tür denetimi temiz, 48/48 birim, 54/54 uçtan uca; panel görüntüleri bölme öncesiyle aynı.

## Dependencies

Yok.

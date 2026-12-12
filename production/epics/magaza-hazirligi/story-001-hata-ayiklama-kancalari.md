# Story 001: Hata ayıklama kancaları yayın sürümünde kapalı

> **Epic**: Mağaza hazırlığı
> **Status**: Done
> **Layer**: Core
> **Type**: Logic
> **Estimate**: S
> **Last Updated**: 2026-12-12

## Context

`src/main.ts`, test ve önizleme için `window.__game`, `__world`, `__ui`, `__kit` nesnelerini her
sürümde açıyordu. Mağaza sürümünde bu, tarayıcı konsolundan parayı ve ilerlemeyi değiştirmeyi
kolaylaştırır ve iç yapıyı dışarı açar (Pillar 3: Saygılı oyun; ADR-0001).

## Acceptance Criteria

- [x] Yayın yapısında adres `?debug` içermiyorsa `window.__game`, `__world`, `__ui`, `__kit` tanımsızdır.
- [x] Geliştirme sunucusunda (`npm run dev`) ya da adres `?debug` içeriyorsa kancalar açıktır.
- [x] Uçtan uca testler `?debug=1` ile çalışır ve hepsi geçer; kancasız açılış da bir adımla sınanır.
- [x] Oyunun kendisi kancalara bağımlı değildir (kancasız açılışta hata yok, sokak çizilir).

## Implementation Notes

`import.meta.env.DEV || new URLSearchParams(location.search).has('debug')`. Capacitor
uygulamasında adres sorgusu olmadığından kancalar kapalı kalır.

## Out of Scope

Kayıt dosyasının şifrelenmesi ya da hile koruması (çevrimdışı, satın almasız oyunda gereksiz).

## Files

- `src/main.ts`
- `tests/e2e/smoke.cjs`
- `README.md`, `GELISTIRME_NOTLARI.md`

## QA Test Cases

1. `vite preview` → `/` aç → konsolda `typeof __game` → `"undefined"`; sokak görünür, hata yok.
2. `/?debug=1` aç → `typeof __game` → `"object"`.
3. `node tests/e2e/smoke.cjs` → tümü geçer.

## Test Evidence

`node tests/e2e/smoke.cjs` çıktısı: bkz. sprint raporu (2026-12-12).

## Dependencies

Yok.

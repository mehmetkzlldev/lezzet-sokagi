# Story 005: Mağaza metinleri (Türkçe + İngilizce)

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

**ADR Governing Implementation**: N/A — kod değil, mağaza metni
**ADR Decision Summary**: N/A
**ADR Version**: N/A

**Engine**: Web (Vite 8.4.2) | **Risk**: LOW
**Engine Notes**: none

---

## Acceptance Criteria

- [x] `docs/store/listing-tr.md` ve `docs/store/listing-en.md`: uygulama adı (≤30), alt başlık (App Store, ≤30),
  kısa açıklama (Google Play, ≤80), uzun açıklama (≤4000), anahtar kelimeler (App Store, ≤100, virgülle), "Yenilikler" metni.
- [x] `scripts/store-check.mjs` her alanın karakter sınırını denetler; aşım varsa alanı söyler ve 1 ile çıkar.
- [x] Metindeki her sayı ve özellik koddan doğrulanmıştır (mutfak, dükkân, semt, mevsim, tarif sayıları);
  başka bir oyunun adı ya da markası geçmez.

---

## Implementation Notes

- Sayılar `src/game/data.ts` ve `src/game/kitchens.ts` içinden okunur; metne elle yazılan sayı betikle karşılaştırılır.
- Ton: sıcak, kısa cümleler; emoji yok. İngilizce metin çeviri değil, yerelleştirme ("simit" gibi adlar korunur, kısa açıklamalı).

---

## Out of Scope

- Story 006: gizlilik politikası ve veri beyanları.
- Story 007: ekran görüntüleri.
- Mağaza konsoluna yükleme (proje sahibi).

---

## Files

- `docs/store/listing-tr.md`, `docs/store/listing-en.md`
- `scripts/store-check.mjs`, `package.json` (`store:check`)

---

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

---

## Test Evidence

**Story Type**: Config/Data
**Required evidence**: `node scripts/store-check.mjs` temiz çıktısı + smoke check.

**Status**: [x] 2026-12-12 — `npm run store:check` temiz (tr ve en; tüm alanlar sınır içinde). Olumsuz deneme: bilerek bozulan ad, sayı, semt, etkinlik adı ve anahtar kelimelerin altısı da yakalandı. İddialar elle koda karşı denetlendi (martılar `wildlife.ts`, mevsim adları `SEASONS`, gün eğrileri `SHOPS`, çevrimdışı kazanç `offlineEarnings`).

---

## Dependencies

- Depends on: None
- Unlocks: `production/epics/magaza-hazirligi/story-007-ekran-goruntuleri.md` (görsel üstü kısa başlıklar bu metinden)

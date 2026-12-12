# ADR-0001: Mantık, sahne ve arayüzün katmanlara ayrılması

## Status

Accepted

## Date

2026-12-12 (karar projenin başında alındı; belge geriye dönük yazıldı)

## Last Verified

2026-12-12 — Vite 8.4.2, three 0.187, TypeScript 7

## Decision Makers

Proje sahibi, teknik yönetim

## Summary

Oyun kuralları `src/game/` içinde saf TypeScript olarak durur; `src/three/` (sahne) ve `src/ui/`
(arayüz) bu katmanı okur, tersi olmaz.

## Engine Compatibility

| Alan | Değer |
|---|---|
| Engine | Web (Vite 8.4.2, three ^0.187.0) |
| Domain | Core / Architecture |
| Knowledge Risk | LOW |

## ADR Dependencies

Yok.

## Context

### Problem Statement

Ekonomi formülleri hem oyunda, hem denge betiğinde, hem testlerde aynı sonuçları vermeli;
sahne ya da arayüz değişiklikleri kuralları bozmamalı.

### Current State

`src/game/{data,economy,state,sim}.ts` hiçbir DOM ya da three.js içe aktarması yapmaz.

### Constraints

Telefon performansı (kare başı JS < 1 ms), küçük paket boyutu, tek geliştirici.

### Requirements

Kurallar tarayıcı olmadan `node --test` ile sınanabilmeli.

## Decision

Üç katman: **game** (saf durum ve kurallar, olay yayar), **three** (durumu her karede okuyup
sahneyi eşitler), **ui** (durumu okur, `Game` yöntemlerini çağırır). `main.ts` bunları bağlar.

### Architecture Diagram

```
main.ts ──▶ Game (src/game) ──olaylar──▶ UI (src/ui)
              ▲      │
              │      └── durum okunur ──▶ World (src/three)
        platform.ts (kayıt, bildirim, titreşim)
```

### Key Interfaces

`Game.tick(dt)`, `Game.on(listener)`, `Game.rates`, `GameState`, `migrate(raw)`.

### Implementation Guidelines

`src/game/` içine `three`, `document`, `window` girmez. Sahne durumdan türetilir; sahneye özgü
veri kayda yazılmaz. Yeni kural önce test, sonra arayüz.

## Alternatives Considered

### Alternative 1: Hazır oyun motoru (Phaser, Godot)

3D minyatür görünüm ve küçük paket hedefi için three.js daha uygun bulundu.

### Alternative 2: Mantığın sahne nesnelerine gömülmesi

Test edilemezlik ve denge betiğinin ayrı düşmesi nedeniyle reddedildi.

## Consequences

### Positive

48 birim testi tarayıcısız çalışır; denge betiği gerçek kuralları kullanır.

### Negative

Sahne her karede durumu yoklar (olay tabanlı değil); küçük bir işlem maliyeti vardır.

### Neutral

`ui.ts` büyüdü (~1.300 satır); bölünmesi ayrı bir iş.

## Risks

Modül düzeyinde değişen `SHOPS[8]` (semt dükkânı) gizli durumdur; `setDistrictShop` dışında yazılmamalı.

## GDD Requirements Addressed

design/gdd/economy.md — 3.3 Integration Points, 8 Acceptance Criteria.

## Performance Implications

Ölçülen: kare başı JS ~0,2 ms (başsız tarayıcı); gerçek cihazda ölçülmedi.

## Migration Plan

Gerekmez (mevcut durum).

## Validation Criteria

`grep -rn "from 'three'\|document\.\|window\." src/game` boş döner.

## Related

README.md "Proje yapısı", GELISTIRME_NOTLARI.md.

# Kayıt ve kayıt taşıma — Design Document

> **Status**: Approved (uygulamadan geriye dönük: `src/game/state.ts` `migrate`, `src/platform.ts`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Saygılı oyun

## Summary

Oyun 10 saniyede bir, arka plana geçerken ve önemli olaylarda kaydedilir. Her yazımda önceki
geçerli kayıt yedeğe alınır. Yüklenen her kayıt alan alan doğrulanır.

## 1. Overview

Depo: Capacitor Preferences (telefonda), `localStorage` (web). Anahtarlar:
`lezzet-sokagi-save-v1` ve yedeği `lezzet-sokagi-save-v1-bak`.

## 2. Player Fantasy

"Emeğim kaybolmaz": uygulama çökse ya da kayıt bozulsa bile en kötü ihtimalle birkaç saniye geri gider.

## 3. Detailed Design

### 3.1 Core Mechanics

- Yazım: önce mevcut kayıt geçerliyse yedeğe kopyalanır, sonra yeni kayıt yazılır.
- Okuma: ana kayıt bozuksa yedek; o da bozuksa temiz yeni oyun (başlangıç ekranıyla).
- `migrate(raw)`: her alan tür ve aralık denetiminden geçer; tanınmayan değer varsayılana döner.

### 3.2 State and Data

`GameState` (`src/game/state.ts`). Sürüm alanı `v` (şu an 1). Yeni alanlar (ustalık, mevsim
ilerlemesi, rozetler) eski kayıtta yoksa varsayılanla gelir: ayrı bir sürüm adımı gerekmez.

### 3.3 Integration Points

`main.ts` açılışta yükler; çevrimdışı kazanç `lastSave`'den hesaplanır.

## 4. Formulas

Çevrimdışı süre: `min(şimdi − lastSave, çevrimdışıSaat × 3600)`; 30 sn altı yok sayılır.

## 5. Edge Cases

- Sayı olmayan, negatif ya da sonsuz para → 0. Çalışan 1..8, ustalık 0..5 aralığına çekilir.
- Simit her zaman en az 1. seviyede; süsler sıralı (ilk boşluktan sonrası geçersiz).
- Kimliği bilinmeyen geliştirme, başarım, görev, rozet atılır; tekrarlar ayıklanır.
- Saat geri alınmışsa (`lastSave` gelecekte) şimdiye çekilir.
- Eski 8 dükkânlı kayıt 9 dükkâna genişler.

## 6. Dependencies

Tüm oyun durumu; Platform köprüsü.

## 7. Tuning Knobs

Kayıt aralığı (10 sn, `main.ts`).

## 8. Acceptance Criteria

- [x] Kurcalanmış kayıt sınırlanır ve oyun hatasız açılır (birim + uçtan uca).
- [x] Bozuk ana kayıt yedeğe düşer; ikisi de bozuksa yeni oyun açılır (uçtan uca).
- [x] Eski kayıtlar yeni alanlarla yüklenir (birim testi).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Bulut kaydı (cihaz değiştirince ilerleme) istenecek mi?

### Flagged Follow-Up Work

Gerçek telefonda Preferences yazımı denenmedi.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | Koddan geriye dönük ilk sürüm |

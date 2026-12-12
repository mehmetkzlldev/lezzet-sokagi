# Taşınma (prestij) ve semt dükkânı — Design Document

> **Status**: Approved (uygulamadan geriye dönük: `Game.prestige`, `starsFor`, `setDistrictShop`, `DISTRICT_SHOPS`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Sokak yaşar

## Summary

Oyuncu yeterince kazandığında sokağını devredip bir sonraki semte taşınır. Para, dükkânlar, süsler,
geliştirmeler ve ustalık sıfırlanır; kazanılan ün yıldızları her dükkânın kazancını kalıcı artırır.
Her semtin 9. dükkânı o semte özgüdür.

## 1. Overview

Altı semt sırayla döner: Kadıköy → Beşiktaş → Karaköy → Balat → Üsküdar → Ortaköy → Kadıköy…
Semt, `prestiges % 6` ile belirlenir. Taşınmak isteğe bağlıdır ve onay penceresi ister.

## 2. Player Fantasy

"Bir sokağı büyüttüm, şimdi adım duyuldu; yeni semtte daha hızlı büyürüm." Yeni semt yeni
binalar, yeni bir simge yapı ve yeni bir lezzet demektir.

## 3. Detailed Design

### 3.1 Core Mechanics

- Taşınma için en az 1 yıldız hakkı gerekir.
- Kalanlar: yıldızlar, taşınma sayısı, nazar boncuğu (+5 hediye), başarımlar, kedi albümü,
  mevsim rozetleri, toplam kazanç, ayarlar, giriş serisi.
- Sıfırlananlar: para, tur kazancı, dükkânlar (simit 1. seviyede açık), süsler, geliştirmeler,
  ustalık, olay, sipariş, Günün Lezzeti, Bereket süresi.
- Semt dükkânı (9. sıra): Kadıköy Balık Ekmekçi, Beşiktaş Kokoreççi, Karaköy Baklavacı,
  Balat Turşucu, Üsküdar Dondurmacı, Ortaköy Waffle Büfesi.

### 3.2 State and Data

`stars`, `prestiges`, `runEarned` kayıtta. Semt dükkânı kayıtta tutulmaz: yüklemede ve taşınmada
`setDistrictShop(prestiges % 6)` ile `SHOPS[8]` yerinde güncellenir; geliştirme kimlikleri
(`ozel-0..2`) semtten bağımsızdır, adları ve açıklamaları semte göre değişir.

### 3.3 Integration Points

Sahne `prestiges % 6` değişince binaları, renk tonunu, simge yapıyı ve suyu yeniden kurar;
9. tezgâh semt dükkânının modeliyle çizilir. Taşın panelinde sonraki semtin dükkânı gösterilir.

## 4. Formulas

- `yıldızHakkı = floor( sqrt(turKazancı / 1,6e10) × 10 )`
- Bir sonraki yıldız için gereken tur kazancı: `((y + 1) / 10)² × 1,6e10`
- Kazanç çarpanı: `1 + 0,1 × yıldız`
- Semt dükkânı ortak ekonomisi: maliyet 6,75e9, fiyat 1,09e6, hazırlama 9 sn, talep 0,16,
  büyüme 1,08, çalışan 4,5e10, müdür 2,8e9

## 5. Edge Cases

- Yıldız hakkı 0 iken düğme kapalıdır; `prestige()` 0 döner ve hiçbir şey değişmez.
- Eski (8 dükkânlı) kayıtlar 9 dükkâna taşınır; 9. dükkân kapalı gelir.
- Semt numarası negatif ya da büyük gelirse mod alınır (`setDistrictShop(7)` → Beşiktaş).

## 6. Dependencies

Ekonomi (formüller), Kayıt (alan doğrulama), 3D sahne (semt görünümü), Arayüz (Taşın paneli).

## 7. Tuning Knobs

| Düğme | Yer | Etki |
|---|---|---|
| `PRESTIGE_DIV` (1,6e10) | economy.ts | İlk taşınma zamanı (bot: 60–90 dk) |
| `STAR_BONUS` (0,1) | data.ts | Taşınmanın değeri |
| Semt dükkânı `DS` | data.ts | 9. dükkânın açılma anı (bot: ~60. dk) |
| Taşınma hediyesi (+5 boncuk) | sim.ts | Taşınmayı ödüllendirme |

## 8. Acceptance Criteria

- [x] Yıldız yokken taşınılamaz; taşınınca tur sıfırlanır, kalıcılar korunur (birim testi).
- [x] Her semtin 9. dükkânı farklıdır ve taşınınca değişir; geliştirme maliyeti sabit kalır (birim testi).
- [x] Altı semt dükkânının hepsi sahnede kurulur (uçtan uca test).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Altı semtten sonra yeni semtler (Moda, Bebek, Fener…) eklensin mi?

### Flagged Follow-Up Work

3. semt sonrası denge botla ölçülmedi.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | Koddan geriye dönük ilk sürüm |

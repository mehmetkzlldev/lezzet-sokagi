# Sokak süsleri ve Esnaf Defteri — Design Document

> **Status**: Approved (uygulamadan geriye dönük: `DECOR`, `UPGRADES`, `buildUpgrades`, `computeMods`, `Game.buyDecor`, `Game.buyUpgrade`, `setDistrictShop`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Okunur ekonomi, Sokak yaşar

## Summary

Kazancın dükkân seviyesi dışında harcandığı iki kalıcı (tur boyunca) yatırım yolu. **Süsler** sokağı
görünür biçimde güzelleştirir ve tüm talebi çarpar; bazıları gece talebini ve sokaktaki kedi sayısını
artırır. **Esnaf Defteri** tek seferlik geliştirmelerdir: kazanç, hız, talep, kasa, çevrimdışı süre ve
dokunma ödülü çarpanları. İkisi de taşınınca sıfırlanır.

## 1. Overview

- 12 süs, sırayla açılır (bir öncekini almadan sonrakine geçilmez). Sokak panelinde listelenir.
- 43 geliştirme: her dükkân yuvası için 3 "kazanç ×3" (9 × 3 = 27) ve 16 genel geliştirme.
  Esnaf Defteri panelinde maliyete göre sıralı, alınmamışların ilk 8'i gösterilir.

## 2. Player Fantasy

"Sokağım güzelleştikçe kalabalıklaşıyor." Bank konur, fenerler yanar, çınarlar dikilir, tramvay geçer;
her süs sahnede görünür ve müşteri akışında hissedilir. Defter ise esnafın deneyimi: taş fırın, semaver,
esnaf birliği; her sayfa işi biraz daha büyütür.

## 3. Detailed Design

### 3.1 Core Mechanics

**Süsler (`DECOR`)**

| # | Süs | Maliyet | Talep | Gece | Kedi |
|---|---|---|---|---|---|
| 1 | Bankler | 6 000 | +%12 | — | — |
| 2 | Çiçek Saksıları | 75 000 | +%12 | — | — |
| 3 | Sokak Fenerleri | 7,2e5 | +%15 | +0,4 | — |
| 4 | Kedi Evi | 5,7e6 | +%15 | — | +3 |
| 5 | Çeşme | 4,8e7 | +%20 | — | +1 |
| 6 | Çınar Ağaçları | 4,2e8 | +%20 | — | +1 |
| 7 | Sokak Müzisyeni | 3,9e9 | +%25 | — | +1 |
| 8 | Işık Zinciri | 3,6e10 | +%25 | +0,5 | — |
| 9 | Nostaljik Tramvay | 3,75e11 | +%30 | — | — |
| 10 | Balon Satıcısı | 4,5e12 | +%30 | — | +1 |
| 11 | Martı Yemliği | 6e13 | +%35 | — | +1 |
| 12 | Havai Fişek | 9e14 | +%50 | +0,5 | — |

- Alım: süs alınmamış, bir önceki süs alınmış ve para yetiyorsa (`Game.buyDecor`). Günlük görevin `decor` adımını ilerletir.
- Sahnede her süs görünür; kedi sayısı süslerin `cats` toplamıyla artar.

**Esnaf Defteri (`UPGRADES`)**

| Tür | Adet | Etki | Örnek |
|---|---|---|---|
| Dükkân kazancı | 27 (9 yuva × 3 kademe) | O dükkânın fiyatı ×3 | Simit: Bol Susam, Taş Fırın, Pekmezli Tarif |
| Genel kazanç | 4 | Tüm fiyatlar ×2, ×3, ×5, ×10 | Esnaf Birliği, Lezzet Festivali, Gurme Rüyası, Dünya Markası |
| Hizmet hızı | 3 | Tüm kapasite ×1,25, ×1,5, ×2 | Yeni Önlükler, Usta Çırak Okulu, Mutfak Robotu |
| Talep | 3 | Tüm talep ×1,3, ×1,5, ×2 | Neon Tabelalar, Sosyal Medya, Televizyon Programı |
| Kasa kapasitesi | 2 | ×2, ×3 | Çelik Kasa, Banka Hesabı |
| Çevrimdışı süre | 2 | +2 sa, +4 sa | Gece Bekçisi, Güvenlik Kamerası |
| Dokunma ödülü | 2 | ×2, ×3 | Güler Yüz, Mahalle Sevgisi |

- Alım: alınmamış, para yetiyor ve (dükkâna özelse) o dükkân açık olmalı (`Game.buyUpgrade`).
  Kapalı dükkânın geliştirmesi panelde kilitli görünür (`UI.upgradeAvailable`).
- Semt dükkânı yuvasının (9.) geliştirmelerinin kimliği semtten bağımsızdır (`ozel-0..2`); adı, açıklaması ve
  ikonu semte göre değişir (`setDistrictShop`).

### 3.2 State and Data

- `GameState.decor: boolean[]` (12), `GameState.upgrades: string[]` (alınan kimlikler).
- Etkiler kayda yazılmaz; her yenilemede `computeMods` ile yeniden hesaplanır.

### 3.3 Integration Points

- Ekonomi: `computeMods` → `Mods.pop`, `Mods.night`, `Mods.income/speed/demand`, `register`, `offlineHours`, `tap`.
- Taşınma: `Game.prestige` ikisini de sıfırlar.
- 3D sahne: süs modelleri ve kedi sayısı (`World`, `want = min(10, 2 + Σcats)`).
- Görevler ve başarımlar: `decor` sayacı.

## 4. Formulas

- Süs popülerliği: `pop = Π (1 + talep_i)` (alınan süsler). 12 süsün hepsiyle `pop ≈ 12,77`.
- Gece bonusu: `night = Σ gece_i` (+ mevsim etkinliğinin `night` değeri). Hepsiyle 1,4.
  Talebe etkisi: `talep × (1 + night × geceMiktarı(dayT))`; çevrimdışı ortalamada `× (1 + night × 0,4)`.
- Kedi sayısı: `min(10, 2 + Σ kedi_i)`; hepsiyle 10.
- Dükkân geliştirmesi maliyeti: `maliyet(i, k) = dükkânMaliyeti_i × [6e4, 6e8, 6e12]_k × 3^(0,15 × i)`.
- Çarpanlar çarpımsal birikir: `income_i = Π mult` (dükkâna özel ve genel), hız ve talep aynı.
  Hepsi alınınca: dükkân başına kazanç ×27, genel kazanç ×300, hız ×3,75, talep ×3,9, kasa ×6, dokunma ×6.
- Çevrimdışı süre: `offlineHours = BASE_OFFLINE_HOURS (2) + Σ saat` → en çok 8 saat.

Değişkenler: `talep_i`, `gece_i`, `kedi_i` süs tablosundaki sütunlar; `geceMiktarı(dayT)` 0..1 (21:00–05:00 arası 1,
18:00–21:00 ve 05:00–07:00 arasında doğrusal geçiş, `nightAmount`); `dükkânMaliyeti_i` `SHOPS[i].cost`; `k` 0..2 kademe.

Örnek: ilk 3 süs alınmış, saat 22:00. `pop = 1,12 × 1,12 × 1,15 = 1,4426`; `night = 0,4`, `geceMiktarı = 1`.
Talebi 10 müşteri/dk olan bir dükkânın talebi `10 × 1,4426 × (1 + 0,4 × 1) ≈ 20,2` müşteri/dk olur
(gündüz 12:00'de `geceMiktarı = 0` olduğundan ≈ 14,4).

## 5. Edge Cases

- Süs sırası atlanamaz: `buyDecor(3)` önceki alınmamışsa `false` döner, para değişmez (birim testi).
- Aynı geliştirme iki kez alınamaz; kapalı dükkânın geliştirmesi alınamaz (birim testi).
- Taşınınca süsler ve defter sıfırlanır; yıldızlar ve rozetler kalır.
- Eski kayıtta `decor` dizisi kısa ya da bozuksa kayıt doğrulaması 12 öğeye tamamlar (`state.ts`).
- Semt değişince 9. yuvanın alınmış geliştirmesi (aynı tur içinde) etkisini korur; yalnızca adı değişir.

## 6. Dependencies

Ekonomi (formüller), Taşınma (sıfırlama), Kayıt (doğrulama), 3D sahne (süs modelleri, kediler),
Arayüz (Sokak ve Defter panelleri), Görevler ve başarımlar.

## 7. Tuning Knobs

| Düğme | Yer | Güvenli aralık | Etki |
|---|---|---|---|
| `DECOR[].cost` | data.ts | Bir öncekinin ~8–15 katı | Süslerin tur içindeki zamanlaması |
| `DECOR[].demand` | data.ts | 0,1–0,5; toplam çarpım ~10–15 | Süslerin talep değeri; büyük değer çalışan darboğazını öne çeker |
| `DECOR[].nightBonus` | data.ts | Toplam ≤ 2 | Gece talebi; mevsim gecesiyle (+0,6'ya kadar) toplanır |
| `DECOR[].cats` | data.ts | Toplamla `2 + Σ ≤ 10` | Kedi sayısı; üstü sınırda kesilir |
| `tierCost` [6e4, 6e8, 6e12] | data.ts `buildUpgrades` | Kademeler arası ×1e3–1e5 | Dükkân geliştirmelerinin zamanlaması |
| `3^(0,15 × i)` | data.ts `buildUpgrades` | Üs 0,1–0,25 | Sonraki dükkânların geliştirme pahalılığı |
| Genel geliştirme maliyet ve çarpanları | data.ts `extra` | Botla ölçülerek (`npm run balance`) | Tur ortası ivme, taşınma zamanı |
| `BASE_OFFLINE_HOURS` (2) | data.ts | 1–4 sa | Çevrimdışı tabanı |
| Kedi üst sınırı (10) | world.ts | 6–12 | Sahne yükü (çizim çağrısı) |

## 8. Acceptance Criteria

- [x] Süsler sırayla alınır; sıra atlanamaz (birim testi `süsler sırayla alınır`).
- [x] Geliştirme kapalı dükkânda alınmaz, iki kez alınmaz, etkisi uygulanır (birim testi).
- [x] 43 geliştirme ve 12 süs vardır; mağaza metni bu sayıları kullanır (`npm run store:check`).
- [ ] Tüm süslerin `pop` çarpımı (≈12,77) ve tüm geliştirmelerin çarpanları için ayrı birim testi yok (bkz. açık sorular).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Defter panelinde yalnız en ucuz 8 geliştirme görünüyor; tümü görünsün mü (uzun liste) yoksa böyle mi kalsın?

### Flagged Follow-Up Work

- Süs ve defter çarpanlarının toplam etkisi için birim testi (formül değişince yakalasın).
- Süs ve geliştirme satırları özgün SVG ikon kullanıyor (`decorIcon`, `upgradeIcon`), ama alım bildirimi (toast) verideki emojiyi (`icon` alanı) gösteriyor. "Emoji yerine özgün ikon" kuralına göre bildirim de SVG'ye geçirilmeli.

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | Koddan geriye dönük ilk sürüm (hikâye `tasarim-belgeleri/story-001`) |

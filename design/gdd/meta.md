# Görevler, başarımlar, giriş ödülü ve kedi albümü — Design Document

> **Status**: Approved (uygulamadan geriye dönük: `TASK_POOL`, `pickTasks`, `Game.progressTask`, `Game.claimTask`, `Game.claimTaskBonus`, `ACHIEVEMENTS`, `Game.statValue`, `Game.checkAchievements`, `LOGIN_REWARDS`, `Game.checkLogin`, `Game.claimLogin`, `CAT_NAMES`, `Game.meetCat`, `Game.petCat`)
> **Last Updated**: 2026-12-12
> **Implements Pillar**: Sokak yaşar

## Summary

Oyuncuyu her gün geri çağıran ve uzun vadede hedef veren dört küçük sistem. **Günlük görevler** her gün
üç farklı türde iş ister; **başarımlar** kalıcı kilometre taşlarıdır; **giriş ödülü** yedi günlük bir
seridir; **kedi albümü** sokaktaki on kediyle tanışmayı toplar. Hepsinin ödülü nazar boncuğudur (🧿),
giriş ödülünde ayrıca para.

## 1. Overview

| Sistem | Adet | Ödül |
|---|---|---|
| Günlük görev | Havuzda 14 görev, 11 tür; her gün 3 | Görev başına 4–6 boncuk; üçü birden: +10 |
| Başarım | 33 | 3–40 boncuk (toplam 385) |
| Giriş ödülü | 7 günlük döngü | Haftada 55 boncuk ve 4,5 saatlik kazanç kadar para |
| Kedi albümü | 10 kedi | Tanışılan her kedi +2 boncuk; sevmek küçük para |

## 2. Player Fantasy

"Bugün ne yapsam?" sorusunun hazır cevabı vardır: üç küçük iş. Uzun vadede "Sokak Kralı", "Kedilerin
Sultanı", "İstanbul Senin" gibi unvanlar bekler. Kedilerin adı vardır (Tarçın, Pamuk, Duman…); onları
tanımak sokağı bir mahalleye çevirir.

## 3. Detailed Design

### 3.1 Core Mechanics

**Günlük görevler (`TASK_POOL`)**

| Görev | Tür | Hedef | Ödül |
|---|---|---|---|
| 200 müşteriye hizmet et | serve | 200 | 4 |
| 1.000 müşteriye hizmet et | serve | 1000 | 6 |
| 20 seviye yükselt | levels | 20 | 4 |
| 75 seviye yükselt | levels | 75 | 6 |
| 2 çalışan işe al | staff | 2 | 5 |
| Kasayı 15 kez topla | collect | 15 | 4 |
| 5 kez kedi sev | cats | 5 | 4 |
| 15 kez kedi sev | cats | 15 | 6 |
| 2 özel müşteriyi yakala | events | 2 | 6 |
| 2 siparişi yetiştir | orders | 2 | 6 |
| 30 müşteriye elle servis yap | hand | 30 | 5 |
| 2 mesai tamamla | shift | 2 | 6 |
| 1 usta eğitimi al | train | 1 | 5 |
| Sokağa 1 süs al | decor | 1 | 5 |

- Her takvim günü (cihazın yerel tarihi) 3 görev seçilir; seçim tarihten türetilir, aynı gün hep aynı üç görevdir
  ve üçü farklı türdendir.
- İlgili eylem görevi ilerletir; hedefte durur ve "görev tamam" olayı yayılır. Ödül oyuncu dokununca alınır;
  üçü de alınınca +10 boncukluk bonus alınabilir.
- Gün değişince (oyun açıkken de) görevler yenilenir; alınmamış ödüller kaybolur.

**Başarımlar (`ACHIEVEMENTS`)**: 33 başarım, 19 sayaç üzerinden (toplam kazanç, açık dükkân, müdür,
en yüksek seviye, ustalık, tarif, rozet, elle servis, kombo, mesai, mutfak yıldızı, kedi sevme, süs,
müşteri, eleştirmen, tanışılan kedi, sipariş, giriş serisi, taşınma). Saniyede bir ve ödül alımlarında
denetlenir; eşiğe ulaşan başarım bir kez açılır, ödülü hemen eklenir. Tam liste `src/game/data.ts`.

**Giriş ödülü (`LOGIN_REWARDS`)**

| Gün | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Boncuk | 5 | — | 8 | — | 12 | 5 | 25 |
| Para (sn'lik kazanç) | — | 1800 | — | 3600 | — | 3600 | 7200 |

- Günün ilk açılışında seri güncellenir: dün girildiyse +1, değilse 1'e döner. Ödül bir kez alınır.
- 7. günden sonra döngü başa döner (8. gün = 1. günün ödülü), seri sayısı artmaya devam eder (Müdavim başarımı 7).

**Kedi albümü (`CAT_NAMES`)**: Tarçın, Pamuk, Duman, Zeytin, Lokum, Fıstık, Boncuk, Paşa, Mırmır, Karamel.
- Sokaktaki kedi sayısı süslerle artar (2 + süslerin kedi katkısı, en çok 10; bkz. `decor-upgrades.md`).
- Kediye dokunmak onu sever: 3 sn'lik kazanç ve görev/başarım ilerlemesi. İlk kez sevilen kedi albüme girer, +2 boncuk.

### 3.2 State and Data

`GameState.tasks` (`day`, `list[{id, progress, claimed}]`, `bonusClaimed`), `ach: string[]`,
`login` (`last`, `streak`, `claimed`), `catsMet: number[]`, `stats.*` sayaçları.

### 3.3 Integration Points

Tüm oynanış sistemleri sayaç besler (`progressTask`, `stats`). Arayüz: Görevler paneli, giriş ödülü penceresi,
başarım bildirimi, kedi albümü. 3D sahne: kedilerin kimliği ve dokunma.

## 4. Formulas

- Görev seçimi: tarih metni FNV-1a ile özetlenir, `h ← imul(h ⊕ (h ≫ 13), 0x5bd1e995)` ile karıştırılır,
  `idx = h mod |havuz|`; aynı türden ikinci görev atlanır, 3 görev olunca durur.
- Görev ilerlemesi: `ilerleme = min(hedef, ilerleme + n)`.
- Giriş günü: `gün = (max(1, seri) − 1) mod 7`; para ödülü `max(100, ortalamaKazanç/sn × cashSec)`.
- Kedi sevme: `para = max(ortalamaKazanç/sn, 1) × 3 × tapÇarpanı`.
- Başarım: `statValue(stat) ≥ target` olduğu ilk denetimde açılır.

Örnek: seri 9 → `gün = (9 − 1) mod 7 = 1` → 2. günün ödülü: 1800 sn'lik kazanç (ortalama kazanç ₺50/sn ise ₺90.000).

## 5. Edge Cases

- Cihaz saati geri alınırsa: görevler o tarihin görevleriyle yeniden kurulur (ilerleme sıfırlanır); giriş serisi
  `last` bugünden farklıysa ve dün değilse 1'e döner. Para üretilmez.
- Aynı gün ikinci açılışta giriş penceresi yalnızca ödül alınmadıysa çıkar.
- Görev ödülü hedefe ulaşmadan ya da ikinci kez alınamaz; bonus üç ödül alınmadan alınamaz.
- Başarımlar ve kedi albümü taşınınca sıfırlanmaz; günlük görevler taşınmadan etkilenmez.
- Kedi kimliği 0–9 dışında ya da zaten tanışılmışsa `meetCat` `false` döner, boncuk verilmez.

## 6. Dependencies

Ekonomi (ortalama kazanç), Süsler (kedi sayısı), Mutfak, Elle servis, Olaylar ve siparişler, Usta eğitimi,
Taşınma, Mevsimler (rozet), Kayıt, Arayüz, 3D sahne.

## 7. Tuning Knobs

| Düğme | Yer | Güvenli aralık | Etki |
|---|---|---|---|
| `TASK_POOL[].target`, `.reward` | data.ts | Ödül 3–8 | Günlük oturum uzunluğu (hedef: 10–20 dk'da üç görev) |
| Günlük bonus (+10) | sim.ts | 5–20 | Üç görevi bitirme isteği |
| `ACHIEVEMENTS[].target`, `.reward` | data.ts | — | Uzun vadeli hedefler, boncuk ekonomisi |
| `LOGIN_REWARDS` | data.ts | Haftalık 40–80 boncuk | Geri dönüş isteği |
| `GEM_COSTS` | data.ts | — | Boncuğun değeri (boncuk ekonomisinin harcama tarafı) |
| Kedi tanışma ödülü (+2) | sim.ts | 1–5 | Albümü tamamlama isteği |

## 8. Acceptance Criteria

- [x] Günlük görev seçimi: 3 farklı tür, aynı gün aynı görevler (birim testi).
- [x] Günlük giriş serisi (birim testi).
- [x] Görev ödülü hedefe ulaşmadan ve ikinci kez alınamaz; bonus üç ödülden sonra bir kez alınır (birim testi).
- [x] Kedi albüme bir kez girer (birim testi `kediler: albüme bir kez girer`).
- [x] 33 başarım; mağaza metni bu sayıyı kullanır (`npm run store:check`).
- [ ] Başarım eşiklerinin tek tek açılması için birim testi yok (bkz. açık sorular).

## Open Questions and Follow-Up Work

### Questions Needing User Decision

Alınmamış günlük görev ödülleri gün değişince kayboluyor; ertesi güne taşınsın mı?

### Flagged Follow-Up Work

- Her başarım sayacının (`statValue`) doğru değeri döndürdüğünü sınayan birim testi.
- Boncuk ekonomisinin gelir/gider dengesi ayrı bir belgede ölçülmeli (başarımlar 385, haftalık giriş 55, görevler ~15/gün).

## Version History

| Tarih | Değişiklik |
|---|---|
| 2026-12-12 | Koddan geriye dönük ilk sürüm (hikâye `tasarim-belgeleri/story-003`) |

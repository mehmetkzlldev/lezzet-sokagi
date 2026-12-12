# Sprint 1 — 2026-12-12 to 2026-12-26

> **Kapandı: 2026-12-12** (engelsiz iş kalmadı). S1-02, S1-03, S1-07, S1-08 Sprint 2'ye taşındı (`sprint-002.md`).

## Sprint Goal

Oyunu mağaza sürümüne hazırlamak: yayın sürümünü sertleştirmek ve gerçek cihaz testine hazır bir yapı çıkarmak.

## Goal Prerequisites

- Tüm çekirdek sistemler uygulanmış ve testli (48 birim, 53 uçtan uca).
- Stüdyo çerçevesi kurulu; aşama: Production.

## Milestone Context

Kilometre taşı: "Mağaza adayı". Bu sprint ilk adımıdır.

## Capacity

Tek geliştirici, otonom mod; proje sahibi gerçek cihaz testini yapar.

## Tasks

### Must Have (Critical Path)

| ID | Görev | Sahip | Tahmin | Durum |
|---|---|---|---|---|
| S1-01 | Hata ayıklama kancaları yayın sürümünde kapalı (`production/epics/magaza-hazirligi/story-001-hata-ayiklama-kancalari.md`) | lead-programmer | S | Done |
| S1-02 | Gerçek cihaz test listesi: ses, titreşim, bildirim, güvenli alan, kare hızı | qa-lead + proje sahibi | M | Ready — iPhone için Expo Go yolu hazır (`story-004-expo-go.md`) |
| S1-03 | Android APK derlemesi | devops-engineer | M | Blocked — derleme ortamı bu oturumda yok |

### Should Have

| ID | Görev | Sahip | Tahmin | Durum |
|---|---|---|---|---|
| S1-04 | Kalan sistemlerin tasarım belgeleri (taşınma, mevsimler, dükkânlar, kayıt) | game-designer | M | Done (`design/gdd/`: 5 belge, 10/19 sistem) |
| S1-05 | `src/ui/ui.ts` dosyasını panellere bölmek (`story-003-ui-bolme.md`) | ui-programmer | M | Done (baş programcı incelemesiyle) |
| S1-06 | Açılış görsellerini küçültmek (`story-002-acilis-gorselleri.md`; ~41 → ~24 MB) | technical-artist | S | Done (cihazda derleme bekliyor) |

| S1-09 | Expo Go kabuğu: Mac'siz iPhone denemesi (`story-004-expo-go.md`) | devops-engineer | M | Done (cihazda deneme bekliyor) |

### Nice to Have

| ID | Görev | Sahip | Tahmin | Durum |
|---|---|---|---|---|
| S1-07 | Seslendirme (ElevenLabs kredisi gelince) | sound-designer | M | Blocked — kredi yok |
| S1-08 | Kayıtlı müzik (lisanslı dosya gelince) | audio-director | S | Blocked — dosya yok |

## Carryover from Previous Sprint

Yok (ilk sprint).

## Risks

- Gerçek cihazda performans bilinmiyor; pencere ışıkları ve bulanıklık efekti düşük donanımda pahalı olabilir.

## Dependencies on External Factors

- Proje sahibinin telefonu / Android Studio ya da Mac (iOS için).

## Definition of Done for this Sprint

- Must Have işleri bitmiş ya da engeli açıkça yazılmış.
- `npx tsc --noEmit`, `npm test`, `npm run build`, `node tests/e2e/smoke.cjs` temiz.
- Değişiklikler işlenmiş (commit) ve oynanabilir sürüm yayınlanmış.

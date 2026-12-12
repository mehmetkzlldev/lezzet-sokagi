# Sprint 2 — 2026-12-12 to 2026-12-26

> PR-SPRINT skipped — Lean mode (rigor: standard). Otonom mod: sorular sorulmadan karar verildi, kararlar aşağıda.

## Sprint Goal

Mağaza başvurusunun metin, görsel ve yasal belgelerini hazırlamak; belgesi eksik oynanış sistemlerinin tasarım belgelerini tamamlamak.

## Goal Prerequisites

| Needed to show the goal | Status |
|-------------------------|--------|
| Oynanabilir yayın yapısı (`npm run build`, `dist/`) — ekran görüntüleri buradan çekilir | exists |
| Ayarlar paneli (`src/ui/panels/settings.ts`) — gizlilik bağlantısı buraya eklenir | exists |
| Playwright 1.64.1 + önbellekte Chromium 1248 — ekran görüntüsü betiği için | exists (`npm i --no-save`; devDependencies'e eklenmeli, aşağıda risk) |
| Gizlilik politikasının yayınlandığı web adresi — mağaza formu ister | **missing** — dışa dönük iş, proje sahibinde (Risks) |

Eksik ön koşul için üç yol: (1) proje sahibi politikayı kendi alan adında ya da GitHub Pages'te yayınlar,
(2) bunun için ayrı hikâye yazılır (`/create-stories`), (3) hedef "başvuruya hazır belgeler" olarak kalır,
adres başvuru gününe bırakılır. Bu plan (3) ile ilerler; hedef bu yüzden "gönderim" değil "hazırlık" der.

## Capacity

- Total days: 10 (tek geliştirici, otonom)
- Buffer (20%): 2 gün
- Available: 8 gün

## Tasks

### Must Have (Critical Path)

| ID | Task | Agent/Owner | Est. Days | Dependencies | Acceptance Criteria |
|----|------|-------------|-----------|-------------|-------------------|
| S2-01 | Mağaza metinleri TR + EN (`magaza-hazirligi/story-005`) | writer + localization-lead | 0.5 | — | Alan sınırları betikle denetlenir; sayılar koddan |
| S2-02 | Gizlilik politikası, veri beyanları, oyun içi bağlantı (`story-006`) | ui-programmer + security-engineer | 1.5 | — | Politika TR/EN, form yanıtları, Ayarlar'da çevrimdışı açılır, e2e |
| S2-03 | Mağaza ekran görüntüleri (`story-007`) | technical-artist | 1.5 | — | 5 sahne × 2 dil × 3 boyut, elle gözden geçirilmiş |
| S2-04 | Yaş derecelendirme ve başvuru listesi (`story-008`) | release-manager | 0.5 | S2-02 | Anket yanıtları koddan; liste dürüst durumlu |

### Should Have

| ID | Task | Agent/Owner | Est. Days | Dependencies | Acceptance Criteria |
|----|------|-------------|-----------|-------------|-------------------|
| S2-05 | GDD: süsler + Esnaf Defteri (`tasarim-belgeleri/story-001`) | game-designer | 0.5 | — | Değerler koddan birebir; yapı denetimi temiz |
| S2-06 | GDD: gün-gece, hava, olaylar, siparişler (`tasarim-belgeleri/story-002`) | game-designer | 0.5 | — | Aynı |
| S2-07 | GDD: görevler, başarımlar, giriş ödülü, kedi albümü (`tasarim-belgeleri/story-003`) | game-designer | 0.5 | — | Aynı |

### Nice to Have

| ID | Task | Agent/Owner | Est. Days | Dependencies | Acceptance Criteria |
|----|------|-------------|-----------|-------------|-------------------|
| — | Sprint 1'den taşınan engelli işler (aşağıda) | — | — | dış etken | — |

## Carryover from Previous Sprint

| Task | Reason | New Estimate |
|------|--------|-------------|
| S1-02 Gerçek cihaz test listesi (ses, titreşim, bildirim, güvenli alan, kare hızı) | Proje sahibinin telefonunu bekliyor; iPhone yolu (Expo Go) hazır | M (proje sahibi) |
| S1-03 Android APK derlemesi | Bu ortamda Android derleme araçları yok | M — engelli |
| S1-07 Seslendirme | ElevenLabs kredisi bitik (Ocak 2027'de yenilenir) | M — engelli |
| S1-08 Kayıtlı müzik | Lisanslı dosya yok | S — engelli |

## Sprint öncesi düzeltme (2026-12-12)

- Sipariş baloncuğu kenardaki müşteride ekran dışına taşıyordu (dokunulamıyordu): yatayda ekranın içine
  sıkıştırıldı (`src/ui/ui.ts`, `ORDER_EDGE`). Gerileme testi eklendi ve düzeltmesiz kodda düştüğü görüldü.
- Uçtan uca testteki sabit beklemeler (250–700 ms) yavaş yazılım GL'de rastgele düşüyordu; koşul beklemeye çevrildi.

## Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Gizlilik politikası adresi yok (eksik ön koşul) | Yüksek | Yüksek — başvuru formu adres ister | Proje sahibi yayınlar; metin hazır teslim edilir |
| Playwright `package.json`'da yok; temiz kurulumda e2e ve ekran görüntüsü betiği çalışmaz | Orta | Orta | `playwright@1.64.1` devDependencies'e eklenir (VERSION.md sabiti) |
| Bu makinede sokak sahnesi yazılım GL'de ~3 fps; ekran görüntüsü ve e2e yavaş, zamanlamaya duyarlı | Yüksek | Düşük | Koşul beklemeleri; çekimden önce sahnenin durulması beklenir |
| Gerçek cihazda performans bilinmiyor | Orta | Yüksek | S1-02 proje sahibinde; Otomatik kalite ve Düşük grafik seçeneği var |

## Dependencies on External Factors

- Proje sahibi: gerçek cihaz denemesi, politikanın web'de yayınlanması, mağaza geliştirici hesapları.
- Android derleme ortamı (Android Studio / JDK) ya da bulut derleme.

## Definition of Done for this Sprint

- [ ] All Must Have tasks completed
- [ ] All tasks pass acceptance criteria
- [ ] QA plan exists (`production/qa/qa-plan-sprint-002-*.md`, from `/qa-plan sprint`)
- [ ] All Logic/Integration stories have passing unit/integration tests
- [ ] Smoke check passed (`/smoke-check sprint`)
- [ ] QA sign-off report: APPROVED or APPROVED WITH CONDITIONS (`/team-qa sprint`)
- [ ] No S1 or S2 bugs in delivered features
- [ ] Design documents updated for any deviations
- [ ] Code reviewed and merged

QA Plan: `production/qa/qa-plan-sprint-002-2026-12-12.md`

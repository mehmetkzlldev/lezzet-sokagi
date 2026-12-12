# Kanıt: kenardaki müşterinin sipariş baloncuğu (2026-12-12)

**Hata**: Ekranın kenarındaki bekleyen müşterinin sipariş baloncuğu ekran dışına taşıyordu
(ölçülen sol kenar −40…−7 px; 52 px'lik baloncuğun yarısından çoğu görünmüyordu). Dokunulamıyordu.

**Düzeltme**: `src/ui/ui.ts` `updateOrders()` — baloncuğun merkezi yatayda `[ORDER_EDGE, innerWidth − ORDER_EDGE]`
aralığına sıkıştırılır (`ORDER_EDGE = 30`: yarım baloncuk + 4 px).

**Görüntü**: `2026-12-12-siparis-baloncugu-kenar.png` — Pixel 7 (412×915, ×2), kamera sola kaydırılmış;
müşteri sağ kenarda, baloncuk ekranın içinde tümüyle görünüyor.

**Gerileme testi**: `tests/e2e/smoke.cjs` "kenardaki müşterinin sipariş baloncuğu ekranın içinde kalır".
Düzeltmesiz kodda düştü (`{"sol":false,"sag":false}`), düzeltmeyle iki koşuda geçti (79/79).

**Gerçek cihazda denenmedi.**

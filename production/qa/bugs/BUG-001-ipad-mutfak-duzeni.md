# BUG-001: Tablette mutfak (mesai) ekranı telefon boyutunda kalıyor

> **Severity**: S3 (görünüm; oynanış bozulmuyor)
> **Priority**: P3 (iOS'ta iPad desteği kapatıldı; Android tabletler ve tarayıcıda sürüyor)
> **Status**: Open — iOS'ta kapsam dışı bırakıldı
> **Found**: 2026-12-12, hikâye `magaza-hazirligi/story-007` ekran görüntüsü çekiminde
> **Component**: `src/ui/cook.ts`, `src/ui/style.css` (`.cook`, `.ck-*`)

## Belirti

iPad 13" görünümünde (1032×1376 CSS px) mesai ekranındaki istasyonlar, tabaklar ve malzeme düğmeleri telefondaki piksel
boyutlarıyla çiziliyor. İçerik ekranın ortasında küçük kalıyor; aralar ve alt kısım boş. Müşteri portreleri de küçük.
Sokak (3D) ve paneller tablette doğru ölçekleniyor; sorun yalnız mutfak ekranında.

## Yeniden üretme

1. `npm run build && npx vite preview --port 4173`
2. Tarayıcıda 1032×1376 görünümle `http://localhost:4173/?debug=1` aç.
3. Konsolda `__cook.start(4, 1)`.

**Beklenen**: Mutfak ekranı tableti doldurur; istasyonlar ve dokunma hedefleri ekranla orantılı büyür.
**Gerçekleşen**: İçerik telefon boyutunda, ortada.

## Karar (2026-12-12)

Proje sahibi iOS'ta iPad desteğini kapattı (`TARGETED_DEVICE_FAMILY = 1`). iPad'de uygulama iPhone uyumluluk kipinde
(telefon oranında) açılacağı için bu kusur iOS'ta görünmez.

**Hâlâ etkilenen**: Android tabletler (Android bildiriminde ekran boyutu kısıtı yok) ve geniş tarayıcı penceresi.
Play tablet görseli zorunlu değil. iPad desteği yeniden açılmak istenirse önce bu kusur düzeltilmeli
(`scripts/store-shots.cjs` içindeki iPad boyutu yorum satırında).

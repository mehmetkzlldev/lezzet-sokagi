# Story 002: Açılış görsellerini küçültmek

> **Epic**: Mağaza hazırlığı
> **Status**: Done
> **Layer**: Presentation
> **Type**: Config/Data
> **Estimate**: S
> **Last Updated**: 2026-12-12

## Context

Üretilen açılış görselleri (splash) depoda ~41 MB tutuyordu (`assets/` 16 MB, iOS 14 MB, Android 11 MB).
iOS'ta 1x, 2x ve 3x için aynı 2732 px görsel üç kez duruyordu.

## Acceptance Criteria

- [x] Görünüm değişmez: Android görselleri ve kaynak PNG'ler piksel piksel aynı (betikte karşılaştırıldı).
- [x] iOS 1x/2x görselleri ölçeğine uygun boyutta (911 / 1821 px); 3x aynı kaldı.
- [x] Kullanılmayan eski iOS açılış dosyaları (`splash-2732x2732*.png`, Contents.json'da yok) kaldırıldı.
- [x] Toplam ~41 MB → ~24 MB.

## Implementation Notes

- 256 renge indirme denendi, simitte ve çay bardağında bantlaşma yaptığı için **reddedildi** (kalite kuralı).
- PNG'ler kayıpsız yeniden sıkıştırıldı; Android `drawable*/splash.png` → kayıpsız `splash.webp`
  (minSdk 26 kayıpsız WebP'yi destekler; `@drawable/splash` adı değişmedi).

## Out of Scope

Uygulama ikonları (zaten küçük), açılış tasarımının kendisi.

## Files

`assets/*.png`, `ios/App/App/Assets.xcassets/**`, `android/app/src/main/res/drawable*/splash.webp`

## QA Test Cases

1. Android Studio'da derle → açılış ekranı turuncu degrade + simit + çay görünür (gündüz/gece).
2. Xcode'da iPhone ve iPad simülatörü → açılış görseli bulanık değil.

## Test Evidence

Piksel karşılaştırması betikte yapıldı. **Gerçek derleme yapılmadı** (bu ortamda Android SDK ve Xcode yok):
QA 1 ve 2 proje sahibinin makinesinde denenecek.

## Dependencies

Yok.

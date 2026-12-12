# Veri beyanları — Google Play "Veri güvenliği" ve App Store "Uygulama gizliliği"

> Kaynak: `production/epics/magaza-hazirligi/story-006-gizlilik-politikasi.md`.
> Politika: `docs/store/privacy-policy-tr.md`, `docs/store/privacy-policy-en.md`.
> Doğrulama tarihi: 2026-12-12 (Lezzet Sokağı 1.0.0, `package.json`).
> Kapsam: mağaza paketi (Capacitor, `npm run build`). Tek dosyalık önizleme yapısı (`build:single`, Expo Go denemesi)
> CSP içermez, ama mağazaya gönderilmez.

## Dayanak: oyun ne yapıyor, nereden doğrulandı

| Konu | Durum | Kanıt |
|---|---|---|
| Ağ isteği | Yok | İçerik Güvenlik Politikası `connect-src 'self' data: blob:` (`vite.config.ts`); kaynakta yalnız iki `fetch` var, ikisi de yerel (`src/three/kit.ts` paket içi model dosyası, `src/platform.ts` bellekteki görüntü `data:` adresi) |
| Oyun kaydı | Yalnız cihazda | `src/platform.ts`: telefonda Capacitor Preferences, tarayıcıda localStorage; yedek anahtar `-bak` aynı depoda |
| Bildirim | Yerel, cihazda zamanlanır | `src/platform.ts`: `LocalNotifications.schedule`; sunucu ya da itme (push) hizmeti yok |
| Paylaşım | Yalnız oyuncu isterse, işletim sisteminin paylaşım menüsüyle | `src/platform.ts`: görüntü önbellek klasörüne yazılır, `Share.share` |
| Reklam, analiz, hata raporu, hesap, satın alma | Yok | `package.json` bağımlılıkları yalnız Capacitor eklentileri, three.js ve yazı tipi |
| Konum, kamera, mikrofon, rehber, fotoğraf arşivi | Erişim yok | Android bildirimi: INTERNET (Capacitor varsayılanı), VIBRATE, POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, WAKE_LOCK, SCHEDULE_EXACT_ALARM; iOS `Info.plist` içinde kullanım açıklaması (`*UsageDescription`) yok |
| İşletim sistemi yedeği | Android `allowBackup="true"`; iOS cihaz yedeği | Kayıt, kullanıcının kendi iCloud / Google hesabına işletim sistemince yedeklenebilir; geliştiriciye ulaşmaz |

Google Play'e göre yalnızca cihazda işlenen ve cihazdan çıkmayan veri "toplanan veri" sayılmaz;
Apple'a göre de cihazdan ayrılmayan veri "toplanan veri" değildir. Bu yüzden iki formda da yanıt "veri toplanmıyor".

## Google Play Console — Veri güvenliği

| Soru | Yanıt | Gerekçe |
|---|---|---|
| Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor ya da paylaşıyor mu? | **Hayır** | Ağ yok; tüm veri cihazda kalıyor |
| (Hayır seçilince form biter) | — | Şifreleme, silme isteği ve veri türü soruları sorulmaz |
| Hesap oluşturma | Uygulamada hesap yok | — |
| Gizlilik politikası adresi | **Proje sahibi doldurur** | Politika metni hazır; web'de yayınlanması gerekiyor (dışa dönük iş) |

Ayrıca Play Console'da ayrı beyanlar:

| Beyan | Yanıt |
|---|---|
| Reklam içeriyor mu? | Hayır |
| Uygulama erişimi (giriş gerekir mi?) | Tüm işlevler kısıtlamasız kullanılabilir |
| Hedef kitle | Bkz. `docs/store/age-rating.md` (hikâye 008) |
| Kesin alarm izni (SCHEDULE_EXACT_ALARM) | Bkz. `production/release/store-checklist.md` (hikâye 008): bu izin Play'de beyan ister; kaldırılması önerilir |

## App Store Connect — Uygulama gizliliği

| Soru | Yanıt | Gerekçe |
|---|---|---|
| Siz ya da üçüncü taraf ortaklarınız bu uygulamadan veri topluyor mu? | **Hayır, veri toplamıyoruz** | Ağ yok; tüm veri cihazda kalıyor |
| Sonuç etiketi | "Veri Toplanmıyor" (Data Not Collected) | — |
| İzleme (App Tracking Transparency) | İzleme yok; izin istenmez | Reklam ya da analiz SDK'sı yok |
| Gizlilik politikası adresi | **Proje sahibi doldurur** | Politika metni hazır; web'de yayınlanması gerekiyor |

## Gözden geçirme

Bu yanıtlar şu değişikliklerden biri olursa yeniden doğrulanmalı: yeni bir bağımlılık (özellikle reklam,
analiz, hata raporlama), CSP'de `connect-src` genişlemesi, bulut kaydı, uygulama içi satın alma, yeni bir izin.

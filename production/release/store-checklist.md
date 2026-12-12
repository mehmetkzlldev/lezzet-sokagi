# Mağaza başvuru listesi — Lezzet Sokağı 1.0

> Kaynak: `production/epics/magaza-hazirligi/story-008-yas-derecelendirme.md`.
> Son gözden geçirme: 2026-12-12. Kalıp: mobil platform gereksinimleri.
> Durum dürüst yazılır: **hazır** (dosyası var ve doğrulandı), **proje sahibinde** (dışa dönük ya da hesap gerektiren iş),
> **engelli** (bu ortamda yapılamıyor; neden yazılı), **eksik** (yapılması gereken iş).

## Ortak

| Madde | Durum | Not |
|---|---|---|
| Uygulama adı, açıklamalar, anahtar kelimeler (TR + EN) | hazır | `docs/store/listing-*.md`; `npm run store:check` temiz |
| Gizlilik politikası metni (TR + EN) | hazır | `docs/store/privacy-policy-*.md`; oyunda Ayarlar → Gizlilik politikası |
| Gizlilik politikası **web adresi** | proje sahibinde | İki mağaza da adres ister. Metin hazır; kendi alan adında ya da GitHub Pages'te yayınlanmalı |
| Veri beyanları (Play Veri güvenliği, App Store Uygulama gizliliği) | hazır | `docs/store/data-safety.md`: "veri toplanmıyor" |
| Yaş derecelendirme yanıtları | hazır | `docs/store/age-rating.md`; beklenen: IARC 3+, App Store 4+ |
| Hedef kitle / çocuklar kategorisi | proje sahibinde | Karar gerekli; öneri ve sonuçları `age-rating.md` içinde |
| Destek / iletişim e-postası | proje sahibinde | Mağaza sayfasında görünür; politika buna yönlendiriyor |
| Sürüm numarası tutarlı | hazır | `package.json` 1.0.0, Android `versionName "1.0"` / `versionCode 1`, iOS `MARKETING_VERSION 1.0`; Ayarlar'daki sürüm artık `package.json`'dan geliyor (önceden elle "v1.1" yazıyordu) |
| Ekran görüntüleri | hazır | `production/store/screenshots/` 30 dosya (iPhone 6,9", iPhone 6,5", Android telefon × TR/EN × 5 sahne), `npm run store:shots` ile yeniden üretilir |
| Gerçek cihazda deneme (ses, titreşim, bildirim, güvenli alan, kare hızı) | proje sahibinde | S1-02; iPhone için Expo Go yolu hazır |
| İzinlerin gerekçesi | hazır | Android: INTERNET (Capacitor varsayılanı, kullanılmıyor), VIBRATE (titreşim), POST_NOTIFICATIONS, RECEIVE_BOOT_COMPLETED, WAKE_LOCK, SCHEDULE_EXACT_ALARM (yerel bildirim eklentisinden). iOS: kullanım açıklaması gerektiren izin yok |
| Reklam / satın alma beyanı | hazır | İkisi de yok |

## Google Play

| Madde | Durum | Not |
|---|---|---|
| Geliştirici hesabı | proje sahibinde | Tek seferlik ücret |
| Kapalı test şartı | proje sahibinde | Kasım 2023'ten sonra açılan **kişisel** hesaplarda üretime çıkmadan önce en az 12 test kullanıcısıyla 14 gün kapalı test istenir. Hesap türüne göre plan yapılmalı |
| Paket adı `com.lezzetsokagi.game` | hazır | `android/app/build.gradle` |
| Hedef API seviyesi | hazır | `targetSdkVersion = 37`, `minSdkVersion = 26` (`android/variables.gradle`) |
| İmzalı uygulama paketi (AAB) + yükleme anahtarı, Play Uygulama İmzalama | engelli | Bu ortamda Android derleme araçları yok (S1-03); depoda anahtar yok (olmamalı da) |
| Uygulama simgesi 512×512 (mağaza) | hazır | `production/store/play-icon-512.png` (512×512, RGBA, 177 KB); `node scripts/store-icon.cjs` iOS 1024 simgesinden üretir |
| Öne çıkan grafik 1024×500 | eksik | Play'de zorunlu. Ayrı tasarım işi: sonraki sprint için hikâye önerilir |
| Telefon ekran görüntüleri (en az 2, en fazla 8) | hazır | `android-phone/<dil>/` 5 görüntü, 1080×1920 |
| Kesin alarm izni (SCHEDULE_EXACT_ALARM) | eksik — öneri | Yerel bildirim eklentisi bu izni ekliyor. Play, bu izni isteyen uygulamalardan beyan ister ve takvim/alarm uygulaması olmayanlara izin vermeyebilir. Oyunun bildirimleri dakikası dakikasına olmak zorunda değil; izin uygulamanın bildiriminden kaldırılmalı: `<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove" />` (kök öğeye `xmlns:tools="http://schemas.android.com/tools"`). **Derleme ortamında denenip bildirimin hâlâ geldiği doğrulanmadan uygulanmadı** |
| Uygulama erişimi | hazır | Giriş yok; tüm işlevler açık |

## App Store

| Madde | Durum | Not |
|---|---|---|
| Apple Developer Program hesabı | proje sahibinde | Yıllık ücret |
| Paket kimliği `com.lezzetsokagi.game` | hazır | `project.pbxproj` |
| Uygulama simgesi 1024×1024, saydamlıksız | hazır | `AppIcon-512@2x.png`: 1024×1024, RGB (alfa kanalı yok) |
| Şifreleme beyanı | hazır | `Info.plist`: `ITSAppUsesNonExemptEncryption = false` |
| iPhone ekran görüntüleri (6,9" ve 6,5") | hazır | `iphone-6.9/<dil>/`, `iphone-6.5/<dil>/` 5'er görüntü |
| iPad desteği | kapalı (karar) | 2026-12-12 proje sahibinin kararı: iOS paketi yalnız iPhone (`TARGETED_DEVICE_FAMILY = 1`, `Info.plist`'ten iPad yönleri kaldırıldı). App Store iPad görseli istemez; uygulama iPad'de iPhone uyumluluk kipinde açılır. Nedeni: iPad'de mutfak ekranı telefon boyutunda kalıyordu (BUG-001). **Xcode'da derlenip denenmedi** |
| Gizlilik bildirimi (PrivacyInfo.xcprivacy) | eksik | Capacitor çekirdeğinin kendi bildirimi var; Preferences eklentisi kaydı `UserDefaults` ile tutar ve Apple bunun gerekçesinin bildirilmesini ister. Uygulama hedefine `PrivacyInfo.xcprivacy` eklenmeli: `NSPrivacyTracking` false, `NSPrivacyCollectedDataTypes` boş, `NSPrivacyAccessedAPITypes` içinde `NSPrivacyAccessedAPICategoryUserDefaults` gerekçe `CA92.1`. **Dosyanın Xcode hedefine eklenmesi Mac gerektirir; elle `project.pbxproj` düzenlenmedi** |
| Derleme, imzalama, TestFlight | engelli | Mac / Xcode yok. Seçenek: bulut derleme hizmeti ya da Mac'li bir ortam |
| Uygulama gizliliği yanıtları | hazır | `docs/store/data-safety.md` |
| Yaş derecelendirmesi | hazır | `docs/store/age-rating.md` (4+) |

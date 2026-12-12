# Yaş derecelendirme yanıtları — Google Play (IARC) ve App Store

> Kaynak: `production/epics/magaza-hazirligi/story-008-yas-derecelendirme.md`.
> Doğrulama tarihi: 2026-12-12 (Lezzet Sokağı 1.0.0). Anketler konsolda proje sahibince doldurulur.
> Beklenen sonuç: Google Play / IARC "3+ / Herkes" (PEGI 3, ESRB Everyone, USK 0); App Store "4+".

## İçerik dayanağı

| Konu | Durum | Nereden doğrulandı |
|---|---|---|
| Şiddet, silah, kan | Yok | Oyun yemek pişirme ve dükkân işletme; kaynakta silah, kan, dövüş yok (`src/` taraması: silah/kan/alkol/tütün sözcükleri yok) |
| Korku | Yok | Hasat Zamanı süslerinde balkabağı var (Halloween Bits paketinden sevimli modeller); korkutucu öğe yok |
| Cinsellik, çıplaklık, küfür | Yok | Metinler `src/i18n.ts` ve `src/game/data.ts` içinde, elle gözden geçirildi |
| Alkol, tütün, uyuşturucu | Yok | Menüler (`MENU`): çay, salep, ayran, turşu suyu gibi alkolsüz ürünler |
| Kumar ya da benzetimi | Yok | Rastgele ödül satın alınmaz; nazar boncuğu (🧿) yalnız oyunda kazanılır ve zaman atlama, bereket uzatma, çevrimdışı kazancı ikiye katlamaya harcanır (`GEM_COSTS`) |
| Gerçek parayla satın alma | Yok | Uygulama içi satın alma kütüphanesi yok (`package.json`) |
| Reklam | Yok | Reklam kütüphanesi yok |
| Kullanıcı etkileşimi, sohbet, kullanıcı içeriği | Yok | Ağ yok (CSP `connect-src 'self' data: blob:`) |
| Konum paylaşımı | Yok | Konum izni yok |
| Kişisel veri | Toplanmaz | `docs/store/data-safety.md` |
| Paylaşım | Yalnız oyuncunun kendi isteğiyle, fotoğraf modundaki sokak görüntüsü, işletim sisteminin menüsüyle | `src/platform.ts` `shareImage` |

## Google Play — IARC anketi

| Soru grubu | Yanıt |
|---|---|
| Uygulama kategorisi | Oyun |
| Şiddet (gerçekçi, çizgi film, fantastik) | Hayır |
| Korku / korkutucu içerik | Hayır |
| Cinsellik, çıplaklık | Hayır |
| Küfür ya da kaba dil | Hayır |
| Uyuşturucu, alkol, tütün | Hayır |
| Kumar (gerçek ya da benzetim) | Hayır |
| Kullanıcılar etkileşime giriyor ya da içerik paylaşıyor mu? | Hayır (oyun içi etkileşim yok; görüntü paylaşımı işletim sistemi menüsüyle, oyun dışında) |
| Konum paylaşımı | Hayır |
| Dijital ürün satın alma | Hayır |
| Ayrımcılık | Hayır |

## Google Play — Hedef kitle ve içerik

| Soru | Yanıt | Not |
|---|---|---|
| Hedef yaş grupları | 13+ ve üstü önerilir | 13 yaş altı seçilirse uygulama "Ailelere yönelik" politikasına girer (ek inceleme, Families şartları). Oyun bu şartlara zaten uyar (reklam ve veri yok), ama seçim proje sahibinin kararıdır |
| Çocuklara hitap ediyor mu? | Proje sahibi karar verir | Sevimli görünüm nedeniyle Play "çocuklara da hitap edebilir" sorabilir; dürüst yanıt: evet, genel kitle |

## App Store — Yaş derecelendirmesi

| Soru | Yanıt |
|---|---|
| Çizgi film ya da fantastik şiddet | Yok |
| Gerçekçi şiddet | Yok |
| Uzun süreli kanlı ya da gerçekçi şiddet | Yok |
| Küfür ya da kaba mizah | Yok |
| Olgun / müstehcen temalar | Yok |
| Korku temaları | Yok |
| Tıbbi bilgi | Yok |
| Alkol, tütün, uyuşturucu kullanımı ya da atıfları | Yok |
| Benzetilmiş kumar | Yok |
| Cinsel içerik ya da çıplaklık | Yok |
| Yarışmalar | Yok |
| Sınırsız web erişimi | Hayır |
| Kullanıcı tarafından üretilen içerik | Hayır |
| Mesajlaşma ve sohbet | Hayır |
| Reklamlar | Hayır |
| Ebeveyn denetimi, yaş doğrulama | Gerekmez |
| Sonuç | 4+ |
| Çocuklar kategorisi (Made for Kids) | Seçilmez (önerilen); seçilirse ek şartlar ve inceleme gelir — proje sahibinin kararı |

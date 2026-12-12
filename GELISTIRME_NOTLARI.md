# Geliştirme notları

## Kalıcı kural (kullanıcı isteği)

> **Görünüm ve kalite her şeyden önce gelir. Kalitesiz hiçbir şey eklenmeyecek.**

Bu kural her yeni özellik ve her değişiklik için geçerlidir:

- **Görsel:** Her yeni model, ekran ve efekt "mağaza vitrini" kalitesinde olmalı. Bunun ölçüsü:
  - tutarlı renk paleti,
  - yumuşak ışık ve gölge,
  - akıcı animasyon,
  - temiz kenarlar.
- **Arayüz:** Dokunma hedefi en az 44 px olmalı. Her düğmeye basılma hissi ve ses verilmeli. Yazılar okunaklı olmalı, emoji yerine özgün çizilmiş ikonlar kullanılmalı.
- **Performans:** Orta seviye telefonda akıcı çalışmalı. Çizim çağrıları düşük tutulmalı (statik parçalar birleştirilir). "Düşük grafik" seçeneği her zaman çalışmalı.
- **Kontrol:** Her değişiklik sanal telefonda ekran görüntüsüyle kontrol edilir. Bozuk görünen bir şey yayınlanmaz.
- **Modeller ve özgünlük:** Kullanıcı isteğiyle gerçek 3D modeller kullanılır. Yalnızca lisansı doğrulanmış, ticari kullanıma açık (CC0) paketler alınır; lisans dosyası depoda tutulur. Başka bir oyunun karakteri, logosu ya da sanatı kullanılmaz.

## Yapılanlar

- Çekirdek: 8 dükkân, talep/kapasite, müdürler, gün/gece, hava (kar dahil), 12 süs, 40 geliştirme, 6 semt, prestij
- Canlılık: siparişler, Günün Lezzeti, özel müşteriler, kedi albümü, köpekler, günlük görevler, başarımlar, giriş ödülü
- Görsel: özgün SVG ikon seti, maskot, sevimli karakterler, menü panoları, semt simge yapıları, gece ışıması, konfeti, para uçuşu
- Ses: sentezlenmiş efektler, yankılı müzik, ortam sesleri (yağmur, rüzgâr, kalabalık, martı, vapur düdüğü)
- Teknik: statik geometri birleştirme (1.933 → ~700 çizim çağrısı), kişi sınırı, bellek temizliği, tablet düzeni
- Görsel tur 2: shader ile çizilen deniz (köpük, parıltı, gece yansıması), minyatür (tilt-shift) efekti, renk derecelendirme, MSAA, yeniden çizilen cepheler (kemerli pencere, kepenk, balkon, vitrin), balıkçılar, güvercinler, rıhtım donanımı, tezgâh ampulleri
- Arayüz tur 2: altın çerçeveli para kutusu, yüzen alt menü, parlak düğmeler, dükkân panelinde tezgâhın tentesi
- Optimizasyon tur 2: dolu sokakta çizim çağrısı 714 → ~440 (gölge geçişi dahil), sahne üçgeni 138 bin → 101 bin, uyarlanır çözünürlük (Otomatik kalite), kare başı bellek tahsisi ve gereksiz DOM yazımı azaltıldı
- Platform: Capacitor iOS/Android projeleri, ikon ve açılış ekranları, yerel bildirim, paylaşım, titreşim

- Kalite kapısı: 34 birim + 43 uçtan uca test, kayıt doğrulama ve yedek, hata ekranı, İçerik Güvenlik Politikası, erişilebilirlik (roller, klavye, odak, hareket azaltma), belirteçli tek kaynak stil dosyası, hava ve canlılar ayrı modüllerde

- Gerçek modeller: KayKit City Builder, Restaurant ve Furniture paketlerinden 71 model (CC0); binalar, tezgâhlar, kasalar, mutfak eşyaları, sokak mobilyası. Tek ikili pakette (1,1 MB), paket başına tek malzeme

- Gerçek içerik turu: Medieval Hexagon ve Halloween Bits paketlerinden 35 model daha (toplam 106 model, CC0); ağaçlar, bulutlar, tepeler, fıçılar hazır modelden
- Semte özel 9. dükkân (6 çeşit: balık ekmek, kokoreç, baklava, turşu, dondurma, waffle); her birinin tezgâhı, ikonu, menüsü ve geliştirme isimleri ayrı
- Usta eğitimi (5 kademe; hız +%15, fiyat +%8), iki başarım ve bir günlük görev
- Mevsim etkinlikleri (kış, Ramazan, bahar, yaz, sonbahar): takvimden açılır, talep çarpanları, sahnede süsler, Sokak panelinde bilgi kartı
- Gece yanan pencereler: şehir dokusundaki cam karosunu kullanan üçgenler pencere sayılır, her pencere gölgelendiricide ayrı ayrı yanar (ek çizim yok)
- Tarif defteri (27 tarif; 15. ve 60. seviyede açılır, talep +%10) ve menü panosunda açılmamış tarifler "? ? ?"
- Mevsim hedefleri (3 kademe) ve beş mevsim rozeti; dört yeni başarım
- Testler: 48 birim + 61 uçtan uca
- Expo Go kabuğu (`expo-go/`, SDK 58): oyunu Mac'siz iPhone'da açar; titreşim, bildirim, kayıt ve ön/arka plan köprüsü
- Stüdyo düzeni: konsept, sistem dizini, ekonomi tasarım belgesi, ADR-0001, Sprint 1
- Hata ayıklama kancaları yalnızca geliştirmede ya da `?debug` ile açık

- **Oyunun özü değişti (proje sahibinin isteği)**: yemek yapma / zaman yönetimi. Mutfak motoru (`src/game/cook.ts`), 14 mutfak verisi (`kitchens.ts`), mutfak ekranı (`src/ui/cook.ts`), özgün yiyecek ikonları ve müşteri yüzleri (`food-icons.ts`). Sokak artık merkez; ilk açılış mutfakta başlar
- Mutfak görseli yeniden tasarlandı: elle çizilmiş resimli görünüm (sokak sahnesi, büyük müşteri portreleri, katmanlı yemek resimleri, cihaz gövdeleri, kâğıt dokusu). Süzgecin kare hızına etkisi ölçüldü: başsız tarayıcıda 60 fps, süzgeçsizle aynı
- Testler: 71 birim + 78 uçtan uca
- Sipariş baloncuğu ekranın kenarında taşmıyor: kenardaki müşterinin baloncuğu ekranın içine sıkıştırılır, her zaman dokunulabilir
- Uçtan uca testler yavaş yazılım GL'de (bu makinede sokak ~3 fps) kararlı: sabit beklemeler koşul beklemeye çevrildi; Playwright 1.64.1 `devDependencies`'te
- Testler: 71 birim + 79 uçtan uca
- Sprint 2 planlandı (`production/sprints/sprint-002.md`): mağaza metinleri, gizlilik, ekran görüntüleri, yaş derecelendirme, 3 tasarım belgesi
- Sprint 2'nin 7 hikâyesi bitti: mağaza metinleri TR/EN ve denetim betiği (`npm run store:check`), gizlilik politikası ve Ayarlar'da gizlilik sayfası (çevrimdışı, iki dil), veri beyanları, yaş derecelendirme yanıtları, başvuru listesi (`production/release/store-checklist.md`), 30 mağaza ekran görüntüsü (`npm run store:shots`), Play simgesi (`npm run store:icon`), 3 tasarım belgesi (süsler/defter, gün-gece/hava/olaylar, görevler/başarımlar/kediler)
- Bulunup düzeltilenler: mesai sonu kartında kaza dokunuşu (düğmeler 0,7 sn dokunuş almaz), İngilizcede yüzde biçimi ("%54" → "54%"), Ayarlar'da elle yazılmış sürüm (artık `package.json`'dan), Türkçe kalan "3D modeller" satırı
- Testler ekran kartıyla koşuyor (RTX 4060, Direct3D 11; sokak 6 → 60+ fps); `E2E_GL=soft` yazılım GL'yi zorlar. Testler: 74 birim + 87 uçtan uca

## Bilinen sınırlar

- **iOS paketi yalnız iPhone** (2026-12-12 kararı; `TARGETED_DEVICE_FAMILY = 1`): tablette mutfak ekranı telefon boyutunda kalıyordu (`production/qa/bugs/BUG-001-ipad-mutfak-duzeni.md`). Android tabletlerde kusur sürüyor; Xcode'da derlenip denenmedi
- Mağaza başvurusu için kalanlar `production/release/store-checklist.md` içinde: Play öne çıkan grafik, PrivacyInfo.xcprivacy (Mac gerekir), SCHEDULE_EXACT_ALARM izninin kaldırılması (derleme ortamında denenmeli), gizlilik politikasının web adresi

- Ramazan tarihleri `src/game/data.ts` içinde 2031'e kadar elle yazılı ve yaklaşık (±1 gün); sonrası için tablo uzatılmalı
- Seslendirme yok: ElevenLabs hesabının kredisi bitik (Ocak 2027'de yenileniyor). Kayıtlı müzik için lisanslı dosya gerekiyor
- Mevsim önizlemesi: adrese `?debug` ekleyip tarayıcı konsolunda `__game.previewSeason('kis' | 'ramazan' | 'bahar' | 'yaz' | 'sonbahar' | null)`

## Henüz gerçek cihazda denenmeyenler

- Ses (özellikle iOS'ta ilk dokunuşla açılma), titreşim, bildirim izni ve zamanlaması, paylaşım menüsü
- Güvenli alan boşlukları (çentikli telefonlar) ve düşük donanımda kare hızı

## Fikirler

- Ödüllü reklam (isteğe bağlı), uygulama içi satın alma, bulut kaydı
- Haftalık lig tablosu (sunucu gerekir), mevsime özel süs satın alma
- Seslendirme (kredi gelince) ve kayıtlı müzik (lisanslı dosyayla)

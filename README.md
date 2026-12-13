# Lezzet Sokağı

İstanbul sahilinde tek bir simit tezgâhıyla başlayıp sokak lezzetleri imparatorluğu kurduğun, **3D çizgi film görünümlü** bir işletme simülasyonu.
**iOS ve Android** için tek kod tabanı: Vite + TypeScript + Three.js + Capacitor.

3D modellerin çoğu CC0 lisanslı KayKit paketlerinden gelir. Mutfak portreleri, sahil manzarası ve yiyecek görselleri Antigravity ile üretildi. Oyun bu WebP dosyalarını yerel olarak yükler.

## Ekran görüntüleri

| Mutfakta mesai | Sokak | Gece | Kış Şenliği | Dükkân paneli |
|:-:|:-:|:-:|:-:|:-:|
| <img src="docs/images/01-mutfak.webp" width="160" alt="Dönerci mutfağında mesai: müşteri siparişleri, döner ocağı, tabaklar ve malzemeler"> | <img src="docs/images/02-sokak.webp" width="160" alt="Gündüz Çay Ocağı önünde kuyruk ve sipariş baloncukları"> | <img src="docs/images/03-gece.webp" width="160" alt="Gece Midyeci: yanan pencereler ve ışık zinciri"> | <img src="docs/images/04-mevsim.webp" width="160" alt="Kış Şenliği akşamı, karlı sokakta Simit Tezgâhı"> | <img src="docs/images/05-dukkan.webp" width="160" alt="Simit Tezgâhı paneli: seviye, talep, kapasite, fiyat ve memnuniyet"> |

<sub>Oyunun kendisinden, iPhone 6,9" görünümünde otomatik çekildi (`npm run store:shots`, ardından `npm run readme:images`).</sub>

---

## Servis ve ilerleme

- İlk oyunda **Başla** ile simit tezgâhına gir. Kaydın varsa **Dükkânlar → Mesai seç** üzerinden açık mutfaklarına ulaşabilirsin.
- Müşteriye dokunarak siparişini öne al. Yeniden dokunarak önceliği kaldır. Şef düğmesi adım adım ipuçlarını açar. Mola düğmesi müşteri sabrını ve pişirmeyi durdurur, tarifleri gösterir.
- Bir müşterinin siparişini bitirdikten sonra 10 saniye içinde diğerini tamamlarsan seri devam eder. Her üçlü seride yiyecekler ve içecekler 8 saniyeliğine iki kat hızlı hazırlanır. Yanma süresi değişmez.
- Günün servis, seri veya yıldız hedefini geçer puanla birlikte ilk kez tamamladığında bir ek nazar boncuğu alırsın. Ödül alınan günler kupayla işaretlenir.
- Açılış çizimi ImageGen ile, menü ikonları ve tezgâh dokuları Antigravity ile üretildi. Bunlar `src/assets` içinde yerel WebP dosyalarıdır. Üretim servisleri oyun sırasında kullanılmaz.

## Oyun nasıl oynanır?

| Sistem | Açıklama |
|---|---|
| **Mutfak (oyunun özü)** | Dükkânının mutfağında mesaiye gir: müşteriler sipariş verir; fırına dokunup pişir, yanmadan tabağa al, malzemelerini ekle, sabırları bitmeden teslim et. Hızlı servise bahşiş, art arda memnun müşteriye kombo. 14 mutfak (simit, tost, mısır, midye, döner, lahmacun, kumpir, künefe + 6 semt lezzeti), her birinde 10 gün ve 3 yıldız; mutfak geliştirmeleri. |
| **9 dükkân** | Simit → Çay Ocağı → Mısır → Midye → Döner → Lahmacun → Kumpir → Künefe → semte özel dükkân |
| **Semte özel dükkân** | 9. dükkân her semtte farklıdır: Kadıköy Balık Ekmekçi, Beşiktaş Kokoreççi, Karaköy Baklavacı, Balat Turşucu, Üsküdar Dondurmacı, Ortaköy Waffle Büfesi. Her birinin kendi tezgâhı, menüsü, gün eğrisi ve hava duyarlılığı var. |
| **Ustalık** | Her dükkânın çalışanları 5 kademe eğitilir (Çırak → Kalfa → Usta → Baş Usta → Üstat → Efsane Usta). Her kademe hizmet hızını %15, fiyatı %8 artırır. Taşınınca sıfırlanır. |
| **Tarif defteri** | Her dükkânın 3 tarifi var (27 tarif). İkincisi 15., üçüncüsü 60. seviyede açılır; her yeni tarif o dükkânın talebini %10 artırır ve tezgâhın menü panosuna yazılır. |
| **Mevsim hedefleri ve rozetler** | Etkinlik sürerken hizmet ettiğin müşteri sayısına göre 3 hedef (500 / 5.000 / 30.000) nazar boncuğu verir; son hedef o mevsimin kalıcı rozetini kazandırır. Beş rozet Görevler panelinde toplanır. |
| **Mevsim etkinlikleri** | Gerçek takvime göre açılır: Kış Şenliği (15 Aralık–7 Ocak), Ramazan Akşamları, Bahar Şenliği (1 Nisan–15 Mayıs), Yaz Festivali (Temmuz–Ağustos), Hasat Zamanı (1 Ekim–15 Kasım). Sokak süslenir (fener, bayrak, çadır, balkabağı) ve mevsime uyan lezzetlerin talebi artar. |
| **Hızlı işlem çubuğu** | Ekranın ortasındaki tezgâhın işlemleri hep altta: kasayı topla, seviye al, çalışan/müdür al, yeni tezgâhı aç. Menü açmadan oynanır. Üstündeki 🎯 hedef sıradaki işi gösterir. |
| **Elle servis** | Çalışanların yetişemediği müşteriler tezgâhta bekler; başlarındaki siparişe dokunarak sen servis edersin. Çabuk servise bahşiş, art arda servise kombo; sabrı biten müşteri kızıp gider. |
| **Sokak yönetimi** | Her dükkânın fiyatını seçersin (Ucuz / Normal / Pahalı): kuyruk varken pahalı, çalışanlar boştayken ucuz kârlıdır. Müşteri memnuniyeti hızlı servisle artar, kaçan müşteriyle düşer ve talebi etkiler. Her gün sonunda rapor gelir. |
| **Talep ↔ Kapasite** | Her dükkânın müşteri talebi ve çalışanlarının hizmet kapasitesi var. Kuyruk uzarsa çalışan al, çalışanlar boşta kalırsa talebi artır. |
| **Seviye** | Her seviye fiyatı artırır. 25, 50, 100, 200… seviyelerde kazanç ×2 olur ve dükkân görsel olarak süslenir (bayraklar, ışıklı tabela, altın yıldız). |
| **Müdür** | Kasayı kendisi toplar, oyun kapalıyken de kazandırır. |
| **Gün / gece** | 6 dakikalık gün döngüsü var. Simit sabah, döner öğlen, midye gece daha çok satar. |
| **Hava** | Güneş, bulut ve yağmur var. Yağmurda çay talebi patlar, mısır düşer. |
| **Sokak süsleri** | 12 süs var (bank, fener, kedi evi, çeşme, tramvay, havai fişek…). Hepsi sahnede görünür ve tüm talebi artırır. |
| **Esnaf Defteri** | 40 geliştirme: dükkâna özel ×3, genel ×2/×3/×5/×10, hız, kasa, çevrimdışı süre. |
| **Özel olaylar** | Maç çıkışı, turist kafilesi, gurme eleştirmen ve cömert müşteri. Son ikisini bulup dokunursan ödül alırsın. |
| **Kediler** | Sokak kedilerini sevmek küçük bir ödül ve görev ilerlemesi verir. |
| **Bereket** | Ücretsiz ×2 kazanç (5 dk). 15 dakikada bir kullanılabilir. Reklam yok. |
| **Taşın (prestij)** | Yeni semte taşın: Kadıköy → Beşiktaş → Karaköy → Balat → Üsküdar → Ortaköy. Kazandığın ün yıldızlarının her biri +%10 kalıcı kazanç verir. |
| **Nazar boncuğu** | Görev ve başarımlardan kazanılır. Zaman atlama, bereketi uzatma ve çevrimdışı kazancı ikiye katlamada kullanılır. Gerçek parayla satılmaz. |
| **Günlük görevler ve başarımlar** | Her gün 3 görev ve hepsini bitirene bonus. 16 başarım var. |
| **Çevrimdışı kazanç** | Müdürlü dükkânlar sen yokken de kazanır (2 saat, geliştirmelerle 8 saate kadar). |
| **Siparişler** | Süreli özel siparişler (okul gezisi, düğün, film ekibi…). Zamanında yetiştirirsen para ve nazar boncuğu kazanırsın. |
| **Günün Lezzeti** | Her oyun gününde bir dükkân seçilir: o gün kazancı ×1,5, talebi +%25 olur. |
| **Sokak hayvanları** | 10 isimli kedi (albümde toplanır) ve 2 sokak köpeği. Sevince küçük ödül verirler. |
| **Kar** | Aralık–Şubat arasında kar yağabilir: zemin beyazlar, müşteriler atkı takar, çay ve künefe talebi artar. |
| **Günlük giriş ödülü** | 7 günlük seri takvimi. |
| **Fotoğraf modu** | Arayüzü gizleyip sokağın fotoğrafını çeker, telefonda paylaşım menüsünü açar. |
| **Bildirimler** | Kasalar dolunca ve günlük ödül hazır olunca yerel bildirim (yalnızca telefona kurulu sürümde). |

Araştırmaya göre oyuncuların en çok şikâyet ettiği şeyler bilinçli olarak oyuna konmadı: **enerji sistemi yok, zorunlu reklam yok, kazanmak için para ödeme yok**. İnternetsiz oynanır.

---

## Hızlı başlangıç (tarayıcıda deneme)

```bash
npm install
npm run dev        # http://localhost:5173 (telefonla aynı Wi-Fi'deysen IP adresiyle de açılır)
```

## iPhone'da Mac olmadan deneme (Expo Go)

App Store'dan **Expo Go**'yu kurun, bilgisayarda (Node.js 22.13+):

```bash
npm install
cd expo-go && npm install && npm start
```

Çıkan QR kodunu iPhone kamerasıyla okutun. Ayrıntılar ve sorun giderme: `expo-go/README.md`.

## Android APK / AAB (Windows, Mac veya Linux)

1. **Node.js 24** ve **Android Studio** kur.
2. Proje klasöründe şunu çalıştır:
   ```bash
   npm install
   npm run android      # derler, android/ klasörüne kopyalar ve Android Studio'yu açar
   ```
3. Android Studio'da:
   - Telefonda denemek için: telefonu USB ile bağla (geliştirici seçenekleri → USB hata ayıklama) ve ▶ Run'a bas.
   - APK almak için: **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
   - Google Play için: **Build → Generate Signed App Bundle** ile `.aab` dosyası üret.
4. Google Play geliştirici hesabı tek seferlik 25 $'dır.

## iOS (Mac gerekir)

1. **Xcode** (App Store'dan) ve **Node.js 24** kur.
2. Şunu çalıştır:
   ```bash
   npm install
   npm run ios          # derler, ios/ klasörüne kopyalar ve Xcode'u açar
   ```
3. Xcode'da **Signing & Capabilities** bölümünden Apple ID'ni (Team) seç. Telefonunu bağlayıp ▶ Run'a bas.
4. App Store'da yayınlamak için **Apple Developer Program** gerekir (yıllık 99 $). Yükleme Xcode'daki **Product → Archive** ile yapılır.

> Uygulama kimliği: `com.lezzetsokagi.game`. Yayından önce bunu kendine göre değiştir (`capacitor.config.ts`, ardından `npx cap sync`).

---

## Testler ve kalite kontrolü

```bash
npm run check        # TypeScript tür denetimi
npm test             # 74 birim testi: ekonomi formülleri, oyun kuralları, kayıt taşıma, metin biçimi
npm run verify       # tür denetimi + birim testleri + derleme

# Uçtan uca (gerçek tarayıcıda 87 adım). Playwright devDependencies içinde; ekran kartı varsa kullanılır (E2E_GL=soft: yazılım GL)
npm run build && npx vite preview --port 4173 &
npm run test:e2e
```

Uçtan uca test şunları dener: ilk açılış ve öğretici, kasa toplama, seviye/çalışan/süs/geliştirme alma,
yeni dükkân açma, beş panel, dil değişimi, fotoğraf modu, özel müşteri, kedi sevme, kayıt ve yeniden
yükleme, çevrimdışı kazanç, bozuk ve kurcalanmış kayıt, hata dayanıklılığı, hareket azaltma tercihi
ve dört ekran boyutu (320×568, 412×915, 1180×820, 844×390).

**Güvenilirlik ve güvenlik**
- Kayıt her yüklemede alan alan doğrulanır; dakikada bir yedek tutulur, ana kayıt bozulursa yedek açılır.
- Art arda hata olursa oyun durur, ilerlemeyi kaydeder ve yeniden başlatma ekranı gösterir.
- Uygulama paketinde İçerik Güvenlik Politikası vardır: yalnızca paketin kendi dosyaları çalışır, dış ağa bağlantı yoktur.
- Oyun hiçbir kişisel veri toplamaz ve internete bağlanmaz. Kayıt yalnızca cihazda durur.

## Proje belgeleri

| Yer | İçerik |
|---|---|
| `design/gdd/` | Oyun konsepti, sistem dizini, tasarım belgeleri (ekonomi, dükkânlar, mutfak, taşınma, mevsimler, kayıt…) |
| `docs/architecture/` | Mimari karar kayıtları (ADR) |
| `docs/store/` | Mağaza metinleri, gizlilik politikası, veri beyanları, yaş derecelendirme |
| `production/` | Sprint planları, işler (story), QA planı ve kanıtları, başvuru listesi |

Hata ayıklama kancaları (`window.__game` vb.) yalnızca `npm run dev` altında ya da adrese
`?debug` eklenince açılır; mağaza sürümünde kapalıdır.

## 3D modeller ve lisans

Binalar, tezgâh gövdeleri, mutfak eşyaları, yemek kasaları, banklar, sokak lambaları ve saksılar
**KayKit** model paketlerinden gelir (Kay Lousberg, www.kaylousberg.com):
City Builder Bits, Restaurant Bits, Furniture Bits, Medieval Hexagon Pack ve Halloween Bits.
Ağaçlar, bulutlar, uzak tepeler, fıçılar ve mevsim süsleri (fener, mum, bayrak, çadır, balkabağı)
son iki paketten gelir. Beşi de **CC0** lisanslıdır: ticari kullanım dahil serbesttir, atıf zorunlu değildir. Lisans metinleri `assets/kaykit/*/LICENSE.txt` içindedir.

Karakterler, kediler, köpekler, kuşlar, tenteler, tabelalar ve Türk mutfağına özgü parçalar
(simit, semaver, çay bardağı, döner, midye, künefe, balık ekmek, kokoreç şişi, baklava tepsisi,
turşu kavanozları, Maraş dondurması, waffle demiri) projede kodla modellenmiştir.

Model eklemek ya da değiştirmek için: glTF dosyalarını `assets/kaykit/<paket>/` altına koy,
`node scripts/pack-models.mjs` çalıştır (çıktı: `src/assets/kit.bin` ve `kit.json`), sonra
`src/three/kit.ts` içindeki `kit('model_adı', ölçek, x, y, z)` ile sahneye yerleştir.

## Proje yapısı

```
src/
  game/data.ts      Dükkânlar, süsler, geliştirmeler, semtler, görevler, başarımlar
  game/economy.ts   Saf formüller: talep, kapasite, maliyet, gün eğrisi, prestij
  game/sim.ts       Oyun döngüsü, satın almalar, olaylar, görevler, çevrimdışı kazanç
  game/state.ts     Kayıt yapısı ve eski kayıtları taşıma
  three/world.ts    3D sahne: kamera, ışık, gün/gece, hava, müşteriler, kediler, martılar, vapur
  three/models.ts   Düşük poligonlu modeller (tezgâhlar, cumbalı evler, insanlar, kedi, tramvay…)
  three/textures.ts Koddan üretilen dokular (arnavut kaldırımı, tente, tabela, cephe)
  ui/ui.ts          Mobil arayüz: üst bilgi, alt menü, baloncuklar, bildirimler, öğretici
  ui/panels/        Paneller (dükkân, sokak, defter, görevler, taşınma, ayarlar) ve PanelHost sözleşmesi
  ui/dom.ts         Küçük DOM yardımcıları
  ui/icons.ts       Arayüz ikonları ve dükkân simgeleri
  ui/atlas.ts       Yemek, portre ve sahil görsellerinin WebP hücreleri
  three/merge.ts    Çizim çağrısı azaltma (statik parçaları birleştirme) ve bellek temizliği
  three/kit.ts      Hazır 3D modellerin yükleyicisi (KayKit, CC0)
  three/fx.ts       Deniz shader'ı ve son işlem (minyatür bulanıklığı, renk)
  three/weather.ts  Yağmur, kar ve kar örtüsü
  three/wildlife.ts Martılar, balıkçılar, güvercinler
tests/
  economy.test.ts   Formül testleri
  sim.test.ts       Oyun kuralı ve kayıt testleri
  e2e/smoke.cjs     Tarayıcıda uçtan uca test
  audio.ts          Sentezlenmiş ses efektleri ve prosedürel müzik
  platform.ts       Capacitor köprüsü (kayıt, titreşim, yaşam döngüsü)
scripts/
  balance.ts        Denge simülasyonu:  node scripts/balance.ts 3 0   (3 saat, 0 yıldız)
  icon.html         Uygulama ikonu ve açılış ekranı çizimi
assets/             Üretilen ikon ve açılış görselleri (npx @capacitor/assets generate)
android/  ios/      Capacitor yerel projeleri
```

## Denge (ilk tur, kusursuz oynayan bir oyuncuda)

| Dakika | Olay |
|---|---|
| 0:36 | Çay Ocağı |
| 1:00 | Mısır Arabası |
| 1:36 | Midyeci |
| 4:00 | Dönerci |
| 11:00 | Lahmacun Fırını |
| 21:00 | Kumpirci |
| 34:00 | Künefeci |
| ~60:00 | Semte özel dükkân (Kadıköy: Balık Ekmekçi) |
| ~60–90 | İlk taşınma: 20–40 yıldız (+%200–400) |

Gerçek oyuncular yaklaşık 1,5–2 kat daha yavaş ilerler. Değerleri değiştirmek için `src/game/data.ts` dosyasını düzenle, ardından `npm run balance` ile kontrol et.

## Sonraki adımlar (istersen)

- **Ödüllü reklam:** `@capacitor-community/admob` ile Bereket düğmesine isteğe bağlı reklam eklenebilir.
- **Uygulama içi satın alma:** Nazar boncuğu paketleri ve reklamsız paket.
- **Bulut kaydı:** Google Play Games / Game Center.
- **Yeni içerik:** Yeni semtlere özel dükkânlar ve mevsimlik etkinlikler (Ramazan, yılbaşı).

## Lisans

Oyunun kodu ve özgün varlıkları (koddan üretilen modeller, ikonlar, dokular, sesler, metinler) **MIT** lisanslıdır: `LICENSE`.
Üçüncü taraf içerik kendi lisansını korur: KayKit 3D modelleri **CC0** (`assets/kaykit/*/LICENSE.txt`);
özet `THIRD_PARTY_NOTICES.md`. npm bağımlılıkları depoda tutulmaz; her biri kendi lisansıyla kurulur.

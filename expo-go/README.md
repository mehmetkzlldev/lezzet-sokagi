# Lezzet Sokağı — Expo Go ile iPhone'da deneme

Bu klasör, oyunu **Mac olmadan** iPhone'da (ve Android'de) denemek için küçük bir Expo kabuğudur.
Oyunun kendisi web tabanlıdır; kabuk onu tam ekran bir WebView'da açar ve telefona özgü işleri
Expo'nun yerel modülleriyle yapar:

| Özellik | Nasıl |
|---|---|
| Titreşim | `expo-haptics` |
| Yerel bildirimler (kasa doldu, günlük hatırlatma) | `expo-notifications` |
| Kalıcı kayıt | `AsyncStorage` (oyunun kaydı kabukta da tutulur) |
| Dikey ekran | `expo-screen-orientation` |
| Uygulama ön/arka plan | Oyun arka plana geçince kaydeder, bildirimleri kurar |

Expo SDK 58. Oyun tarafındaki köprü: `src/platform.ts` ("Expo kabuğu köprüsü").

## Gerekenler

- **iPhone**: App Store'dan **Expo Go** uygulaması.
- **Bilgisayar** (Windows, Mac ya da Linux): **Node.js 22.13 veya üstü** (nodejs.org, LTS sürümü).
- Telefon ile bilgisayar **aynı Wi-Fi ağında** olmalı.

## Adımlar

Proje klasöründe bir terminal açın (Windows'ta: klasörde sağ tık → "Terminalde aç"):

```bash
npm install            # oyunun paketleri (bir kez)
cd expo-go
npm install            # kabuğun paketleri (bir kez)
npm start              # oyunu derler, kabuğa kopyalar ve geliştirme sunucusunu açar
```

Terminalde bir **QR kodu** çıkar. iPhone'un **Kamera** uygulamasıyla QR koduna bakın ve çıkan
bildirime dokunun: oyun Expo Go'da açılır. (Android'de Expo Go uygulamasının içinden "Scan QR code".)

### Sorun çıkarsa

- **Telefon bağlanamıyor / sonsuz yükleniyor**: Windows ilk açılışta "Node.js ağ erişimi" sorabilir,
  "Özel ağlar"a izin verin. Olmazsa `npm run start:tunnel` ile başlatın (internet üzerinden bağlanır;
  ilk seferde `@expo/ngrok` kurmayı sorar, "evet" deyin).
- **"Project is incompatible with this version of Expo Go"**: Expo Go yeni bir SDK'ya güncellenmiş
  demektir. `expo-go` klasöründe `npx expo install expo@latest --fix` çalıştırıp tekrar deneyin.
- **Oyunu değiştirdikten sonra**: `npm start` her seferinde oyunu yeniden derler. Sunucu açıkken
  `npm run game` çalıştırıp Expo Go'da uygulamayı sallayıp "Reload" deyin.

## Bilinen sınırlar

- Expo Go bir deneme ortamıdır; mağazaya bu kabukla değil, kökteki Capacitor projesiyle
  (`ios/`, `android/`) ya da bu kabuğun EAS derlemesiyle çıkılır.
- Fotoğraf modundaki "Paylaş" WebView'ın kendi paylaşım menüsünü dener; açılmazsa oyun fotoğrafı
  ekranda gösterir ve üzerine basılı tutarak kaydetmenizi söyler.
- Kayıt cihazda tutulur. Expo Go'yu silerseniz ilerleme de silinir.

## Dosyalar

| Dosya | Görev |
|---|---|
| `App.tsx` | WebView, köprü, bildirim, titreşim, kayıt |
| `metro.config.js` | `.html` dosyasını varlık olarak paketler |
| `scripts/copy-game.mjs` | `../dist-single/index.html` → `assets/game.html` |
| `app.json` | Ad, ikon, açılış ekranı, paket kimlikleri |

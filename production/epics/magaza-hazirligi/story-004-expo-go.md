# Story 004: Expo Go ile Mac'siz iPhone denemesi

> **Epic**: Mağaza hazırlığı
> **Status**: Done (gerçek iPhone'da deneme proje sahibinde)
> **Layer**: Core
> **Type**: Integration
> **Estimate**: M
> **Last Updated**: 2026-12-12

## Context

Proje sahibinin Mac'i yok; iOS yapısı Xcode ister. Expo Go, App Store'daki uygulamayla bilgisayardaki
geliştirme sunucusundan proje açar. Oyun web tabanlı olduğundan bir Expo kabuğu (WebView) gerekir.
Bu iş aynı zamanda S1-02 (gerçek cihaz testi) engelini iPhone için açar.

## Acceptance Criteria

- [x] `expo-go/` Expo SDK 58 projesi; oyunun tek dosyalık yapısını tam ekran WebView'da açar.
- [x] Titreşim, yerel bildirim, kalıcı kayıt ve ön/arka plan, Expo modülleriyle köprülenir.
- [x] Capacitor ve tarayıcı davranışı değişmez (köprü yalnızca `ReactNativeWebView` varken çalışır).
- [x] Kabuk tür denetiminden geçer ve Metro iOS paketi oyun varlığıyla birlikte derlenir.
- [x] Geliştirme sunucusu oyunu `text/html` olarak, dosyayla birebir aynı verir; oyun o adresten hatasız açılır.
- [ ] Gerçek iPhone'da Expo Go ile açılış, ses, titreşim, bildirim (proje sahibi).

## Implementation Notes

- Oyun → kabuk: `ReactNativeWebView.postMessage(JSON)`; kabuk → oyun: `CustomEvent`
  (`host-state`, `host-reply`, `native-back`).
- Kayıt: WebView'ın localStorage'ı geliştirme sunucusunun adresine bağlı; IP değişince kaybolmasın
  diye kabuk her yazımı AsyncStorage'a da yazar ve açılışta sayfa yüklenmeden geri koyar.
- `WebView<object>`: react-native-webview 14'ün `P = undefined` varsayılanı yeni @types/react ile
  props'u `never` yapıyor; tür argümanı açıkça verildi.

## Out of Scope

EAS ile mağaza derlemesi; Expo kabuğunda paylaşım menüsü (WebView'ın kendi paylaşımı kullanılır).

## Files

`expo-go/**`, `src/platform.ts`, `src/main.ts`, `tests/e2e/smoke.cjs`, `README.md`

## QA Test Cases

1. `npx tsc --noEmit` (kök ve `expo-go/`), `npm test`, `node tests/e2e/smoke.cjs`.
2. `cd expo-go && npm start` → iPhone kamerasıyla QR → oyun açılır; dokununca titreşim; uygulamadan
   çıkıp dönünce ilerleme yerinde; müdür varken çıkınca bildirim izni sorulur.

## Test Evidence

2026-12-12: kök tür denetimi, 48/48 birim, 61/61 uçtan uca (Expo kabuğu taklit edilerek 6 adım);
`expo-go` tür denetimi temiz; `expo export --platform ios` 680 modül + `assets/game.html` (3,4 MB);
geliştirme sunucusu varlığı `text/html` ve birebir aynı veriyor, iPhone 13 görünümünde açılış ekranı
hatasız. **Gerçek iPhone'da denenmedi.**

## Dependencies

Yok.

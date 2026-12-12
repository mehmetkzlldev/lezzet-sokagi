// Lezzet Sokağı — Expo Go kabuğu.
// Oyunun kendisi web tabanlıdır (Vite + three.js). Bu kabuk, oyunun tek dosyalık yapısını
// (assets/game.html) tam ekran bir WebView'da açar ve telefona özgü işleri Expo modülleriyle yapar:
// titreşim, yerel bildirimler, kalıcı kayıt ve uygulama ön/arka plan bilgisi.
// Oyun tarafındaki karşılığı: src/platform.ts ("Expo kabuğu köprüsü").
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, BackHandler, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Asset } from 'expo-asset';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import * as ScreenOrientation from 'expo-screen-orientation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { WebViewErrorEvent } from 'react-native-webview/lib/WebViewTypes';

/** Oyunun kayıt anahtarları (src/platform.ts ile aynı) */
const SAVE_KEYS = ['lezzet-sokagi-save-v1', 'lezzet-sokagi-save-v1-bak'];
/** Kabuğun kaydı tuttuğu yer (oyunun localStorage'ı Metro adresine bağlı olduğundan yedek burada) */
const store = (k: string) => `expo:${k}`;

const BG = '#1d1430';

/** Oyun ön plandayken gelen bildirim de gösterilsin */
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

type GameMessage =
  | { type: 'haptic'; kind: 'light' | 'medium' | 'heavy' }
  | { type: 'save'; key: string; value: string }
  | { type: 'clear' }
  | { type: 'notify-permission'; id: number }
  | { type: 'notify-schedule'; items: { title: string; body: string; at: number }[] }
  | { type: 'notify-cancel' };

/** Sayfa yüklenmeden önce çalışır: kabuğun sakladığı kaydı oyunun localStorage'ına yazar */
function bootScript(saved: Record<string, string>): string {
  const lines = Object.entries(saved).map(([k, v]) => `try{localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(v)})}catch(e){}`);
  return `window.__EXPO_HOST__=${JSON.stringify(Platform.OS)};${lines.join(';')};true;`;
}

export default function App() {
  // WebView<P = undefined> sınıfının varsayılan P'si yeni @types/react ile props'u `never` yapıyor;
  // ek prop olmadığını açıkça `object` vererek belirtiyoruz.
  const web = useRef<WebView<object>>(null);
  const [src, setSrc] = useState<{ uri: string; dir?: string } | null>(null);
  const [boot, setBoot] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Oyunu ve kayıtlı ilerlemeyi hazırla
  useEffect(() => {
    void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
    (async () => {
      try {
        const pairs = await AsyncStorage.multiGet(SAVE_KEYS.map(store));
        const saved: Record<string, string> = {};
        pairs.forEach(([k, v], i) => { if (v) saved[SAVE_KEYS[i]] = v; });
        setBoot(bootScript(saved));
        const [asset] = await Asset.loadAsync(require('./assets/game.html'));
        // Geliştirmede (Expo Go) Metro'nun http adresi, yayın yapısında yerel dosya kullanılır
        const local = asset.localUri ?? undefined;
        const uri = __DEV__ || !local ? asset.uri : local;
        setSrc({ uri, dir: uri.startsWith('file://') ? uri.slice(0, uri.lastIndexOf('/') + 1) : undefined });
      } catch (e) {
        setError(String(e));
      }
    })();
  }, []);

  /** Oyuna olay gönder (sayfada window üzerinde CustomEvent olarak çıkar) */
  const send = useCallback((name: string, detail: unknown) => {
    web.current?.injectJavaScript(`window.dispatchEvent(new CustomEvent(${JSON.stringify(name)},{detail:${JSON.stringify(detail)}}));true;`);
  }, []);

  // Uygulama arka plana geçince oyun kaydetsin, bildirimleri kursun
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => send('host-state', { active: s === 'active' }));
    return () => sub.remove();
  }, [send]);

  // Android geri tuşu: önce oyun içindeki pencere/paneli kapat
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      send('native-back', null);
      return true;
    });
    return () => sub.remove();
  }, [send]);

  const onMessage = useCallback(async (e: WebViewMessageEvent) => {
    let m: GameMessage;
    try {
      m = JSON.parse(e.nativeEvent.data) as GameMessage;
    } catch {
      return;
    }
    switch (m.type) {
      case 'haptic': {
        const style = m.kind === 'heavy' ? Haptics.ImpactFeedbackStyle.Heavy : m.kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light;
        void Haptics.impactAsync(style).catch(() => {});
        break;
      }
      case 'save':
        if (SAVE_KEYS.includes(m.key) && typeof m.value === 'string') void AsyncStorage.setItem(store(m.key), m.value);
        break;
      case 'clear':
        void AsyncStorage.multiRemove(SAVE_KEYS.map(store));
        break;
      case 'notify-permission': {
        let ok = false;
        try {
          const cur = await Notifications.getPermissionsAsync();
          ok = cur.granted || (await Notifications.requestPermissionsAsync()).granted;
        } catch {
          ok = false;
        }
        send('host-reply', { id: m.id, value: ok });
        break;
      }
      case 'notify-schedule':
        try {
          await Notifications.cancelAllScheduledNotificationsAsync();
          if (!(await Notifications.getPermissionsAsync()).granted) break;
          for (const n of m.items.slice(0, 4)) {
            if (!(n.at > Date.now())) continue;
            await Notifications.scheduleNotificationAsync({
              content: { title: n.title, body: n.body },
              trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(n.at) },
            });
          }
        } catch {
          /* bildirim kurulamadı: oyun bundan etkilenmez */
        }
        break;
      case 'notify-cancel':
        void Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
        break;
    }
  }, [send]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Oyun açılamadı.{'\n'}{error}</Text>
      </View>
    );
  }
  if (!src || boot === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#ffd56b" size="large" />
        <StatusBar style="light" />
      </View>
    );
  }
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <WebView<object>
        ref={web}
        source={{ uri: src.uri }}
        allowingReadAccessToURL={src.dir}
        allowFileAccess
        originWhitelist={['*']}
        injectedJavaScriptBeforeContentLoaded={boot}
        onMessage={onMessage}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        bounces={false}
        scrollEnabled={false}
        overScrollMode="never"
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        allowsBackForwardNavigationGestures={false}
        setSupportMultipleWindows={false}
        webviewDebuggingEnabled={__DEV__}
        style={styles.web}
        onError={(ev: WebViewErrorEvent) => setError(ev.nativeEvent.description)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  web: { flex: 1, backgroundColor: BG },
  center: { flex: 1, backgroundColor: BG, alignItems: 'center', justifyContent: 'center', padding: 24 },
  err: { color: '#fff', textAlign: 'center', fontSize: 15 },
});

// Platform köprüsü: kayıt, titreşim, uygulama yaşam döngüsü (Capacitor varsa yerel API'ler).
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';

const KEY = 'lezzet-sokagi-save-v1';
export const isNative = Capacitor.isNativePlatform();

// ---- Expo kabuğu köprüsü ----
// Oyun Expo Go içinde (expo-go/App.tsx) bir WebView'da çalışırken telefona özgü işler kabuğa iletilir.
// Oyun → kabuk: ReactNativeWebView.postMessage(JSON). Kabuk → oyun: window üzerinde CustomEvent
// ('host-state' ön/arka plan, 'host-reply' istek yanıtı, 'native-back' geri tuşu).
type HostMsg =
  | { type: 'haptic'; kind: 'light' | 'medium' | 'heavy' }
  | { type: 'save'; key: string; value: string }
  | { type: 'clear' }
  | { type: 'notify-permission' }
  | { type: 'notify-schedule'; items: { title: string; body: string; at: number }[] }
  | { type: 'notify-cancel' };
const rnHost = (window as Window & { ReactNativeWebView?: { postMessage(msg: string): void } }).ReactNativeWebView;
/** Expo kabuğunun içinde mi çalışıyoruz? (Capacitor uygulamasında değil) */
export const inExpo = !isNative && !!rnHost;

function postHost(msg: HostMsg & { id?: number }) {
  try {
    rnHost?.postMessage(JSON.stringify(msg));
  } catch {
    /* kabuk yok ya da kapandı */
  }
}

let hostSeq = 0;
const hostWaiting = new Map<number, (v: unknown) => void>();
if (inExpo) {
  window.addEventListener('host-reply', (e) => {
    const d = (e as CustomEvent<{ id: number; value: unknown }>).detail;
    const done = d && hostWaiting.get(d.id);
    if (done) { hostWaiting.delete(d.id); done(d.value); }
  });
}
/** Kabuktan yanıt bekleyen istek; yanıt gelmezse 15 sn sonra null döner */
function askHost(msg: HostMsg): Promise<unknown> {
  const id = ++hostSeq;
  return new Promise((resolve) => {
    hostWaiting.set(id, resolve);
    postHost({ ...msg, id });
    setTimeout(() => { if (hostWaiting.delete(id)) resolve(null); }, 15000);
  });
}

const KEY_BAK = `${KEY}-bak`;
let lastBackup = 0;

async function readKey(key: string): Promise<string | null> {
  let raw: string | null = null;
  if (isNative) {
    try {
      raw = (await Preferences.get({ key })).value;
    } catch {
      raw = null;
    }
  }
  if (!raw) {
    try {
      raw = localStorage.getItem(key);
    } catch {
      raw = null; // depolama kapalı (gizli sekme, kısıtlı çerçeve)
    }
  }
  return raw;
}

function parse(raw: string | null): unknown {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
}

/** Ana kayıt okunamıyorsa (yarım yazılmış, bozulmuş) yedeğe düşer. */
export async function loadSave(): Promise<unknown> {
  return parse(await readKey(KEY)) ?? parse(await readKey(KEY_BAK));
}

async function writeKey(key: string, raw: string): Promise<void> {
  try {
    localStorage.setItem(key, raw);
  } catch {
    /* depolama dolu ya da kapalı olabilir */
  }
  // Expo kabuğu kaydı kendi deposunda da tutar: WebView'ın localStorage'ı geliştirme sunucusunun
  // adresine bağlıdır ve bilgisayarın IP'si değişince kaybolabilir
  if (inExpo) postHost({ type: 'save', key, value: raw });
  if (isNative) {
    try {
      await Preferences.set({ key, value: raw });
    } catch {
      /* yok say */
    }
  }
}

/** Kaydı yazar; dakikada bir, bir önceki sağlam kaydı yedek anahtarına taşır. */
export async function writeSave(data: unknown): Promise<void> {
  let raw: string;
  try {
    raw = JSON.stringify(data);
  } catch {
    return; // döngüsel/bozuk durum diske yazılmaz
  }
  const now = Date.now();
  if (now - lastBackup > 60000) {
    lastBackup = now;
    const prev = await readKey(KEY);
    if (parse(prev)) await writeKey(KEY_BAK, prev!);
  }
  await writeKey(KEY, raw);
}

export async function clearSave(): Promise<void> {
  for (const k of [KEY, KEY_BAK]) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* yok say */
    }
    if (isNative) {
      try {
        await Preferences.remove({ key: k });
      } catch {
        /* yok say */
      }
    }
  }
  if (inExpo) postHost({ type: 'clear' });
}

let hapticsOn = true;
export function setHaptics(on: boolean) {
  hapticsOn = on;
}

export function haptic(kind: 'light' | 'medium' | 'heavy' = 'light') {
  if (!hapticsOn) return;
  if (inExpo) {
    postHost({ type: 'haptic', kind });
  } else if (isNative) {
    const style = kind === 'heavy' ? ImpactStyle.Heavy : kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light;
    void Haptics.impact({ style }).catch(() => {});
  } else if (navigator.vibrate) {
    // Tarayıcılar ilk dokunuştan önce titreşimi engeller ve konsola hata yazar
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (ua && !ua.hasBeenActive) return;
    try {
      navigator.vibrate(kind === 'heavy' ? 30 : kind === 'medium' ? 15 : 6);
    } catch {
      /* desteklenmiyor */
    }
  }
}

export function onLifecycle(pause: () => void, resume: () => void) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else resume();
  });
  window.addEventListener('pagehide', pause);
  // Expo kabuğunda WebView'ın görünürlük olayı her zaman gelmez: kabuk ön/arka plan bilgisini gönderir
  if (inExpo) window.addEventListener('host-state', (e) => ((e as CustomEvent<{ active: boolean }>).detail?.active ? resume() : pause()));
  if (isNative) {
    void App.addListener('appStateChange', ({ isActive }) => (isActive ? resume() : pause()));
    void App.addListener('backButton', () => {
      const ev = new CustomEvent('native-back');
      window.dispatchEvent(ev);
    });
  }
}

export async function nativeReady() {
  if (!isNative) return;
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    if (Capacitor.getPlatform() === 'android') {
      // Android'de güvenli alan değerleri her cihazda gelmeyebilir: durum çubuğunu web görünümünün dışında tut
      await StatusBar.setOverlaysWebView({ overlay: false });
      await StatusBar.setBackgroundColor({ color: '#1d1430' });
    }
  } catch {
    /* yok say */
  }
  try {
    await SplashScreen.hide();
  } catch {
    /* yok say */
  }
}

// ---- Yerel bildirimler ----
const N_FULL = 1001;
const N_DAILY = 1002;

export async function askNotifyPermission(): Promise<boolean> {
  if (inExpo) return (await askHost({ type: 'notify-permission' })) === true;
  if (!isNative) return false;
  try {
    const p = await LocalNotifications.checkPermissions();
    if (p.display === 'granted') return true;
    const r = await LocalNotifications.requestPermissions();
    return r.display === 'granted';
  } catch {
    return false;
  }
}

/** Ertesi gün 19.30 (günlük hatırlatma) */
function nextEvening(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(19, 30, 0, 0);
  return d;
}

/** Uygulama arka plana geçince: kasa dolunca ve ertesi akşam hatırlat */
export async function scheduleAwayNotifications(o: { fullInSec: number; fullTitle: string; fullBody: string; dailyTitle: string; dailyBody: string }) {
  if (inExpo) {
    const items = [];
    if (o.fullInSec > 600) items.push({ title: o.fullTitle, body: o.fullBody, at: Date.now() + o.fullInSec * 1000 });
    items.push({ title: o.dailyTitle, body: o.dailyBody, at: nextEvening().getTime() });
    postHost({ type: 'notify-schedule', items });
    return;
  }
  if (!isNative) return;
  try {
    const p = await LocalNotifications.checkPermissions();
    if (p.display !== 'granted') return;
    await LocalNotifications.cancel({ notifications: [{ id: N_FULL }, { id: N_DAILY }] });
    const list = [];
    if (o.fullInSec > 600) list.push({ id: N_FULL, title: o.fullTitle, body: o.fullBody, schedule: { at: new Date(Date.now() + o.fullInSec * 1000), allowWhileIdle: true } });
    const daily = nextEvening();
    list.push({ id: N_DAILY, title: o.dailyTitle, body: o.dailyBody, schedule: { at: daily, allowWhileIdle: true } });
    await LocalNotifications.schedule({ notifications: list });
  } catch {
    /* yok say */
  }
}

export async function cancelAwayNotifications() {
  if (inExpo) {
    postHost({ type: 'notify-cancel' });
    return;
  }
  if (!isNative) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: N_FULL }, { id: N_DAILY }] });
  } catch {
    /* yok say */
  }
}

// ---- Fotoğraf paylaşma ----
/** Telefonda paylaşım menüsünü açar; tarayıcıda Web Share (dosyalı) dener. Başarılıysa true. */
export async function shareImage(dataUrl: string, title: string, text: string): Promise<boolean> {
  try {
    if (isNative) {
      const base64 = dataUrl.split(',')[1];
      const name = `lezzet-sokagi-${Date.now()}.jpg`;
      const w = await Filesystem.writeFile({ path: name, data: base64, directory: Directory.Cache });
      await Share.share({ title, text, files: [w.uri] });
      return true;
    }
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], 'lezzet-sokagi.jpg', { type: 'image/jpeg' });
    const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      await nav.share({ title, text, files: [file] });
      return true;
    }
  } catch {
    /* kullanıcı iptal etti ya da desteklenmiyor */
  }
  return false;
}

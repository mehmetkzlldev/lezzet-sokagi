// Yalnızca kullanılan alfabeler (Latin + Türkçe harfleri içeren Latin Ek); Hint ve Vietnam alt kümeleri pakete girmez
import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-ext-500.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-ext-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import './ui/style.css';
import './ui/service.css';
import { Game } from './game/sim.ts';
import { migrate, newState, type GameState } from './game/state.ts';
import { World } from './three/world.ts';
import { loadKit, kit, kitSize } from './three/kit.ts';
import { UI } from './ui/ui.ts';
import { CookUI } from './ui/cook.ts';
import { audio } from './audio.ts';
import { loadSave, writeSave, clearSave, onLifecycle, setHaptics, nativeReady, isNative, inExpo, askNotifyPermission, scheduleAwayNotifications, cancelAwayNotifications } from './platform.ts';
import { t } from './i18n.ts';
import { detectLang, setLang } from './i18n.ts';
import type { Lang } from './game/data.ts';

function pickQuality(s: GameState): 'high' | 'low' {
  if (s.settings.quality !== 'auto') return s.settings.quality;
  // Çekirdek sayısı tek başına güvenilir değil (birçok güçlü telefon 4 bildirir).
  // Yalnızca belleği çok düşük cihazlar "düşük" başlar; gerisini uyarlanır kalite ayarlar.
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  return mem <= 2 || cores <= 2 ? 'low' : 'high';
}

function resolveLang(s: GameState): Lang {
  return s.settings.lang === 'auto' ? detectLang() : s.settings.lang;
}

async function boot() {
  // Yazı tipi yüklenmeden tabelaları çizme
  try {
    await Promise.race([
      Promise.all([document.fonts.load('800 40px "Baloo 2"'), document.fonts.load('700 20px "Baloo 2"')]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch {
    /* yok say */
  }

  // Hazır 3D modeller sahne kurulmadan önce yüklenir
  await loadKit();

  const raw = await loadSave();
  const state = raw ? migrate(raw) : newState();
  setLang(resolveLang(state));
  audio.setSound(state.settings.sound);
  audio.music = state.settings.music;
  setHaptics(state.settings.haptics);

  const game = new Game(state);
  const uiRoot = document.getElementById('ui')!;
  const gameRoot = document.getElementById('game')!;

  const save = () => {
    if (world?.cinematic) return;
    game.s.lastSave = Date.now();
    void writeSave(game.s);
  };

  // Mutfak (pişirme oyunu) kendi tam ekran katmanında çalışır
  const cookRoot = document.createElement('div');
  cookRoot.id = 'cook';
  cookRoot.className = 'cook';
  cookRoot.setAttribute('aria-hidden', 'true');
  document.body.append(cookRoot);
  const cook = new CookUI(cookRoot, game, { save: () => save(), onClose: () => ui.onKitchenClosed() });

  const ui = new UI(uiRoot, game, {
    openKitchen: (i) => cook.openMenu(i),
    save,
    reset: async () => {
      await clearSave();
      location.reload();
    },
    setLang: (l) => {
      game.s.settings.lang = l;
      setLang(resolveLang(game.s));
      world.setLang(resolveLang(game.s));
      ui.rebuild();
      save();
    },
    setFx: (on) => {
      game.s.settings.fx = on;
      world.setFx(on);
      save();
    },
    setQuality: (q) => {
      game.s.settings.quality = q;
      save();
      ui.toast('🎨', '↻');
      setTimeout(() => location.reload(), 400);
    },
  });

  let stopped = false;
  let world: World;
  try {
    world = new World(gameRoot, game, resolveLang(state), pickQuality(state), {
      onShopTap: (i) => ui.tapShop(i),
      onPlotTap: (i) => ui.openPlot(i),
      onCatTap: (p, id) => ui.onCat(p, id),
      onSpecialTap: (p) => ui.onSpecial(p),
      onDogTap: (p, id) => ui.onDog(p, id),
      onServe: (i) => ui.onServe(i),
    }, state.settings.quality === 'auto');
  } catch (err) {
    // WebGL yok ya da grafik sürücüsü başlatılamadı
    console.error(err);
    fatal(t('errNoGl'));
    return;
  }
  world.setFx(state.settings.fx);
  world.renderer.domElement.setAttribute('aria-label', t('sceneLabel'));
  ui.attachWorld(world);

  // Grafik bağlamı kaybı (telefon belleği boşaltırsa): kaydı koru, geri gelince yeniden başlat
  const canvas = world.renderer.domElement;
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    save();
    stopped = true;
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  // İlk açılış: başlangıç ekranı (arkada canlı sokak)
  if (!raw) {
    world.cinematic = true;
    ui.titleScreen(() => {
      world.cinematic = false;
      world.resetView();
      // ilk açılış doğrudan mutfakta başlar: oyunun özü pişirmektir
      cook.start(0, 1);
    });
  }

  // Çevrimdışı kazanç
  const showOffline = () => {
    const away = (Date.now() - game.s.lastSave) / 1000;
    const r = game.offlineEarnings(away);
    if (r.money > 0) ui.offlineModal(r.money, r.seconds, r.capped);
  };
  if (raw) showOffline();
  // Süren mevsim etkinliğini duyur (yeni oyuncuda öğreticiyi bölmesin)
  if (raw) setTimeout(() => ui.announceSeason(), 2600);
  // Günlük giriş ödülü (öğreticiden sonra)
  const checkLogin = () => {
    if (game.s.tutorial >= 99 && game.checkLogin()) setTimeout(() => ui.loginModal(), raw ? 900 : 200);
  };
  checkLogin();
  setInterval(() => { if (game.s.tutorial >= 99 && game.s.login.claimed && game.checkLogin()) ui.loginModal(); }, 60000);

  // Ses: ilk dokunuşta aç (iOS/Android kuralı)
  const unlock = () => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlock);
  };
  window.addEventListener('pointerdown', unlock);

  // Yaşam döngüsü
  let paused = false;
  onLifecycle(
    () => {
      if (paused) return;
      paused = true;
      save();
      audio.suspend();
      if (game.s.settings.notify && game.s.shops.some((x) => x.manager)) {
        void scheduleAwayNotifications({
          fullInSec: game.mods.offlineHours * 3600,
          fullTitle: t('notifFullTitle'), fullBody: t('notifFullBody'),
          dailyTitle: t('notifDailyTitle'), dailyBody: t('notifDailyBody'),
        });
      }
    },
    () => {
      if (!paused) return;
      paused = false;
      audio.resume();
      void cancelAwayNotifications();
      showOffline();
      game.s.lastSave = Date.now();
    },
  );
  setInterval(() => { if (!paused) save(); }, 10000);
  // Bildirim izni: ilk müdür işe alınınca bir kez sor (uygulamada ve Expo kabuğunda)
  if (isNative || inExpo) {
    const askOnce = setInterval(() => {
      if (game.s.shops.some((x) => x.manager)) {
        clearInterval(askOnce);
        if (game.s.settings.notify) void askNotifyPermission();
      }
    }, 5000);
  }

  // Ana döngü. Art arda hata verirse durur ve kullanıcıya yeniden başlatma ekranı gösterir;
  // tek seferlik bir hata oyunu kilitlemez.
  let last = performance.now();
  let failures = 0;
  const loop = (now: number) => {
    if (stopped) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!paused) {
      try {
        // Açılışta henüz oyuncu yok. Tezgâh ve müşteriler beklesin.
        if (world.cinematic) { requestAnimationFrame(loop); return; }
        game.tick(dt);
        if (cook.active) {
          // mutfak açıkken sokak çizilmez (pil ve akıcılık); para ve zaman akmaya devam eder
          cook.frame(dt);
        } else {
          world.update(dt);
          ui.frame(dt);
        }
        failures = 0;
      } catch (err) {
        console.error(err);
        if (++failures >= 3) {
          stopped = true;
          save();
          fatal(t('errCrash'));
          return;
        }
      }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  const loading = document.getElementById('loading');
  loading?.classList.add('hide');
  setTimeout(() => loading?.remove(), 600);
  void nativeReady();

  // Hata ayıklama/test kancası
  // Hata ayıklama kancaları: yalnızca geliştirme sunucusunda ya da adreste ?debug varken açılır.
  // Mağaza sürümünde (Capacitor) adres sorgusu olmadığından kapalı kalır.
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) {
    Object.assign(window, { __game: game, __world: world, __ui: ui, __cook: cook, __kit: { kit, kitSize } });
  }
}

/** Kurtarılamayan hata: sade bir bilgi ekranı ve yeniden başlatma düğmesi */
function fatal(message: string) {
  document.getElementById('loading')?.remove();
  if (document.getElementById('fatal')) return;
  const el = document.createElement('div');
  el.id = 'fatal';
  el.setAttribute('role', 'alertdialog');
  el.setAttribute('aria-live', 'assertive');
  const p = document.createElement('p');
  p.textContent = message;
  const b = document.createElement('button');
  b.className = 'btn gold';
  b.textContent = t('restart');
  b.addEventListener('click', () => location.reload());
  el.append(p, b);
  document.body.append(el);
}

boot().catch((err) => {
  console.error(err);
  fatal(t('errCrash'));
});

// Mağaza ekran görüntülerini yayın yapısından otomatik çeker.
// Kullanım:  npm run build && npx vite preview --port 4173   sonra   node scripts/store-shots.cjs [adres]
// Çıktı:     production/store/screenshots/<boyut>/<dil>/NN-ad.png
// Kaynak hikâye: production/epics/magaza-hazirligi/story-007-ekran-goruntuleri.md
//
// Hazır bir kayıtla oyun açılır; her sahne __game / __world / __ui / __cook kancalarıyla kurulur (?debug).
// Kancalar yalnızca durumu kurar: görünen her şey oyunun kendi arayüzü ve sahnesidir.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const URL = process.argv[2] || 'http://localhost:4173/?debug=1';
const OUT = path.join(__dirname, '..', 'production', 'store', 'screenshots');
const KEY = 'lezzet-sokagi-save-v1';
// Ekran kartıyla çiz (Windows'ta Direct3D 11; GPU yoksa Chromium yazılım GL'ye düşer)
const GL = ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])];
const UA_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const UA_IPAD = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';

/** Mağazaların istediği boyutlar: piksel = görünüm × ölçek */
const SIZES = [
  { id: 'iphone-6.9', w: 440, h: 956, dpr: 3, ua: UA_IOS }, // 1320×2868
  { id: 'iphone-6.5', w: 428, h: 926, dpr: 3, ua: UA_IOS }, // 1284×2778
  // iPad yok: iOS paketi yalnız iPhone (TARGETED_DEVICE_FAMILY = 1), App Store iPad görseli istemez.
  // iPad desteği açılırsa: { id: 'ipad-13', w: 1032, h: 1376, dpr: 2, ua: UA_IPAD } (2064×2752) ve BUG-001.
  { id: 'android-phone', w: 360, h: 640, dpr: 3, ua: UA_ANDROID }, // 1080×1920
];
const LANGS = ['tr', 'en'];

const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/** Orta-ileri bir sokak: dokuz dükkân açık, müdürler, süsler, mutfak ilerlemesi */
const save = (lang) => JSON.stringify({
  tutorial: 99,
  money: 4.2e9,
  gems: 46,
  stars: 38,
  shops: [80, 64, 52, 41, 33, 26, 20, 14, 9].map((level, i) => ({ level, staff: Math.min(6, 2 + Math.floor(level / 15)), manager: true, register: 0, mastery: i < 3 ? 2 : 1, tier: 1 })),
  decor: Array.from({ length: 12 }, () => true),
  cook: { simit: { day: 10, stars: [3, 3, 3, 3, 3, 3, 2, 3, 3, 3] }, doner: { day: 4, stars: [3, 3, 3, 2] } },
  stats: { shifts: 24, served: 5200, handServed: 140 },
  login: { last: today(), streak: 5, claimed: true },
  lastSave: Date.now(),
  nextEventT: 99999,
  nextOrderT: 99999,
  weather: 'sun',
  weatherT: 99999,
  settings: { sound: false, music: false, haptics: true, notify: false, fx: true, lang, quality: 'high' },
});

/** Kamerayı bir dükkâna çevirir. dx: dükkân merkezinden kaydırma (ışık zinciri direği kadrajı ortadan
 *  bölmesin), zoom: uzaklık çarpanı (oyuncunun iki parmakla yaptığı yakınlaştırmanın aynısı). Güvercin sürüsü
 *  havadaysa (kameranın dibinden geçerken iri görünür) yere konmasını bekler. */
async function aim(page, shop, zoom = 0.8) {
  await page.evaluate(([s, z]) => {
    const w = window.__world;
    window.__baseDist ??= w.distTarget;
    w.focusX = s * 7 + (window.__aimDx ?? -1.75); // SPACING = 7 (src/three/models.ts)
    w.distTarget = window.__baseDist * z;
  }, [shop, zoom]);
  await page.waitForTimeout(1500);
  await page.waitForFunction(() => window.__world.wildlife.pigeons.every((p) => p.fly <= 0), null, { timeout: 20000 }).catch(() => {});
}

/** Sahneler: her biri durumu kurar; çekim, sahne durulduktan sonra yapılır */
const SCENES = [
  {
    id: '01-mutfak',
    async set(page) {
      await page.evaluate(() => { window.__cook.start(4, 5); window.__cook.speed = 2; window.__cook.guide = true; });
      // ipucunun gösterdiği yerlere birkaç kez dokun: tezgâhta pişen ve tabakta bekleyen yemek olsun
      for (let k = 0; k < 40; k++) {
        const el = await page.$('.hint-on');
        if (el) { const b = await el.boundingBox(); if (b) await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
        await page.waitForTimeout(140);
      }
      await page.evaluate(() => { window.__cook.guide = false; window.__cook.speed = 1; });
      await page.waitForTimeout(1500);
    },
    async clear(page) { await page.evaluate(() => window.__cook.close()); },
  },
  {
    id: '02-sokak',
    async set(page) { await page.evaluate(() => { const g = window.__game; g.s.dayT = 0.25; g.s.weather = 'sun'; }); await aim(page, 1); await page.waitForTimeout(2500); },
  },
  {
    id: '03-gece',
    async set(page) { await page.evaluate(() => { const g = window.__game; g.s.dayT = 0.66; g.s.weather = 'sun'; }); await aim(page, 3); await page.waitForTimeout(2500); },
  },
  {
    id: '04-mevsim',
    async set(page) { await page.evaluate(() => { const g = window.__game; g.previewSeason('kis'); g.s.dayT = 0.6; g.s.weather = 'snow'; }); await aim(page, 0, 0.85); await page.waitForTimeout(3000); },
    async clear(page) { await page.evaluate(() => { window.__game.previewSeason(null); window.__game.s.weather = 'sun'; }); },
  },
  {
    id: '05-dukkan',
    async set(page) { await page.evaluate(() => { window.__game.s.dayT = 0.3; window.__ui.openShop(0); }); await page.waitForTimeout(3500); },
    async clear(page) { await page.evaluate(() => window.__ui.close()); },
  },
];

(async () => {
  const browser = await chromium.launch({ args: GL });
  const report = [];
  for (const size of SIZES) {
    for (const lang of LANGS) {
      const ctx = await browser.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: size.dpr, isMobile: true, hasTouch: true, userAgent: size.ua, locale: lang === 'tr' ? 'tr-TR' : 'en-US' });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
      await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); } }, [KEY, save(lang)]);
      await page.goto(URL);
      await page.waitForFunction(() => !!window.__world && !!window.__game, null, { timeout: 60000 });
      await page.waitForTimeout(2500);
      if (await page.isVisible('.title-btn')) { await page.click('.title-btn', { force: true }); await page.waitForTimeout(2500); }
      // geçici bildirimler ve açılan ödül pencereleri görüntüye girmesin
      await page.addStyleTag({ content: '.toast, .modal-back { display: none !important; }' });
      const dir = path.join(OUT, size.id, lang);
      fs.mkdirSync(dir, { recursive: true });
      // dar ekranda kamera az kaydırılır: komşu dükkânın etiketi kenarda yarım kalmasın
      await page.evaluate((dx) => { window.__aimDx = dx; }, size.w < 400 ? -0.9 : -1.75);
      for (const sc of SCENES) {
        if (sc.skip?.includes(size.id)) continue;
        await sc.set(page);
        const file = path.join(dir, `${sc.id}.png`);
        await page.screenshot({ path: file });
        const b = fs.readFileSync(file);
        const px = `${b.readUInt32BE(16)}×${b.readUInt32BE(20)}`;
        report.push(`${size.id}/${lang}/${sc.id}.png ${px}`);
        if (sc.clear) { await sc.clear(page); await page.waitForTimeout(800); }
      }
      if (errors.length) report.push(`  ! ${size.id}/${lang} konsol hatası: ${errors.slice(0, 2).join(' | ')}`);
      await ctx.close();
      console.log(`${size.id} ${lang}: tamam`);
    }
  }
  await browser.close();
  console.log(report.join('\n'));
})().catch((e) => { console.error(e); process.exit(1); });

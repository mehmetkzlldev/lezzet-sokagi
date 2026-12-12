// Uçtan uca duman testi. Gerçek tarayıcıda oyunu açar ve temel yolculukları dener.
// Kullanım:  npm run build && npx vite preview --port 4173 &   sonra   node tests/e2e/smoke.cjs [adres]
// Gereken: playwright (npm i -D playwright  ya da sistemde kurulu olan)
const { chromium, devices } = require('playwright');

// ?debug: yayın yapısında kapalı olan hata ayıklama kancalarını (window.__game vb.) açar
const URL = process.argv[2] || 'http://localhost:4173/?debug=1';
const KEY = 'lezzet-sokagi-save-v1';
// Ekran kartı varsa kullanılır (Windows'ta Direct3D 11); yoksa Chromium yazılım GL'ye (SwiftShader) düşer.
// E2E_GL=soft ile yazılım GL zorlanır: yavaş cihazı taklit eder, zamanlama hatalarını yakalar.
const GL = process.env.E2E_GL === 'soft'
  ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  : ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])];
const results = [];
let browser;

function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? '  ok ' : 'FAIL '} ${name}${detail ? '  — ' + detail : ''}`);
}

async function open(opts = {}) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 1, locale: 'tr-TR', ...(opts.context || {}) });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push('console: ' + m.text().slice(0, 200)); });
  // Dakikada bir açılabilen ödül penceresi (günlük giriş) tıklamaları kesmesin:
  // pencereyle ilgili olmayan her tıklamadan önce açık pencere kapatılır
  page.rawClick = page.click.bind(page);
  page.click = async (sel, o) => {
    if (!sel.includes('.modal')) await dismissModals(page);
    try {
      return await page.rawClick(sel, { timeout: 12000, ...(o || {}) });
    } catch (err) {
      // tıklama tutmadıysa nedenini söyle: hedef var mı, üstünde ne duruyor
      const why = await page.evaluate((q) => {
        const el = document.querySelector(q);
        if (!el) return 'hedef yok';
        const r = el.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const mb = document.querySelector('.modal-back.show');
        if (mb) return 'açık pencere: ' + mb.textContent.slice(0, 90) + ' | düğmeler: ' + [...mb.querySelectorAll('button')].map((b) => b.className + (b.disabled ? '[kapalı]' : '')).join(',');
        return `hedef ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} disabled=${el.disabled} üstteki=${top ? top.tagName + '.' + String(top.className).slice(0, 40) : 'yok'}`;
      }, sel).catch(() => '?');
      throw new Error(`tıklanamadı: ${sel} (${why})`);
    }
  };
  if (opts.save !== undefined) await page.addInitScript(([k, v, bak]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); if (v !== null) localStorage.setItem(k, v); if (bak !== null) localStorage.setItem(k + '-bak', bak); } }, [KEY, opts.save, opts.backup ?? null]);
  await page.goto(URL);
  if (opts.noDebug) await page.goto(URL.split('?')[0]);
  await page.waitForFunction(() => !!window.__world || !!document.getElementById('fatal') || !!document.querySelector('#game canvas'), null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  return { ctx, page };
}

/** Dakikada bir açılabilen ödül pencerelerini (günlük giriş vb.) kapatır; dokunuşları kapatmasınlar */
async function dismissModals(page) {
  for (let k = 0; k < 3 && (await page.isVisible('.modal-back.show')); k++) {
    await (page.rawClick || page.click.bind(page))('.modal-back.show .modal .btn', { force: true }).catch(() => {});
    await page.waitForTimeout(350);
  }
}

/** Arada açılan ödül penceresi tıklamayı kesebilir: kapat ve yeniden dene */
async function safeClick(page, sel) {
  for (let k = 0; k < 5; k++) {
    await dismissModals(page);
    try { await page.click(sel, { timeout: 4000 }); return; } catch { /* yeniden dene */ }
  }
  await page.click(sel, { timeout: 4000 });
}

/** Mutfakta ipucunun gösterdiği yere dokunarak mesaiyi bitirir (hızlandırılmış) */
async function playShift(page, speed = 3) {
  await page.waitForSelector('.cook.show .ck-kitchen', { timeout: 8000 });
  await page.evaluate((sp) => { window.__cook.speed = sp; window.__cook.guide = true; }, speed);
  let taps = 0;
  for (let k = 0; k < 900; k++) {
    if (await page.$('.ck-result')) break;
    const el = await page.$('.hint-on');
    if (el) { const b = await el.boundingBox(); if (b) { await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); taps++; } }
    await page.waitForTimeout(110);
  }
  await page.waitForSelector('.ck-result', { timeout: 5000 });
  await page.evaluate(() => { window.__cook.speed = 1; });
  return taps;
}

const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const midSave = (extra = {}) => JSON.stringify({ tutorial: 99, money: 5000, shops: [{ level: 12, staff: 2, manager: true, register: 0 }, { level: 3, staff: 1, manager: false, register: 4 }], login: { last: today(), streak: 2, claimed: true }, lastSave: Date.now(), nextEventT: 500, nextOrderT: 500, ...extra });

async function journeyFirstRun() {
  console.log('\n# İlk açılış ve temel akış');
  const { ctx, page } = await open();
  check('başlangıç ekranı görünür', await page.isVisible('.title-screen'));
  check('başlangıçta oyun arayüzü gizli', !(await page.isVisible('.nav')));
  await page.click('.title-btn', { force: true });
  // ilk açılış doğrudan mutfakta başlar
  await page.waitForSelector('.cook.show', { timeout: 8000 });
  check('Başla sonrası ilk mesai (mutfak) açılır', await page.isVisible('.ck-kitchen') && await page.isVisible('.ck-hint.show'));
  const taps = await playShift(page);
  const sr = await page.evaluate(() => ({ money: window.__game.s.money, cook: window.__game.s.cook.simit, shifts: window.__game.s.stats.shifts, stars: document.querySelectorAll('.ck-result-stars .on').length }));
  check('ilk mesai ipuçlarıyla bitirilir: yıldız ve para kazanılır', sr.shifts === 1 && sr.cook && sr.cook.day === 1 && sr.stars >= 2 && sr.money > 50, `${taps} dokunuş ${JSON.stringify(sr)}`);
  await page.click('.ck-result .btn.gold');
  await page.waitForTimeout(1500);
  check('mutfaktan sokağa dönülür', !(await page.isVisible('.cook.show')) && await page.isVisible('.nav') && await page.isVisible('.money-box'));
  check('öğretici balonu görünür', await page.isVisible('.coach.show'));
  // elle servis: müşterinin başındaki siparişe dokun (öğreticinin ilk adımı: 3 servis)
  // kenardaki müşteri: baloncuk ekran dışına taşmaz, ekranın içine sıkıştırılır (sol ve sağ kenar)
  await page.waitForSelector('.order-bubble', { state: 'visible', timeout: 15000 });
  const edge = {};
  for (const side of ['sol', 'sag']) {
    await page.evaluate((s) => {
      const w = window.__world;
      w.__proj = w.__proj || w.project;
      w.project = (v) => { const p = w.__proj.call(w, v); return { ...p, x: s === 'sol' ? -20 : innerWidth + 20 }; };
    }, side);
    // arayüz baloncukları kare döngüsünde yerleştirir: ölçmeden önce birkaç kare geçsin
    edge[side] = await page.evaluate(() => new Promise((res) => {
      let n = 0;
      const f = () => {
        if (++n < 5) return requestAnimationFrame(f);
        const bs = [...document.querySelectorAll('.order-bubble')].filter((b) => b.style.display !== 'none');
        res(bs.length > 0 && bs.every((b) => { const r = b.offsetLeft - b.offsetWidth / 2; return r >= 0 && r + b.offsetWidth <= innerWidth; }));
      };
      requestAnimationFrame(f);
    }));
  }
  await page.evaluate(() => { const w = window.__world; delete w.project; delete w.__proj; });
  check('kenardaki müşterinin sipariş baloncuğu ekranın içinde kalır', edge.sol && edge.sag, JSON.stringify(edge));
  // Her dokunuşun sayılmasını bekle: yavaş (yazılım GL) çizimde sabit bekleme yetmez.
  // page.click baloncuk durulana (açılış animasyonu biter) ve dokunuşu alabilir olana dek bekler.
  for (let k = 0; k < 3; k++) {
    await page.waitForSelector('.order-bubble', { state: 'visible', timeout: 15000 });
    await page.click('.order-bubble');
    await page.waitForFunction((n) => window.__game.s.stats.handServed > n, k, { timeout: 5000 }).catch(() => {});
  }
  const hs = await page.evaluate(() => ({ hand: window.__game.s.stats.handServed, money: window.__game.s.money, tut: window.__game.s.tutorial }));
  check('elle servis: siparişe dokununca müşteri servis edilir ve para gelir', hs.hand === 3 && hs.money > 0, JSON.stringify(hs));
  check('öğretici ilk adımı 3 elle servisle geçer', hs.tut === 1);
  // kasayı baloncuktan topla
  await page.waitForFunction(() => window.__game.s.shops[0].register > 1, null, { timeout: 15000 });
  const b = await (await page.$('.bubble:not(.plot)')).boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForTimeout(700);
  await page.waitForTimeout(300);
  check('kasa baloncuğu yalnızca toplar, paneli açmaz', !(await page.isVisible('.sheet.show')));
  check('hızlı işlem çubuğu görünür', await page.isVisible('.quickbar:not(.hide)'));
  await page.click('.quickbar .qb-btn.plain');
  await page.waitForTimeout(700);
  const st1 = await page.evaluate((m0) => ({ money: window.__game.s.money, gained: window.__game.s.money > m0, tut: window.__game.s.tutorial, panel: document.querySelector('.sheet.show.awn') !== null }), hs.money);
  check('kasa toplanınca para artar', st1.gained, `₺${st1.money.toFixed(2)}`);
  check('öğretici ikinci adımda', st1.tut === 1);
  check('dükkân paneli tente başlığıyla açılır', st1.panel);
  check('panel içinde öğretici ipucu', await page.isVisible('.hint.tut'));
  // seviye al
  await page.evaluate(() => window.__game.addMoney(500));
  await page.waitForTimeout(400);
  await page.click('.sheet .btn.wide:not(.ck-open)');
  await page.waitForTimeout(300);
  check('seviye düğmesi seviye artırır', (await page.evaluate(() => window.__game.s.shops[0].level)) === 2);
  // çalışan al
  await page.click('.sheet .row .btn.blue');
  check('çalışan alınır', (await page.evaluate(() => window.__game.s.shops[0].staff)) === 2);
  // Escape paneli kapatır
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  check('Escape paneli kapatır', !(await page.isVisible('.sheet.show')));
  // yeni dükkân aç
  // öğretici bitince günlük giriş ödülü penceresi açılabilir: bu yolculukta araya girmesin diye alınmış sayılır
  await page.evaluate((day) => { const g = window.__game; g.s.tutorial = 99; g.s.login = { last: day, streak: 1, claimed: true }; window.__world.focusShop(1); }, today());
  await page.waitForTimeout(1300);
  const pb = await (await page.$('.bubble.plot')).boundingBox();
  await page.mouse.click(pb.x + pb.width / 2, pb.y + pb.height / 2);
  await page.waitForTimeout(600);
  await page.click('.sheet .btn.wide:not(.ck-open)');
  await page.waitForTimeout(1200);
  check('arsadan yeni dükkân açılır', (await page.evaluate(() => window.__game.s.shops[1].level)) === 1);
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.__ui.closeModal());
  await page.waitForTimeout(400);
  // alt menüdeki her panel
  await page.evaluate(() => window.__game.addMoney(3e7));
  const titles = [];
  for (let i = 1; i <= 5; i++) {
    await page.click(`.nav button:nth-child(${i})`);
    await page.waitForTimeout(450);
    titles.push(await page.textContent('.sheet.show .ttl').catch(() => null));
  }
  check('5 panelin hepsi başlıkla açılır', titles.every(Boolean) && new Set(titles).size === 5, titles.join(' | '));
  // süs al (Sokak paneli)
  await page.click('.nav button:nth-child(2)');
  await page.waitForTimeout(400);
  await page.click('.sheet.show .row:not(.dim) .btn');
  check('süs satın alınır', await page.evaluate(() => window.__game.s.decor[0] === true));
  // defterden geliştirme al
  await page.click('.nav button:nth-child(3)');
  await page.waitForTimeout(400);
  const upBefore = await page.evaluate(() => window.__game.s.upgrades.length);
  await page.click('.sheet.show .row:not(.dim) .btn:not([disabled])');
  check('geliştirme satın alınır', (await page.evaluate(() => window.__game.s.upgrades.length)) === upBefore + 1);
  await page.keyboard.press('Escape');
  // ayarlar: dil değişimi
  await page.click('.icon-btn[aria-label="Ayarlar"]');
  await page.waitForTimeout(400);
  await page.click('.seg[aria-label="Dil"] button:nth-child(3)');
  await page.waitForTimeout(600);
  check('dil İngilizceye geçer', (await page.textContent('.nav button:nth-child(1)')).includes('Shops'));
  await page.click('.icon-btn[aria-label="Settings"]');
  await page.waitForTimeout(400);
  await page.click('.seg[aria-label="Language"] button:nth-child(2)');
  await page.waitForTimeout(600);
  check('dil Türkçeye döner', (await page.textContent('.nav button:nth-child(1)')).includes('Dükkânlar'));
  // fotoğraf modu
  await page.click('.icon-btn[aria-label="Fotoğraf"]');
  await page.waitForTimeout(400);
  check('fotoğraf modunda arayüz gizlenir', !(await page.isVisible('.nav')) && await page.isVisible('.shutter'));
  await page.click('.shutter');
  await page.waitForSelector('.photo-preview img', { timeout: 8000 });
  const imgOk = await page.evaluate(() => { const i = document.querySelector('.photo-preview img'); return i.src.startsWith('data:image/jpeg') && i.src.length > 20000; });
  check('fotoğraf çekilir ve önizlenir', imgOk);
  await page.click('.photo-preview .btn.blue');
  check('önizleme kapanınca arayüz geri gelir', await page.isVisible('.nav'));
  // özel müşteri ve kedi
  await dismissModals(page);
  await page.evaluate(() => { const g = window.__game; g.s.event = 'critic'; g.s.eventT = 25; g.emit({ type: 'event-start', id: 'critic' }); });
  await page.waitForTimeout(1300);
  await safeClick(page, '.banner button');
  await page.waitForTimeout(1400);
  // özel müşteri yürürken önüne bir sipariş baloncuğu gelebilir: üstü boşken dokun
  for (let k = 0; k < 16; k++) {
    await dismissModals(page);
    const sp = await page.evaluate(() => {
      const w = window.__world; if (!w.special) return null;
      const v = w.special.m.group.position.clone(); v.y = 1.2; const p = w.project(v);
      const el = document.elementFromPoint(p.x, p.y);
      return { ...p, covered: !el || el.tagName !== 'CANVAS' };
    });
    if (!sp) break;
    if (!sp.covered) { await page.mouse.click(sp.x, sp.y); break; }
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(300);
  check('özel müşteri yakalanır', (await page.evaluate(() => window.__game.s.stats.critics)) === 1);
  // kalabalık artık daha yoğun: kedinin önünden biri geçebilir, birkaç kez dene
  await dismissModals(page);
  for (let k = 0; k < 6 && (await page.evaluate(() => window.__game.s.stats.catPets)) === 0; k++) {
    await dismissModals(page);
  const cp = await page.evaluate(() => { const w = window.__world; const c = w.cats[0]; c.c.group.position.set(w.camX + 1, 0.1, 5.5); c.mode = 'sit'; c.t = 99; const v = c.c.group.position.clone(); v.y = 0.4; return w.project(v); });
    const el = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName : ''; }, [cp.x, cp.y]);
    await page.waitForTimeout(200);
    if (el === 'CANVAS') await page.mouse.click(cp.x, cp.y);
    await page.waitForTimeout(400);
  }
  check('kedi sevilir ve albüme girer', await page.evaluate(() => window.__game.s.stats.catPets === 1 && window.__game.s.catsMet.length === 1));
  // erişilebilir adlar
  const unnamed = await page.evaluate(() => [...document.querySelectorAll('#ui button, #ui [role="button"]')].filter((b) => b.offsetParent !== null && !(b.textContent || '').trim() && !b.getAttribute('aria-label')).length);
  check('görünen tüm düğmelerin erişilebilir adı var', unnamed === 0, `adsız: ${unnamed}`);
  // kayıt ve yeniden yükleme
  const before = await page.evaluate(() => { window.dispatchEvent(new Event('pagehide')); const s = window.__game.s; return { lvl: s.shops[0].level, decor: s.decor[0], ups: s.upgrades.length, cats: s.catsMet.length }; });
  await page.waitForTimeout(300);
  await page.reload();
  await page.waitForFunction(() => !!window.__world, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const after = await page.evaluate(() => { const s = window.__game.s; return { lvl: s.shops[0].level, decor: s.decor[0], ups: s.upgrades.length, cats: s.catsMet.length }; });
  check('ilerleme yeniden yüklemede korunur', JSON.stringify(before) === JSON.stringify(after), JSON.stringify(after));
  check('kayıtlı oyunda başlangıç ekranı çıkmaz', !(await page.isVisible('.title-screen')));
  check('konsol hatası yok (ilk akış)', page.errors.length === 0, page.errors.slice(0, 3).join(' ; '));
  await ctx.close();
}

async function journeySaves() {
  console.log('\n# Kayıt sağlamlığı');
  // çevrimdışı kazanç
  let { ctx, page } = await open({ save: midSave({ lastSave: Date.now() - 3600 * 1000 }) });
  check('1 saat sonra dönünce çevrimdışı kazanç penceresi', await page.isVisible('.modal-back.show .modal .big'));
  const m0 = await page.evaluate(() => window.__game.s.money);
  await page.click('.modal .btn.blue');
  await page.waitForTimeout(200);
  check('çevrimdışı kazanç paraya eklenir', (await page.evaluate(() => window.__game.s.money)) > m0);
  check('konsol hatası yok (çevrimdışı)', page.errors.length === 0, page.errors.slice(0, 2).join(' ; '));
  await ctx.close();
  // bozuk ana kayıt → yedek
  ({ ctx, page } = await open({ save: '{"money": 12, "shops": [', backup: midSave({ money: 777 }) }));
  check('bozuk kayıt yedeğe düşer', (await page.evaluate(() => Math.floor(window.__game.s.money))) >= 777 && (await page.evaluate(() => window.__game.s.shops[0].level)) === 12);
  await ctx.close();
  // ikisi de bozuk → yeni oyun, çökme yok
  ({ ctx, page } = await open({ save: 'çöp', backup: '%%%' }));
  check('iki kayıt da bozuksa temiz yeni oyun', await page.isVisible('.title-screen') && page.errors.length === 0, page.errors.slice(0, 2).join(' ; '));
  await ctx.close();
  // kurcalanmış kayıt
  ({ ctx, page } = await open({ save: JSON.stringify({ tutorial: 99, money: -1e30, gems: 'sonsuz', stars: null, shops: [{ level: -9, staff: 500, register: 'x' }], weather: 'x', special: 44, order: { shop: 50 }, upgrades: ['<img src=x onerror=alert(1)>'], login: { last: today(), streak: 1, claimed: true }, settings: { lang: '<b>', quality: 9 } }) }));
  const tam = await page.evaluate(() => { const s = window.__game.s; return { money: s.money, gems: s.gems, lvl: s.shops[0].level, staff: s.shops[0].staff, ups: s.upgrades.length, w: s.weather, sp: s.special, ord: s.order }; });
  check('kurcalanmış kayıt sınırlandırılır', tam.money === 0 && tam.lvl === 1 && tam.staff === 8 && tam.ups === 0 && tam.sp === -1 && tam.ord === null && Number.isFinite(tam.gems), JSON.stringify(tam));
  await page.waitForTimeout(1500);
  check('kurcalanmış kayıtla oyun çalışır, hata yok', page.errors.length === 0 && (await page.evaluate(() => Number.isFinite(window.__game.s.money))), page.errors.slice(0, 2).join(' ; '));
  await ctx.close();
}

async function journeyResilience() {
  console.log('\n# Hata dayanıklılığı ve tercihler');
  let { ctx, page } = await open({ save: midSave() });
  // tek seferlik hata oyunu durdurmaz
  await page.evaluate(() => { const g = window.__game; const orig = g.tick.bind(g); let n = 0; g.tick = (dt) => { if (n++ < 1) throw new Error('deneme'); return orig(dt); }; });
  await page.waitForTimeout(600);
  check('tek seferlik hata oyunu durdurmaz', !(await page.$('#fatal')) && await page.evaluate(() => { const a = window.__game.s.stats.playTime; return new Promise((r) => setTimeout(() => r(window.__game.s.stats.playTime > a), 300)); }));
  // sürekli hata → bilgi ekranı
  await page.evaluate(() => { window.__game.tick = () => { throw new Error('kalıcı'); }; });
  await page.waitForSelector('#fatal', { timeout: 5000 }).catch(() => {});
  check('sürekli hata: yeniden başlatma ekranı', await page.isVisible('#fatal') && await page.isVisible('#fatal button'));
  const saved = await page.evaluate((k) => { try { return JSON.parse(localStorage.getItem(k)).shops[0].level; } catch { return null; } }, KEY);
  check('çökmeden önce ilerleme kaydedilir', saved === 12);
  await ctx.close();
  // azaltılmış hareket
  ({ ctx, page } = await open({ save: midSave(), context: { reducedMotion: 'reduce' } }));
  await page.evaluate(() => { window.__ui.confetti(); window.__ui.coinFly(100, 300, 5); });
  check('hareket azaltmada konfeti ve para uçuşu yok', (await page.evaluate(() => document.querySelectorAll('.conf, .fly-coin').length)) === 0);
  // bulanıklık anahtarı
  await page.click('.icon-btn[aria-label="Ayarlar"]');
  await page.waitForTimeout(400);
  await page.click('.switch[aria-label="Minyatür bulanıklığı"]');
  await page.waitForTimeout(200);
  check('bulanıklık ayarı kaydedilir', await page.evaluate(() => window.__game.s.settings.fx === false));
  // gizlilik politikası: Ayarlar'dan açılır, ağ isteği yapmaz, Geri ile Ayarlar'a döner
  let reqN = 0;
  page.on('request', () => { reqN++; });
  await page.evaluate(() => document.querySelector('.set-link').scrollIntoView({ block: 'center' }));
  const rowH = await page.evaluate(() => document.querySelector('.set-link').getBoundingClientRect().height);
  await page.click('.set-link');
  await page.waitForSelector('.sheet.show .policy', { timeout: 5000 }).catch(() => {});
  const pol = await page.evaluate(() => ({ ttl: document.querySelector('.sheet .ttl')?.textContent, h3: document.querySelectorAll('.policy h3').length, li: document.querySelectorAll('.policy li').length, txt: document.querySelector('.policy')?.textContent || '' }));
  check('gizlilik: Ayarlar satırından açılır, Türkçe metin bölümleriyle görünür', pol.ttl === 'Gizlilik Politikası' && pol.h3 >= 6 && pol.li >= 8 && pol.txt.includes('kişisel veri toplamaz'), JSON.stringify({ ...pol, txt: pol.txt.length }));
  check('gizlilik satırı en az 44 px', rowH >= 44, `${Math.round(rowH)} px`);
  check('gizlilik sayfası ağ isteği yapmaz', reqN === 0, `${reqN} istek`);
  await page.click('.sheet .policy ~ .btn.blue');
  await page.waitForTimeout(300);
  check('gizlilik: Geri ile Ayarlar\'a dönülür', await page.isVisible('.sheet.show .set-link') && !(await page.$('.sheet .policy')));
  // klavye: satıra odaklanıp Enter açar, Escape kapatır
  await page.focus('.set-link');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.sheet.show .policy', { timeout: 3000 }).catch(() => {});
  const kbOpen = !!(await page.$('.sheet.show .policy'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('gizlilik: klavyeyle açılır, Escape kapatır', kbOpen && !(await page.isVisible('.sheet.show')));
  // İngilizce
  await page.evaluate(() => { window.__ui.hooks.setLang('en'); });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__ui.open('privacy'));
  await page.waitForTimeout(300);
  const polEn = await page.evaluate(() => ({ ttl: document.querySelector('.sheet .ttl')?.textContent, back: document.querySelector('.sheet .policy ~ .btn.blue')?.textContent, txt: document.querySelector('.policy')?.textContent || '' }));
  check('gizlilik: İngilizcede İngilizce metin', polEn.ttl === 'Privacy Policy' && polEn.back === 'Back' && polEn.txt.includes('does not collect'), JSON.stringify({ ...polEn, txt: polEn.txt.length }));
  // yüzde biçimi dile uyar: İngilizcede "54%", Türkçede "%54"
  await page.evaluate(() => window.__ui.openShop(0));
  await page.waitForTimeout(400);
  const satEn = await page.evaluate(() => document.querySelector('.sheet .sat-v')?.textContent || '');
  await page.evaluate(() => { window.__ui.hooks.setLang('tr'); window.__ui.openShop(0); });
  await page.waitForTimeout(400);
  const satTr = await page.evaluate(() => document.querySelector('.sheet .sat-v')?.textContent || '');
  check('yüzde biçimi dile uyar (EN 54%, TR %54)', /^\d+% · demand [+−]\d+%$/.test(satEn) && /^%\d+ · talep [+−]%\d+$/.test(satTr), `${satEn} | ${satTr}`);
  await page.evaluate(() => { window.__ui.close(); window.__ui.hooks.setLang('auto'); });
  check('konsol hatası yok (tercihler)', page.errors.length === 0, page.errors.slice(0, 2).join(' ; '));
  await ctx.close();
}

async function journeyViewports() {
  console.log('\n# Ekran boyutları');
  const sizes = [['küçük telefon 320×568', { viewport: { width: 320, height: 568 } }], ['telefon 412×915', {}], ['tablet yatay 1180×820', { viewport: { width: 1180, height: 820 } }], ['telefon yatay 844×390', { viewport: { width: 844, height: 390 } }]];
  for (const [name, context] of sizes) {
    const { ctx, page } = await open({ save: midSave({ money: 9.99e14, gems: 1234, stars: 999 }), context });
    await page.evaluate(() => window.__ui.openShop(0));
    // panelin açılış animasyonu bitene kadar bekle (yavaş makinede sabit süre yetmeyebilir)
    await page.waitForFunction(() => { const el = document.querySelector('.sheet.show'); if (!el) return false; const b = el.getBoundingClientRect(); return b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 && b.left >= -1; }, null, { timeout: 8000 }).catch(() => {});
    const r = await page.evaluate(() => {
      const W = innerWidth, H = innerHeight;
      const out = [];
      for (const sel of ['.money-box', '.pills', '.clock', '.nav', '.boost', '.sheet.show', '.sheet.show .x-btn']) {
        const el = document.querySelector(sel);
        if (!el) { out.push(sel + ' yok'); continue; }
        const b = el.getBoundingClientRect();
        if (b.left < -1 || b.top < -1 || b.right > W + 1 || b.bottom > H + 1) out.push(`${sel} taşıyor (${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)})`);
      }
      const a = document.querySelector('.money-box').getBoundingClientRect(), c = document.querySelector('.pills').getBoundingClientRect();
      if (a.right > c.left + 1 && a.bottom > c.top + 1 && c.bottom > a.top + 1) out.push('para kutusu ile haplar çakışıyor');
      if (document.documentElement.scrollWidth > W + 1) out.push('yatay kaydırma var');
      return out;
    });
    check(`${name}: taşma ve çakışma yok`, r.length === 0 && page.errors.length === 0, [...r, ...page.errors.slice(0, 2)].join(' ; '));
    await ctx.close();
  }
}

async function journeyNewContent() {
  console.log('\n# Ustalık, semt dükkânı, mevsimler');
  const rich = JSON.stringify({ tutorial: 99, money: 1e16, prestiges: 3, stars: 30, shops: Array.from({ length: 9 }, () => ({ level: 12, staff: 2, manager: true, register: 0 })), decor: [true, true, true], login: { last: today(), streak: 1, claimed: true }, lastSave: Date.now(), nextEventT: 999, nextOrderT: 999 });
  const { ctx, page } = await open({ save: rich });
  await page.evaluate(() => window.__game.previewSeason(null));
  // semte özel dükkân (4. semt: Balat → Turşucu)
  await page.evaluate(() => window.__ui.open('shops'));
  await page.waitForTimeout(500);
  const names = await page.$$eval('.sheet .row .name', (els) => els.map((e) => e.textContent));
  check('9 dükkân listelenir, sonuncusu semte özeldir (Balat: Turşucu)', names.length === 9 && /Turşucu/.test(names[8]), names.slice(-2).join(' | '));
  check('semt dükkânı sahnede kurulur', await page.evaluate(() => !!window.__world.shopModels[8]));
  // usta eğitimi
  await page.evaluate(() => { window.__ui.panelShop = 0; window.__ui.open('shop'); });
  await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector('.btn.plum').scrollIntoView({ block: 'center' }));
  const cap0 = await page.evaluate(() => window.__game.rates[0].capacity);
  await page.click('.btn.plum');
  await page.waitForTimeout(300);
  const tr = await page.evaluate(() => ({ m: window.__game.s.shops[0].mastery, cap: window.__game.rates[0].capacity, pips: document.querySelectorAll('.pips i.on').length }));
  check('usta eğitimi: kademe artar, kapasite yükselir, arayüz güncellenir', tr.m === 1 && tr.cap > cap0 * 1.14 && tr.pips === 1, JSON.stringify(tr));
  // tarif defteri: 12. seviyede tek tarif açık, 15'te ikincisi açılır ve menü panosu yenilenir
  const r1 = await page.$$eval('.recipes .chip.on', (els) => els.length);
  await page.evaluate(() => window.__game.buyLevels(0, 3));
  // panel ve tezgâh menüsü sonraki karelerde yenilenir: sabit süre yerine sonucu bekle
  await page.waitForFunction(() => document.querySelectorAll('.recipes .chip.on').length === 2 && /-r2$/.test(window.__world.slotState[0]), null, { timeout: 8000 }).catch(() => {});
  const r2 = await page.evaluate(() => ({ on: document.querySelectorAll('.recipes .chip.on').length, slot: window.__world.slotState[0] }));
  check('tarif defteri: 15. seviyede ikinci tarif açılır, tezgâh menüsü yenilenir', r1 === 1 && r2.on === 2 && /-r2$/.test(r2.slot), `${r1} → ${JSON.stringify(r2)}`);
  // sokak yönetimi: fiyat politikası seçilir, gelir değişir
  await page.evaluate(() => { window.__ui.panelShop = 0; window.__ui.open('shop'); });
  await page.waitForTimeout(400);
  const inc0 = await page.evaluate(() => window.__game.rates[0].income);
  await page.click('.tier-seg button:nth-child(3)');
  await page.waitForTimeout(250);
  const tierSt = await page.evaluate(() => ({ tier: window.__game.s.shops[0].tier, inc: window.__game.rates[0].income, on: document.querySelector('.tier-seg button.on')?.textContent }));
  check('fiyat politikası: Pahalı seçilir, gelir yeniden hesaplanır', tierSt.tier === 2 && tierSt.inc !== inc0 && tierSt.on === 'Pahalı', JSON.stringify(tierSt));
  await page.click('.tier-seg button:nth-child(2)');
  // gün sonu raporu dükkân listesinde görünür
  await page.evaluate(() => { window.__game.s.dayT = 0.9995; });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__ui.open('shops'));
  await page.waitForTimeout(400);
  check('gün sonu raporu Dükkânlar panelinde görünür', await page.isVisible('.sheet .report'));
  // mevsim hedefi: ulaşılınca ödül alınır
  await page.evaluate(() => { window.__game.previewSeason('yaz'); window.__game.s.seasonRun.served = 600; window.__ui.open('decor'); });
  await page.waitForTimeout(500);
  const g0 = await page.evaluate(() => window.__game.s.gems);
  await page.click('.season-card .btn.gold');
  await page.waitForTimeout(300);
  const sg = await page.evaluate(() => ({ gems: window.__game.s.gems, claimed: window.__game.s.seasonRun.claimed, dis: document.querySelector('.season-card .btn.gold').disabled }));
  check('mevsim hedefi: ödül alınır, sıradaki hedefe geçilir', sg.gems === g0 + 5 && sg.claimed === 1 && sg.dis === true, JSON.stringify(sg));
  // mevsimler: hepsi sırayla kurulur, kart görünür, kapanınca temizlenir
  const seen = [];
  for (const id of ['kis', 'ramazan', 'bahar', 'yaz', 'sonbahar']) {
    await page.evaluate((id) => window.__game.previewSeason(id), id);
    await page.waitForTimeout(350);
    seen.push(await page.evaluate(() => (window.__world.seasonGroup ? window.__world.seasonGroup.children.length : 0)));
  }
  check('beş mevsimin süsleri sahneye kurulur', seen.every((n) => n > 0), seen.join(','));
  await page.evaluate(() => window.__ui.open('decor'));
  await page.waitForTimeout(500);
  check('Sokak panelinde mevsim kartı görünür', await page.isVisible('.sheet .season-card'));
  const d1 = await page.evaluate(() => window.__game.rates[0].demand);
  await page.evaluate(() => window.__game.previewSeason(null));
  await page.waitForTimeout(500);
  const off = await page.evaluate(() => ({ grp: !!window.__world.seasonGroup, card: !!document.querySelector('.sheet .season-card'), d: window.__game.rates[0].demand }));
  check('mevsim bitince süsler, kart ve talep bonusu kalkar', !off.grp && !off.card && off.d < d1, JSON.stringify(off));
  // altı semtin özel dükkânı: taşınarak sırayla aç
  const built = [];
  const slot0 = await page.evaluate(() => (window.__world.shopModels[8] ? window.__world.slotState[8] : 'yok'));
  for (let k = 0; k < 6; k++) {
    built.push(await page.evaluate(async (prev) => {
      const g = window.__game;
      g.s.runEarned = 1e13;
      g.prestige();
      g.s.money = 1e30;
      for (let i = 0; i < 9; i++) g.buyLevels(i, 1);
      // sahne yeni semt dükkânını sonraki karelerde kurar: değişene dek (en çok 8 sn) bekle
      const slot = () => (window.__world.shopModels[8] ? window.__world.slotState[8] : 'yok');
      for (let t = 0; t < 80 && (slot() === 'yok' || slot() === prev); t++) await new Promise((r) => setTimeout(r, 100));
      return slot();
    }, k ? built[k - 1] : slot0));
  }
  check('altı semtin özel dükkânı da kurulur', new Set(built).size === 6 && built.every((x) => x.startsWith('shop-')), built.join(' '));
  await page.evaluate(() => window.__ui.close());
  await page.waitForTimeout(600);
  check('konsol hatası yok (yeni içerik)', page.errors.length === 0, page.errors.slice(0, 2).join(' ; '));
  await ctx.close();
}

async function journeyRelease() {
  console.log('\n# Yayın sürümü');
  const { ctx, page } = await open({ save: midSave(), noDebug: true });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => ({ hooks: ['__game', '__world', '__ui', '__kit'].filter((k) => k in window), canvas: !!document.querySelector('#game canvas'), hud: !!document.querySelector('.money-box'), fatal: !!document.getElementById('fatal') }));
  check('?debug olmadan hata ayıklama kancaları kapalı, oyun yine de çalışır', r.hooks.length === 0 && r.canvas && r.hud && !r.fatal && page.errors.length === 0, JSON.stringify(r) + ' ' + page.errors.slice(0, 2).join(' ; '));
  await ctx.close();
}

async function journeyExpoBridge() {
  console.log('\n# Expo kabuğu köprüsü');
  const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'tr-TR' });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push('console: ' + m.text().slice(0, 200)); });
  // Kabuğun yaptığını taklit et: ReactNativeWebView nesnesi ve izin isteğine "evet" yanıtı
  await page.addInitScript(([k, v]) => {
    window.__host = [];
    window.ReactNativeWebView = { postMessage: (m) => {
      const msg = JSON.parse(m);
      window.__host.push(msg);
      if (msg.type === 'notify-permission') setTimeout(() => window.dispatchEvent(new CustomEvent('host-reply', { detail: { id: msg.id, value: true } })), 10);
    } };
    if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem(k, v); }
  }, [KEY, midSave()]);
  await page.goto(URL);
  await page.waitForFunction(() => !!window.__world, null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  // ön plandan arka plana: oyun kaydeder ve bildirimleri kurar
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('host-state', { detail: { active: false } })));
  await page.waitForTimeout(300);
  let msgs = await page.evaluate(() => window.__host);
  const saved = msgs.filter((m) => m.type === 'save' && m.key === 'lezzet-sokagi-save-v1');
  const lastSave = saved.length ? JSON.parse(saved[saved.length - 1].value) : null;
  check('kabuk: arka plana geçince kayıt kabuğa da yazılır', !!lastSave && lastSave.shops[0].level === 12, `${saved.length} kayıt iletisi`);
  const sched = msgs.find((m) => m.type === 'notify-schedule');
  check('kabuk: müdür varken arka planda bildirim kurulur', !!sched && sched.items.length >= 1 && sched.items.every((n) => n.at > Date.now() && n.title), JSON.stringify(sched && sched.items.map((n) => n.title)));
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('host-state', { detail: { active: true } })));
  await page.waitForTimeout(200);
  msgs = await page.evaluate(() => window.__host);
  check('kabuk: öne gelince bildirimler iptal edilir', msgs.some((m) => m.type === 'notify-cancel'));
  // titreşim: seviye alımı
  await page.evaluate(() => { window.__ui.openShop(0); });
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.__game.s.money = 1e9; });
  await page.click('.sheet .btn.wide:not(.ck-open)');
  await page.waitForTimeout(200);
  msgs = await page.evaluate(() => window.__host);
  check('kabuk: titreşim yerel modüle iletilir', msgs.some((m) => m.type === 'haptic'), msgs.filter((m) => m.type === 'haptic').length + ' titreşim');
  // izin isteği: müdür olan oyunda ilk 5 sn içinde bir kez sorulur, yanıt kabuktan gelir
  await page.waitForTimeout(4500);
  msgs = await page.evaluate(() => window.__host);
  const asks = msgs.filter((m) => m.type === 'notify-permission');
  check('kabuk: bildirim izni bir kez kabuktan istenir', asks.length === 1 && Number.isInteger(asks[0].id), JSON.stringify(asks));
  // geri tuşu panel kapatır
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('native-back')));
  await page.waitForTimeout(400);
  check('kabuk: geri tuşu açık paneli kapatır', !(await page.isVisible('.sheet.show')));
  check('konsol hatası yok (Expo köprüsü)', page.errors.length === 0, page.errors.slice(0, 2).join(' ; '));
  await ctx.close();
}

async function journeyKitchens() {
  console.log('\n# Mutfaklar');
  const shops = Array.from({ length: 9 }, () => ({ level: 12, staff: 2, manager: true, register: 0 }));
  const save = JSON.stringify({ tutorial: 99, money: 1e13, prestiges: 4, stars: 40, shops, cook: { kumpir: { day: 5, stars: [1, 1, 1, 1, 1] } }, stats: { shifts: 5 }, login: { last: today(), streak: 1, claimed: true }, lastSave: Date.now(), nextEventT: 999, nextOrderT: 999 });
  const { ctx, page } = await open({ save });
  // mutfak menüsü: gün seçimi, menü, geliştirme
  await page.click('.quickbar .qb-btn.cookbtn');
  await page.waitForSelector('.ck-menu', { timeout: 5000 });
  const menu = await page.evaluate(() => ({ days: document.querySelectorAll('.ck-daychip').length, open: document.querySelectorAll('.ck-daychip:not(.locked)').length, dishes: document.querySelectorAll('.ck-menu-item').length, ups: document.querySelectorAll('.ck-menu .row').length }));
  check('mutfak menüsü: 10 gün, bugünün menüsü ve 5 geliştirme', menu.days === 10 && menu.open === 1 && menu.dishes >= 2 && menu.ups === 5, JSON.stringify(menu));
  const m0 = await page.evaluate(() => window.__game.s.money);
  await page.click('.ck-menu .row .btn');
  const upSt = await page.evaluate((m) => ({ lv: Object.values(window.__game.s.cookUp)[0]?.speed, paid: window.__game.s.money < m }), m0);
  check('mutfak geliştirmesi satın alınır', upSt.lv === 1 && upSt.paid, JSON.stringify(upSt));
  await page.click('.ck-menu .x-btn');
  check('mutfak menüsü kapanır', !(await page.isVisible('.cook.show')));
  // farklı yapıdaki mutfaklar ipuçlarıyla oynanabilir: hazır temel + pişen malzeme, çok malzemeli, pişirmesiz
  // kalabalık günde bot her dokunuşta ~0,15 sn harcar: 6. gün 2 kat hızda oynanır (3 katta insan da yetişemez)
  for (const [idx, day, label, speed] of [[4, 1, 'dönerci (ekmek + pişen et)', 3], [6, 6, 'kumpirci 6. gün (5 malzeme)', 2], [8, 1, 'dondurmacı (pişirmesiz)', 3]]) {
    // sonuç kartı DOM'a eklendiği anda düğmelerin dokunuş alıp almadığını yakala (zamanlamadan bağımsız)
    await page.evaluate(() => {
      window.__armProbe = new Promise((res) => {
        const mo = new MutationObserver(() => { const b = document.querySelector('.ck-result .ck-actions .btn'); if (b) { mo.disconnect(); res(getComputedStyle(b).pointerEvents); } });
        mo.observe(document.body, { childList: true, subtree: true });
      });
    });
    await page.evaluate(([i, d]) => window.__cook.start(i, d), [idx, day]);
    const taps = await playShift(page, speed);
    const r = await page.evaluate(() => ({ stars: document.querySelectorAll('.ck-result-stars .on').length, lost: Number(document.querySelector('.ck-result .report-grid div:nth-child(2) b').textContent) }));
    check(`${label}: ipuçlarıyla en az 2 yıldız`, r.stars >= 2, `${taps} dokunuş ${JSON.stringify(r)}`);
    if (idx === 4) {
      const pe0 = await page.evaluate(() => window.__armProbe);
      await page.waitForTimeout(1000);
      const pe1 = await page.evaluate(() => getComputedStyle(document.querySelector('.ck-result .ck-actions .btn')).pointerEvents);
      check('sonuç kartı: düğmeler belirince kısa süre dokunuş almaz, sonra alır (kaza dokunuşu)', pe0 === 'none' && pe1 === 'auto', JSON.stringify({ pe0, pe1 }));
    }
    await page.click('.ck-result .btn.gold');
    await page.waitForTimeout(400);
  }
  // mesaiyi bırakma
  await page.evaluate(() => window.__cook.start(0, 1));
  await page.waitForSelector('.ck-kitchen');
  await page.click('.ck-top .x-btn');
  check('mesaide çıkış onay ister', await page.isVisible('.ck-overlay .small'));
  await page.click('.ck-overlay .btn.red');
  await page.waitForTimeout(300);
  check('mesai bırakılınca sokağa dönülür, mesai sayılmaz', !(await page.isVisible('.cook.show')) && (await page.evaluate(() => window.__game.s.stats.shifts)) === 8);
  check('konsol hatası yok (mutfaklar)', page.errors.length === 0, page.errors.slice(0, 2).join(' ; '));
  await ctx.close();
}

(async () => {
  browser = await chromium.launch({ args: GL });
  {
    // hangi çiziciyle koşulduğunu yaz: yazılım GL'de kare hızı düşüktür, sonuçlar ona göre okunur
    const p = await browser.newPage();
    const r = await p.evaluate(() => { const gl = document.createElement('canvas').getContext('webgl2'); const e = gl && gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'bilinmiyor'; });
    console.log(`Çizici: ${r}`);
    await p.close();
  }
  try {
    await journeyFirstRun();
    await journeySaves();
    await journeyResilience();
    await journeyViewports();
    await journeyNewContent();
    await journeyRelease();
    await journeyKitchens();
    await journeyExpoBridge();
  } catch (e) {
    check('test beklenmedik şekilde durdu', false, String(e && e.message).split('\n')[0]);
  }
  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} geçti`);
  process.exit(failed.length ? 1 : 0);
})();

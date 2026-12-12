import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SHOPS, DECOR, UPGRADES, MAX_STAFF, TASK_POOL, BOOST_DURATION, GEM_COSTS, CAT_NAMES, MAX_MASTERY, DISTRICT_SHOPS, DISTRICT_SLOT, DISTRICTS,
  SEASONS, SEASON_GOALS, RECIPE_LEVELS, DAY_LENGTH, HAND, RECIPE_PRICE, PRICE_TIERS, SATISFACTION, MENU, recipeCount, seasonKey, seasonFor, setDistrictShop,
} from '../src/game/data.ts';
import { masteryCost, satisfactionMult } from '../src/game/economy.ts';
import { Game } from '../src/game/sim.ts';
import { newState, migrate, pickTasks, todayKey, yesterdayKey, type GameState } from '../src/game/state.ts';

/** Mevsim etkinliği olmayan bir gün: testler takvime bağlı kalmasın */
const NO_SEASON = new Date(2026, 5, 10);

function fresh(mut?: (s: GameState) => void): Game {
  const s = newState();
  s.tutorial = 99;
  s.nextEventT = 1e9;
  s.nextOrderT = 1e9;
  mut?.(s);
  return new Game(s, NO_SEASON);
}
function run(g: Game, seconds: number, dt = 0.25) {
  for (let t = 0; t < seconds; t += dt) g.tick(dt);
}

test('yeni oyun: yalnızca simit açık, kasa dolar ve toplanır', () => {
  const g = fresh();
  assert.deepEqual(g.s.shops.map((x) => x.level > 0), [true, false, false, false, false, false, false, false, false]);
  run(g, 5);
  assert.equal(g.s.money, 0, 'müdür yokken para doğrudan gelmez');
  assert.ok(g.s.shops[0].register > 0);
  const v = g.collect(0);
  assert.ok(v > 0);
  assert.equal(g.s.money, v);
  assert.equal(g.s.shops[0].register, 0);
  assert.equal(g.collect(0), 0, 'boş kasa tekrar toplanmaz');
});

test('kasa kapasitesi aşılmaz', () => {
  const g = fresh();
  run(g, 600, 1);
  const before = g.s.shops[0].register;
  run(g, 600, 1);
  assert.ok(Math.abs(g.s.shops[0].register - before) / before < 0.5, 'dolunca durur (gün eğrisi payı dışında)');
});

test('seviye alma: para düşer, yetmeyince alınmaz', () => {
  const g = fresh();
  assert.equal(g.buyLevels(0, 1), 0);
  g.addMoney(1000);
  const m0 = g.s.money;
  assert.equal(g.buyLevels(0, 5), 5);
  assert.equal(g.s.shops[0].level, 6);
  assert.ok(g.s.money < m0 && g.s.money >= 0);
  const n = g.buyLevels(0, 'max');
  assert.ok(n > 0);
  assert.ok(g.s.money >= 0);
  assert.equal(g.buyLevels(0, 'max'), 0);
});

test('dükkânlar sırayla açılmak zorunda değil ama açılınca olay yayar', () => {
  const g = fresh();
  g.addMoney(1e6);
  const events: string[] = [];
  g.on((e) => events.push(e.type));
  assert.equal(g.buyLevels(1, 1), 1);
  assert.ok(events.includes('unlock'));
});

test('çalışan üst sınırı ve müdür', () => {
  const g = fresh();
  g.addMoney(1e12);
  let hired = 0;
  while (g.hire(0)) hired++;
  assert.equal(g.s.shops[0].staff, MAX_STAFF);
  assert.equal(hired, MAX_STAFF - 1);
  assert.equal(g.hire(1), false, 'kapalı dükkâna çalışan alınmaz');
  assert.equal(g.hireManager(1), false, 'kapalı dükkâna müdür alınmaz');
  assert.equal(g.hireManager(0), true);
  assert.equal(g.hireManager(0), false, 'ikinci kez alınmaz');
  const m = g.s.money;
  run(g, 10);
  assert.ok(g.s.money > m, 'müdürlü dükkân doğrudan kazandırır');
  assert.equal(g.s.shops[0].register, 0);
});

test('süsler sırayla alınır', () => {
  const g = fresh();
  g.addMoney(1e16);
  assert.equal(g.buyDecor(1), false);
  assert.equal(g.buyDecor(0), true);
  assert.equal(g.buyDecor(0), false);
  assert.equal(g.buyDecor(1), true);
  const before = g.rates[0].demand;
  g.buyDecor(2);
  assert.ok(g.rates[0].demand > before, 'süs talebi artırır');
});

test('geliştirme: dükkân kapalıysa alınmaz, iki kez alınmaz, etkisi uygulanır', () => {
  const g = fresh();
  g.addMoney(1e20);
  const cayUp = UPGRADES.find((u) => u.effect.kind === 'income' && u.effect.shop === 1)!;
  assert.equal(g.buyUpgrade(cayUp.id), false);
  const simitUp = UPGRADES.find((u) => u.effect.kind === 'income' && u.effect.shop === 0)!;
  const p0 = g.rates[0].price;
  assert.equal(g.buyUpgrade(simitUp.id), true);
  assert.ok(Math.abs(g.rates[0].price / p0 - 3) < 1e-9);
  assert.equal(g.buyUpgrade(simitUp.id), false);
  assert.equal(g.buyUpgrade('yok-boyle-bir-sey'), false);
});

test('bereket: iki katı kazanç, bekleme süresi', () => {
  const g = fresh();
  const p0 = g.rates[0].price;
  assert.equal(g.activateBoost(), true);
  assert.ok(Math.abs(g.rates[0].price / p0 - 2) < 1e-9);
  assert.equal(g.activateBoost(), false);
  run(g, BOOST_DURATION + 1, 1);
  assert.equal(g.s.boostT, 0);
  assert.ok(g.s.boostCd > 0);
});

test('çevrimdışı kazanç: kısa süre yok, sınır var, müdürsüz dükkân kasaya yazar', () => {
  const g = fresh();
  g.addMoney(1e7);
  g.buyLevels(0, 20);
  assert.equal(g.offlineEarnings(10).money, 0);
  const r1 = g.offlineEarnings(600);
  assert.equal(r1.money, 0, 'müdür yokken para verilmez');
  assert.ok(g.s.shops[0].register > 0);
  g.hireManager(0);
  const a = g.offlineEarnings(3600);
  assert.ok(a.money > 0 && !a.capped);
  const b = g.offlineEarnings(1e7);
  assert.ok(b.capped);
  assert.equal(b.seconds, g.mods.offlineHours * 3600);
  const c = g.offlineEarnings(2e7);
  assert.equal(b.money, c.money, 'sınırın üstü fark etmez');
  assert.ok(Math.abs(a.money / 3600 - b.money / b.seconds) < 1e-6, 'doğrusal');
});

test('çevrimdışı kazanç negatif ya da bozuk süreyle para üretmez', () => {
  const g = fresh();
  g.addMoney(1e7);
  g.hireManager(0);
  for (const bad of [-5, -1e9, NaN, Infinity]) {
    const r = g.offlineEarnings(bad);
    assert.ok(Number.isFinite(r.money) && r.money >= 0, String(bad));
  }
  assert.equal(g.offlineEarnings(-1e9).money, 0);
  assert.equal(g.offlineEarnings(NaN).money, 0);
});

test('prestij: yıldız gerekir, turu sıfırlar, kalıcıları korur', () => {
  const g = fresh();
  assert.equal(g.canPrestige(), false);
  assert.equal(g.prestige(), 0);
  g.addMoney(1e13);
  g.buyLevels(1, 10);
  g.buyDecor(0);
  g.hireManager(0);
  const gems = g.s.gems;
  const total = g.s.totalEarned;
  const gain = g.prestige();
  assert.ok(gain >= 1);
  assert.equal(g.s.stars, gain);
  assert.equal(g.s.prestiges, 1);
  assert.equal(g.s.money, 0);
  assert.equal(g.s.runEarned, 0);
  assert.equal(g.s.totalEarned, total);
  assert.deepEqual(g.s.shops.map((x) => x.level), [1, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.ok(g.s.shops.every((x) => !x.manager && x.staff === 1 && x.register === 0));
  assert.ok(g.s.decor.every((x) => !x));
  assert.equal(g.s.upgrades.length, 0);
  assert.ok(g.s.gems >= gems);
  assert.ok(g.mods.stars > 1);
});

test('görevler: ilerleme, tek seferlik ödül, toplu bonus', () => {
  const g = fresh((s) => { s.tasks = { day: todayKey(), list: [{ id: 'cats5', progress: 0, claimed: false }, { id: 'levels20', progress: 0, claimed: false }, { id: 'collect15', progress: 0, claimed: false }], bonusClaimed: false }; });
  assert.equal(g.claimTask('cats5'), 0);
  for (let k = 0; k < 5; k++) g.petCat();
  const reward = TASK_POOL.find((t) => t.id === 'cats5')!.reward;
  const gems = g.s.gems;
  assert.equal(g.claimTask('cats5'), reward);
  assert.equal(g.s.gems, gems + reward);
  assert.equal(g.claimTask('cats5'), 0);
  assert.equal(g.claimTaskBonus(), 0, 'hepsi bitmeden bonus yok');
  g.addMoney(1e9);
  g.buyLevels(0, 20);
  for (let k = 0; k < 15; k++) { g.s.shops[0].register = 5; g.collect(0); }
  assert.ok(g.claimTask('levels20') > 0);
  assert.ok(g.claimTask('collect15') > 0);
  assert.equal(g.claimTaskBonus(), 10);
  assert.equal(g.claimTaskBonus(), 0);
});

test('günlük görev seçimi: 3 farklı tür, aynı gün aynı görevler', () => {
  for (const day of ['2026-1-1', '2026-12-12', '2027-6-30', '2030-2-28']) {
    const a = pickTasks(day);
    assert.equal(a.length, 3);
    const kinds = a.map((t) => TASK_POOL.find((p) => p.id === t.id)!.kind);
    assert.equal(new Set(kinds).size, 3);
    assert.deepEqual(a, pickTasks(day));
  }
});

test('sipariş: zamanında biterse ödül, süre dolarsa kaçar', () => {
  const g = fresh((s) => { s.nextOrderT = 0; s.stats.playTime = 1000; });
  const ev: string[] = [];
  g.on((e) => ev.push(e.type));
  g.tick(0.1);
  assert.ok(g.s.order, 'sipariş başladı');
  assert.ok(ev.includes('order-start'));
  const o = g.s.order!;
  assert.ok(o.target >= 8 && o.timeLeft > 0 && SHOPS[o.shop]);
  o.progress = o.target;
  const gems = g.s.gems;
  g.tick(0.1);
  assert.equal(g.s.order, null);
  assert.ok(ev.includes('order-done'));
  assert.ok(g.s.gems > gems);
  assert.equal(g.s.stats.orders, 1);
  // kaçan sipariş
  g.s.nextOrderT = 0;
  g.tick(0.1);
  g.s.order!.target = 1e12;
  g.s.order!.timeLeft = 0.05;
  g.tick(0.1);
  assert.equal(g.s.order, null);
  assert.ok(ev.includes('order-fail'));
  assert.equal(g.s.stats.orders, 1);
});

test('günlük giriş serisi', () => {
  const g = fresh();
  assert.equal(g.checkLogin(), true);
  assert.equal(g.s.login.streak, 1);
  assert.equal(g.checkLogin(), true, 'alınana kadar bekler');
  const r = g.claimLogin();
  assert.ok(r && r.gems > 0);
  assert.equal(g.claimLogin(), null);
  assert.equal(g.checkLogin(), false);
  // dün girmiş gibi: seri artar
  g.s.login = { last: yesterdayKey(), streak: 4, claimed: true };
  assert.equal(g.checkLogin(), true);
  assert.equal(g.s.login.streak, 5);
  // ara verilmiş: seri sıfırlanır
  g.s.login = { last: '2001-1-1', streak: 9, claimed: true };
  g.checkLogin();
  assert.equal(g.s.login.streak, 1);
  for (let st = 1; st <= 30; st++) { g.s.login.streak = st; const d = g.loginDay(); assert.ok(d >= 0 && d < 7); }
});

test('kediler: albüme bir kez girer', () => {
  const g = fresh();
  assert.equal(g.meetCat(0), true);
  assert.equal(g.meetCat(0), false);
  assert.equal(g.meetCat(-1), false);
  assert.equal(g.meetCat(CAT_NAMES.length), false);
  assert.deepEqual(g.s.catsMet, [0]);
});

test('zaman atlama nazar boncuğu harcar', () => {
  const g = fresh((s) => { s.gems = GEM_COSTS.warp1h - 1; });
  assert.equal(g.timeWarp(), 0);
  g.s.gems = GEM_COSTS.warp1h;
  assert.ok(g.timeWarp() > 0);
  assert.equal(g.s.gems, 0);
});

test('Günün Lezzeti: en az iki dükkân varken seçilir, açık bir dükkândır', () => {
  const g = fresh();
  run(g, 5);
  assert.equal(g.s.special, -1);
  g.addMoney(1e6);
  g.buyLevels(1, 1);
  run(g, 1);
  assert.ok(g.s.special === 0 || g.s.special === 1);
});

test('kayıt taşıma: bozuk veri güvenli duruma gelir', () => {
  for (const bad of [null, undefined, 42, 'x', [], {}, { money: -5 }, { money: NaN, gems: 'çok', stars: Infinity }, { shops: 'yok', decor: 7, upgrades: { a: 1 }, ach: 5, tasks: null, stats: null, settings: null }]) {
    const s = migrate(bad);
    assert.ok(Number.isFinite(s.money) && s.money >= 0);
    assert.ok(Number.isFinite(s.gems) && s.gems >= 0);
    assert.ok(Number.isFinite(s.stars) && s.stars >= 0);
    assert.equal(s.shops.length, SHOPS.length);
    assert.equal(s.decor.length, DECOR.length);
    assert.ok(Array.isArray(s.upgrades) && Array.isArray(s.ach) && Array.isArray(s.tasks.list));
    const g = new Game(s, NO_SEASON);
    run(g, 2);
    assert.ok(Number.isFinite(g.s.money));
  }
});

test('kayıt taşıma: kurcalanmış alanlar sınırlandırılır', () => {
  const s = migrate({
    shops: [{ level: -3, staff: 999, manager: 'evet', register: -1 }, { level: 2.7, staff: 0, register: NaN }],
    weather: 'kasırga', event: 'uzaylı', special: 99, dayT: 7, boostT: -4, order: { shop: 99 },
    settings: { lang: 'xx', quality: 'ultra', sound: 'açık' }, tutorial: 'bitti', upgrades: ['simit-0', 'simit-0', 'sahte', 3],
    catsMet: [0, 0, 99, -1, 2.5], prestiges: -2,
  });
  assert.equal(s.shops[0].level, 1, 'simit her zaman açık');
  assert.equal(s.shops[0].staff, MAX_STAFF);
  assert.equal(s.shops[0].manager, false);
  assert.equal(s.shops[0].register, 0);
  assert.equal(s.shops[1].level, 2);
  assert.equal(s.shops[1].staff, 1);
  assert.equal(s.shops[1].register, 0);
  assert.equal(s.weather, 'sun');
  assert.equal(s.event, null);
  assert.equal(s.special, -1);
  assert.ok(s.dayT >= 0 && s.dayT < 1);
  assert.equal(s.boostT, 0);
  assert.equal(s.order, null);
  assert.equal(s.settings.lang, 'auto');
  assert.equal(s.settings.quality, 'auto');
  assert.equal(s.settings.sound, true);
  assert.deepEqual(s.upgrades, ['simit-0']);
  assert.deepEqual(s.catsMet, [0]);
  assert.equal(s.prestiges, 0);
  const g = new Game(s, NO_SEASON);
  run(g, 3);
  assert.ok(Number.isFinite(g.s.money));
});

test('uzun oyun: rastgele satın almalarla para hiç bozulmaz', () => {
  const g = fresh((s) => { s.nextEventT = 30; s.nextOrderT = 30; });
  let seed = 12345;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let t = 0; t < 3600; t++) {
    g.tick(1);
    if (t % 7 === 0) g.s.shops.forEach((_, i) => g.collect(i));
    const k = Math.floor(rnd() * SHOPS.length);
    const a = rnd();
    if (a < 0.4) g.buyLevels(k, a < 0.2 ? 'max' : 1);
    else if (a < 0.55) g.hire(k);
    else if (a < 0.65) g.hireManager(k);
    else if (a < 0.75) g.buyDecor(g.s.decor.indexOf(false));
    else if (a < 0.9) { const u = UPGRADES.find((x) => !g.s.upgrades.includes(x.id)); if (u) g.buyUpgrade(u.id); }
    else if (a < 0.92) g.activateBoost();
    else if (a < 0.97) g.train(k);
    if (g.s.event) g.catchSpecial();
    assert.ok(Number.isFinite(g.s.money) && g.s.money >= 0, `t=${t} para=${g.s.money}`);
    assert.ok(g.s.runEarned >= 0 && g.s.totalEarned >= g.s.runEarned - 1e-6);
  }
  assert.ok(g.s.shops.filter((x) => x.level > 0).length >= 4, 'bir saatte ilerleme var');
  assert.equal(new Set(g.s.upgrades).size, g.s.upgrades.length);
  assert.equal(new Set(g.s.ach).size, g.s.ach.length);
});

// ---------- Usta eğitimi ----------
test('usta eğitimi: para ister, hızı ve fiyatı artırır, üst sınırda durur', () => {
  const g = fresh();
  assert.equal(g.train(0), false, 'para yokken eğitim alınmaz');
  assert.equal(g.train(1), false, 'kapalı dükkân eğitilmez');
  const before = { ...g.rates[0] };
  g.s.money = masteryCost(0, 0);
  assert.equal(g.train(0), true);
  assert.equal(g.s.money, 0);
  assert.equal(g.s.shops[0].mastery, 1);
  assert.ok(Math.abs(g.rates[0].capacity / before.capacity - 1.15) < 1e-9);
  assert.ok(Math.abs(g.rates[0].price / before.price - 1.08) < 1e-9);
  g.s.money = 1e30;
  while (g.train(0));
  assert.equal(g.s.shops[0].mastery, MAX_MASTERY);
  assert.equal(masteryCost(0, MAX_MASTERY), Infinity);
  assert.equal(g.s.stats.trainings, MAX_MASTERY);
  g.checkAchievements();
  assert.ok(g.s.ach.includes('master1') && g.s.ach.includes('master5'));
});

test('usta eğitimi: maliyet her kademede 6 katına çıkar, taşınınca sıfırlanır', () => {
  assert.equal(masteryCost(0, 1) / masteryCost(0, 0), 6);
  const g = fresh((s) => { s.runEarned = 1e13; s.money = 1e13; });
  assert.ok(g.train(0));
  assert.ok(g.prestige() > 0);
  assert.equal(g.s.shops[0].mastery, 0);
});

test('kayıt: bozuk ustalık değeri sınırlanır, kapalı dükkânda sıfırdır', () => {
  const raw = JSON.parse(JSON.stringify(newState()));
  raw.shops[0].mastery = 99;
  raw.shops[1].mastery = 3; // kapalı
  raw.shops[2] = { level: 5, staff: 2, manager: false, register: 0, mastery: -4 };
  const s = migrate(raw);
  assert.equal(s.shops[0].mastery, MAX_MASTERY);
  assert.equal(s.shops[1].mastery, 0);
  assert.equal(s.shops[2].mastery, 0);
  // eski kayıt: alan hiç yok
  delete raw.shops[0].mastery;
  assert.equal(migrate(raw).shops[0].mastery, 0);
});

// ---------- Semte özel dükkân ----------
test('semt dükkânı: her semtin 9. dükkânı farklıdır, taşınınca değişir', () => {
  assert.equal(DISTRICT_SHOPS.length, DISTRICTS.length);
  assert.equal(SHOPS.length, DISTRICT_SLOT + 1);
  assert.equal(new Set(DISTRICT_SHOPS.map((d) => d.id)).size, DISTRICT_SHOPS.length);
  const g = fresh((s) => { s.runEarned = 1e13; });
  assert.equal(SHOPS[DISTRICT_SLOT].id, DISTRICT_SHOPS[0].id);
  g.prestige();
  assert.equal(SHOPS[DISTRICT_SLOT].id, DISTRICT_SHOPS[1].id);
  // geliştirme isimleri de yeni dükkâna uyar, kimlik ve maliyet sabit kalır
  const up = UPGRADES.find((u) => u.id === 'ozel-0')!;
  assert.ok(up.desc.tr.includes(DISTRICT_SHOPS[1].name.tr));
  const cost = up.cost;
  setDistrictShop(4);
  assert.equal(SHOPS[DISTRICT_SLOT].id, DISTRICT_SHOPS[4].id);
  assert.equal(UPGRADES.find((u) => u.id === 'ozel-0')!.cost, cost);
  setDistrictShop(7); // 6 semt: 7 → 1
  assert.equal(SHOPS[DISTRICT_SLOT].id, DISTRICT_SHOPS[1].id);
  setDistrictShop(0);
});

test('semt dükkânı: kayıt yüklenince semte göre kurulur ve kazanç üretir', () => {
  const s = newState();
  s.prestiges = 2;
  s.shops[DISTRICT_SLOT] = { level: 10, staff: 2, manager: true, register: 0, mastery: 1, tier: 1, sat: SATISFACTION.start };
  const g = new Game(migrate(JSON.parse(JSON.stringify(s))), NO_SEASON);
  assert.equal(SHOPS[DISTRICT_SLOT].id, DISTRICT_SHOPS[2].id);
  assert.ok(g.rates[DISTRICT_SLOT].income > 0);
  g.checkAchievements();
  assert.ok(!g.s.ach.includes('shops9'), 'yalnızca iki dükkân açık');
  setDistrictShop(0);
});

test('eski kayıt (8 dükkânlı) 9 dükkâna taşınır', () => {
  const raw = JSON.parse(JSON.stringify(newState()));
  raw.shops = raw.shops.slice(0, 8).map((x: object) => ({ ...x, level: 3 }));
  for (const sh of raw.shops) delete sh.mastery;
  const s = migrate(raw);
  assert.equal(s.shops.length, 9);
  assert.equal(s.shops[8].level, 0);
  assert.equal(s.shops[7].level, 3);
});

// ---------- Mevsimler ----------
test('mevsim takvimi: tarih aralıkları ve öncelik', () => {
  const id = (y: number, m: number, d: number) => seasonFor(new Date(y, m - 1, d))?.id ?? null;
  assert.equal(id(2026, 12, 14), null);
  assert.equal(id(2026, 12, 15), 'kis');
  assert.equal(id(2027, 1, 7), 'kis');
  assert.equal(id(2027, 1, 8), null);
  assert.equal(id(2027, 2, 8), 'ramazan');
  assert.equal(id(2027, 3, 9), 'ramazan');
  assert.equal(id(2027, 3, 10), null);
  assert.equal(id(2027, 4, 1), 'bahar');
  assert.equal(id(2027, 5, 16), null);
  assert.equal(id(2027, 7, 15), 'yaz');
  assert.equal(id(2027, 9, 15), null);
  assert.equal(id(2027, 10, 31), 'sonbahar');
  // Ramazan kışla çakışırsa öncelik Ramazan'dadır
  assert.equal(id(2030, 1, 6), 'ramazan');
  assert.equal(id(2030, 1, 5), 'kis');
});

test('mevsim: talebi çarpanlarla değiştirir, olay yayar, mevsim bitince eski hâline döner', () => {
  const g = fresh((s) => { s.shops[1] = { level: 5, staff: 8, manager: false, register: 0, mastery: 0, tier: 1, sat: SATISFACTION.start }; s.dayT = 0.3; });
  assert.equal(g.season, null);
  const base = g.rates.map((r) => r.demand);
  const seen: (string | null)[] = [];
  g.on((e) => { if (e.type === 'season') seen.push(e.id); });
  const kis = SEASONS.find((x) => x.id === 'kis')!;
  g.setSeason(kis);
  assert.ok(g.rates[0].demand > base[0] * 1.09, 'genel talep artar');
  assert.ok(g.rates[1].demand / base[1] > g.rates[0].demand / base[0] * 1.25, 'çay kışın ayrıca artar');
  g.setSeason(kis);
  g.setSeason(null);
  assert.deepEqual(seen, ['kis', null]);
  assert.ok(Math.abs(g.rates[1].demand - base[1]) < 1e-12);
});

test('mevsim: tanımlar tutarlı (bilinen dükkân kimlikleri, makul çarpanlar)', () => {
  const ids = new Set([...SHOPS.map((d) => d.id), ...DISTRICT_SHOPS.map((d) => d.id)]);
  for (const se of SEASONS) {
    assert.ok(se.demand >= 1 && se.demand <= 1.5);
    assert.ok(se.night >= 0 && se.night <= 1);
    for (const [k, v] of Object.entries(se.shops)) {
      assert.ok(ids.has(k), `${se.id}: bilinmeyen dükkân ${k}`);
      assert.ok(v > 1 && v <= 1.5);
    }
  }
});

// ---------- Tarif defteri ----------
test('tarifler: seviye eşiklerinde açılır, her yeni tarif talebi %10 artırır', () => {
  assert.deepEqual([0, 1, 14, 15, 59, 60, 500].map(recipeCount), [0, 1, 1, 2, 2, 3, 3]);
  const g = fresh((s) => { s.money = 1e12; s.dayT = 0.3; });
  const seen: number[] = [];
  g.on((e) => { if (e.type === 'recipe') seen.push(e.index); });
  g.buyLevels(0, 13); // 14. seviye
  const d14 = g.rates[0].demand;
  assert.deepEqual(seen, []);
  g.buyLevels(0, 1); // 15: ikinci tarif
  assert.deepEqual(seen, [1]);
  assert.ok(Math.abs(g.rates[0].demand / d14 - 1.1) < 1e-9);
  g.buyLevels(0, 5);
  assert.deepEqual(seen, [1], 'aynı tarif yeniden duyurulmaz');
});

test('tarifler: tek alımda iki eşik birden geçilirse ikisi de duyurulur; her dükkânın 3 tarifi var', () => {
  const g = fresh((s) => { s.money = 1e15; });
  const seen: number[] = [];
  g.on((e) => { if (e.type === 'recipe') seen.push(e.index); });
  g.buyLevels(0, 80);
  assert.deepEqual(seen, [1, 2]);
  for (const d of [...SHOPS, ...DISTRICT_SHOPS]) {
    assert.equal(MENU[d.id]?.tr.length, RECIPE_LEVELS.length, `${d.id} menüsü`);
    assert.equal(MENU[d.id]?.en.length, RECIPE_LEVELS.length, `${d.id} menu`);
  }
  g.checkAchievements();
  assert.ok(!g.s.ach.includes('recipes9'), 'tek dükkânda 3 tarif');
});

// ---------- Mevsim hedefleri ----------
test('mevsim hedefi: yalnızca etkinlik sürerken ilerler, sırayla alınır, sonuncusu rozet verir', () => {
  const g = fresh((s) => { s.shops[0] = { level: 50, staff: 8, manager: true, register: 0, mastery: 0, tier: 1, sat: SATISFACTION.start }; });
  run(g, 20);
  assert.equal(g.s.seasonRun.served, 0, 'etkinlik yokken sayılmaz');
  assert.equal(g.seasonGoal(), null);
  assert.equal(g.claimSeasonGoal(), null);
  const yaz = SEASONS.find((x) => x.id === 'yaz')!;
  g.setSeason(yaz);
  assert.equal(g.s.seasonRun.key, seasonKey('yaz'));
  const fired: number[] = [];
  g.on((e) => { if (e.type === 'season-goal') fired.push(e.tier); });
  assert.equal(g.claimSeasonGoal(), null, 'hedefe ulaşmadan ödül yok');
  g.s.seasonRun.served = SEASON_GOALS[0].served - 1;
  run(g, 10);
  assert.deepEqual(fired, [0], 'hedefe ulaşınca bir kez haber verilir');
  const gems = g.s.gems;
  assert.deepEqual(g.claimSeasonGoal(), { gems: SEASON_GOALS[0].gems, badge: false });
  assert.equal(g.s.gems, gems + SEASON_GOALS[0].gems);
  g.s.seasonRun.served = 1e9;
  assert.equal(g.claimSeasonGoal()?.badge, false);
  assert.equal(g.claimSeasonGoal()?.badge, true);
  assert.deepEqual(g.s.badges, ['yaz']);
  assert.equal(g.seasonGoal(), null);
  assert.equal(g.claimSeasonGoal(), null, 'hepsi alındıktan sonra ödül yok');
  assert.ok(g.s.ach.includes('badge1'));
});

test('mevsim hedefi: başka etkinlik ya da yeni yıl ilerlemeyi sıfırlar, rozetler kalır', () => {
  assert.equal(seasonKey('kis', new Date(2027, 0, 3)), 'kis-2026');
  assert.equal(seasonKey('kis', new Date(2026, 11, 20)), 'kis-2026');
  assert.equal(seasonKey('yaz', new Date(2027, 6, 3)), 'yaz-2027');
  const g = fresh((s) => { s.badges = ['yaz']; s.seasonRun = { key: 'yaz-2020', served: 999, claimed: 3 }; });
  g.setSeason(SEASONS.find((x) => x.id === 'yaz')!);
  assert.deepEqual(g.s.seasonRun, { key: seasonKey('yaz'), served: 0, claimed: 0 });
  g.s.seasonRun.served = 1e9;
  while (g.claimSeasonGoal());
  assert.deepEqual(g.s.badges, ['yaz'], 'aynı rozet iki kez eklenmez');
  g.setSeason(null);
  g.setSeason(SEASONS.find((x) => x.id === 'bahar')!);
  assert.equal(g.s.seasonRun.served, 0);
});

test('kayıt: mevsim ilerlemesi ve rozetler doğrulanır', () => {
  const raw = JSON.parse(JSON.stringify(newState()));
  raw.seasonRun = { key: 12, served: -5, claimed: 99 };
  raw.badges = ['yaz', 'yaz', 'uydurma', 7, 'kis'];
  const s = migrate(raw);
  assert.deepEqual(s.seasonRun, { key: '', served: 0, claimed: SEASON_GOALS.length });
  assert.deepEqual(s.badges, ['yaz', 'kis']);
  delete raw.seasonRun; delete raw.badges;
  const old = migrate(raw);
  assert.deepEqual(old.seasonRun, { key: '', served: 0, claimed: 0 });
  assert.deepEqual(old.badges, []);
});

// ---------- Elle servis ----------
/** Talebi kapasitesinden yüksek bir simit tezgâhı (çalışan 1, öğle saati) */
function busy() {
  return fresh((s) => { s.dayT = 0.3; s.shops[0] = { level: 30, staff: 1, manager: false, register: 0, mastery: 0, tier: 1, sat: SATISFACTION.start }; });
}

test('elle servis: kapasiteyi aşan talep tezgâhta bekleyen müşteriye dönüşür, sınır aşılmaz', () => {
  const g = busy();
  assert.ok(g.rates[0].demand > g.rates[0].capacity, 'kurulum: talep kapasiteden fazla');
  const arrived: number[] = [];
  g.on((e) => { if (e.type === 'customer') arrived.push(e.id); });
  run(g, 3);
  assert.ok(g.waiting[0].length >= 1, 'müşteri geldi');
  run(g, 10);
  assert.ok(g.waiting[0].length <= HAND.maxWaiting);
  assert.equal(new Set(arrived).size, arrived.length, 'kimlikler tekil');
  assert.equal(g.waiting[1].length, 0, 'kapalı dükkâna müşteri gelmez');
});

test('elle servis: kapasite talebi karşılıyorsa bekleyen müşteri olmaz', () => {
  const g = fresh((s) => { s.dayT = 0.3; s.shops[0] = { level: 30, staff: 8, manager: false, register: 0, mastery: 5, tier: 1, sat: SATISFACTION.start }; });
  assert.ok(g.rates[0].capacity >= g.rates[0].demand);
  run(g, 20);
  assert.equal(g.waiting[0].length, 0);
});

test('elle servis: para cebe girer, hızlı servis bahşiş verir, sayılar ilerler', () => {
  const g = busy();
  run(g, 4);
  const c = g.waiting[0][0];
  assert.ok(c, 'bekleyen müşteri var');
  c.waited = 0;
  const base = g.handPrice(c);
  assert.equal(base, g.rates[0].price * RECIPE_PRICE[c.recipe]);
  const m0 = g.s.money;
  const r = g.serveByHand(0, c.id)!;
  assert.ok(Math.abs(r.money - base * (1 + HAND.tipMax)) < 1e-9, 'tam bahşiş');
  assert.ok(Math.abs(g.s.money - m0 - r.money) < 1e-9);
  assert.equal(g.s.stats.handServed, 1);
  assert.ok(!g.waiting[0].some((x) => x.id === c.id));
  assert.equal(g.serveByHand(0, c.id), null, 'aynı müşteriye iki kez servis olmaz');
  assert.equal(g.serveByHand(5), null, 'bekleyen yoksa servis olmaz');
});

test('elle servis: sabrı biten müşteri gider ve kaybedilen sayılır', () => {
  const g = busy();
  run(g, 4);
  const id = g.waiting[0][0].id;
  const left: number[] = [];
  g.on((e) => { if (e.type === 'customer-left') left.push(e.id); });
  run(g, HAND.patience + 1);
  assert.ok(left.includes(id));
  assert.ok(g.s.stats.lost >= 1);
});

test('elle servis: kombo art arda servisle artar, araya süre girince sıfırlanır, üst sınırı var', () => {
  const g = busy();
  const serveOne = () => {
    if (!g.waiting[0].length) g.waiting[0].push({ id: 1e6 + g.s.stats.handServed, shop: 0, recipe: 0, waited: HAND.patience, patience: HAND.patience });
    return g.serveByHand(0)!;
  };
  assert.equal(serveOne().combo, 1);
  assert.equal(serveOne().combo, 2);
  const third = serveOne();
  assert.equal(third.combo, 3);
  assert.ok(Math.abs(third.money - g.rates[0].price * (1 + 2 * HAND.comboStep)) < 1e-6, 'bahşişsiz, kombo ×1,2');
  run(g, HAND.comboWindow + 0.5);
  assert.equal(serveOne().combo, 1, 'süre geçince sıfırlanır');
  for (let k = 0; k < 20; k++) serveOne();
  assert.equal(g.combo, HAND.comboMax);
  assert.equal(g.s.stats.bestCombo, HAND.comboMax);
  g.checkAchievements();
  assert.ok(g.s.ach.includes('combo10') && g.s.ach.includes('hand10'));
});

test('elle servis: sipariş ilerlemesine sayılır, taşınınca bekleyenler temizlenir', () => {
  const g = busy();
  run(g, 4);
  g.s.order = { shop: 0, kind: 0, target: 100, progress: 0, timeLeft: 60, total: 60, gems: 2 };
  g.serveByHand(0);
  assert.ok(g.s.order.progress >= 1);
  g.s.runEarned = 1e13;
  g.prestige();
  assert.ok(g.waiting.every((q) => q.length === 0));
  assert.equal(g.combo, 0);
});

// ---------- Sokak yönetimi: fiyat politikası ve memnuniyet ----------
test('fiyat politikası: ucuz talebi artırır fiyatı düşürür, pahalı tersini yapar', () => {
  const g = fresh((s) => { s.dayT = 0.3; s.shops[0] = { level: 30, staff: 8, manager: false, register: 0, mastery: 0, tier: 1, sat: SATISFACTION.start }; });
  const n = { ...g.rates[0] };
  assert.ok(g.setPriceTier(0, 0));
  assert.ok(Math.abs(g.rates[0].price / n.price - PRICE_TIERS[0].price) < 1e-9);
  assert.ok(Math.abs(g.rates[0].demand / n.demand - PRICE_TIERS[0].demand) < 1e-9);
  assert.ok(g.setPriceTier(0, 2));
  assert.ok(Math.abs(g.rates[0].price / n.price - PRICE_TIERS[2].price) < 1e-9);
  assert.equal(g.setPriceTier(0, 2), false, 'aynı politika tekrar seçilmez');
  assert.equal(g.setPriceTier(1, 0), false, 'kapalı dükkânda seçilemez');
});

test('fiyat politikası: kuyruk varken pahalı, çalışanlar boştayken ucuz daha çok kazandırır', () => {
  const income = (staff: number, tier: 0 | 1 | 2) => {
    const g = fresh((s) => { s.dayT = 0.3; s.shops[0] = { level: 30, staff, manager: false, register: 0, mastery: 0, tier, sat: SATISFACTION.start }; });
    return g.rates[0].income;
  };
  // tek çalışan: kapasite dar → pahalı en iyisi
  assert.ok(income(1, 2) > income(1, 1) && income(1, 1) > income(1, 0));
  // sekiz çalışan ve ustalık: talep dar → ucuz en iyisi
  const g = fresh((s) => { s.dayT = 0.3; s.shops[0] = { level: 30, staff: 8, manager: false, register: 0, mastery: 5, tier: 0, sat: SATISFACTION.start }; });
  assert.ok(g.rates[0].capacity > g.rates[0].demand, 'kurulum: kapasite yetiyor');
  const best = (t: 0 | 1 | 2) => { const x = fresh((s) => { s.dayT = 0.3; s.shops[0] = { level: 30, staff: 8, manager: false, register: 0, mastery: 5, tier: t, sat: SATISFACTION.start }; }); return x.rates[0].income; };
  assert.ok(best(0) > best(1) && best(1) > best(2));
});

test('memnuniyet: kaçan müşteri düşürür, hızlı servis artırır, zamanla dengeye döner, talebi etkiler', () => {
  assert.equal(satisfactionMult(0), SATISFACTION.demandMin);
  assert.ok(Math.abs(satisfactionMult(100) - (SATISFACTION.demandMin + SATISFACTION.demandRange)) < 1e-12);
  const g = busy();
  const d0 = g.rates[0].demand;
  run(g, 4);
  const sat0 = g.s.shops[0].sat;
  g.waiting[0][0].waited = 0;
  g.serveByHand(0);
  assert.ok(g.s.shops[0].sat > sat0, 'hızlı servis artırır');
  run(g, HAND.patience + 1);
  assert.ok(g.s.stats.lost > 0 && g.s.shops[0].sat < sat0, 'kaçan müşteri düşürür');
  g.waiting[0] = [];
  g.s.shops[0].sat = 10;
  g.refresh();
  assert.ok(g.rates[0].demand < d0, 'düşük memnuniyet talebi azaltır');
  const before = g.s.shops[0].sat;
  for (let k = 0; k < 600; k++) { g.waiting[0] = []; g.tick(1); }
  assert.ok(g.s.shops[0].sat > before, 'zamanla başlangıca doğru döner');
  assert.ok(g.s.shops[0].sat <= SATISFACTION.start);
});

test('kayıt: fiyat politikası ve memnuniyet doğrulanır, eski kayıtta varsayılan gelir', () => {
  const raw = JSON.parse(JSON.stringify(newState()));
  raw.shops[0].tier = 7; raw.shops[0].sat = 400;
  raw.shops[1] = { level: 2, staff: 1, tier: -3, sat: 'çok' };
  const s = migrate(raw);
  assert.equal(s.shops[0].tier, 2);
  assert.equal(s.shops[0].sat, 100);
  assert.equal(s.shops[1].tier, 0);
  assert.equal(s.shops[1].sat, SATISFACTION.start);
  delete raw.shops[0].tier; delete raw.shops[0].sat;
  const old = migrate(raw);
  assert.equal(old.shops[0].tier, 1);
  assert.equal(old.shops[0].sat, SATISFACTION.start);
});

test('gün sonu raporu: kazanç, müşteri, elle servis ve kaçanlar sayılır, en iyi ve en kötü dükkân bulunur', () => {
  const g = busy();
  g.s.dayT = 0.95;
  let rep: import('../src/game/sim.ts').DayReport | null = null;
  g.on((e) => { if (e.type === 'day-end') rep = e.report; });
  run(g, 4);
  g.waiting[0][0] && g.serveByHand(0);
  run(g, DAY_LENGTH * 0.06 + HAND.patience);
  assert.ok(rep, 'gün bitti, rapor geldi');
  const r = rep as unknown as import('../src/game/sim.ts').DayReport;
  assert.ok(r.earned > 0 && r.served > 0);
  assert.ok(r.hand >= 1);
  assert.equal(r.best, 0);
  assert.equal(g.lastReport, r);
  assert.ok(Math.abs(r.byShop.reduce((a, b) => a + b, 0) - r.earned) < 1e-6 * r.earned);
});

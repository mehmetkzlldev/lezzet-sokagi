import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KITCHENS, COOK_DAYS, kitchenFor } from '../src/game/kitchens.ts';
import { Shift, COOK, levelDef, NO_UPGRADES } from '../src/game/cook.ts';
import { SHOPS, DISTRICT_SHOPS } from '../src/game/data.ts';
import { Game } from '../src/game/sim.ts';
import { newState, migrate } from '../src/game/state.ts';

/** Tohumlu rastgele: testler her çalıştırmada aynı siparişleri üretir */
function seeded(seed = 7) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const simit = kitchenFor('simit')!;
const doner = kitchenFor('doner')!;
function run(sh: Shift, seconds: number, dt = 0.1) {
  for (let t = 0; t < seconds; t += dt) sh.tick(dt);
}
/** İlk müşteri gelene kadar ilerlet */
function firstCustomer(sh: Shift) {
  run(sh, 1.2);
  const c = sh.spots.find((x) => x)!;
  assert.ok(c, 'müşteri geldi');
  return c;
}

test('mutfak verisi: her dükkânın mutfağı var, yemekler tanımlı malzemeleri kullanır, ilk gün oynanabilir', () => {
  for (const d of [...SHOPS.slice(0, 8), ...DISTRICT_SHOPS]) assert.ok(kitchenFor(d.id), `${d.id} mutfağı`);
  for (const k of KITCHENS) {
    const bases = new Set(k.bases.map((b) => b.id));
    const tops = new Set(k.toppings.map((b) => b.id));
    assert.equal(new Set(k.dishes.map((d) => d.id)).size, k.dishes.length, `${k.shop}: yemek kimlikleri tekil`);
    for (const d of k.dishes) {
      assert.ok(bases.has(d.base), `${k.shop}/${d.id}: temel ${d.base}`);
      for (const t of d.toppings) assert.ok(tops.has(t), `${k.shop}/${d.id}: malzeme ${t}`);
      assert.ok(d.unlock >= 1 && d.unlock <= COOK_DAYS);
    }
    assert.ok(k.dishes.some((d) => d.unlock === 1), `${k.shop}: ilk gün yemeği var`);
    // aynı temel + aynı malzeme kümesi iki yemekte olamaz (tabak hangi yemek olduğunu bilemez)
    const keys = k.dishes.map((d) => d.base + '|' + [...d.toppings].sort().join(','));
    assert.equal(new Set(keys).size, keys.length, `${k.shop}: yemekler ayırt edilebilir`);
  }
});

test('gün zorluğu: müşteri artar, aralık ve sabır azalır, sınırlar korunur', () => {
  const a = levelDef(1), b = levelDef(10);
  assert.ok(b.customers > a.customers && b.interval < a.interval && b.patience < a.patience);
  assert.equal(levelDef(99).day, COOK_DAYS);
  assert.equal(levelDef(-3).day, 1);
  assert.equal(a.maxItems, 1);
});

test('pişirme: boş göze dokununca pişer, süre dolunca hazır olur, bekletilirse yanar, yanan atılır', () => {
  const sh = new Shift(simit, 1, NO_UPGRADES, seeded());
  const ck = sh.cookers[0];
  assert.equal(sh.tapCooker('simit', 0), true);
  assert.equal(ck.slots[0].state, 'cooking');
  assert.equal(sh.tapCooker('simit', 0), false, 'pişerken alınmaz');
  run(sh, ck.time + 0.2);
  assert.equal(ck.slots[0].state, 'done');
  run(sh, ck.burn + 0.2);
  assert.equal(ck.slots[0].state, 'burnt');
  assert.ok(sh.events.some((e) => e.type === 'burnt'));
  assert.equal(sh.tapCooker('simit', 0), true, 'yanan atılır');
  assert.equal(ck.slots[0].state, 'empty');
});

test('tabak: pişen simit tabağa konur, malzeme eklenir, doğru müşteriye verilir ve para kazanılır', () => {
  const sh = new Shift(simit, 1, NO_UPGRADES, seeded(3));
  const c = firstCustomer(sh);
  const want = sh.dish(c.items[0].id)!;
  sh.tapCooker('simit', 0);
  run(sh, sh.cookers[0].time + 0.1);
  assert.equal(sh.tapCooker('simit', 0), true);
  assert.equal(sh.plates[0].base, 'simit');
  for (const t of want.toppings) assert.equal(sh.tapTopping(t), true);
  assert.equal(sh.plateDish(sh.plates[0])?.id, want.id);
  const v0 = sh.value;
  assert.equal(sh.tapPlate(0), true);
  assert.equal(sh.plates[0].base, null);
  assert.ok(sh.value > v0);
  assert.equal(sh.served, 1);
  assert.equal(c.leaving, 1);
  const paid = sh.events.find((e) => e.type === 'paid');
  assert.ok(paid && paid.type === 'paid' && paid.tip > 0, 'hızlı servise bahşiş');
});

test('tabak: kimsenin istemediği yemek verilemez, çöpe atılabilir; tabak yoksa temel konamaz', () => {
  const sh = new Shift(doner, 1, NO_UPGRADES, seeded(5));
  for (let i = 0; i < sh.plates.length; i++) assert.equal(sh.tapBase('ekmek'), true);
  assert.equal(sh.tapBase('ekmek'), false, 'boş tabak yok');
  assert.ok(sh.events.some((e) => e.type === 'fail' && e.why === 'noplate'));
  assert.equal(sh.tapPlate(0), false, 'yalnız ekmek bir yemek değil');
  assert.equal(sh.trashPlate(0), true);
  assert.equal(sh.plates[0].base, null);
  assert.equal(sh.trashPlate(0), false);
});

test('malzeme: pişen et bir malzemedir; bekleyen siparişe uyan tabağa gider', () => {
  const sh = new Shift(doner, 1, NO_UPGRADES, seeded(11));
  const c = firstCustomer(sh);
  const want = sh.dish(c.items[0].id)!;
  sh.tapBase('ekmek');
  sh.tapBase(want.base);
  sh.tapCooker('et', 0);
  run(sh, sh.cookers.find((x) => x.def.id === 'et')!.time + 0.1);
  assert.equal(sh.tapCooker('et', 0), true);
  const withMeat = sh.plates.filter((p) => p.toppings.includes('et'));
  assert.equal(withMeat.length, 1);
  assert.equal(withMeat[0].base, want.base);
  assert.equal(sh.tapTopping('et'), false, 'pişen malzeme düğmeyle eklenmez');
});

test('içecek: kendiliğinden dolar, isteyen yoksa verilmez', () => {
  const sh = new Shift(simit, 3, NO_UPGRADES, seeded(2));
  const d = sh.drinks[0];
  assert.equal(sh.tapDrink('cay', 0), false, 'dolmadan verilmez');
  run(sh, 0.5);
  for (const s of d.slots) { s.ready = true; }
  const wantsTea = sh.spots.some((c) => c && c.items.some((it) => it.kind === 'drink'));
  assert.equal(sh.tapDrink('cay', 0), wantsTea);
});

test('sabır: bekletilen müşteri kızıp gider, kombo sıfırlanır; gün bitince sonuç ve yıldız hesaplanır', () => {
  const sh = new Shift(simit, 1, NO_UPGRADES, seeded(9));
  run(sh, 400);
  assert.equal(sh.ended, true);
  const r = sh.result();
  assert.equal(r.lost, sh.level.customers);
  assert.equal(r.served, 0);
  assert.equal(r.stars, 0);
  assert.ok(r.maxValue > 0);
  assert.equal(sh.starsFor(r.maxValue * COOK.stars[0]), 1);
  assert.equal(sh.starsFor(r.maxValue * COOK.stars[2]), 3);
});

test('tam oyun: her siparişi yetiştiren bot üç yıldız alır', () => {
  const sh = new Shift(simit, 2, NO_UPGRADES, seeded(21));
  for (let t = 0; t < 600 && !sh.ended; t += 0.1) {
    sh.tick(0.1);
    // bot: fırını hep dolu tut, bekleyen siparişleri hazırla ve ver
    sh.cookers[0].slots.forEach((s, i) => { if (s.state === 'empty' || s.state === 'burnt') sh.tapCooker('simit', i); });
    const wanted = sh.spots.flatMap((c) => (c && !c.leaving ? c.items.filter((it) => !it.done) : []));
    for (const it of wanted) {
      if (it.kind === 'drink') { sh.drinks.forEach((d) => d.slots.forEach((s, i) => { if (s.ready && d.def.id === it.id) sh.tapDrink(d.def.id, i); })); continue; }
      const dish = sh.dish(it.id)!;
      let pi = sh.plates.findIndex((p) => sh.plateDish(p)?.id === dish.id);
      if (pi < 0) {
        const free = sh.plates.findIndex((p) => p.base === null);
        const ready = sh.cookers[0].slots.findIndex((s) => s.state === 'done');
        if (free >= 0 && ready >= 0) { sh.tapCooker('simit', ready); for (const tp of dish.toppings) sh.tapTopping(tp); pi = sh.plates.findIndex((p) => sh.plateDish(p)?.id === dish.id); }
      }
      if (pi >= 0) sh.tapPlate(pi);
    }
  }
  const r = sh.result();
  assert.equal(sh.ended, true);
  assert.equal(r.lost, 0, 'kimse kaçmadı');
  assert.equal(r.stars, 3);
  assert.ok(r.bestCombo >= 2);
});

test('geliştirmeler: hız pişmeyi kısaltır, göz ve tabak sayısı artar', () => {
  const base = new Shift(simit, 1, NO_UPGRADES, seeded());
  const up = new Shift(simit, 1, { speed: 2, slots: 1, plates: 1, patience: 0, price: 0 }, seeded());
  assert.ok(up.cookers[0].time < base.cookers[0].time);
  assert.equal(up.cookers[0].slots.length, base.cookers[0].slots.length + 1);
  assert.equal(up.plates.length, base.plates.length + 1);
});

test('oyunla bağ: mesai parası dükkân fiyatına bağlı, yıldızlar ve geçilen gün kaydedilir, ilk yıldızlar boncuk verir', () => {
  const g = new Game(newState(), new Date(2026, 5, 10));
  const unit = g.cookUnit(0);
  assert.ok(Math.abs(unit - SHOPS[0].price * COOK.payMult) < 1e-9, '1. seviyede taban fiyat × çarpan');
  const gems = g.s.gems;
  const r = g.finishShift(0, 1, { value: 10, maxValue: 10, stars: 2, served: 8, lost: 0, bestCombo: 3 });
  assert.ok(Math.abs(r.money - 10 * unit) < 1e-9);
  assert.equal(g.s.money, r.money);
  assert.equal(r.newStars, 2);
  const achGems = g.s.ach.length;
  assert.ok(g.s.ach.includes('shift1'));
  assert.ok(g.s.gems >= gems + 2 + 3 && achGems >= 1, 'iki yıldız + ilk mesai başarımı');
  assert.equal(g.cookProgress(0).day, 1);
  assert.equal(g.cookNextDay(0), 2);
  const again = g.finishShift(0, 1, { value: 10, maxValue: 10, stars: 3, served: 8, lost: 0, bestCombo: 3 });
  assert.equal(again.newStars, 1, 'yalnızca yeni yıldız ödüllenir');
  const fail = g.finishShift(0, 2, { value: 1, maxValue: 10, stars: 0, served: 1, lost: 7, bestCombo: 1 });
  assert.equal(fail.passed, false);
  assert.equal(g.cookProgress(0).day, 1, 'yıldızsız gün geçilmez');
  // seviye yükselince mesai parası da artar
  g.s.money = 1e6; g.buyLevels(0, 24);
  assert.ok(g.cookUnit(0) > unit * 20);
});

test('mutfak geliştirmesi: para ister, üst sınırda durur; kayıt doğrulanır', () => {
  const g = new Game(newState(), new Date(2026, 5, 10));
  assert.equal(g.buyCookUpgrade(0, 'speed'), false);
  g.s.money = 1e12;
  const c0 = g.cookUpgradeCost(0, 'speed');
  assert.equal(g.buyCookUpgrade(0, 'speed'), true);
  assert.equal(g.cookUpgradeCost(0, 'speed'), c0 * COOK.upGrowth);
  while (g.buyCookUpgrade(0, 'speed'));
  assert.equal(g.cookUpgrades(0).speed, COOK.maxUpgrade);
  assert.equal(g.buyCookUpgrade(1, 'speed'), false, 'kapalı dükkânın mutfağı geliştirilemez');
  const raw = JSON.parse(JSON.stringify(g.s));
  raw.cook = { simit: { day: 99, stars: [3, 9, -1, 'x'] }, uydurma: { day: 3, stars: [3] } };
  raw.cookUp.simit.speed = 50;
  const s = migrate(raw);
  assert.deepEqual(s.cook, { simit: { day: COOK_DAYS, stars: [3, 3, 0, 0] } });
  assert.equal(s.cookUp.simit.speed, COOK.maxUpgrade);
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(newState()))).cook, {});
});

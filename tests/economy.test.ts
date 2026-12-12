import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHOPS, MILESTONES, MAX_STAFF, UPGRADES, DECOR, TASK_POOL, ACHIEVEMENTS } from '../src/game/data.ts';
import {
  levelCost, maxAffordable, staffCost, milestoneCount, nextMilestone, curveAt, nightAmount, clockText,
  computeMods, computeRates, starsFor, registerCap, PRESTIGE_DIV,
} from '../src/game/economy.ts';
import { newState } from '../src/game/state.ts';

const AVG = { dayT: 0, weather: 'cloud' as const, eventMult: 1, boost: false, average: true };

test('levelCost kapalı formülü tek tek toplamla aynı', () => {
  for (let i = 0; i < SHOPS.length; i++) {
    let sum = 0;
    for (let l = 5; l < 25; l++) sum += levelCost(i, l, 1);
    const closed = levelCost(i, 5, 20);
    assert.ok(Math.abs(sum - closed) / closed < 1e-9, `dükkân ${i}`);
  }
});

test('maxAffordable: alınabilen en büyük adet', () => {
  for (let i = 0; i < SHOPS.length; i++) {
    for (const money of [0, 1, 50, 1e4, 1e9, 1e15]) {
      const n = maxAffordable(i, 3, money);
      assert.ok(Number.isInteger(n) && n >= 0);
      if (n > 0) assert.ok(levelCost(i, 3, n) <= money * (1 + 1e-9));
      assert.ok(levelCost(i, 3, n + 1) > money * (1 - 1e-9), `dükkân ${i}, para ${money}`);
    }
  }
});

test('çok büyük parada sonsuz ya da NaN çıkmaz', () => {
  const n = maxAffordable(0, 1, 1e300);
  assert.ok(Number.isFinite(n) && n > 0);
  assert.ok(Number.isFinite(levelCost(0, 1, n)));
});

test('kilometre taşları', () => {
  assert.equal(milestoneCount(0), 0);
  assert.equal(milestoneCount(24), 0);
  assert.equal(milestoneCount(25), 1);
  assert.equal(milestoneCount(1000), MILESTONES.length);
  assert.equal(milestoneCount(1200), MILESTONES.length + 2);
  assert.equal(nextMilestone(1), 25);
  assert.equal(nextMilestone(25), 50);
  assert.equal(nextMilestone(1000), 1100);
  for (let l = 1; l < 1500; l += 7) assert.ok(nextMilestone(l) > l);
});

test('çalışan maliyeti artar, üst sınırda sonsuz', () => {
  for (let i = 0; i < SHOPS.length; i++) {
    for (let s = 1; s < MAX_STAFF - 1; s++) assert.ok(staffCost(i, s + 1) > staffCost(i, s));
    assert.equal(staffCost(i, MAX_STAFF), Infinity);
  }
});

test('gün eğrisinin ortalaması 1', () => {
  for (const d of SHOPS) {
    let sum = 0;
    const N = 2000;
    for (let k = 0; k < N; k++) sum += curveAt(d.curve, k / N);
    assert.ok(Math.abs(sum / N - 1) < 0.01, d.id);
  }
});

test('gece miktarı 0..1, saat metni biçimi', () => {
  for (let k = 0; k <= 100; k++) {
    const n = nightAmount(k / 100);
    assert.ok(n >= 0 && n <= 1);
    assert.match(clockText(k / 100), /^\d\d:\d0$/);
  }
  assert.equal(nightAmount(0.25), 0); // 12:00
  assert.equal(nightAmount(0.75), 1); // 00:00
  assert.equal(clockText(0), '06:00');
});

test('hizmet = min(talep, kapasite); kazanç = hizmet × fiyat', () => {
  const s = newState();
  s.shops.forEach((sh, i) => { sh.level = 10 + i; sh.staff = 1 + (i % 4); });
  const rates = computeRates(s, computeMods(s), AVG);
  rates.forEach((r) => {
    assert.ok(r.owned);
    assert.ok(Math.abs(r.served - Math.min(r.demand, r.capacity)) < 1e-12);
    assert.ok(Math.abs(r.income - r.served * r.price) < 1e-6);
    assert.ok(r.bottleneck === 'staff' || r.bottleneck === 'demand');
    assert.ok(registerCap(r, computeMods(s)) >= 10);
  });
});

test('kapalı dükkân kazanmaz', () => {
  const s = newState();
  const rates = computeRates(s, computeMods(s), AVG);
  assert.ok(rates[0].income > 0);
  for (let i = 1; i < rates.length; i++) assert.equal(rates[i].income, 0);
});

test('yıldız, bereket ve Günün Lezzeti çarpanları', () => {
  const s = newState();
  s.shops[1].level = 5;
  const base = computeRates(s, computeMods(s), { ...AVG, average: false, dayT: 0.3 });
  const boosted = computeRates(s, computeMods(s), { ...AVG, average: false, dayT: 0.3, boost: true });
  assert.ok(Math.abs(boosted[0].price / base[0].price - 2) < 1e-9);
  const special = computeRates(s, computeMods(s), { ...AVG, average: false, dayT: 0.3, special: 1 });
  assert.ok(Math.abs(special[1].price / base[1].price - 1.5) < 1e-9);
  assert.equal(special[0].price, base[0].price);
  s.stars = 10;
  const starred = computeRates(s, computeMods(s), { ...AVG, average: false, dayT: 0.3 });
  assert.ok(Math.abs(starred[0].price / base[0].price - 2) < 1e-9);
});

test('kar ve yağmur talebi değiştirir', () => {
  const s = newState();
  s.shops[1].level = 5;
  const ctx = { dayT: 0.3, eventMult: 1, boost: false };
  const sun = computeRates(s, computeMods(s), { ...ctx, weather: 'sun' });
  const rain = computeRates(s, computeMods(s), { ...ctx, weather: 'rain' });
  const snow = computeRates(s, computeMods(s), { ...ctx, weather: 'snow' });
  assert.ok(rain[1].demand > sun[1].demand, 'yağmurda çay artar');
  assert.ok(snow[1].demand > rain[1].demand, 'karda çay daha da artar');
});

test('prestij yıldızı tekdüze artar', () => {
  assert.equal(starsFor(0), 0);
  assert.equal(starsFor(PRESTIGE_DIV), 10);
  let prev = 0;
  for (let e = 6; e < 30; e++) {
    const v = starsFor(Math.pow(10, e));
    assert.ok(v >= prev);
    prev = v;
  }
});

test('veri bütünlüğü: kimlikler benzersiz, maliyetler pozitif', () => {
  const uniq = (a: string[]) => assert.equal(new Set(a).size, a.length);
  uniq(SHOPS.map((x) => x.id));
  uniq(UPGRADES.map((x) => x.id));
  uniq(DECOR.map((x) => x.id));
  uniq(TASK_POOL.map((x) => x.id));
  uniq(ACHIEVEMENTS.map((x) => x.id));
  for (const u of UPGRADES) assert.ok(u.cost > 0 && Number.isFinite(u.cost), u.id);
  for (let i = 1; i < DECOR.length; i++) assert.ok(DECOR[i].cost > DECOR[i - 1].cost);
  for (let i = 1; i < SHOPS.length; i++) assert.ok(SHOPS[i].cost > SHOPS[i - 1].cost);
  for (let i = 1; i < UPGRADES.length; i++) assert.ok(UPGRADES[i].cost >= UPGRADES[i - 1].cost, 'sıralı');
});

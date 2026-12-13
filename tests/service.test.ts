import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COOK, Shift, goalProgress, NO_UPGRADES } from '../src/game/cook.ts';
import { kitchenFor } from '../src/game/kitchens.ts';
import { newState, migrate } from '../src/game/state.ts';
import { Game } from '../src/game/sim.ts';

const shift = () => new Shift(kitchenFor('simit')!, 1, NO_UPGRADES, () => 0);
function advance(s: Shift, ticks: number) {
  for (let i = 0; i < ticks; i++) s.tick(.1);
}
function deliver(s: Shift) {
  const customer = s.waiting()[0];
  const dish = s.dish(customer.items[0].id)!;
  s.plates[0] = { base: dish.base, toppings: [...dish.toppings] };
  assert.ok(s.tapPlate(0));
}

test('Aynı siparişte seçilen müşteri öncelik alır ve servis sonunda seçim kalkar', () => {
  const s = shift();
  advance(s, 100);
  const [a,b] = s.waiting();
  s.prioritize(b.id);
  assert.equal(s.waiting()[0], b);
  deliver(s);
  assert.equal(a.leaving, 0);
  assert.equal(b.leaving, 1);
  assert.equal(s.priority, null);
});

test('Kaçan müşteri seçimi temizlenir', () => {
  const s = shift();
  advance(s, 12);
  s.prioritize(s.waiting()[0].id);
  advance(s, 340);
  assert.equal(s.priority, null);
});

test('Üçlü seri pişirmeyi hızlandırır, yanma süresini hızlandırmaz', () => {
  const s = shift();
  for (let i = 0; i < 3; i++) { advance(s, 16); deliver(s); }
  assert.equal(s.rushLeft, COOK.rushSeconds);
  assert.ok(s.tapCooker('simit', 0));
  advance(s, 21);
  assert.equal(s.cookers[0].slots[0].state, 'done');
  advance(s, 52);
  assert.equal(s.cookers[0].slots[0].state, 'done');
  advance(s, 30);
  assert.equal(s.rushLeft, 0);
  assert.equal(s.combo, 0);
});

test('Günün hedefi yalnızca bir kez ödüllenir ve eski kayıtlarla uyumludur', () => {
  const g = new Game(newState());
  const res = { value: 10, maxValue: 10, stars: 2, served: 7, lost: 1, bestCombo: 3 };
  assert.equal(goalProgress(1,res).met,true);
  assert.equal(goalProgress(2,res).met,true);
  assert.equal(goalProgress(3,res).met,false);
  const first = g.finishShift(0,1,res);
  assert.equal(first.gems,3);
  const copy = new Game(migrate(JSON.parse(JSON.stringify(g.s))));
  assert.equal(copy.finishShift(0,1,res).gems,0);
  assert.equal(copy.cookProgress(0).medals,1);
  assert.equal(copy.finishShift(0,2,{...res,stars:0}).medal,false);
  assert.equal(copy.finishShift(0,2,res).medal,true);
  assert.equal(copy.cookProgress(0).medals,3);
});

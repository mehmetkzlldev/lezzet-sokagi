import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Shift, COOK, NO_UPGRADES } from '../src/game/cook.ts';
import { KITCHENS, COOK_DAYS } from '../src/game/kitchens.ts';

// Tek seferde bir hamle. Hazır siparişler ve içecekler önce gelir.
// Oyuncu gibi yalnızca dokunma işlemleri kullanılır.
function act(s: Shift) {
  const items = s.waiting().flatMap(c => c.items.filter(it => !it.done));
  for (const item of items) {
    if (item.kind === 'drink') {
      const slot = s.drinks.find(d => d.def.id === item.id)!.slots.findIndex(x => x.ready);
      if (slot >= 0) return s.tapDrink(item.id, slot);
    } else {
      const plate = s.plates.findIndex(p => s.plateDish(p)?.id === item.id);
      if (plate >= 0) return s.tapPlate(plate);
    }
  }
  for (const ck of s.cookers) {
    const burnt = ck.slots.findIndex(x => x.state === 'burnt');
    if (burnt >= 0) return s.tapCooker(ck.def.id, burnt);
  }
  for (const item of items) {
    if (item.kind !== 'dish') continue;
    const d = s.dish(item.id)!;
    const p = s.plates.find(p => p.base === d.base && p.toppings.every(t => d.toppings.includes(t)));
    const id = p ? d.toppings.find(t => !p.toppings.includes(t)) : d.base;
    if (!id) continue;
    const ck = s.cookers.find(c => c.def.id === id);
    if (!ck) return p ? s.tapTopping(id) : s.tapBase(id);
    const done = ck.slots.findIndex(x => x.state === 'done');
    if (done >= 0) return s.tapCooker(id, done);
    const empty = ck.slots.findIndex(x => x.state === 'empty');
    if (empty >= 0 && !ck.slots.some(x => x.state === 'cooking')) return s.tapCooker(id, empty);
    return;
  }
}

test('Tüm mutfaklarda her gün yalnızca oyuncu hamleleriyle tamamlanabiliyor', () => {
  for (const kitchen of KITCHENS) {
    for (let day = 1; day <= COOK_DAYS; day++) {
      let seed = 241 + day;
      const tier = Math.floor((day - 1) * COOK.maxUpgrade / (COOK_DAYS - 1));
      const s = new Shift(kitchen, day, { ...NO_UPGRADES, speed:tier, patience:tier }, () => (seed = seed * 16807 % 2147483647) / 2147483647);
      for (let frame = 0; frame < 6000 && !s.ended; frame++) {
        s.tick(.1);
        if (frame % 3 === 0) act(s);
      }
      assert.ok(s.ended && s.result().stars >= 1, kitchen.shop + ' / ' + day);
      assert.equal(s.served + s.lost, s.level.customers);
    }
  }
});

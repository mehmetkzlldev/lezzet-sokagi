import { icon } from '../src/ui/icons.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { KITCHENS } from '../src/game/kitchens.ts';
import { sprites, portrait, portraitCount } from '../src/ui/atlas.ts';
import { dishArt } from '../src/ui/food-icons.ts';

test('Her mutfağın tezgâhı, cihazları, yiyecekleri ve içecekleri için görsel var', () => {
  for (const kitchen of KITCHENS) {
    const ids = [kitchen.shop, ...kitchen.drinks.map(d => d.id)];
    for (const station of [...kitchen.bases, ...kitchen.toppings]) {
      ids.push(station.id);
      if (station.cook) ids.push(station.cook.applianceIcon);
    }
    for (const id of ids) assert.ok(sprites.has(id), kitchen.shop + ' / ' + id);
    for (const dish of kitchen.dishes) {
      const html = dishArt(dish.base, dish.toppings);
      assert.ok(html.includes(sprites.get(dish.base)!), dish.id);
      for (const id of dish.toppings) {
        assert.notEqual(dishArt(dish.base, [id]), dishArt(dish.base, []), dish.id + ' / ' + id);
      }
    }
  }
});

test('Her müşterinin dört ifadesi ayrı hücrelerde', () => {
  const cells = new Set<string>();
  for (let person = 0; person < portraitCount; person++) {
    for (const mood of [0, 1, 2, 3] as const) cells.add(portrait(person, mood));
  }
  assert.equal(cells.size, portraitCount * 4);
});

test('Üst bilgi, menü ve yönlendirme ikonları boş kalmaz', () => {
  for (const id of ['gear', 'camera', 'coin', 'gem', 'star', 'shop', 'street', 'ledger', 'tasks', 'move', 'mascot', 'ferry']) {
    assert.ok(icon(id), id);
  }
});

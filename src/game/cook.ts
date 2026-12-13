// Pişirme oyunu (mesai): müşteriler sipariş verir, oyuncu pişirir, tabağı hazırlar ve teslim eder.
// Saf mantık: DOM ya da three.js bilmez. Tasarım: design/gdd/cooking.md
import { COOK_DAYS, type KitchenDef, type StationDef, type DishDef, type DrinkDef } from './kitchens.ts';

/** Oyunun ayar düğmeleri (denge) */
export const COOK = {
  /** Yemeğin değeri: 1 + malzeme başına bu kadar */
  toppingValue: 0.4,
  drinkValue: 0.6,
  /** Hiç bekletmeden servis edilen müşterinin bahşişi (sipariş değerinin oranı) */
  tipMax: 0.3,
  /** Art arda memnun müşteri: bu süre içinde gelirse kombo artar (sn) */
  comboWindow: 10,
  rushSeconds: 8,
  rushEvery: 3,
  comboStep: 0.1,
  comboMax: 5,
  /** Pişen yiyecek bu süre sonra yanar (pişme süresinin katı) */
  burnFactor: 2.2,
  /** Yıldız eşikleri: tüm siparişlerin bahşişsiz değerine oran */
  stars: [0.5, 0.8, 1.0],
  /** Siparişteki her malzeme için ek sabır ve sonraki müşteriye kadar ek süre (sn):
   *  çok malzemeli yemekler daha çok dokunuş ister */
  patiencePerTopping: 1.6,
  intervalPerTopping: 0.55,
  /** Müşteri ayrılırken yerinde kalma süresi (sn) */
  leaveTime: 0.9,
  /** Geliştirme başına etkiler */
  upSpeed: 0.15,
  upPatience: 0.12,
  upPrice: 0.15,
  maxUpgrade: 3,
  /** Bir değer puanının parası: dükkânın o anki fiyatının bu kadar katı */
  payMult: 8,
  /** Geliştirme maliyeti: dükkânın açılış maliyeti × çarpan × büyüme^kademe */
  upCost: { speed: 40, slots: 120, plates: 80, patience: 30, price: 60 },
  upGrowth: 6,
} as const;

export type SlotState = 'empty' | 'cooking' | 'done' | 'burnt';
export interface CookSlot { state: SlotState; t: number }
export interface Plate { base: string | null; toppings: string[] }
export interface DrinkSlot { t: number; ready: boolean }
export interface OrderItem { kind: 'dish' | 'drink'; id: string; done: boolean }
export interface Customer {
  id: number;
  spot: number;
  /** Görünüm tohumu (arayüz yüzü buna göre çizer) */
  look: number;
  items: OrderItem[];
  patience: number;
  max: number;
  /** 0 bekliyor, 1 memnun ayrılıyor, 2 kızgın ayrılıyor */
  leaving: 0 | 1 | 2;
  leaveT: number;
}

/** Mutfak geliştirmeleri (0..COOK.maxUpgrade) */
export interface CookUpgrades { speed: number; slots: number; plates: number; patience: number; price: number }
export const NO_UPGRADES: CookUpgrades = { speed: 0, slots: 0, plates: 0, patience: 0, price: 0 };

export interface LevelDef {
  day: number;
  customers: number;
  /** İki müşteri arası süre (sn) */
  interval: number;
  patience: number;
  maxItems: number;
  spots: number;
}

/** Günün zorluğu: müşteri sayısı artar, aralık ve sabır azalır */
export function levelDef(day: number): LevelDef {
  const d = Math.min(COOK_DAYS, Math.max(1, Math.floor(day)));
  return {
    day: d,
    customers: 6 + d * 2,
    interval: Math.max(3.2, 8.5 - d * 0.55),
    patience: Math.max(17, 30 - d * 1.2),
    maxItems: d <= 1 ? 1 : d <= 4 ? 2 : 3,
    spots: d <= 2 ? 3 : 4,
  };
}

export type CookEvent =
  | { type: 'arrive'; customer: number }
  | { type: 'cooked'; station: string; slot: number }
  | { type: 'burnt'; station: string; slot: number }
  | { type: 'deliver'; customer: number; item: number }
  | { type: 'paid'; customer: number; value: number; tip: number; combo: number }
  | { type: 'left'; customer: number }
  | { type: 'fail'; why: 'noplate' | 'nomatch' | 'notopping' }
  | { type: 'end' };

export interface CookResult {
  /** Kazanılan değer (bahşiş ve kombo dahil); paraya çevrimi Game yapar */
  value: number;
  /** Tüm siparişlerin bahşişsiz değeri */
  maxValue: number;
  stars: number;
  served: number;
  lost: number;
  bestCombo: number;
}

interface Cooker { def: StationDef; kind: 'base' | 'topping'; slots: CookSlot[]; time: number; burn: number }

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Her üçüncü gün farklı bir beceri öne çıkar. */
export function shiftGoal(day: number) {
  if (day % 3 === 1) return { type: 'serve', target: Math.ceil(levelDef(day).customers * .85) } as const;
  if (day % 3 === 2) return { type: 'combo', target: day < 5 ? 3 : 4 } as const;
  return { type: 'stars', target: 3 } as const;
}

export function goalProgress(day: number, result: CookResult) {
  const goal = shiftGoal(day);
  const count = goal.type === 'serve' ? result.served : goal.type === 'combo' ? result.bestCombo : result.stars;
  return { ...goal, count, met: count >= goal.target && result.stars > 0 };
}

export class Shift {
  readonly kitchen: KitchenDef;
  readonly level: LevelDef;
  readonly up: CookUpgrades;
  /** Bugün menüde olan yemek ve içecekler */
  readonly dishes: DishDef[];
  readonly drinkDefs: DrinkDef[];
  readonly cookers: Cooker[] = [];
  readonly plates: Plate[] = [];
  readonly drinks: { def: DrinkDef; slots: DrinkSlot[]; time: number }[] = [];
  /** Tezgâhtaki müşteriler (yer numarasına göre; boş yer null) */
  readonly spots: (Customer | null)[];
  events: CookEvent[] = [];
  value = 0;
  served = 0;
  lost = 0;
  combo = 0;
  bestCombo = 0;
  ended = false;
  time = 0;
  /** Sıradaki müşterilerin önceden üretilmiş siparişleri */
  private queue: OrderItem[][] = [];
  private maxValue = 0;
  private arriveT = 1;
  private comboT = 0;
  private chain = 0;
  rushLeft = 0;
  priority: number | null = null;

  get comboFraction() { return Math.max(0, this.comboT / COOK.comboWindow); }

  /** Siparişe dokunmak hem hazırlama hem teslim sırasını değiştirir. */
  prioritize(id: number) {
    if (!this.spots.some(c => c?.id === id && !c.leaving)) return;
    this.priority = this.priority === id ? null : id;
  }
  private nextId = 1;
  private rnd: () => number;

  constructor(kitchen: KitchenDef, day: number, up: CookUpgrades = NO_UPGRADES, rnd: () => number = Math.random) {
    this.kitchen = kitchen;
    this.level = levelDef(day);
    this.up = up;
    this.rnd = rnd;
    this.dishes = kitchen.dishes.filter((d) => d.unlock <= this.level.day);
    this.drinkDefs = kitchen.drinks.filter((d) => d.unlock <= this.level.day);
    const speed = 1 + COOK.upSpeed * up.speed;
    const used = new Set<string>();
    for (const d of this.dishes) { used.add(d.base); d.toppings.forEach((x) => used.add(x)); }
    const addCooker = (def: StationDef, kind: 'base' | 'topping') => {
      if (!def.cook || !used.has(def.id)) return;
      const time = def.cook.time / speed;
      this.cookers.push({ def, kind, time, burn: def.cook.time * COOK.burnFactor, slots: Array.from({ length: def.cook.slots + up.slots }, () => ({ state: 'empty' as SlotState, t: 0 })) });
    };
    kitchen.bases.forEach((b) => addCooker(b, 'base'));
    kitchen.toppings.forEach((b) => addCooker(b, 'topping'));
    for (let i = 0; i < kitchen.plates + up.plates; i++) this.plates.push({ base: null, toppings: [] });
    for (const d of this.drinkDefs) this.drinks.push({ def: d, time: d.time / speed, slots: Array.from({ length: d.slots }, () => ({ t: 0, ready: false })) });
    this.spots = Array.from({ length: this.level.spots }, () => null);
    // siparişler baştan üretilir: yıldız eşikleri bunlara göre belirlenir
    for (let c = 0; c < this.level.customers; c++) {
      const count = 1 + Math.floor(this.rnd() * this.level.maxItems);
      const items: OrderItem[] = [];
      for (let k = 0; k < count; k++) {
        const wantDrink = this.drinkDefs.length > 0 && (k > 0 ? this.rnd() < 0.5 : this.rnd() < 0.15);
        if (wantDrink) items.push({ kind: 'drink', id: this.drinkDefs[Math.floor(this.rnd() * this.drinkDefs.length)].id, done: false });
        else items.push({ kind: 'dish', id: this.dishes[Math.floor(this.rnd() * this.dishes.length)].id, done: false });
      }
      this.queue.push(items);
      this.maxValue += items.reduce((a, it) => a + this.itemValue(it), 0);
    }
  }

  /** Bugün kullanılan anında hazır temeller */
  instantBases(): StationDef[] {
    return this.kitchen.bases.filter((b) => !b.cook && this.dishes.some((d) => d.base === b.id));
  }

  /** Bugün kullanılan anında hazır malzemeler */
  instantToppings(): StationDef[] {
    return this.kitchen.toppings.filter((b) => !b.cook && this.dishes.some((d) => d.toppings.includes(b.id)));
  }

  itemValue(it: OrderItem): number {
    if (it.kind === 'drink') return COOK.drinkValue;
    const d = this.kitchen.dishes.find((x) => x.id === it.id);
    return 1 + COOK.toppingValue * (d ? d.toppings.length : 0);
  }

  dish(id: string): DishDef | undefined {
    return this.kitchen.dishes.find((x) => x.id === id);
  }

  /** Kalan müşteri (gelecek + tezgâhtaki) */
  remaining(): number {
    return this.queue.length + this.spots.filter((c) => c && !c.leaving).length;
  }

  starsFor(value: number): number {
    let s = 0;
    for (const th of COOK.stars) if (value >= this.maxValue * th - 1e-9) s++;
    return s;
  }

  result(): CookResult {
    return { value: this.value, maxValue: this.maxValue, stars: this.starsFor(this.value), served: this.served, lost: this.lost, bestCombo: this.bestCombo };
  }

  private emit(e: CookEvent) {
    this.events.push(e);
  }

  /** Bekleyen müşteriler, geliş sırasına göre */
  waiting(): Customer[] {
    return (this.spots.filter((c) => c && !c.leaving) as Customer[]).sort((a, b) => Number(b.id === this.priority) - Number(a.id === this.priority) || a.id - b.id);
  }

  tick(dt: number) {
    if (this.ended) return;
    this.time += dt;
    const prep = dt + Math.min(this.rushLeft, dt);
    this.rushLeft = Math.max(0, this.rushLeft - dt);
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) this.combo = this.chain = 0;
    }
    // pişiriciler
    for (const ck of this.cookers) {
      ck.slots.forEach((s, i) => {
        if (s.state === 'cooking') {
          s.t += prep;
          if (s.t >= ck.time) { s.state = 'done'; s.t = 0; this.emit({ type: 'cooked', station: ck.def.id, slot: i }); }
        } else if (s.state === 'done') {
          s.t += dt;
          if (s.t >= ck.burn) { s.state = 'burnt'; s.t = 0; this.emit({ type: 'burnt', station: ck.def.id, slot: i }); }
        }
      });
    }
    // içecekler kendiliğinden dolar
    for (const d of this.drinks) for (const s of d.slots) {
      if (s.ready) continue;
      s.t += prep;
      if (s.t >= d.time) { s.ready = true; s.t = 0; }
    }
    // müşteriler
    const patienceMult = 1 + COOK.upPatience * this.up.patience;
    this.spots.forEach((c, i) => {
      if (!c) return;
      if (c.leaving) {
        c.leaveT -= dt;
        if (c.leaveT <= 0) this.spots[i] = null;
        return;
      }
      c.patience -= dt;
      if (c.patience <= 0) {
        c.leaving = 2;
        c.leaveT = COOK.leaveTime;
        this.lost++;
        this.combo = this.chain = this.comboT = 0;
        if (this.priority === c.id) this.priority = null;
        this.emit({ type: 'left', customer: c.id });
      }
    });
    this.arriveT -= dt;
    if (this.queue.length && this.arriveT <= 0) {
      const free = this.spots.findIndex((c) => c === null);
      if (free >= 0) {
        const items = this.queue.shift()!;
        const tops = items.reduce((a, it) => a + (it.kind === 'dish' ? this.dish(it.id)?.toppings.length ?? 0 : 0), 0);
        const max = (this.level.patience * (1 + 0.25 * (items.length - 1)) + COOK.patiencePerTopping * tops) * patienceMult;
        const c: Customer = { id: this.nextId++, spot: free, look: Math.floor(this.rnd() * 1e6), items, patience: max, max, leaving: 0, leaveT: 0 };
        this.spots[free] = c;
        this.arriveT = this.level.interval + COOK.intervalPerTopping * tops;
        this.emit({ type: 'arrive', customer: c.id });
      }
    }
    if (!this.queue.length && this.spots.every((c) => c === null)) {
      this.ended = true;
      this.emit({ type: 'end' });
    }
  }

  // ---- Oyuncu eylemleri ----

  /** Pişiriciye dokunma: boşsa pişirmeye başlar, pişmişse alır, yanmışsa atar */
  tapCooker(stationId: string, slot: number): boolean {
    const ck = this.cookers.find((c) => c.def.id === stationId);
    const s = ck?.slots[slot];
    if (!ck || !s) return false;
    if (s.state === 'empty') { s.state = 'cooking'; s.t = 0; return true; }
    if (s.state === 'burnt') { s.state = 'empty'; s.t = 0; return true; }
    if (s.state !== 'done') return false;
    const ok = ck.kind === 'base' ? this.placeBase(ck.def.id) : this.addTopping(ck.def.id);
    if (ok) { s.state = 'empty'; s.t = 0; }
    return ok;
  }

  /** Anında hazır temel (ekmek, külah…) boş bir tabağa konur */
  tapBase(id: string): boolean {
    const def = this.kitchen.bases.find((b) => b.id === id);
    if (!def || def.cook) return false;
    return this.placeBase(id);
  }

  /** Anında hazır malzeme uygun tabağa eklenir */
  tapTopping(id: string): boolean {
    const def = this.kitchen.toppings.find((b) => b.id === id);
    if (!def || def.cook) return false;
    return this.addTopping(id);
  }

  private placeBase(id: string): boolean {
    const p = this.plates.find((x) => x.base === null);
    if (!p) { this.emit({ type: 'fail', why: 'noplate' }); return false; }
    p.base = id;
    p.toppings = [];
    return true;
  }

  /** Malzeme, önce bekleyen bir siparişe götüren tabağa, yoksa menüdeki bir yemeğe götüren tabağa eklenir */
  private addTopping(id: string): boolean {
    const fits = (p: Plate, d: DishDef) => d.base === p.base && d.toppings.includes(id) && p.toppings.every((x) => d.toppings.includes(x));
    const cand = this.plates.filter((p) => p.base !== null && !p.toppings.includes(id));
    const wanted = this.waiting().flatMap((c) => c.items.filter((it) => !it.done && it.kind === 'dish').map((it) => this.dish(it.id)!));
    const p = wanted.map(d => cand.find(pl => fits(pl, d))).find(Boolean)
      ?? cand.find(pl => this.dishes.some(d => fits(pl, d)));
    if (!p) { this.emit({ type: 'fail', why: 'notopping' }); return false; }
    p.toppings.push(id);
    return true;
  }

  /** Tabağın karşılık geldiği yemek (menüde yoksa undefined) */
  plateDish(p: Plate): DishDef | undefined {
    if (!p.base) return undefined;
    return this.dishes.find((d) => d.base === p.base && sameSet(d.toppings, p.toppings));
  }

  /** Hazır tabağı, onu isteyen ilk müşteriye verir */
  tapPlate(i: number): boolean {
    const p = this.plates[i];
    const d = p && this.plateDish(p);
    if (!p || !d) { if (p?.base) this.emit({ type: 'fail', why: 'nomatch' }); return false; }
    if (!this.deliver('dish', d.id)) { this.emit({ type: 'fail', why: 'nomatch' }); return false; }
    p.base = null;
    p.toppings = [];
    return true;
  }

  /** Yanlış hazırlanan tabağı çöpe atar */
  trashPlate(i: number): boolean {
    const p = this.plates[i];
    if (!p || !p.base) return false;
    p.base = null;
    p.toppings = [];
    return true;
  }

  /** Dolu bardağı, onu isteyen ilk müşteriye verir */
  tapDrink(id: string, slot: number): boolean {
    const d = this.drinks.find((x) => x.def.id === id);
    const s = d?.slots[slot];
    if (!d || !s || !s.ready) return false;
    if (!this.deliver('drink', id)) { this.emit({ type: 'fail', why: 'nomatch' }); return false; }
    s.ready = false;
    s.t = 0;
    return true;
  }

  private deliver(kind: 'dish' | 'drink', id: string): boolean {
    for (const c of this.waiting()) {
      const k = c.items.findIndex((it) => !it.done && it.kind === kind && it.id === id);
      if (k < 0) continue;
      const it = c.items[k];
      it.done = true;
      this.value += this.itemValue(it);
      this.emit({ type: 'deliver', customer: c.id, item: k });
      if (c.items.every((x) => x.done)) this.pay(c);
      return true;
    }
    return false;
  }

  /** Siparişi tamamlanan müşteri öder: sabrına göre bahşiş, art arda memnun müşteriye kombo */
  private pay(c: Customer) {
    const total = c.items.reduce((a, it) => a + this.itemValue(it), 0);
    this.combo = this.comboT > 0 ? Math.min(COOK.comboMax, this.combo + 1) : 1;
    this.comboT = COOK.comboWindow;
    if (++this.chain % COOK.rushEvery === 0) this.rushLeft = COOK.rushSeconds;
    if (this.priority === c.id) this.priority = null;
    // Boş tezgâhta yeni müşteriyi beklerken seri bozulmasın.
    if (!this.waiting().some(other => other.id !== c.id)) this.arriveT = Math.min(this.arriveT, 1.4);
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const tip = total * COOK.tipMax * Math.max(0, c.patience / c.max) + total * COOK.comboStep * (this.combo - 1);
    this.value += tip;
    this.served++;
    c.leaving = 1;
    c.leaveT = COOK.leaveTime;
    this.emit({ type: 'paid', customer: c.id, value: total, tip, combo: this.combo });
  }
}

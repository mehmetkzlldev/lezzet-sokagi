// Saf ekonomi formülleri. Hem oyunda hem denge betiğinde kullanılır.
import {
  SHOPS, DECOR, UPGRADES, EVENTS, MILESTONES, STAFF_GROWTH, MAX_STAFF,
  REGISTER_SECONDS, STAR_BONUS, BASE_OFFLINE_HOURS, MAX_MASTERY, MASTERY_SPEED, MASTERY_PRICE, RECIPE_DEMAND, recipeCount, PRICE_TIERS, SATISFACTION,
  type SeasonDef,
} from './data.ts';
import type { GameState, Weather } from './state.ts';

export interface Mods {
  income: number[];
  speed: number[];
  demand: number[];
  register: number;
  offlineHours: number;
  tap: number;
  pop: number; // süslerden gelen popülerlik
  night: number; // gece talebi bonusu
  stars: number;
}

export function computeMods(s: GameState): Mods {
  const n = SHOPS.length;
  const m: Mods = {
    income: Array(n).fill(1), speed: Array(n).fill(1), demand: Array(n).fill(1),
    register: 1, offlineHours: BASE_OFFLINE_HOURS, tap: 1, pop: 1, night: 0,
    stars: 1 + s.stars * STAR_BONUS,
  };
  const owned = new Set(s.upgrades);
  for (const u of UPGRADES) {
    if (!owned.has(u.id)) continue;
    const e = u.effect;
    const apply = (arr: number[], shop: number, mult: number) => {
      if (shop < 0) for (let i = 0; i < n; i++) arr[i] *= mult;
      else arr[shop] *= mult;
    };
    if (e.kind === 'income') apply(m.income, e.shop, e.mult);
    else if (e.kind === 'speed') apply(m.speed, e.shop, e.mult);
    else if (e.kind === 'demand') apply(m.demand, e.shop, e.mult);
    else if (e.kind === 'register') m.register *= e.mult;
    else if (e.kind === 'offline') m.offlineHours += e.hours;
    else if (e.kind === 'tap') m.tap *= e.mult;
  }
  DECOR.forEach((d, i) => {
    if (!s.decor[i]) return;
    m.pop *= 1 + d.demand;
    if (d.nightBonus) m.night += d.nightBonus;
  });
  return m;
}

export function milestoneCount(level: number): number {
  let c = 0;
  for (const ms of MILESTONES) if (level >= ms) c++;
  if (level >= 1000) c += Math.floor((level - 1000) / 100);
  return c;
}

export function nextMilestone(level: number): number {
  for (const ms of MILESTONES) if (level < ms) return ms;
  return Math.floor(level / 100) * 100 + 100;
}

/** L seviyesinden n seviye almanın maliyeti */
export function levelCost(i: number, level: number, n: number): number {
  const d = SHOPS[i];
  const g = d.growth;
  return (d.cost * Math.pow(g, level) * (Math.pow(g, n) - 1)) / (g - 1);
}

export function maxAffordable(i: number, level: number, money: number): number {
  const d = SHOPS[i];
  const g = d.growth;
  const first = d.cost * Math.pow(g, level);
  if (money < first) return 0;
  const n = Math.floor(Math.log((money * (g - 1)) / first + 1) / Math.log(g));
  return Math.max(0, n);
}

export function staffCost(i: number, staff: number): number {
  if (staff >= MAX_STAFF) return Infinity;
  return SHOPS[i].staffCost * Math.pow(STAFF_GROWTH, staff - 1);
}

/** Dükkânın fiyat politikası (eksik/bozuk değer normal sayılır) */
function tierOf(sh: { tier?: number }) {
  return PRICE_TIERS[sh.tier ?? 1] ?? PRICE_TIERS[1];
}

/** Memnuniyetin talep çarpanı (0 → ×0,85, 100 → ×1,15) */
export function satisfactionMult(sat: number | undefined): number {
  const v = Math.min(100, Math.max(0, sat ?? SATISFACTION.start));
  return SATISFACTION.demandMin + SATISFACTION.demandRange * (v / 100);
}

/** Usta eğitiminin bir sonraki kademesinin maliyeti */
export function masteryCost(i: number, mastery: number): number {
  if (mastery >= MAX_MASTERY) return Infinity;
  return SHOPS[i].cost * 400 * Math.pow(6, mastery);
}

/** Gün eğrisi: dayT 0..1 (0 = 06:00). Ortalaması 1'dir. */
export function curveAt(curve: readonly number[], dayT: number): number {
  const mean = (curve[0] + curve[1] + curve[2] + curve[3]) / 4;
  const x = (((dayT - 0.125) % 1) + 1) % 1 * 4; // merkezler 0.125, 0.375, ...
  const a = Math.floor(x) % 4;
  const b = (a + 1) % 4;
  const f = x - Math.floor(x);
  const k = (1 - Math.cos(f * Math.PI)) / 2;
  return (curve[a] * (1 - k) + curve[b] * k) / mean;
}

/** Gece yoğunluğu 0..1 */
export function nightAmount(dayT: number): number {
  const h = (6 + dayT * 24) % 24;
  if (h >= 21 || h < 5) return 1;
  if (h >= 18) return (h - 18) / 3;
  if (h < 7) return 1 - (h - 5) / 2;
  return 0;
}

export function clockText(dayT: number): string {
  const total = ((6 + dayT * 24) % 24) * 60;
  const h = Math.floor(total / 60);
  const m = Math.floor(total % 60 / 10) * 10;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export interface ShopRate {
  owned: boolean;
  demand: number;
  capacity: number;
  served: number;
  price: number;
  income: number;
  bottleneck: 'staff' | 'demand' | 'none';
}

export interface RateCtx {
  dayT: number;
  weather: Weather;
  eventMult: number;
  boost: boolean;
  /** Günün Lezzeti dükkânı */
  special?: number;
  /** Çevrimdışı/ortalama hesap: gün, hava ve etkinlik yok sayılır */
  average?: boolean;
  /** Süren mevsim etkinliği */
  season?: SeasonDef | null;
}

export function ctxFromState(s: GameState, season: SeasonDef | null = null): RateCtx {
  const ev = s.event ? EVENTS.find((e) => e.id === s.event) : undefined;
  return { dayT: s.dayT, weather: s.weather, eventMult: ev ? ev.demandMult : 1, boost: s.boostT > 0, special: s.special, season };
}

export function computeRates(s: GameState, mods: Mods, ctx: RateCtx): ShopRate[] {
  return SHOPS.map((d, i) => {
    const sh = s.shops[i];
    if (sh.level <= 0) {
      return { owned: false, demand: 0, capacity: 0, served: 0, price: 0, income: 0, bottleneck: 'none' as const };
    }
    const ms = milestoneCount(sh.level);
    const isSpecial = !ctx.average && ctx.special === i;
    const mastery = sh.mastery || 0;
    const price = d.price * sh.level * Math.pow(2, ms) * mods.income[i] * mods.stars * (ctx.boost ? 2 : 1) * (isSpecial ? SPECIAL_PRICE : 1)
      * (1 + MASTERY_PRICE * mastery) * tierOf(sh).price;
    const capacity = (sh.staff / d.prep) * mods.speed[i] * (1 + MASTERY_SPEED * mastery);
    let demand = d.demand * mods.pop * mods.demand[i] * (1 + 0.1 * ms) * (1 + RECIPE_DEMAND * Math.max(0, recipeCount(sh.level) - 1))
      * tierOf(sh).demand * satisfactionMult(sh.sat);
    const night = mods.night + (ctx.season ? ctx.season.night : 0);
    if (ctx.season) demand *= ctx.season.demand * (ctx.season.shops[d.id] ?? 1);
    if (!ctx.average) {
      demand *= curveAt(d.curve, ctx.dayT);
      demand *= ctx.weather === 'rain' ? d.rain : ctx.weather === 'snow' ? d.snow : ctx.weather === 'sun' ? d.sun : 1;
      demand *= ctx.eventMult;
      if (isSpecial) demand *= SPECIAL_DEMAND;
      demand *= 1 + night * nightAmount(ctx.dayT);
    } else {
      demand *= 1 + night * 0.4;
    }
    const served = Math.min(demand, capacity);
    const bottleneck = capacity < demand * 0.98 ? 'staff' : 'demand';
    return { owned: true, demand, capacity, served, price, income: served * price, bottleneck };
  });
}

export function registerCap(rate: ShopRate, mods: Mods): number {
  return Math.max(10, rate.income * REGISTER_SECONDS * mods.register);
}

/** Günün Lezzeti çarpanları */
export const SPECIAL_PRICE = 1.5;
export const SPECIAL_DEMAND = 1.25;

/** Yıldız başına kalıcı kazanç artışı (arayüz gösterimi için) */
export const STAR_STEP = STAR_BONUS;

export const PRESTIGE_DIV = 1.6e10;

/** Bu turda kazanılan paraya göre toplam yıldız hakkı */
export function starsFor(runEarned: number): number {
  return Math.floor(Math.sqrt(runEarned / PRESTIGE_DIV) * 10);
}

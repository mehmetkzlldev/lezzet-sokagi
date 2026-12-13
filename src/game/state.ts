import { SHOPS, DECOR, TASK_POOL, UPGRADES, ACHIEVEMENTS, CAT_NAMES, ORDER_KINDS, MAX_STAFF, MAX_MASTERY, SEASONS, SEASON_GOALS, SATISFACTION, type EventId, type Lang, type PriceTier } from './data.ts';

import { KITCHENS, COOK_DAYS } from './kitchens.ts';
import { COOK, type CookUpgrades } from './cook.ts';

export const SAVE_VERSION = 1;

export interface ShopState {
  level: number; // 0 = kapalı
  staff: number;
  manager: boolean;
  register: number;
  /** Usta eğitimi kademesi (0..MAX_MASTERY) */
  mastery: number;
  /** Fiyat politikası: 0 ucuz, 1 normal, 2 pahalı */
  tier: PriceTier;
  /** Müşteri memnuniyeti 0..100 */
  sat: number;
}

export type Weather = 'sun' | 'cloud' | 'rain' | 'snow';

export interface TaskState {
  id: string;
  progress: number;
  claimed: boolean;
}

export interface OrderState {
  shop: number;
  kind: number;
  target: number;
  progress: number;
  timeLeft: number;
  total: number;
  gems: number;
}

export interface GameState {
  v: number;
  order: OrderState | null;
  nextOrderT: number;
  catsMet: number[];
  login: { last: string; streak: number; claimed: boolean };
  /** Süren mevsim etkinliğindeki ilerleme (key: etkinlik-yıl) */
  seasonRun: { key: string; served: number; claimed: number };
  /** Kazanılan mevsim rozetleri (mevsim kimlikleri) */
  badges: string[];
  /** Mutfak ilerlemesi: dükkân kimliği → geçilen gün sayısı ve gün başına yıldız */
  cook: Record<string, { day: number; stars: number[]; medals?: number }>;
  /** Mutfak geliştirmeleri: dükkân kimliği → kademeler */
  cookUp: Record<string, CookUpgrades>;
  money: number;
  runEarned: number;
  totalEarned: number;
  stars: number;
  prestiges: number;
  gems: number;
  shops: ShopState[];
  decor: boolean[];
  upgrades: string[];
  dayT: number; // 0..1
  /** Günün Lezzeti: o gün kazancı artan dükkân (-1 = yok) */
  special: number;
  weather: Weather;
  weatherT: number; // kalan sn
  event: EventId | null;
  eventT: number;
  nextEventT: number;
  boostT: number; // kalan Bereket süresi
  boostCd: number; // kalan bekleme
  lastSave: number;
  tasks: { day: string; list: TaskState[]; bonusClaimed: boolean };
  ach: string[];
  stats: {
    served: number;
    levels: number;
    staff: number;
    collects: number;
    catPets: number;
    critics: number;
    specials: number;
    playTime: number;
    orders: number;
    trainings: number;
    /** Tamamlanan mesai */
    shifts: number;
    /** Elle servis edilen müşteri */
    handServed: number;
    /** Beklemekten sıkılıp giden müşteri */
    lost: number;
    bestCombo: number;
  };
  settings: { sound: boolean; music: boolean; haptics: boolean; notify: boolean; fx: boolean; lang: 'auto' | Lang; quality: 'auto' | 'high' | 'low' };
  tutorial: number; // 99 = bitti
  created: number;
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayKey(d);
}

/** Güne göre belirli (deterministik) 3 görev seç */
export function pickTasks(day: string): TaskState[] {
  let h = 2166136261;
  for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const pool = [...TASK_POOL];
  const out: TaskState[] = [];
  const kinds = new Set<string>();
  while (out.length < 3 && pool.length) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
    const idx = h % pool.length;
    const t = pool.splice(idx, 1)[0];
    if (kinds.has(t.kind)) continue;
    kinds.add(t.kind);
    out.push({ id: t.id, progress: 0, claimed: false });
  }
  return out;
}

export function newShops(): ShopState[] {
  return SHOPS.map((_, i) => ({ level: i === 0 ? 1 : 0, staff: 1, manager: false, register: 0, mastery: 0, tier: 1 as PriceTier, sat: SATISFACTION.start }));
}

export function newState(): GameState {
  const day = todayKey();
  return {
    v: SAVE_VERSION,
    order: null,
    nextOrderT: 150,
    catsMet: [],
    login: { last: '', streak: 0, claimed: true },
    seasonRun: { key: '', served: 0, claimed: 0 },
    badges: [],
    cook: {},
    cookUp: {},
    money: 0,
    runEarned: 0,
    totalEarned: 0,
    stars: 0,
    prestiges: 0,
    gems: 10,
    shops: newShops(),
    decor: DECOR.map(() => false),
    upgrades: [],
    dayT: 0.08,
    special: -1,
    weather: 'sun',
    weatherT: 150,
    event: null,
    eventT: 0,
    nextEventT: 75,
    boostT: 0,
    boostCd: 0,
    lastSave: Date.now(),
    tasks: { day, list: pickTasks(day), bonusClaimed: false },
    ach: [],
    stats: { served: 0, levels: 0, staff: 0, collects: 0, catPets: 0, critics: 0, specials: 0, playTime: 0, orders: 0, trainings: 0, shifts: 0, handServed: 0, lost: 0, bestCombo: 0 },
    settings: { sound: true, music: true, haptics: true, notify: true, fx: true, lang: 'auto', quality: 'auto' },
    tutorial: 0,
    created: Date.now(),
  };
}

const num = (v: unknown, def: number, min = 0, max = Number.MAX_VALUE): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;
const int = (v: unknown, def: number, min = 0, max = Number.MAX_SAFE_INTEGER): number => Math.floor(num(v, def, min, max));
const bool = (v: unknown, def: boolean): boolean => (typeof v === 'boolean' ? v : def);
const oneOf = <T extends string>(v: unknown, opts: readonly T[], def: T): T => (opts.includes(v as T) ? (v as T) : def);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Eski, eksik, bozuk ya da kurcalanmış kayıtları güvenle geçerli bir duruma taşır.
 *  Her alan tek tek doğrulanır; tanınmayan değerler varsayılana döner. */
export function migrate(raw: unknown): GameState {
  const base = newState();
  const r = obj(raw);
  if (!Object.keys(r).length) return base;
  const s = base;
  s.money = num(r.money, 0);
  s.runEarned = num(r.runEarned, 0);
  s.totalEarned = Math.max(num(r.totalEarned, 0), s.runEarned);
  s.stars = int(r.stars, 0);
  s.prestiges = int(r.prestiges, 0);
  s.gems = int(r.gems, base.gems);
  const shops = Array.isArray(r.shops) ? r.shops : [];
  s.shops = SHOPS.map((_, i) => {
    const o = obj(shops[i]);
    const level = Math.max(i === 0 ? 1 : 0, int(o.level, i === 0 ? 1 : 0, 0, 1e6));
    return {
      level, staff: int(o.staff, 1, 1, MAX_STAFF), manager: level > 0 && bool(o.manager, false), register: level > 0 ? num(o.register, 0) : 0,
      mastery: level > 0 ? int(o.mastery, 0, 0, MAX_MASTERY) : 0,
      tier: int(o.tier, 1, 0, 2) as PriceTier,
      sat: num(o.sat, SATISFACTION.start, 0, 100),
    };
  });
  const decor = Array.isArray(r.decor) ? r.decor : [];
  // süsler sırayla alınır: ilk boşluktan sonrası geçersizdir
  let chain = true;
  s.decor = DECOR.map((_, i) => (chain = chain && decor[i] === true));
  const upIds = new Set(UPGRADES.map((u) => u.id));
  // eski kayıtlarda semt dükkânı yoktu: geliştirme kimliklerinde değişiklik yok, yalnızca yeni yuva boş gelir
  s.upgrades = [...new Set((Array.isArray(r.upgrades) ? r.upgrades : []).filter((x): x is string => typeof x === 'string' && upIds.has(x)))];
  const achIds = new Set(ACHIEVEMENTS.map((a) => a.id));
  s.ach = [...new Set((Array.isArray(r.ach) ? r.ach : []).filter((x): x is string => typeof x === 'string' && achIds.has(x)))];
  s.catsMet = [...new Set((Array.isArray(r.catsMet) ? r.catsMet : []).filter((x): x is number => Number.isInteger(x) && x >= 0 && x < CAT_NAMES.length))];
  s.dayT = num(r.dayT, base.dayT, 0, 0.999999);
  s.weather = oneOf(r.weather, ['sun', 'cloud', 'rain', 'snow'] as const, 'sun');
  s.weatherT = num(r.weatherT, base.weatherT, 0, 600);
  const ev = oneOf(r.event, ['match', 'tourists', 'critic', 'generous', 'none'] as const, 'none');
  s.event = ev === 'none' ? null : (ev satisfies EventId);
  s.eventT = s.event ? num(r.eventT, 0, 0, 120) : 0;
  s.nextEventT = num(r.nextEventT, base.nextEventT, 0, 600);
  s.special = Number.isInteger(r.special) && SHOPS[r.special as number] && s.shops[r.special as number].level > 0 ? (r.special as number) : -1;
  s.boostT = num(r.boostT, 0, 0, 86400);
  s.boostCd = num(r.boostCd, 0, 0, 86400);
  s.lastSave = num(r.lastSave, Date.now(), 0, Date.now());
  s.created = num(r.created, Date.now(), 0, Date.now());
  s.tutorial = int(r.tutorial, 0, 0, 99);
  s.nextOrderT = num(r.nextOrderT, base.nextOrderT, 0, 600);
  const o = obj(r.order);
  if (Number.isInteger(o.shop) && SHOPS[o.shop as number] && s.shops[o.shop as number].level > 0) {
    s.order = {
      shop: o.shop as number, kind: int(o.kind, 0, 0, ORDER_KINDS.length - 1), target: num(o.target, 10, 1), progress: num(o.progress, 0),
      timeLeft: num(o.timeLeft, 30, 0, 600), total: num(o.total, 60, 1, 600), gems: int(o.gems, 2, 0, 10),
    };
  } else s.order = null;
  const lg = obj(r.login);
  s.login = { last: typeof lg.last === 'string' ? lg.last.slice(0, 12) : '', streak: int(lg.streak, 0, 0, 100000), claimed: bool(lg.claimed, true) };
  const sr = obj(r.seasonRun);
  s.seasonRun = { key: typeof sr.key === 'string' ? sr.key.slice(0, 20) : '', served: num(sr.served, 0), claimed: int(sr.claimed, 0, 0, SEASON_GOALS.length) };
  const seasonIds = new Set<string>(SEASONS.map((x) => x.id));
  s.badges = [...new Set((Array.isArray(r.badges) ? r.badges : []).filter((x): x is string => typeof x === 'string' && seasonIds.has(x)))];
  const ck = obj(r.cook);
  const cu = obj(r.cookUp);
  s.cook = {};
  s.cookUp = {};
  for (const k of KITCHENS) {
    const c = obj(ck[k.shop]);
    const stars = (Array.isArray(c.stars) ? c.stars : []).slice(0, COOK_DAYS).map((x) => int(x, 0, 0, 3));
    const day = int(c.day, 0, 0, COOK_DAYS);
    const medals = int(c.medals, 0, 0, (1 << COOK_DAYS) - 1) & ((1 << day) - 1);
    if (day > 0 || stars.length) s.cook[k.shop] = { day, stars, ...(medals ? { medals } : {}) };
    const u = obj(cu[k.shop]);
    const up = { speed: int(u.speed, 0, 0, COOK.maxUpgrade), slots: int(u.slots, 0, 0, COOK.maxUpgrade), plates: int(u.plates, 0, 0, COOK.maxUpgrade), patience: int(u.patience, 0, 0, COOK.maxUpgrade), price: int(u.price, 0, 0, COOK.maxUpgrade) };
    if (Object.values(up).some((v) => v > 0)) s.cookUp[k.shop] = up;
  }
  const tk = obj(r.tasks);
  const taskIds = new Set(TASK_POOL.map((t) => t.id));
  const list = (Array.isArray(tk.list) ? tk.list : []).map(obj).filter((t) => typeof t.id === 'string' && taskIds.has(t.id as string)).slice(0, 3)
    .map((t) => ({ id: t.id as string, progress: num(t.progress, 0), claimed: bool(t.claimed, false) }));
  if (typeof tk.day === 'string' && list.length === 3) s.tasks = { day: tk.day.slice(0, 12), list, bonusClaimed: bool(tk.bonusClaimed, false) };
  const st = obj(r.stats);
  for (const k of Object.keys(s.stats) as (keyof GameState['stats'])[]) s.stats[k] = num(st[k], 0);
  const se = obj(r.settings);
  s.settings = {
    sound: bool(se.sound, true), music: bool(se.music, true), haptics: bool(se.haptics, true), notify: bool(se.notify, true), fx: bool(se.fx, true),
    lang: oneOf(se.lang, ['auto', 'tr', 'en'] as const, 'auto'), quality: oneOf(se.quality, ['auto', 'high', 'low'] as const, 'auto'),
  };
  s.v = SAVE_VERSION;
  return s;
}

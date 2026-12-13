// Oyun mantığı: zaman ilerletme, satın almalar, görevler, başarımlar, prestij.
import {
  SHOPS, DECOR, UPGRADES, EVENTS, TASK_POOL, ACHIEVEMENTS, DAY_LENGTH, BOOST_DURATION, BOOST_COOLDOWN,
  MAX_STAFF, MAX_MASTERY, GEM_COSTS, ORDER_KINDS, CAT_NAMES, LOGIN_REWARDS, DISTRICTS, SEASONS, SEASON_GOALS, RECIPE_LEVELS, HAND, RECIPE_PRICE, SATISFACTION, type PriceTier, setDistrictShop, seasonFor, seasonKey, recipeCount,
  type EventId, type TaskKind, type SeasonDef, type SeasonId,
} from './data.ts';
import {
  computeMods, computeRates, ctxFromState, levelCost, maxAffordable, staffCost, masteryCost, registerCap, starsFor,
  type Mods, type ShopRate,
} from './economy.ts';
import { KITCHENS, COOK_DAYS, kitchenFor, type KitchenDef } from './kitchens.ts';
import { COOK, goalProgress, NO_UPGRADES, type CookResult, type CookUpgrades } from './cook.ts';
import { newShops, pickTasks, todayKey, yesterdayKey, type GameState, type Weather } from './state.ts';

export type GameEvent =
  | { type: 'event-start'; id: EventId }
  | { type: 'event-end'; id: EventId }
  | { type: 'weather'; weather: Weather }
  | { type: 'achievement'; id: string }
  | { type: 'task-done'; id: string }
  | { type: 'milestone'; shop: number; level: number }
  | { type: 'unlock'; shop: number }
  | { type: 'daily-special'; shop: number }
  | { type: 'order-start' }
  | { type: 'order-done'; money: number; gems: number }
  | { type: 'order-fail' }
  | { type: 'cat-met'; id: number }
  | { type: 'season'; id: SeasonId | null }
  | { type: 'recipe'; shop: number; index: number }
  | { type: 'customer'; shop: number; id: number }
  | { type: 'hand-served'; shop: number; id: number; money: number; tip: number; combo: number }
  | { type: 'customer-left'; shop: number; id: number }
  | { type: 'day-end'; report: DayReport }
  | { type: 'season-goal'; tier: number }
  | { type: 'money' };

/** Tezgâhta oyuncunun elle servisini bekleyen müşteri (kayda yazılmaz) */
export interface HandCustomer {
  id: number;
  shop: number;
  /** İstediği tarif (0..2) */
  recipe: number;
  /** Beklediği süre (sn) */
  waited: number;
  patience: number;
}

/** Bir oyun gününün özeti (gün sonu raporu) */
export interface DayReport {
  earned: number;
  served: number;
  hand: number;
  lost: number;
  /** Dükkân başına kazanç */
  byShop: number[];
  /** En çok kazandıran dükkân (-1: yok) */
  best: number;
  /** Kuyruğu en uzun kalan, yani en çok müşteri kaçıran dükkân (-1: yok) */
  worst: number;
}

export class Game {
  s: GameState;
  mods!: Mods;
  rates: ShopRate[] = [];
  incomePerSec = 0;
  private listeners: ((e: GameEvent) => void)[] = [];
  private servedFrac = 0;
  private achTimer = 0;
  /** Dükkân başına elle servis bekleyen müşteriler */
  waiting: HandCustomer[][] = SHOPS.map(() => []);
  private handAcc: number[] = SHOPS.map(() => 0);
  private nextCustomer = 1;
  /** Süren günün sayaçları ve son biten günün raporu */
  private today = { earned: 0, served: 0, hand: 0, lost: 0, byShop: SHOPS.map(() => 0), lostByShop: SHOPS.map(() => 0) };
  lastReport: DayReport | null = null;
  /** Mesai (pişirme oyunu) sürerken sokaktaki elle servis müşterileri bekletilir */
  inShift = false;
  /** Art arda elle servis sayacı */
  combo = 0;
  private comboT = 0;
  /** Süren mevsim etkinliği (takvimden; gün değişince yenilenir) */
  season: SeasonDef | null = null;
  private seasonDay = '';

  constructor(s: GameState, now = new Date()) {
    this.s = s;
    setDistrictShop(s.prestiges % DISTRICTS.length);
    this.season = seasonFor(now);
    this.syncSeasonRun();
    // verilen tarih yalnızca başlangıç mevsimini belirler; yenileme gerçek takvim gününe bakar
    this.seasonDay = todayKey();
    this.refresh();
  }

  /** Yeni bir etkinlik (ya da aynı etkinliğin yeni yılı) başladıysa ilerlemeyi sıfırlar */
  private syncSeasonRun() {
    if (!this.season) return;
    const key = seasonKey(this.season.id);
    if (this.s.seasonRun.key !== key) this.s.seasonRun = { key, served: 0, claimed: 0 };
  }

  /** Sıradaki mevsim hedefi (hepsi alındıysa null) */
  seasonGoal(): { tier: number; served: number; target: number; gems: number; ready: boolean } | null {
    if (!this.season) return null;
    const run = this.s.seasonRun;
    const g = SEASON_GOALS[run.claimed];
    if (!g) return null;
    return { tier: run.claimed, served: run.served, target: g.served, gems: g.gems, ready: run.served >= g.served };
  }

  /** Ulaşılan mevsim hedefinin ödülünü verir; son hedef mevsim rozetini de kazandırır */
  claimSeasonGoal(): { gems: number; badge: boolean } | null {
    const g = this.seasonGoal();
    if (!g || !g.ready || !this.season) return null;
    this.s.seasonRun.claimed++;
    this.s.gems += g.gems;
    const last = this.s.seasonRun.claimed >= SEASON_GOALS.length;
    const badge = last && !this.s.badges.includes(this.season.id);
    if (badge) this.s.badges.push(this.season.id);
    this.checkAchievements();
    return { gems: g.gems, badge };
  }

  /** Kimliğe göre mevsim önizlemesi (bilinmeyen kimlik mevsimi kapatır) */
  previewSeason(id: string | null) {
    this.setSeason(SEASONS.find((x) => x.id === id) ?? null);
  }

  /** Mevsimi elle ayarlar (takvim günü değişene dek geçerli; deneme ve önizleme için) */
  setSeason(season: SeasonDef | null) {
    if (season === this.season) return;
    this.season = season;
    this.syncSeasonRun();
    this.refresh();
    this.emit({ type: 'season', id: season ? season.id : null });
  }

  on(fn: (e: GameEvent) => void) {
    this.listeners.push(fn);
  }

  emit(e: GameEvent) {
    for (const l of this.listeners) l(e);
  }

  refresh() {
    this.mods = computeMods(this.s);
    this.rates = computeRates(this.s, this.mods, ctxFromState(this.s, this.season));
    this.incomePerSec = this.rates.reduce((a, r, i) => a + (this.s.shops[i].manager ? r.income : 0), 0);
  }

  /** Yönetici olmasa da kasaya akan toplam (göstergeler için) */
  grossPerSec(): number {
    return this.rates.reduce((a, r) => a + r.income, 0);
  }

  addMoney(v: number) {
    if (!(v > 0) || !Number.isFinite(v)) return;
    this.s.money += v;
    this.s.runEarned += v;
    this.s.totalEarned += v;
  }

  tick(dt: number) {
    const s = this.s;
    s.stats.playTime += dt;
    const prevDay = s.dayT;
    s.dayT = (s.dayT + dt / DAY_LENGTH) % 1;
    // yeni gün (sabah 06:00): Günün Lezzeti seçilir
    if (s.dayT < prevDay) this.endDay();
    if (s.dayT < prevDay || (s.special < 0 && s.shops.filter((x) => x.level > 0).length >= 2)) this.pickSpecial();
    if (s.special >= 0 && s.shops[s.special].level <= 0) s.special = -1;

    // Hava
    s.weatherT -= dt;
    if (s.weatherT <= 0) {
      const r = Math.random();
      const month = new Date().getMonth();
      const winter = month === 11 || month <= 1;
      const next: Weather = winter
        ? r < 0.4 ? 'sun' : r < 0.62 ? 'cloud' : r < 0.75 ? 'rain' : 'snow'
        : r < 0.55 ? 'sun' : r < 0.8 ? 'cloud' : 'rain';
      s.weatherT = 90 + Math.random() * 120;
      if (next !== s.weather) {
        s.weather = next;
        this.emit({ type: 'weather', weather: next });
      }
    }

    // Özel olaylar
    if (s.event) {
      s.eventT -= dt;
      if (s.eventT <= 0) {
        const id = s.event;
        s.event = null;
        this.emit({ type: 'event-end', id });
      }
    } else if (s.tutorial >= 99 || s.stats.playTime > 240) {
      s.nextEventT -= dt;
      if (s.nextEventT <= 0) {
        const owned = s.shops.filter((x) => x.level > 0).length;
        const pool = EVENTS.filter((e) => owned >= 2 || e.tappable);
        const ev = pool[Math.floor(Math.random() * pool.length)];
        s.event = ev.id;
        s.eventT = ev.duration;
        s.nextEventT = 80 + Math.random() * 110;
        this.emit({ type: 'event-start', id: ev.id });
      }
    }

    // Bereket
    if (s.boostT > 0) s.boostT = Math.max(0, s.boostT - dt);
    if (s.boostCd > 0) s.boostCd = Math.max(0, s.boostCd - dt);

    this.refresh();
    this.tickOrder(dt);
    this.tickHand(dt);

    // Kazanç
    let earned = 0;
    let served = 0;
    this.rates.forEach((r, i) => {
      if (!r.owned) return;
      const sh = s.shops[i];
      served += r.served * dt;
      const v = r.income * dt;
      this.today.byShop[i] += v;
      this.today.earned += v;
      this.today.served += r.served * dt;
      if (sh.manager) earned += v;
      else {
        const cap = registerCap(r, this.mods);
        sh.register = Math.min(cap, sh.register + v);
      }
    });
    this.addMoney(earned);
    this.servedFrac += served;
    if (this.servedFrac >= 1) {
      const whole = Math.floor(this.servedFrac);
      this.servedFrac -= whole;
      s.stats.served += whole;
      this.progressTask('serve', whole);
      if (this.season) {
        const before = this.seasonGoal();
        s.seasonRun.served += whole;
        if (before && !before.ready && s.seasonRun.served >= before.target) this.emit({ type: 'season-goal', tier: before.tier });
      }
    }

    // Günlük görev yenileme
    const day = todayKey();
    if (s.tasks.day !== day) s.tasks = { day, list: pickTasks(day), bonusClaimed: false };
    if (this.seasonDay !== day) {
      this.seasonDay = day;
      this.setSeason(seasonFor());
    }

    this.achTimer -= dt;
    if (this.achTimer <= 0) {
      this.achTimer = 1;
      this.checkAchievements();
    }
  }

  // ---- Eylemler ----

  collect(i: number): number {
    const sh = this.s.shops[i];
    if (sh.register <= 0) return 0;
    const v = sh.register;
    sh.register = 0;
    this.addMoney(v);
    this.s.stats.collects++;
    this.progressTask('collect', 1);
    return v;
  }

  buyLevels(i: number, n: number | 'max'): number {
    const sh = this.s.shops[i];
    const count = n === 'max' ? maxAffordable(i, sh.level, this.s.money) : n;
    if (count <= 0) return 0;
    const cost = levelCost(i, sh.level, count);
    if (cost > this.s.money) return 0;
    const before = sh.level;
    this.s.money -= cost;
    sh.level += count;
    this.s.stats.levels += count;
    this.progressTask('levels', count);
    if (before === 0) this.emit({ type: 'unlock', shop: i });
    RECIPE_LEVELS.forEach((lv, k) => {
      if (k > 0 && before < lv && sh.level >= lv) this.emit({ type: 'recipe', shop: i, index: k });
    });
    for (const ms of [10, 25, 50, 100, 150, 200, 250, 300, 400, 500]) {
      if (before < ms && sh.level >= ms) this.emit({ type: 'milestone', shop: i, level: ms });
    }
    this.refresh();
    return count;
  }

  hire(i: number): boolean {
    const sh = this.s.shops[i];
    if (sh.level <= 0 || sh.staff >= MAX_STAFF) return false;
    const c = staffCost(i, sh.staff);
    if (c > this.s.money) return false;
    this.s.money -= c;
    sh.staff++;
    this.s.stats.staff++;
    this.progressTask('staff', 1);
    this.refresh();
    return true;
  }

  // ---- Elle servis ----
  /** Çalışanların yetişemediği talep, tezgâhta bekleyen müşterilere dönüşür; sabrı biten gider */
  private tickHand(dt: number) {
    if (this.inShift) return;
    if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
    // memnuniyet yavaşça başlangıç değerine döner
    const drift = (SATISFACTION.driftPerMin / 60) * dt;
    for (const sh of this.s.shops) {
      if (sh.level <= 0) continue;
      if (sh.sat > SATISFACTION.start) sh.sat = Math.max(SATISFACTION.start, sh.sat - drift);
      else if (sh.sat < SATISFACTION.start) sh.sat = Math.min(SATISFACTION.start, sh.sat + drift);
    }
    this.rates.forEach((r, i) => {
      const q = this.waiting[i];
      for (let k = q.length - 1; k >= 0; k--) {
        const c = q[k];
        c.waited += dt;
        if (c.waited >= c.patience) {
          q.splice(k, 1);
          this.s.stats.lost++;
          this.today.lost++;
          this.today.lostByShop[i]++;
          this.changeSat(i, -SATISFACTION.lost);
          this.emit({ type: 'customer-left', shop: i, id: c.id });
        }
      }
      if (!r.owned) { this.handAcc[i] = 0; return; }
      const excess = Math.max(0, r.demand - r.capacity);
      this.handAcc[i] += Math.min(excess, HAND.maxRate) * dt;
      while (this.handAcc[i] >= 1) {
        this.handAcc[i] -= 1;
        if (q.length >= HAND.maxWaiting) { this.handAcc[i] = 0; break; }
        const recipes = Math.max(1, recipeCount(this.s.shops[i].level));
        const c: HandCustomer = { id: this.nextCustomer++, shop: i, recipe: Math.floor(Math.random() * recipes), waited: 0, patience: HAND.patience };
        q.push(c);
        this.emit({ type: 'customer', shop: i, id: c.id });
      }
    });
  }

  /** Gün biter: rapor hazırlanır ve sayaçlar sıfırlanır */
  private endDay() {
    const t = this.today;
    const argmax = (a: number[]) => a.reduce((b, v, i) => (v > (a[b] ?? 0) ? i : b), -1);
    const best = argmax(t.byShop);
    const worst = argmax(t.lostByShop);
    const report: DayReport = { earned: t.earned, served: Math.round(t.served), hand: t.hand, lost: t.lost, byShop: [...t.byShop], best: best >= 0 && t.byShop[best] > 0 ? best : -1, worst: worst >= 0 && t.lostByShop[worst] > 0 ? worst : -1 };
    this.today = { earned: 0, served: 0, hand: 0, lost: 0, byShop: SHOPS.map(() => 0), lostByShop: SHOPS.map(() => 0) };
    // ilk dakikalarda yarım günün raporu anlamsız: yalnızca bir şey kazanıldıysa bildir
    if (report.earned <= 0) return;
    this.lastReport = report;
    this.emit({ type: 'day-end', report });
  }

  private changeSat(i: number, d: number) {
    const sh = this.s.shops[i];
    if (sh) sh.sat = Math.min(100, Math.max(0, sh.sat + d));
  }

  /** Fiyat politikasını değiştirir (0 ucuz, 1 normal, 2 pahalı) */
  setPriceTier(i: number, tier: PriceTier): boolean {
    const sh = this.s.shops[i];
    if (!sh || sh.level <= 0 || sh.tier === tier) return false;
    sh.tier = tier;
    this.refresh();
    return true;
  }

  /** Elle servisin fiyatı (bahşiş ve kombo hariç) */
  handPrice(c: HandCustomer): number {
    const r = this.rates[c.shop];
    return r && r.owned ? r.price * (RECIPE_PRICE[c.recipe] ?? 1) : 0;
  }

  /** Bekleyen bir müşteriye elle servis: para kasaya değil doğrudan cebe girer.
   *  Çabuk servis bahşiş, art arda servis kombo kazandırır. */
  serveByHand(shop: number, id?: number): { money: number; tip: number; combo: number } | null {
    const q = this.waiting[shop];
    if (!q || !q.length) return null;
    const k = id === undefined ? 0 : q.findIndex((c) => c.id === id);
    if (k < 0) return null;
    const c = q.splice(k, 1)[0];
    const tip = HAND.tipMax * Math.max(0, 1 - c.waited / c.patience);
    if (tip > HAND.tipMax * 0.5) this.changeSat(shop, SATISFACTION.fastServe);
    this.combo = this.comboT > 0 ? Math.min(HAND.comboMax, this.combo + 1) : 1;
    this.comboT = HAND.comboWindow;
    const st = this.s.stats;
    st.bestCombo = Math.max(st.bestCombo, this.combo);
    const money = this.handPrice(c) * (1 + tip) * (1 + HAND.comboStep * (this.combo - 1));
    this.addMoney(money);
    st.served++;
    st.handServed++;
    this.today.hand++;
    this.today.served++;
    this.today.earned += money;
    this.today.byShop[shop] += money;
    this.progressTask('serve', 1);
    this.progressTask('hand', 1);
    if (this.s.order && this.s.order.shop === shop) this.s.order.progress += 1;
    this.emit({ type: 'hand-served', shop, id: c.id, money, tip, combo: this.combo });
    return { money, tip, combo: this.combo };
  }

  // ---- Mutfak (pişirme oyunu) ----
  kitchen(i: number): KitchenDef | undefined {
    return kitchenFor(SHOPS[i].id);
  }

  cookUpgrades(i: number): CookUpgrades {
    return this.s.cookUp[SHOPS[i].id] ?? NO_UPGRADES;
  }

  /** Geçilen gün sayısı ve yıldızlar */
  cookProgress(i: number): GameState['cook'][string] {
    return this.s.cook[SHOPS[i].id] ?? { day: 0, stars: [] };
  }

  /** Oynanabilecek en ileri gün */
  cookNextDay(i: number): number {
    return Math.min(COOK_DAYS, this.cookProgress(i).day + 1);
  }

  /** Bir değer puanının parası: dükkânın o anki fiyatına bağlıdır (seviye, geliştirme, yıldız) */
  cookUnit(i: number): number {
    const r = computeRates(this.s, this.mods, { dayT: 0, weather: 'cloud', eventMult: 1, boost: false, average: true, season: null })[i];
    const price = r && r.owned ? r.price : SHOPS[i].price;
    return price * COOK.payMult * (1 + COOK.upPrice * this.cookUpgrades(i).price);
  }

  /** Mesai biter: para, yıldız ve ilk kez kazanılan her yıldız için nazar boncuğu */
  finishShift(i: number, day: number, res: CookResult): { money: number; stars: number; newStars: number; gems: number; passed: boolean; medal: boolean } {
    const id = SHOPS[i].id;
    const money = Math.max(0, res.value) * this.cookUnit(i);
    this.addMoney(money);
    const prog = this.s.cook[id] ?? (this.s.cook[id] = { day: 0, stars: [] });
    const d = Math.min(COOK_DAYS, Math.max(1, Math.floor(day)));
    while (prog.stars.length < d) prog.stars.push(0);
    const old = prog.stars[d - 1];
    const stars = Math.min(3, Math.max(0, res.stars));
    const newStars = Math.max(0, stars - old);
    prog.stars[d - 1] = Math.max(old, stars);
    const passed = stars >= 1;
    if (passed) prog.day = Math.max(prog.day, d);
    const bit = 1 << (d - 1);
    const medal = goalProgress(d, res).met && !((prog.medals ?? 0) & bit);
    if (medal) prog.medals = (prog.medals ?? 0) | bit;
    const gems = newStars + Number(medal);
    this.s.gems += gems;
    this.s.stats.shifts++;
    this.s.stats.served += res.served;
    this.progressTask('shift', 1);
    this.progressTask('serve', res.served);
    this.checkAchievements();
    return { money, stars, newStars, gems, passed, medal };
  }

  cookUpgradeCost(i: number, key: keyof CookUpgrades): number {
    const lv = this.cookUpgrades(i)[key];
    if (lv >= COOK.maxUpgrade) return Infinity;
    return SHOPS[i].cost * COOK.upCost[key] * Math.pow(COOK.upGrowth, lv);
  }

  buyCookUpgrade(i: number, key: keyof CookUpgrades): boolean {
    if (this.s.shops[i].level <= 0) return false;
    const c = this.cookUpgradeCost(i, key);
    if (c > this.s.money) return false;
    const id = SHOPS[i].id;
    const up = this.s.cookUp[id] ?? (this.s.cookUp[id] = { ...NO_UPGRADES });
    this.s.money -= c;
    up[key]++;
    return true;
  }

  /** Usta eğitimi: hizmet hızını ve fiyatı artırır */
  train(i: number): boolean {
    const sh = this.s.shops[i];
    if (sh.level <= 0 || sh.mastery >= MAX_MASTERY) return false;
    const c = masteryCost(i, sh.mastery);
    if (c > this.s.money) return false;
    this.s.money -= c;
    sh.mastery++;
    this.s.stats.trainings++;
    this.progressTask('train', 1);
    this.refresh();
    return true;
  }

  hireManager(i: number): boolean {
    const sh = this.s.shops[i];
    if (sh.level <= 0 || sh.manager) return false;
    const c = SHOPS[i].managerCost;
    if (c > this.s.money) return false;
    this.s.money -= c;
    sh.manager = true;
    this.collect(i);
    this.refresh();
    return true;
  }

  buyDecor(i: number): boolean {
    if (this.s.decor[i]) return false;
    // Sırayla açılır
    if (i > 0 && !this.s.decor[i - 1]) return false;
    const c = DECOR[i].cost;
    if (c > this.s.money) return false;
    this.s.money -= c;
    this.s.decor[i] = true;
    this.progressTask('decor', 1);
    this.refresh();
    return true;
  }

  buyUpgrade(id: string): boolean {
    if (this.s.upgrades.includes(id)) return false;
    const u = UPGRADES.find((x) => x.id === id);
    if (!u || u.cost > this.s.money) return false;
    if (u.effect.kind !== 'income' || u.effect.shop < 0 || this.s.shops[u.effect.shop].level > 0) {
      this.s.money -= u.cost;
      this.s.upgrades.push(id);
      this.refresh();
      return true;
    }
    return false;
  }

  activateBoost(): boolean {
    if (this.s.boostCd > 0) return false;
    this.s.boostT = BOOST_DURATION;
    this.s.boostCd = BOOST_COOLDOWN;
    this.refresh();
    return true;
  }

  extendBoostWithGems(): boolean {
    if (this.s.gems < GEM_COSTS.boostExtend) return false;
    this.s.gems -= GEM_COSTS.boostExtend;
    this.s.boostT += BOOST_DURATION * 2;
    this.refresh();
    return true;
  }

  /** 1 saatlik kazancı anında verir */
  timeWarp(): number {
    if (this.s.gems < GEM_COSTS.warp1h) return 0;
    this.s.gems -= GEM_COSTS.warp1h;
    const v = this.averageIncome(true) * 3600;
    this.addMoney(v);
    return v;
  }

  /** Ortalama (gün/hava hesaba katılmadan) saniyelik kazanç */
  averageIncome(includeUnmanaged = false): number {
    const r = computeRates(this.s, this.mods, { dayT: 0, weather: 'cloud', eventMult: 1, boost: false, average: true, season: this.season });
    return r.reduce((a, x, i) => a + (includeUnmanaged || this.s.shops[i].manager ? x.income : 0), 0);
  }

  /** Dokunma ödülü: birkaç saniyelik kazanç */
  tapReward(seconds: number): number {
    const base = Math.max(this.averageIncome(true), 1);
    const v = base * seconds * this.mods.tap;
    this.addMoney(v);
    return v;
  }

  petDog(): number {
    this.s.stats.catPets++;
    this.progressTask('cats', 1);
    return this.tapReward(4);
  }

  petCat(): number {
    this.s.stats.catPets++;
    this.progressTask('cats', 1);
    return this.tapReward(3);
  }

  catchSpecial(): { money: number; gems: number } | null {
    const ev = this.s.event;
    if (!ev) return null;
    const def = EVENTS.find((e) => e.id === ev);
    if (!def?.tappable) return null;
    this.s.event = null;
    this.s.stats.specials++;
    this.progressTask('events', 1);
    let money = 0;
    let gems = 0;
    if (ev === 'critic') {
      this.s.stats.critics++;
      money = this.tapReward(120);
      gems = 2;
    } else {
      money = this.tapReward(60);
      gems = Math.random() < 0.35 ? 1 : 0;
    }
    this.s.gems += gems;
    this.emit({ type: 'event-end', id: ev });
    return { money, gems };
  }

  /** Uygulama kapalıyken geçen süre için kazanç (sn) */
  offlineEarnings(seconds: number): { money: number; seconds: number; capped: boolean } {
    const maxSec = this.mods.offlineHours * 3600;
    // saat geri alınmış ya da kayıt bozulmuşsa süre geçersiz olabilir
    if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
    const sec = Math.min(seconds, maxSec);
    if (sec < 30) return { money: 0, seconds: sec, capped: false };
    const avg = computeRates(this.s, this.mods, { dayT: 0, weather: 'cloud', eventMult: 1, boost: false, average: true, season: this.season });
    let money = 0;
    avg.forEach((r, i) => {
      if (!r.owned) return;
      const sh = this.s.shops[i];
      if (sh.manager) money += r.income * sec;
      else sh.register = Math.min(registerCap(r, this.mods), sh.register + r.income * sec);
    });
    return { money, seconds: sec, capped: seconds > maxSec };
  }

  private pickSpecial() {
    const s = this.s;
    const owned = s.shops.map((x, i) => (x.level > 0 ? i : -1)).filter((i) => i >= 0);
    if (owned.length < 2) { s.special = -1; return; }
    const pool = owned.filter((i) => i !== s.special);
    s.special = pool[Math.floor(Math.random() * pool.length)];
    this.emit({ type: 'daily-special', shop: s.special });
  }

  // ---- Siparişler ----
  private tickOrder(dt: number) {
    const s = this.s;
    if (s.order) {
      const o = s.order;
      const r = this.rates[o.shop];
      o.progress += (r?.served ?? 0) * dt;
      o.timeLeft -= dt;
      if (o.progress >= o.target) {
        const money = Math.max(50, this.averageIncome(true) * 90);
        this.addMoney(money);
        s.gems += o.gems;
        s.stats.orders++;
        s.order = null;
        s.nextOrderT = 110 + Math.random() * 90;
        this.progressTask('orders', 1);
        this.emit({ type: 'order-done', money, gems: o.gems });
      } else if (o.timeLeft <= 0) {
        s.order = null;
        s.nextOrderT = 90 + Math.random() * 60;
        this.emit({ type: 'order-fail' });
      }
      return;
    }
    if (s.tutorial < 99 && s.stats.playTime < 300) return;
    s.nextOrderT -= dt;
    if (s.nextOrderT > 0) return;
    const owned = s.shops.map((x, i) => (x.level > 0 ? i : -1)).filter((i) => i >= 0);
    if (!owned.length) return;
    const shop = owned[Math.floor(Math.random() * owned.length)];
    const r = this.rates[shop];
    const total = 60 + Math.floor(Math.random() * 4) * 10;
    // mevcut hızın biraz üstü: oyuncunun hamle yapmasını ister
    const target = Math.max(8, Math.ceil(r.served * total * (1.15 + Math.random() * 0.25)));
    s.order = { shop, kind: Math.floor(Math.random() * ORDER_KINDS.length), target, progress: 0, timeLeft: total, total, gems: 2 + Math.floor(Math.random() * 3) };
    this.emit({ type: 'order-start' });
  }

  // ---- Kediler ----
  meetCat(id: number): boolean {
    if (id < 0 || id >= CAT_NAMES.length || this.s.catsMet.includes(id)) return false;
    this.s.catsMet.push(id);
    this.s.gems += 2;
    this.emit({ type: 'cat-met', id });
    return true;
  }

  // ---- Günlük giriş ----
  /** Bugün ilk giriş mi? Seriyi günceller; ödül bekliyorsa true */
  checkLogin(): boolean {
    const l = this.s.login;
    const today = todayKey();
    if (l.last === today) return !l.claimed;
    l.streak = l.last === yesterdayKey() ? l.streak + 1 : 1;
    l.last = today;
    l.claimed = false;
    return true;
  }

  loginDay(): number {
    return ((Math.max(1, this.s.login.streak) - 1) % LOGIN_REWARDS.length);
  }

  claimLogin(): { gems: number; money: number } | null {
    const l = this.s.login;
    if (l.claimed) return null;
    l.claimed = true;
    const rw = LOGIN_REWARDS[this.loginDay()];
    const money = rw.cashSec ? Math.max(100, this.averageIncome(true) * rw.cashSec) : 0;
    this.addMoney(money);
    this.s.gems += rw.gems;
    this.checkAchievements();
    return { gems: rw.gems, money };
  }

  // ---- Prestij ----
  starsAvailable(): number {
    return Math.max(0, starsFor(this.s.runEarned));
  }

  canPrestige(): boolean {
    return this.starsAvailable() >= 1;
  }

  prestige(): number {
    const gain = this.starsAvailable();
    if (gain < 1) return 0;
    const s = this.s;
    s.stars += gain;
    s.prestiges++;
    s.money = 0;
    s.runEarned = 0;
    s.shops = newShops();
    setDistrictShop(s.prestiges % DISTRICTS.length);
    this.waiting = SHOPS.map(() => []);
    this.handAcc = SHOPS.map(() => 0);
    this.combo = 0;
    s.decor = s.decor.map(() => false);
    s.upgrades = [];
    s.event = null;
    s.special = -1;
    s.order = null;
    s.boostT = 0;
    s.gems += 5;
    this.refresh();
    this.checkAchievements();
    return gain;
  }

  // ---- Görevler ----
  progressTask(kind: TaskKind, n: number) {
    for (const t of this.s.tasks.list) {
      const def = TASK_POOL.find((d) => d.id === t.id);
      if (!def || def.kind !== kind || t.progress >= def.target) continue;
      t.progress = Math.min(def.target, t.progress + n);
      if (t.progress >= def.target) this.emit({ type: 'task-done', id: t.id });
    }
  }

  claimTask(id: string): number {
    const t = this.s.tasks.list.find((x) => x.id === id);
    const def = TASK_POOL.find((d) => d.id === id);
    if (!t || !def || t.claimed || t.progress < def.target) return 0;
    t.claimed = true;
    this.s.gems += def.reward;
    return def.reward;
  }

  claimTaskBonus(): number {
    const tk = this.s.tasks;
    if (tk.bonusClaimed || !tk.list.every((t) => t.claimed)) return 0;
    tk.bonusClaimed = true;
    this.s.gems += 10;
    return 10;
  }

  // ---- Başarımlar ----
  statValue(stat: string): number {
    const s = this.s;
    switch (stat) {
      case 'totalEarned': return s.totalEarned;
      case 'shopsOwned': return s.shops.filter((x) => x.level > 0).length;
      case 'managers': return s.shops.filter((x) => x.manager).length;
      case 'prestiges': return s.prestiges;
      case 'catPets': return s.stats.catPets;
      case 'decor': return s.decor.filter(Boolean).length;
      case 'served': return s.stats.served;
      case 'maxLevel': return Math.max(...s.shops.map((x) => x.level));
      case 'critics': return s.stats.critics;
      case 'catsMet': return s.catsMet.length;
      case 'orders': return s.stats.orders;
      case 'streak': return s.login.streak;
      case 'badges': return s.badges.length;
      case 'shifts': return s.stats.shifts;
      case 'cookStars': return KITCHENS.reduce((a, k) => a + (s.cook[k.shop]?.stars.reduce((x, y) => x + y, 0) ?? 0), 0);
      case 'handServed': return s.stats.handServed;
      case 'bestCombo': return s.stats.bestCombo;
      case 'recipes': return s.shops.reduce((a, x) => a + (x.level > 0 ? recipeCount(x.level) : 0), 0);
      case 'maxMastery': return Math.max(...s.shops.map((x) => x.mastery || 0));
    }
    return 0;
  }

  checkAchievements() {
    for (const a of ACHIEVEMENTS) {
      if (this.s.ach.includes(a.id)) continue;
      if (this.statValue(a.stat) >= a.target) {
        this.s.ach.push(a.id);
        this.s.gems += a.reward;
        this.emit({ type: 'achievement', id: a.id });
      }
    }
  }

  // ---- Yardımcılar ----
  unlockCost(i: number) {
    return levelCost(i, 0, 1);
  }
}

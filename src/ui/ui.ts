// Mobil arayüz: üst bilgi, alt menü, paneller, baloncuklar, bildirimler, öğretici.
import {
  SHOPS, HAND, DECOR, UPGRADES, MAX_STAFF, TASK_POOL, ACHIEVEMENTS, EVENTS, DISTRICTS, GEM_COSTS, BOOST_DURATION, ORDER_KINDS, CAT_NAMES, LOGIN_REWARDS, MENU,
} from '../game/data.ts';
import { maxAffordable, registerCap, clockText, levelCost, staffCost } from '../game/economy.ts';
import type { Game, GameEvent } from '../game/sim.ts';
import type { World } from '../three/world.ts';
import { t, L, fmt, money, duration, getLang, type StrKey } from '../i18n.ts';
import { audio } from '../audio.ts';
import { icon, shopIcon } from './icons.ts';
import { haptic, shareImage } from '../platform.ts';
import { h, setText, REDUCED_MOTION, type El } from './dom.ts';
import type { PanelHost, PanelId, UiHooks, BuyMode } from './panels/host.ts';
import { buildShopPanel, buildPlotPanel, buildShopsPanel } from './panels/shop.ts';
import { buildDecorPanel } from './panels/street.ts';
import { buildUpgradesPanel } from './panels/ledger.ts';
import { buildTasksPanel } from './panels/tasks.ts';
import { buildMovePanel } from './panels/move.ts';
import { buildSettingsPanel } from './panels/settings.ts';
import { buildPrivacyPanel } from './panels/privacy.ts';

export type { UiHooks };

/** Sipariş baloncuğunun merkezi ekran kenarına en fazla bu kadar (px) yaklaşır: 52 px'lik
 *  baloncuğun yarısı + 4 px boşluk. Böylece kenardaki müşterinin baloncuğu tümüyle görünür. */
const ORDER_EDGE = 30;
const ORDER_OFFSETS = [[0, 0], [0, -28], [-30, 0], [30, 0], [-35, -42], [35, -42], [0, -56], [-56, 0], [56, 0], [0, 56]];

export class UI implements PanelHost {
  game: Game;
  world!: World;
  private root: El;
  hooks: UiHooks;
  private moneyEl!: El;
  private incomeEl!: El;
  private gemEl!: El;
  private starEl!: El;
  private clockEl!: El;
  private orderCard!: El;
  private orderText!: El;
  private orderBar!: El;
  private orderTime!: El;
  private banner!: El;
  private bannerBar!: El;
  private bannerText!: El;
  private bannerBtn!: HTMLButtonElement;
  private boostBtn!: HTMLButtonElement;
  /** Ekranın ortasındaki tezgâhın hızlı işlemleri (menü açmadan oynamak için) */
  private qb!: { root: El; label: El; cook: HTMLButtonElement; collect: HTMLButtonElement; level: HTMLButtonElement; staff: HTMLButtonElement; more: HTMLButtonElement; open: HTMLButtonElement; shop: number };
  private goalEl!: El;
  sheet!: El;
  private sheetBack!: El;
  sheetHead!: El;
  sheetBody!: El;
  private panel: PanelId = null;
  panelShop = 0;
  panelUpdate: (() => void) | null = null;
  private bubbles: El[] = [];
  private plotBubble!: El;
  private bubbleLayer!: El;
  private toasts!: El;
  private modalBack!: El;
  private coach!: El;
  private coachText!: El;
  private pointer!: El;
  private badges: Record<string, El> = {};
  private navBtns: Record<string, HTMLButtonElement> = {};
  buyMode: BuyMode = 1;
  private lastMoney = 0;
  private servePops: number[] = SHOPS.map(() => 0);
  private lastPopIncome: number[] = SHOPS.map(() => 0);
  private refreshT = 0;

  constructor(root: El, game: Game, hooks: UiHooks) {
    this.root = root;
    this.game = game;
    this.hooks = hooks;
    this.build();
    game.on((e) => this.onGameEvent(e));
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (this.modalBack.classList.contains('show')) return; // ödül pencereleri düğmeyle kapanır
      if (this.panel) this.close();
    });
    window.addEventListener('native-back', () => {
      if (this.root.classList.contains('photo')) { this.root.classList.remove('photo'); this.root.querySelector('.photo-bar')?.remove(); }
      else if (this.modalBack.classList.contains('show')) this.closeModal();
      else this.close();
    });
  }

  attachWorld(w: World) {
    this.world = w;
  }

  rebuild() {
    this.panel = null;
    this.panelUpdate = null;
    this.root.innerHTML = '';
    this.bubbles = [];
    this.badges = {};
    this.navBtns = {};
    this.build();
  }

  // ---------- Kurulum ----------
  private build() {
    const r = this.root;
    this.bubbleLayer = h('div', { class: 'layer' });
    r.append(this.bubbleLayer);
    SHOPS.forEach((_, i) => {
      const b = h('div', { class: 'bubble', style: 'display:none', role: 'button', tabindex: '0', 'aria-label': `${L(SHOPS[i].name)}: ${t('collectFrom')}` });
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.tapShop(i, e.clientX, e.clientY); });
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.tapShop(i); } });
      this.bubbleLayer.append(b);
      this.bubbles.push(b);
    });
    this.plotBubble = h('div', { class: 'bubble plot', style: 'display:none', role: 'button', tabindex: '0', 'aria-label': t('unlockTitle') });
    const openNextPlot = () => {
      const i = this.game.s.shops.findIndex((x) => x.level <= 0);
      if (i >= 0) this.openPlot(i);
    };
    this.plotBubble.addEventListener('pointerdown', (e) => { e.stopPropagation(); openNextPlot(); });
    this.plotBubble.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNextPlot(); } });
    this.bubbleLayer.append(this.plotBubble);

    // HUD
    this.moneyEl = h('div', { class: 'money' }, '₺0');
    this.incomeEl = h('div', { class: 'income' }, '');
    this.gemEl = h('span', {}, '0');
    this.starEl = h('span', {}, '0');
    this.clockEl = h('div', { class: 'pill clock' }, '');
    const hud = h('div', { class: 'hud' },
      h('div', { class: 'money-box' }, h('span', { class: 'coin', html: icon('coin') }), h('div', {}, this.moneyEl, this.incomeEl)),
      h('div', { class: 'hud-right' },
        h('div', { class: 'pills' },
          h('div', { class: 'pill', title: t('gems'), onclick: () => this.open('tasks') }, h('span', { html: icon('gem') }), this.gemEl),
          h('div', { class: 'pill', title: t('stars'), onclick: () => this.open('move') }, h('span', { html: icon('star') }), this.starEl),
          h('button', { class: 'icon-btn', onclick: () => this.photoMode(), 'aria-label': t('photo'), html: icon('camera') }),
          h('button', { class: 'icon-btn', onclick: () => this.open('settings'), 'aria-label': t('settings'), html: icon('gear') }),
        ),
        this.clockEl,
      ),
    );
    r.append(hud);

    // Sipariş kartı
    this.orderText = h('div', { class: 'otxt' });
    this.orderBar = h('i', {});
    this.orderTime = h('div', { class: 'otime' });
    this.orderCard = h('div', { class: 'order', onclick: () => { const o = this.game.s.order; if (o) this.openShop(o.shop); } },
      h('div', { class: 'otop' }, this.orderText, this.orderTime), h('div', { class: 'meter gold' }, this.orderBar));
    r.append(this.orderCard);

    // Olay bandı
    this.bannerText = h('span', {});
    this.bannerBar = h('i', {});
    this.bannerBtn = h('button', { onclick: () => this.world?.focusSpecial() }, t('find'));
    this.banner = h('div', { class: 'banner' }, this.bannerText, h('div', { class: 'bar' }, this.bannerBar), this.bannerBtn);
    r.append(this.banner);

    // Bereket
    this.boostBtn = h('button', { class: 'boost', 'aria-label': `${t('boost')}: ${t('boostDesc')}`, onclick: () => this.onBoost() });
    r.append(this.boostBtn);

    // hızlı işlem çubuğu + sıradaki hedef
    const qbBtn = (cls: string, fn: () => void) => {
      const b = h('button', { class: `qb-btn ${cls}` }) as HTMLButtonElement;
      b.addEventListener('click', (e) => { e.stopPropagation(); audio.unlock(); fn(); this.updateQuickbar(true); });
      return b;
    };
    this.qb = {
      root: h('div', { class: 'quickbar', role: 'toolbar', 'aria-label': t('quickActions') }),
      label: h('button', { class: 'qb-label', onclick: () => { const i = this.qb.shop; if (this.game.s.shops[i].level > 0) this.openShop(i); else this.openPlot(i); } }),
      cook: qbBtn('cookbtn', () => this.hooks.openKitchen(this.qb.shop)),
      collect: qbBtn('gold', () => this.quickCollect()),
      level: qbBtn('teal', () => this.quickLevel()),
      staff: qbBtn('blue', () => this.quickStaff()),
      more: qbBtn('plain', () => this.openShop(this.qb.shop)),
      open: qbBtn('teal wide', () => this.quickOpen()),
      shop: -1,
    };
    this.qb.more.innerHTML = '⋯';
    this.qb.more.setAttribute('aria-label', t('details'));
    this.qb.cook.innerHTML = `<b>${icon('mascot')}</b><small>${t('ckShift')}</small>`;
    this.qb.cook.setAttribute('aria-label', t('ckStart'));
    this.qb.root.append(this.qb.label, this.qb.cook, this.qb.collect, this.qb.level, this.qb.staff, this.qb.open, this.qb.more);
    this.goalEl = h('button', { class: 'goal-chip', onclick: () => this.goToGoal() });
    r.append(this.goalEl, this.qb.root);

    this.toasts = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });
    r.append(this.toasts);

    // Alt menü
    const nav = h('nav', { class: 'nav', 'aria-label': t('shops') });
    const items: [Exclude<PanelId, null>, string, StrKey][] = [
      ['shops', 'shop', 'shops'], ['decor', 'street', 'street'], ['upgrades', 'ledger', 'upgrades'], ['tasks', 'tasks', 'tasks'], ['move', 'move', 'move'],
    ];
    for (const [id, ic, key] of items) {
      const badge = h('span', { class: 'badge', 'aria-hidden': 'true' }, '!');
      const b = h('button', { onclick: () => (this.panel === id ? this.close() : this.open(id)) }, h('span', { class: 'em', html: icon(ic) }), t(key), badge);
      this.badges[id] = badge;
      this.navBtns[id] = b;
      nav.append(b);
    }
    r.append(nav);

    // Panel
    this.sheetBack = h('div', { class: 'sheet-back', onclick: () => this.close() });
    this.sheetHead = h('div', { class: 'sheet-head' });
    this.sheetBody = h('div', { class: 'sheet-body' });
    this.sheet = h('div', { class: 'sheet', role: 'dialog', 'aria-hidden': 'true' }, h('div', { class: 'tile-strip', 'aria-hidden': 'true' }), this.sheetHead, this.sheetBody);
    r.append(this.sheetBack, this.sheet);

    // Modal
    this.modalBack = h('div', { class: 'modal-back', role: 'dialog', 'aria-modal': 'true' });
    r.append(this.modalBack);

    // Öğretici
    this.coachText = h('div', { class: 'grow' });
    this.coach = h('div', { class: 'coach' }, h('div', { class: 'face', html: icon('mascot') }), this.coachText);
    this.pointer = h('div', { class: 'pointer' }, '👇');
    r.append(this.coach, this.pointer);

  }

  // ---------- Kare güncellemesi ----------
  frame(dt: number) {
    const g = this.game;
    const s = g.s;
    // para
    setText(this.moneyEl, money(s.money));
    if (s.money > this.lastMoney * 1.0001 + 1 && s.money - this.lastMoney > g.incomePerSec * 0.5) {
      this.moneyEl.classList.remove('bump');
      void this.moneyEl.offsetWidth;
      this.moneyEl.classList.add('bump');
    }
    this.lastMoney = s.money;
    const gross = g.grossPerSec();
    setText(this.incomeEl, `▲ ${money(gross)}${t('perSec')}${s.boostT > 0 ? ' ×2' : ''}`);
    setText(this.gemEl, String(s.gems));
    setText(this.starEl, String(s.stars));
    const hr = (6 + s.dayT * 24) % 24;
    const night = hr >= 20 || hr < 6;
    const wIcon = s.weather === 'rain' ? 'rain' : s.weather === 'snow' ? 'snow' : s.weather === 'cloud' ? 'cloud' : night ? 'moon' : 'sun';
    const ct = `${wIcon}|${clockText(s.dayT)} · ${L(DISTRICTS[s.prestiges % DISTRICTS.length].name)}`;
    if (this.clockEl.dataset.k !== ct) {
      this.clockEl.dataset.k = ct;
      this.clockEl.innerHTML = `${icon(wIcon)}<span>${clockText(s.dayT)}</span><span class="dist">· ${L(DISTRICTS[s.prestiges % DISTRICTS.length].name)}</span>`;
    }

    // olay bandı
    if (s.event) {
      const ev = EVENTS.find((e) => e.id === s.event)!;
      this.banner.classList.add('show');
      setText(this.bannerText, `${ev.icon} ${L(ev.name)} ${ev.tappable ? t('specialHere') : L(ev.desc)}`);
      this.bannerBar.style.width = `${Math.round((s.eventT / ev.duration) * 100)}%`;
      this.bannerBtn.style.display = ev.tappable ? '' : 'none';
    } else this.banner.classList.remove('show');

    // bereket
    const bb = this.boostBtn;
    let bcls: string;
    let blabel: string;
    if (s.boostT > 0) { bcls = 'boost active'; blabel = `×2 · ${Math.ceil(s.boostT / 60)}${t('minutes')}`; }
    else if (s.boostCd > 0) { bcls = 'boost cool'; blabel = `${Math.ceil(s.boostCd / 60)}${t('minutes')}`; }
    else { bcls = 'boost ready'; blabel = t('boost'); }
    if (bb.className !== bcls) bb.className = bcls;
    if (bb.dataset.k !== blabel) { bb.dataset.k = blabel; bb.innerHTML = `<span class="em">${icon('boost')}</span><span>${blabel}</span>`; }

    this.updateBubbles();
    this.updateOrders();
    this.updateQuickbar(false);

    // sipariş
    const o = s.order;
    if (o) {
      this.orderCard.classList.add('show');
      const k = ORDER_KINDS[o.kind];
      const txt = `${k.icon} ${L(k.name)}: ${fmt(Math.min(o.progress, o.target), 0)}/${fmt(o.target, 0)}`;
      if (this.orderText.dataset.t !== txt + o.shop) { this.orderText.dataset.t = txt + o.shop; this.orderText.innerHTML = `${shopIcon(o.shop)}<span>${txt}</span>`; }
      this.orderBar.style.width = `${Math.min(100, (o.progress / o.target) * 100)}%`;
      setText(this.orderTime, `⏱ ${Math.ceil(o.timeLeft)}${t('seconds')}`);
      this.orderCard.classList.toggle('urgent', o.timeLeft < 15);
    } else this.orderCard.classList.remove('show');

    // panel yenile (4 Hz)
    this.refreshT -= dt;
    if (this.refreshT <= 0) {
      this.refreshT = 0.25;
      // rozetler
      const taskReady = s.tasks.list.some((x) => {
        const d = TASK_POOL.find((p) => p.id === x.id);
        return d && !x.claimed && x.progress >= d.target;
      }) || (!s.tasks.bonusClaimed && s.tasks.list.every((x) => x.claimed));
      this.badges.tasks.classList.toggle('show', taskReady);
      const affordableUpg = UPGRADES.some((u) => !s.upgrades.includes(u.id) && u.cost <= s.money && this.upgradeAvailable(u.effect));
      this.badges.upgrades.classList.toggle('show', affordableUpg);
      const nd = s.decor.indexOf(false);
      this.badges.decor.classList.toggle('show', nd >= 0 && DECOR[nd].cost <= s.money);
      this.badges.move.classList.toggle('show', g.starsAvailable() >= Math.max(5, s.stars * 0.5));
      const nextShop = s.shops.findIndex((x) => x.level <= 0);
      this.badges.shops.classList.toggle('show', nextShop >= 0 && g.unlockCost(nextShop) <= s.money);
      for (const [id, b] of Object.entries(this.navBtns)) b.classList.toggle('on', this.panel === id);

      this.panelUpdate?.();
      this.updateTutorial();
    }
  }

  upgradeAvailable(e: (typeof UPGRADES)[number]['effect']) {
    return !(e.kind === 'income' && e.shop >= 0 && this.game.s.shops[e.shop].level <= 0);
  }

  private placed = new WeakMap<El, { x: number; y: number; on: boolean }>();
  /** Baloncuğu yalnızca yarım pikselden fazla kaydıysa taşı */
  private place(b: El, x: number, y: number) {
    let st = this.placed.get(b);
    if (!st) { st = { x: -1e9, y: -1e9, on: false }; this.placed.set(b, st); }
    if (!st.on || b.style.display === 'none') { b.style.display = 'flex'; st.on = true; }
    if (Math.abs(st.x - x) > 0.5 || Math.abs(st.y - y) > 0.5) {
      st.x = x; st.y = y;
      b.style.left = `${Math.round(x * 2) / 2}px`;
      b.style.top = `${Math.round(y * 2) / 2}px`;
    }
  }

  /** Mutfaktan dönüldü: sokak öğreticisi kaldığı yerden sürer, para göstergesi hemen yenilenir */
  onKitchenClosed() {
    this.qbT = 0;
    this.frame(0);
  }

  // ---------- Hızlı işlem çubuğu ----------
  private qbT = 0;

  /** Ekranın ortasındaki tezgâha göre çubuğu günceller (saniyede ~8 kez ya da bir işlemden hemen sonra) */
  private updateQuickbar(force: boolean) {
    const now = performance.now();
    if (!force && now - this.qbT < 120) return;
    this.qbT = now;
    const g = this.game;
    const s = g.s;
    const hidden = !!this.panel || s.tutorial === 0 || !this.world || this.root.classList.contains('photo');
    this.qb.root.classList.toggle('hide', hidden);
    this.goalEl.classList.toggle('hide', hidden || s.tutorial < 3);
    if (!this.world) return;
    const i = this.world.centerShop();
    const sh = s.shops[i];
    const firstLocked = s.shops.findIndex((x) => x.level <= 0);
    // kapalı ve sırası gelmemiş arsalarda en son açık tezgâhı göster
    const shop = sh.level > 0 || i === firstLocked ? i : Math.max(0, firstLocked - 1);
    const owned = s.shops[shop].level > 0;
    if (this.qb.shop !== shop || this.qb.root.dataset.owned !== String(owned)) {
      this.qb.shop = shop;
      this.qb.root.dataset.owned = String(owned);
      this.qb.label.innerHTML = `${shopIcon(shop)}<span class="lv"></span>`;
      this.qb.label.setAttribute('aria-label', L(SHOPS[shop].name));
    }
    const lv = this.qb.label.querySelector('.lv')!;
    for (const b of [this.qb.cook, this.qb.collect, this.qb.level, this.qb.staff, this.qb.more]) b.style.display = owned ? '' : 'none';
    this.qb.open.style.display = owned ? 'none' : '';
    if (!owned) {
      setText(lv, L(SHOPS[shop].name));
      const c = g.unlockCost(shop);
      const key = `${money(c)}|${s.money >= c}`;
      if (this.qb.open.dataset.k !== key) { this.qb.open.dataset.k = key; this.qb.open.innerHTML = `<b>${t('open')}</b><small>${money(c)}</small>`; }
      this.qb.open.disabled = s.money < c;
      this.qb.open.style.setProperty('--fill', `${Math.min(100, (s.money / c) * 100)}%`);
    } else {
      const st = s.shops[shop];
      setText(lv, `Lv ${st.level}`);
      // kasa
      if (st.manager) { this.qb.collect.style.display = 'none'; }
      else {
        const k = `💰|${money(st.register)}`;
        if (this.qb.collect.dataset.k !== k) { this.qb.collect.dataset.k = k; this.qb.collect.innerHTML = `<b>${icon('coin')}</b><small>${money(st.register)}</small>`; }
        this.qb.collect.disabled = st.register <= 0;
        this.qb.collect.setAttribute('aria-label', `${t('collect')} ${money(st.register)}`);
        const r = g.rates[shop];
        this.qb.collect.classList.toggle('full', st.register >= registerCap(r, g.mods) * 0.999 && st.register > 0);
      }
      // seviye
      const n = this.levelCount(shop);
      const lc = levelCost(shop, st.level, n);
      const lk = `${n}|${money(lc)}`;
      if (this.qb.level.dataset.k !== lk) { this.qb.level.dataset.k = lk; this.qb.level.innerHTML = `<b>${icon('level')}+${n}</b><small>${money(lc)}</small>`; this.qb.level.setAttribute('aria-label', `${t('level')} +${n} ${money(lc)}`); }
      this.qb.level.disabled = lc > s.money;
      this.qb.level.classList.toggle('can', lc <= s.money);
      // çalışan, en sonunda müdür
      let sk: string;
      let dis: boolean;
      if (st.staff < MAX_STAFF) { const c = staffCost(shop, st.staff); sk = `staff|${money(c)}`; dis = c > s.money; if (this.qb.staff.dataset.k !== sk) { this.qb.staff.dataset.k = sk; this.qb.staff.innerHTML = `<b>${icon('staff')}+1</b><small>${money(c)}</small>`; this.qb.staff.setAttribute('aria-label', `${t('hire')} ${money(c)}`); } }
      else if (!st.manager) { const c = SHOPS[shop].managerCost; sk = `mgr|${money(c)}`; dis = c > s.money; if (this.qb.staff.dataset.k !== sk) { this.qb.staff.dataset.k = sk; this.qb.staff.innerHTML = `<b>${icon('manager')}</b><small>${money(c)}</small>`; this.qb.staff.setAttribute('aria-label', `${t('manager')} ${money(c)}`); } }
      else { sk = 'max'; dis = true; if (this.qb.staff.dataset.k !== sk) { this.qb.staff.dataset.k = sk; this.qb.staff.innerHTML = `<b>${icon('staff')}</b><small>${t('max')}</small>`; } }
      this.qb.staff.disabled = dis;
      // kuyruk uzunsa çalışan düğmesi dikkat çeker
      this.qb.staff.classList.toggle('hint', !dis && g.rates[shop].bottleneck === 'staff');
    }
    this.updateGoal();
  }

  private quickCollect() {
    const i = this.qb.shop;
    const r = this.qb.collect.getBoundingClientRect();
    const v = this.game.collect(i);
    if (v <= 0) { audio.play('error'); return; }
    audio.play('coin');
    haptic('light');
    this.float(r.left + r.width / 2, r.top - 10, `+${money(v)}`, 'big');
    this.coinFly(r.left + r.width / 2, r.top, 6);
  }

  private quickLevel() {
    const g = this.game;
    const i = this.qb.shop;
    const n = g.buyLevels(i, this.buyMode === 'max' ? 'max' : this.levelCount(i));
    if (n <= 0) { audio.play('error'); return; }
    audio.play('buy');
    haptic('light');
    this.world?.popShop(i);
    if (g.s.tutorial === 1 && g.s.shops[0].level >= 3) g.s.tutorial = 2;
  }

  private quickStaff() {
    const g = this.game;
    const i = this.qb.shop;
    const st = g.s.shops[i];
    const ok = st.staff < MAX_STAFF ? g.hire(i) : g.hireManager(i);
    if (!ok) { audio.play('error'); return; }
    audio.play(st.manager ? 'unlock' : 'level');
    haptic('medium');
    this.world?.popShop(i, true);
    if (st.manager) { this.confetti(); this.toast('👔', `${L(SHOPS[i].name)}: ${t('hasManager')}`); }
  }

  private quickOpen() {
    const g = this.game;
    const i = this.qb.shop;
    if (g.buyLevels(i, 1) <= 0) { audio.play('error'); return; }
    audio.play('unlock');
    haptic('heavy');
    this.confetti();
    this.world?.focusShop(i);
    if (g.s.tutorial === 3) g.s.tutorial = 99;
  }

  /** Sıradaki hedef: yeni tezgâh, sonra süs, sonra taşınma */
  private goal(): { label: string; cost: number; go: () => void } | null {
    const g = this.game;
    const s = g.s;
    const next = s.shops.findIndex((x) => x.level <= 0);
    if (next >= 0) return { label: `${t('goalOpen')}: ${L(SHOPS[next].name)}`, cost: g.unlockCost(next), go: () => this.world?.focusShop(next) };
    const d = s.decor.indexOf(false);
    if (d >= 0) return { label: `${t('goalDecor')}: ${L(DECOR[d].name)}`, cost: DECOR[d].cost, go: () => this.open('decor') };
    if (g.canPrestige()) return { label: t('goalMove'), cost: 0, go: () => this.open('move') };
    return null;
  }

  private updateGoal() {
    const gl = this.goal();
    if (!gl) { this.goalEl.style.display = 'none'; return; }
    this.goalEl.style.display = '';
    const f = gl.cost > 0 ? Math.min(1, this.game.s.money / gl.cost) : 1;
    const key = `${gl.label}|${Math.floor(f * 50)}`;
    if (this.goalEl.dataset.k === key) return;
    this.goalEl.dataset.k = key;
    this.goalEl.classList.toggle('ready', f >= 1);
    this.goalEl.style.setProperty('--fill', `${f * 100}%`);
    this.goalEl.innerHTML = `<span class="tgt">🎯</span><span class="gl">${gl.label}</span>${gl.cost > 0 ? `<small>${money(Math.min(this.game.s.money, gl.cost))} / ${money(gl.cost)}</small>` : ''}`;
  }

  private goToGoal() {
    audio.play('tap');
    this.goal()?.go();
  }

  // ---------- Elle servis ----------
  private orderEls = new Map<number, El>();

  /** Bekleyen her müşterinin başında sipariş baloncuğu: ne istediği ve sabrı. Dokununca servis. */
  private updateOrders() {
    const g = this.game;
    const seen = new Set<number>();
    if (this.world) {
      // Kenardaki müşterinin baloncuğu ekran dışına taşmasın: yatayda ekranın içine sıkıştırılır,
      // böylece her zaman dokunulabilir (baloncuk 52 px; kenardan en az ORDER_EDGE px)
      const maxX = window.innerWidth - ORDER_EDGE;
      const occupied: {x:number; y:number}[] = [];
      for (const pt of this.world.orderPoints()) {
        const c = g.waiting[pt.shop]?.find((x) => x.id === pt.id);
        if (!c) continue;
        const p = this.world.project(pt.v);
        if (!p.visible) continue;
        seen.add(pt.id);
        let b = this.orderEls.get(pt.id);
        if (!b) {
          const id = pt.id;
          const shop = pt.shop;
          const stars = c.recipe > 0 ? `<i class="rx">${'★'.repeat(c.recipe)}</i>` : '';
          b = h('button', { class: 'order-bubble', 'aria-label': t('serveCustomer'), html: `<span class="pt">${shopIcon(shop)}</span>${stars}` });
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.serveCustomer(shop, id, b!); });
          this.bubbleLayer.append(b);
          this.orderEls.set(id, b);
        }
        // Aynı sıradaki siparişler üst üste bindiğinde yakındaki boş konumu kullan.
        const x = Math.min(maxX, Math.max(ORDER_EDGE, p.x));
        const anchor = { x, y: p.y };
        for (const [dx, dy] of ORDER_OFFSETS) {
          const ax = x + dx, ay = p.y + dy;
          if (ax < ORDER_EDGE || ax > maxX || ay < 120 || ay > window.innerHeight - 132) continue;
          if (occupied.some(o => (ax - o.x) ** 2 + (ay - o.y) ** 2 < 54 ** 2)) continue;
          anchor.x = ax;
          anchor.y = ay;
          break;
        }
        occupied.push(anchor);
        this.place(b, anchor.x, anchor.y);
        // sabır halkası: yeşil → sarı → kırmızı
        const f = Math.max(0, 1 - c.waited / c.patience);
        const key = String(Math.ceil(f * 40));
        if (b.dataset.k !== key) {
          b.dataset.k = key;
          const col = f > 0.5 ? '#3fbf7f' : f > 0.25 ? '#f2b632' : '#e8563f';
          b.style.setProperty('--ring', `conic-gradient(${col} ${f * 360}deg, rgba(255,255,255,.35) 0)`);
          b.classList.toggle('late', f <= 0.25);
        }
      }
    }
    for (const [id, b] of this.orderEls) {
      if (seen.has(id)) continue;
      b.remove();
      this.orderEls.delete(id);
    }
  }

  private serveCustomer(shop: number, id: number, b: El) {
    audio.unlock();
    const g = this.game;
    const r = g.serveByHand(shop, id);
    if (!r) return;
    const rect = b.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top;
    audio.play('coin');
    haptic(r.combo >= 5 ? 'medium' : 'light');
    this.float(x, y - 10, `+${money(r.money)}`, 'big');
    if (r.tip > HAND.tipMax * 0.6) this.float(x, y - 44, t('tipFast'), 'tip');
    if (r.combo >= 2) this.float(x, y - (r.tip > HAND.tipMax * 0.6 ? 74 : 44), `${t('combo')} ×${r.combo}`, r.combo >= 5 ? 'combo hot' : 'combo');
    this.coinFly(x, y, 3);
    b.remove();
    this.orderEls.delete(id);
    if (g.s.tutorial === 0 && g.s.stats.handServed >= 3) g.s.tutorial = 1;
  }

  private updateBubbles() {
    const g = this.game;
    const s = g.s;
    if (!this.world) return;
    g.rates.forEach((r, i) => {
      const b = this.bubbles[i];
      const sh = s.shops[i];
      if (!r.owned) { b.style.display = 'none'; return; }
      const p = this.world.project(this.world.shopAnchor(i));
      if (!p.visible) { b.style.display = 'none'; return; }
      this.place(b, p.x, p.y);
      if (sh.manager) {
        if (b.dataset.k !== 'mgr') { b.className = 'bubble mgr'; b.dataset.k = 'mgr'; }
        const sp = s.special === i;
        const txt = `${money(r.income)}${t('perSec')}${sp ? '*' : ''}`;
        if (b.dataset.t !== txt) { b.dataset.t = txt; b.innerHTML = `${icon(sp ? 'star' : 'manager')}<span>${money(r.income)}${t('perSec')}</span>`; b.classList.toggle('special', sp); }
      } else {
        const cap = registerCap(r, g.mods);
        const f = Math.min(1, sh.register / cap);
        const full = f >= 0.999;
        const cls = `bubble${full ? ' full' : ''}`;
        if (b.className !== cls) b.className = cls;
        b.dataset.k = 'reg';
        const deg = Math.floor(f * 360);
        const sp = s.special === i;
        const key = `${Math.floor(deg / 6)}|${money(sh.register)}|${sp}`;
        if (b.dataset.t !== key) { b.dataset.t = key; b.innerHTML = `<span class="ring" style="background:conic-gradient(#f2b632 ${deg}deg,#eee ${deg}deg)">${icon('coin')}</span>${money(sh.register)}${sp ? icon('star') : ''}`; }
      }
    });
    const pi = s.shops.findIndex((x) => x.level <= 0);
    if (pi >= 0) {
      const p = this.world.project(this.world.shopAnchor(pi).setY(3.2));
      if (p.visible) {
        const cost = g.unlockCost(pi);
        const can = s.money >= cost;
        this.place(this.plotBubble, p.x, p.y);
        this.plotBubble.className = `bubble plot${can ? ' can' : ''}`;
        const txt = `${pi}|${money(cost)}`;
        if (this.plotBubble.dataset.t !== txt) { this.plotBubble.dataset.t = txt; this.plotBubble.innerHTML = `${shopIcon(pi)}<span>${money(cost)}</span>`; }
      } else this.plotBubble.style.display = 'none';
    } else this.plotBubble.style.display = 'none';
  }

  // ---------- Dokunma işlemleri ----------
  tapShop(i: number, x?: number, y?: number) {
    audio.unlock();
    const g = this.game;
    const v = g.collect(i);
    if (v > 0) {
      // kasa doluysa yalnızca toplanır: oyun akışı panelle bölünmez
      audio.play('coin');
      haptic('light');
      const p = x !== undefined ? { x, y: y! } : this.world.project(this.world.shopAnchor(i));
      this.float(p.x, p.y - 20, `+${money(v)}`, 'big');
      this.coinFly(p.x, p.y, 7);
      return;
    }
    audio.play('tap');
    this.openShop(i);
  }

  onServe(i: number) {
    const g = this.game;
    const sh = g.s.shops[i];
    if (!sh.manager || !this.world) return;
    this.servePops[i]++;
    const now = performance.now();
    if (now - this.lastPopIncome[i] < 1400) return;
    this.lastPopIncome[i] = now;
    const r = g.rates[i];
    const p = this.world.project(this.world.shopAnchor(i).setY(4.6));
    if (p.visible) this.float(p.x + (Math.random() - 0.5) * 30, p.y, `+${money(r.income * 1.4)}`);
  }

  onCat(p: { x: number; y: number }, id: number) {
    audio.unlock();
    const v = this.game.petCat();
    audio.play('meow');
    haptic('light');
    const name = CAT_NAMES[id] ?? '';
    this.float(p.x, p.y - 30, `${name} 💕 +${money(v)}`);
    this.game.meetCat(id);
  }

  onDog(p: { x: number; y: number }, id: number) {
    audio.unlock();
    const v = this.game.petDog();
    audio.play('woof');
    haptic('light');
    this.float(p.x, p.y - 30, `${['Karabaş', 'Çomar'][id] ?? ''} 💛 +${money(v)}`);
  }

  onSpecial(p: { x: number; y: number }) {
    const r = this.game.catchSpecial();
    if (!r) return;
    audio.play('special');
    haptic('heavy');
    this.float(p.x, p.y - 30, `+${money(r.money)}`, 'big');
    if (r.gems) setTimeout(() => this.float(p.x, p.y + 10, `+${r.gems} 🧿`, 'gem'), 200);
    this.toast('✨', t('caught'));
  }

  private onBoost() {
    audio.unlock();
    const g = this.game;
    if (g.s.boostT > 0 || g.s.boostCd > 0) {
      this.modal(
        '🌾 ' + t('boost'),
        `${t('boostDesc')}`,
        [
          { label: `${t('extend')} (+${(BOOST_DURATION * 2) / 60} ${t('minutes')})<small>${GEM_COSTS.boostExtend} 🧿</small>`, cls: 'gold', disabled: g.s.gems < GEM_COSTS.boostExtend, fn: () => { if (g.extendBoostWithGems()) { audio.play('level'); } } },
          { label: t('close'), cls: 'blue', fn: () => {} },
        ],
      );
      return;
    }
    if (g.activateBoost()) {
      audio.play('unlock');
      haptic('medium');
      this.toast('🌾', `${t('boost')}! ${t('boostDesc')}`);
    }
  }

  // ---------- Paneller ----------
  open(id: Exclude<PanelId, null>) {
    audio.unlock();
    audio.play('whoosh');
    this.panel = id;
    this.sheet.classList.remove('awn');
    this.sheetHead.innerHTML = '';
    this.sheetBody.innerHTML = '';
    this.panelUpdate = null;
    const builders: Record<string, () => void> = {
      shop: () => buildShopPanel(this), plot: () => buildPlotPanel(this), shops: () => buildShopsPanel(this),
      decor: () => buildDecorPanel(this), upgrades: () => buildUpgradesPanel(this), tasks: () => buildTasksPanel(this),
      move: () => buildMovePanel(this), settings: () => buildSettingsPanel(this), privacy: () => buildPrivacyPanel(this),
    };
    builders[id]();
    this.sheetBody.scrollTop = 0;
    this.sheet.classList.add('show');
    this.sheet.setAttribute('aria-hidden', 'false');
    this.sheet.setAttribute('aria-label', this.sheetHead.querySelector('.ttl')?.textContent ?? '');
    this.sheetBack.classList.add('show');
    (this.panelUpdate as (() => void) | null)?.();
  }

  close() {
    this.panel = null;
    this.panelUpdate = null;
    this.sheet.classList.remove('show');
    this.sheet.setAttribute('aria-hidden', 'true');
    this.sheetBack.classList.remove('show');
  }

  openShop(i: number) {
    this.panelShop = i;
    this.world?.focusShop(i);
    this.open('shop');
  }

  openPlot(i: number) {
    this.panelShop = i;
    this.world?.focusShop(i);
    this.open('plot');
  }

  head(em: string, title: string, sub?: string) {
    this.sheetHead.append(
      h('div', { class: 'big-em', html: em }),
      h('div', { class: 'grow' }, h('div', { class: 'ttl' }, title), sub ? h('div', { class: 'sub' }, sub) : null),
      h('button', { class: 'x-btn', onclick: () => this.close(), 'aria-label': t('close') }, '✕'),
    );
  }

  modeSeg(onChange: () => void): El {
    const seg = h('div', { class: 'seg' });
    const opts: (1 | 10 | 'max')[] = [1, 10, 'max'];
    const render = () => {
      seg.innerHTML = '';
      for (const o of opts) {
        seg.append(h('button', { class: this.buyMode === o ? 'on' : '', onclick: () => { this.buyMode = o; render(); onChange(); audio.play('tap'); } }, o === 'max' ? t('max') : `×${o}`));
      }
    };
    render();
    return seg;
  }

  levelCount(i: number): number {
    const s = this.game.s;
    const sh = s.shops[i];
    if (this.buyMode === 'max') return Math.max(1, maxAffordable(i, sh.level, s.money));
    return this.buyMode;
  }

  /** Mevsim etkinliğini duyurur (açılışta ve mevsim değişince) */
  announceSeason() {
    const se = this.game.season;
    if (se) this.toast(se.icon, `${L(se.name)} ${t('seasonStart')}`);
  }

  // ---------- Modal / bildirim / yazı ----------
  private modalQueue: (() => void)[] = [];
  private modalBusy(show: () => void): boolean {
    if (this.modalBack.classList.contains('show')) {
      this.modalQueue.push(show);
      return true;
    }
    return false;
  }

  modal(title: string, text: string, buttons: { label: string; cls?: string; disabled?: boolean; fn: () => void }[], bigText?: string) {
    if (this.modalBusy(() => this.modal(title, text, buttons, bigText))) return;
    this.modalBack.innerHTML = '';
    const btns = h('div', { class: 'btns' });
    for (const b of buttons) {
      const el = h('button', { class: `btn ${b.cls ?? ''}`, html: b.label }) as HTMLButtonElement;
      el.disabled = !!b.disabled;
      el.addEventListener('click', () => { audio.play('tap'); this.closeModal(); b.fn(); });
      btns.append(el);
    }
    this.modalBack.append(h('div', { class: 'modal' }, h('h2', {}, title), bigText ? h('div', { class: 'big' }, bigText) : null, h('p', {}, text), btns));
    this.modalBack.classList.add('show');
  }

  closeModal() {
    this.modalBack.classList.remove('show');
    const next = this.modalQueue.shift();
    if (next) setTimeout(next, 280);
  }

  toast(em: string, text: string) {
    const el = h('div', { class: 'toast' }, h('span', { class: 'em' }, em), text);
    this.toasts.append(el);
    setTimeout(() => el.remove(), 3100);
    while (this.toasts.children.length > 3) this.toasts.firstChild?.remove();
  }

  float(x: number, y: number, text: string, cls = '') {
    const el = h('div', { class: `float ${cls}`, style: `left:${x}px;top:${y}px` }, text);
    this.root.append(el);
    setTimeout(() => el.remove(), 1150);
  }

  loginModal() {
    if (this.modalBusy(() => this.loginModal())) return;
    const g = this.game;
    const day = g.loginDay();
    this.modalBack.innerHTML = '';
    const row = h('div', { class: 'login-row' });
    LOGIN_REWARDS.forEach((rw, k) => {
      const lbl = rw.gems && rw.cashSec ? `+${rw.gems}🧿 +${rw.cashSec / 3600}${t('hours')}` : rw.gems ? `+${rw.gems} 🧿` : `${rw.cashSec / 3600 >= 1 ? rw.cashSec / 3600 + ' ' + t('hours') : rw.cashSec / 60 + ' ' + t('minutes')}`;
      row.append(h('div', { class: `lday${k < day ? ' past' : k === day ? ' today' : ''}` }, h('div', { class: 'ln' }, `${t('day')} ${k + 1}`), h('div', { class: 'li' }, k < day ? '✓' : rw.icon), h('div', { class: 'lr' }, lbl)));
    });
    const btn = h('button', { class: 'btn gold wide', onclick: () => {
      const r = g.claimLogin();
      this.closeModal();
      if (r) {
        audio.play('unlock');
        haptic('heavy');
        this.confetti();
        if (r.money) this.float(window.innerWidth / 2, window.innerHeight * 0.45, `+${money(r.money)}`, 'big');
        if (r.gems) setTimeout(() => this.float(window.innerWidth / 2, window.innerHeight * 0.5, `+${r.gems} 🧿`, 'gem'), 250);
      }
    } }, `🎁 ${t('claim')}`);
    this.modalBack.append(h('div', { class: 'modal wide-modal' }, h('h2', {}, `📅 ${t('dailyReward')}`), h('p', {}, `${t('streak')}: ${g.s.login.streak} ${t('days')}`), row, btn));
    this.modalBack.classList.add('show');
  }

  // ---------- Başlangıç ekranı ----------
  titleScreen(onStart: () => void) {
    this.root.classList.add('title');
    const el = h('div', { class: 'title-screen' },
      h('div', { class: 'title-logo', html: `Lezzet<br>S<span class="title-simit">${shopIcon(0)}</span>kağı`, 'aria-label': 'Lezzet Sokağı' }),
      h('div', { class: 'title-tag' }, t('tagline')),
      h('button', { class: 'btn gold title-btn', onclick: () => {
        audio.unlock();
        audio.play('unlock');
        haptic('medium');
        el.classList.add('out');
        this.root.classList.remove('title');
        setTimeout(() => el.remove(), 500);
        onStart();
      } }, `▶ ${t('start')}`),
    );
    this.root.append(el);
  }

  // ---------- Fotoğraf modu ----------
  photoMode() {
    audio.unlock();
    audio.play('tap');
    this.close();
    this.root.classList.add('photo');
    const bar = h('div', { class: 'photo-bar' },
      h('div', { class: 'photo-hint' }, t('photoHint')),
      h('div', { class: 'photo-btns' },
        h('button', { class: 'x-btn big', onclick: () => { bar.remove(); this.root.classList.remove('photo'); } }, '✕'),
        h('button', { class: 'shutter', 'aria-label': t('photo'), onclick: () => this.snap(bar) }),
        h('div', { class: 'gap' }),
      ),
    );
    this.root.append(bar);
  }

  private snap(bar: El) {
    if (!this.world) return;
    const raw = this.world.capture();
    audio.play('whoosh');
    haptic('medium');
    const flash = h('div', { class: 'flash' });
    this.root.append(flash);
    setTimeout(() => flash.remove(), 500);
    // imza ekle
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const s = Math.max(1, c.width / 420);
      g.font = `800 ${Math.round(22 * s)}px "Baloo 2", sans-serif`;
      g.textAlign = 'right';
      const label = `Lezzet Sokağı · ${L(DISTRICTS[this.game.s.prestiges % DISTRICTS.length].name)}`;
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.fillText(label, c.width - 14 * s + 2 * s, c.height - 16 * s + 2 * s);
      g.fillStyle = '#ffe9b0';
      g.fillText(label, c.width - 14 * s, c.height - 16 * s);
      const url = c.toDataURL('image/jpeg', 0.9);
      bar.remove();
      this.root.classList.remove('photo');
      this.photoPreview(url);
    };
    img.src = raw;
  }

  private photoPreview(url: string) {
    const back = h('div', { class: 'photo-preview' });
    const note = h('div', { class: 'small-note' });
    back.append(
      h('img', { src: url, alt: t('photoTitle') }),
      note,
      h('div', { class: 'btns' },
        h('button', { class: 'btn gold', onclick: async () => {
          const ok = await shareImage(url, t('photoTitle'), t('photoTitle'));
          if (!ok) note.textContent = t('saveHint');
        } }, t('share')),
        h('button', { class: 'btn blue', onclick: () => back.remove() }, t('close')),
      ),
    );
    this.root.append(back);
  }

  /** Paraların para sayacına uçması */
  coinFly(x: number, y: number, n = 6) {
    if (REDUCED_MOTION.matches) return;
    const target = this.moneyEl.getBoundingClientRect();
    const tx = target.left + 18;
    const ty = target.top + target.height / 2;
    for (let k = 0; k < n; k++) {
      const el = h('div', { class: 'fly-coin', html: icon('coin'), style: `left:${x}px;top:${y}px` });
      this.root.append(el);
      const sx = (Math.random() - 0.5) * 80;
      const sy = -30 - Math.random() * 50;
      const anim = el.animate([
        { transform: 'translate(-50%,-50%) scale(.6)', opacity: 1 },
        { transform: `translate(calc(-50% + ${sx}px), calc(-50% + ${sy}px)) scale(1.1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(calc(-50% + ${tx - x}px), calc(-50% + ${ty - y}px)) scale(.55)`, opacity: 0.9 },
      ], { duration: 650 + k * 60, easing: 'cubic-bezier(.5,0,.6,1)', delay: k * 35 });
      anim.onfinish = () => {
        el.remove();
        if (k === n - 1) {
          this.moneyEl.classList.remove('bump');
          void this.moneyEl.offsetWidth;
          this.moneyEl.classList.add('bump');
          audio.play('coin');
        }
      };
    }
  }

  /** Kutlama konfetisi */
  confetti() {
    if (REDUCED_MOTION.matches) return;
    const cols = ['#e84a3b', '#f2b632', '#23a38f', '#2f6fa3', '#ff8fa3', '#fff'];
    for (let i = 0; i < 36; i++) {
      const el = h('i', { class: 'conf', style: `left:${50 + (Math.random() - 0.5) * 20}%;background:${cols[i % cols.length]};--dx:${(Math.random() - 0.5) * 360}px;--dy:${-160 - Math.random() * 260}px;--r:${Math.random() * 720}deg;animation-delay:${Math.random() * 0.15}s` });
      this.root.append(el);
      setTimeout(() => el.remove(), 1800);
    }
  }

  offlineModal(v: number, sec: number, capped: boolean) {
    const g = this.game;
    this.modal('👋 ' + t('welcomeBack'), `${t('awayEarned')} (${duration(sec)})${capped ? '. ' + t('awayCapped') : ''}`, [
      { label: t('ok'), cls: 'blue', fn: () => { g.addMoney(v); audio.play('coin'); } },
      { label: `${t('double')}<small>${GEM_COSTS.offlineDouble} 🧿</small>`, cls: 'gold', disabled: g.s.gems < GEM_COSTS.offlineDouble, fn: () => {
        if (g.s.gems >= GEM_COSTS.offlineDouble) { g.s.gems -= GEM_COSTS.offlineDouble; g.addMoney(v * 2); audio.play('unlock'); } else g.addMoney(v);
      } },
    ], money(v));
  }

  // ---------- Oyun olayları ----------
  private onGameEvent(e: GameEvent) {
    switch (e.type) {
      case 'achievement': {
        const a = ACHIEVEMENTS.find((x) => x.id === e.id)!;
        audio.play('achieve');
        haptic('medium');
        this.toast(a.icon, `${t('achUnlocked')}: ${L(a.name)} · +${a.reward} 🧿`);
        break;
      }
      case 'task-done':
        audio.play('achieve');
        this.toast('✅', t('taskDone'));
        break;
      case 'milestone':
        audio.play('level');
        this.toast(SHOPS[e.shop].icon, `${L(SHOPS[e.shop].name)}: ${e.level} ${t('milestone')}`);
        break;
      case 'unlock':
        this.toast(SHOPS[e.shop].icon, `${L(SHOPS[e.shop].name)} ${t('newShop')}`);
        break;
      case 'event-start': {
        const ev = EVENTS.find((x) => x.id === e.id)!;
        audio.play(ev.tappable ? 'special' : 'horn');
        break;
      }
      case 'weather':
        if (e.weather === 'rain') this.toast('🌧️', t('weather_rain'));
        if (e.weather === 'snow') this.toast('❄️', t('weather_snow'));
        break;
      case 'daily-special':
        audio.play('special');
        this.toast('⭐', `${t('dailySpecial')}: ${L(SHOPS[e.shop].name)} — ${t('dailySpecialDesc')}`);
        break;
      case 'order-start': {
        const o = this.game.s.order;
        if (o) { audio.play('special'); this.toast(ORDER_KINDS[o.kind].icon, `${t('newOrder')}: ${L(ORDER_KINDS[o.kind].name)}`); }
        break;
      }
      case 'order-done':
        audio.play('achieve');
        haptic('medium');
        this.toast('📦', `${t('orderDone')} +${money(e.money)} · +${e.gems} 🧿`);
        this.confetti();
        break;
      case 'order-fail':
        audio.play('error');
        this.toast('⌛', t('orderFail'));
        break;
      case 'recipe': {
        const d = SHOPS[e.shop];
        audio.play('achieve');
        this.toast('📖', `${t('recipeNew')}: ${MENU[d.id]?.[getLang()]?.[e.index] ?? ''} (${L(d.name)}) · ${t('recipeBonus')}`);
        this.world?.popShop(e.shop, true);
        break;
      }
      case 'season-goal':
        audio.play('achieve');
        this.toast('🎖️', t('seasonGoalReady'));
        break;
      case 'day-end': {
        const r = e.report;
        this.toast('📊', `${t('dayEnd')}: +${money(r.earned)} · ${fmt(r.served)} ${t('customers')}${r.lost ? ` · ${r.lost} ${t('lostShort')}` : ''}`);
        if (this.panel === 'shops') this.open('shops');
        break;
      }
      case 'season':
        if (e.id) { audio.play('special'); this.announceSeason(); } else this.toast('🍂', t('seasonEnd'));
        if (this.panel === 'decor') this.open('decor');
        break;
      case 'cat-met':
        this.toast('🐈', `${t('newCat')}: ${CAT_NAMES[e.id]} · +2 🧿`);
        break;
    }
  }

  // ---------- Öğretici ----------
  private updateTutorial() {
    const s = this.game.s;
    const step = s.tutorial;
    if (step >= 99 || this.panel === 'settings') {
      this.coach.classList.remove('show');
      this.pointer.classList.remove('show');
      return;
    }
    const msgs: StrKey[] = ['tut0', 'tut1', 'tut2', 'tut3'];
    const key = msgs[Math.min(step, 3)];
    this.coach.classList.add('show');
    // panel açıkken balon gizlenir; ipucu panelin içinde gösterilir
    this.coach.style.display = this.panel ? 'none' : '';
    if (this.coachText.dataset.k !== key) {
      this.coachText.dataset.k = key;
      this.coachText.innerHTML = '';
      this.coachText.append(t(key));
      const actions = this.coach.querySelector('.actions');
      actions?.remove();
      const act = h('div', { class: 'actions' });
      if (step >= 2) act.append(h('button', { class: 'next', onclick: () => { s.tutorial = step >= 3 ? 99 : step + 1; audio.play('tap'); this.coachText.dataset.k = ''; } }, t('tutNext')));
      act.append(h('button', { class: 'skip', onclick: () => { s.tutorial = 99; audio.play('tap'); } }, t('tutSkip')));
      this.coach.append(act);
    }
    // işaretçi: ilk adımda simit tezgâhının baloncuğu
    if (step === 0 && this.world && !this.panel) {
      // ilk adım: bekleyen ilk müşterinin siparişi; yoksa tezgâh
      const first = this.game.waiting[0][0];
      const pt = first && this.world.orderPoints().find((x) => x.id === first.id);
      const p = this.world.project(pt ? pt.v : this.world.shopAnchor(0).setY(6.6));
      this.pointer.style.left = `${p.x}px`;
      this.pointer.style.top = `${p.y - (pt ? 92 : 60)}px`;
      this.pointer.classList.add('show');
    } else if ((step === 1 || step === 3) && this.world && !this.panel) {
      // ikinci adım: hızlı çubuktaki kasa ya da seviye düğmesi; dördüncü adım: hedef
      const el = step === 3 ? this.goalEl : this.game.s.shops[0].register > 0 && this.game.s.money < levelCost(0, this.game.s.shops[0].level, 1) ? this.qb.collect : this.qb.level;
      const r = el.getBoundingClientRect();
      if (r.width > 0) {
        this.pointer.style.left = `${r.left + Math.min(r.width / 2, 60)}px`;
        this.pointer.style.top = `${r.top - 44}px`;
        this.pointer.classList.add('show');
      } else this.pointer.classList.remove('show');
    } else this.pointer.classList.remove('show');
    if (step === 1 && this.panel === 'shop' && this.game.s.shops[0].level >= 3) s.tutorial = 2;
  }

  get lang() {
    return getLang();
  }
}

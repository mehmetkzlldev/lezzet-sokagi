// Mutfak ekranı: pişirme oyununun arayüzü (mutfak menüsü, mesai, sonuç).
// Kurallar src/game/cook.ts içindedir; burası yalnızca gösterir ve dokunuşları iletir.
import { SHOPS } from '../game/data.ts';
import { COOK_DAYS, type StationDef } from '../game/kitchens.ts';
import { Shift, COOK, shiftGoal, goalProgress, type CookEvent, type CookUpgrades, type Customer, type OrderItem } from '../game/cook.ts';
import type { Game } from '../game/sim.ts';
import { t, L, money, type StrKey } from '../i18n.ts';
import { audio } from '../audio.ts';
import { haptic } from '../platform.ts';
import { icon, shopIcon } from './icons.ts';
import { foodIcon, applianceIcon, dishArt, TRASH_ICON } from './food-icons.ts';
import { portrait, portraitCount } from './atlas.ts';
import { h, type El } from './dom.ts';

function goalTitle(day: number) {
  const type = shiftGoal(day).type;
  return t(type === 'serve' ? 'ckGoalServe' : type === 'combo' ? 'ckGoalCombo' : 'ckGoalStars');
}

export interface CookHooks {
  /** Mutfaktan sokağa dönülünce */
  onClose: () => void;
  save: () => void;
}

/** İlerleme çubuğunun sonu: tüm siparişlerin değerinin bu katı (bahşişlerle aşılabilir) */
const BAR_MAX = 1.15;
/** Sonuç kartı belirdikten sonra düğmelerin dokunuş almadığı süre (ms). Mesai biterken hızlı
 *  dokunan oyuncu, parmağının altında beliren "Sonraki gün" düğmesine yanlışlıkla basmasın. */
const RESULT_ARM_MS = 700;
const UP_KEYS: (keyof CookUpgrades)[] = ['speed', 'slots', 'plates', 'patience', 'price'];
const UP_ICON: Record<keyof CookUpgrades, string> = { speed: 'u_speed', slots: 'level', plates: 'shop', patience: 'walker', price: 'coin' };

/** Yalnızca değişince yaz */
function set(el: El, key: string, html: () => string) {
  if (el.dataset.k === key) return;
  el.dataset.k = key;
  el.innerHTML = html();
}

export class CookUI {
  private root: El;
  private game: Game;
  private hooks: CookHooks;
  private shop = 0;
  private faces = new Map<number, number>();
  private day = 1;
  private shift: Shift | null = null;
  private paused = false;
  private finished = false;
  /** İlk mesailerde adım adım ipucu gösterilir */
  guide = false;
  // mesai ekranının parçaları
  private els!: {
    money: El; left: El; bar: El; stars: El[]; hint: El; status: El; streak: El; help: El;
    spots: El[]; slots: Map<string, El[]>; plates: El[]; drinks: Map<string, El[]>;
    bases: Map<string, El>; tops: Map<string, El>; floats: El;
  };

  /** Zaman çarpanı (yalnızca otomatik testler hızlandırmak için değiştirir) */
  speed = 1;

  constructor(root: El, game: Game, hooks: CookHooks) {
    this.root = root;
    this.game = game;
    this.hooks = hooks;
    // geri tuşu ve Escape: mesaideyken sorar, menüde ve sonuçta kapatır
    const back = (e: Event) => {
      if (!this.active) return;
      e.stopImmediatePropagation();
      if (this.root.querySelector('.ck-overlay .small')) return;
      this.askQuit();
    };
    window.addEventListener('native-back', back, true);
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') back(e); }, true);
  }

  /** Mutfak açık mı (menü, mesai ya da sonuç) */
  get active(): boolean {
    return this.root.classList.contains('show');
  }

  /** Mesai sürüyor mu (sokaktaki müşteriler bekletilir) */
  get inShift(): boolean {
    return !!this.shift && !this.finished;
  }

  private show() {
    this.root.classList.add('show');
    this.root.setAttribute('aria-hidden', 'false');
  }

  close() {
    this.shift = null;
    this.finished = false;
    this.game.inShift = false;
    this.root.classList.remove('show');
    this.root.setAttribute('aria-hidden', 'true');
    this.root.innerHTML = '';
    this.hooks.onClose();
  }

  // ---------- Mutfak menüsü ----------
  /** Dükkânın mutfak menüsü: gün seçimi, bugünün yemekleri, geliştirmeler */
  openMenu(shop: number) {
    const g = this.game;
    const kit = g.kitchen(shop);
    if (!kit || g.s.shops[shop].level <= 0) return;
    this.shop = shop;
    this.shift = null;
    this.finished = false;
    g.inShift = false;
    const d = SHOPS[shop];
    const prog = g.cookProgress(shop);
    const next = g.cookNextDay(shop);
    let sel = next;
    this.root.innerHTML = '';
    this.root.style.setProperty('--aw1', d.awning[0]);
    this.root.style.setProperty('--aw2', d.awning[1]);
    const dayGrid = h('div', { class: 'ck-days' });
    const mission = h('div', { class: 'shift-brief' });
    const menuBox = h('div', { class: 'ck-menu-list' });
    const playBtn = h('button', { class: 'btn wide ck-play', onclick: () => this.start(shop, sel) }) as HTMLButtonElement;
    const upBox = h('div', {});
    const renderDays = () => {
      dayGrid.innerHTML = '';
      for (let n = 1; n <= COOK_DAYS; n++) {
        const open = n <= next;
        const medal = (prog.medals ?? 0) & (1 << (n - 1));
        const st = prog.stars[n - 1] ?? 0;
        const b = h('button', { class: `ck-daychip${n === sel ? ' on' : ''}${open ? '' : ' locked'}`, 'aria-label': `${t('ckDay')} ${n}`, onclick: () => { if (!open) { audio.play('error'); return; } sel = n; audio.play('tap'); renderDays(); } },
          h('b', { html: open ? String(n) : icon('lock') }), medal ? h('i', { html: icon('trophy') }) : null, h('span', { class: 'st' }, '★'.repeat(st) + '☆'.repeat(3 - st)));
        b.disabled = !open;
        dayGrid.append(b);
      }
      const complete = (prog.medals ?? 0) & (1 << (sel - 1));
      mission.innerHTML = `${icon('trophy')}<span>${goalTitle(sel)} · ${shiftGoal(sel).target}</span><b>${complete ? '✓ ' + t('ckWon') : '+1 ' + icon('gem')}</b>`;
      playBtn.innerHTML = `<span class="lvl-in">▶ ${t('ckDay')} ${sel} — ${t('ckStart')}</span>`;
      menuBox.innerHTML = '';
      for (const dish of kit.dishes) {
        if (dish.unlock > sel) continue;
        menuBox.append(h('div', { class: 'ck-menu-item' }, h('span', { class: 'ic', html: this.dishHtml(dish.base, dish.toppings) }), h('span', {}, L(dish.name)), dish.unlock === sel && sel > 1 ? h('i', {}, t('ckNewDish')) : null));
      }
      for (const dr of kit.drinks) {
        if (dr.unlock > sel) continue;
        menuBox.append(h('div', { class: 'ck-menu-item' }, h('span', { class: 'ic', html: `<span class="ck-dish drink"><span class="b ck-art">${foodIcon(dr.id)}</span></span>` }), h('span', {}, L(dr.name)), dr.unlock === sel && sel > 1 ? h('i', {}, t('ckNewDish')) : null));
      }
    };
    const renderUps = () => {
      upBox.innerHTML = '';
      const up = g.cookUpgrades(shop);
      for (const key of UP_KEYS) {
        const lv = up[key];
        const cost = g.cookUpgradeCost(shop, key);
        const btn = h('button', { class: 'btn', onclick: () => {
          if (g.buyCookUpgrade(shop, key)) { audio.play('buy'); haptic('medium'); this.hooks.save(); } else audio.play('error');
          renderUps();
        } }) as HTMLButtonElement;
        if (lv >= COOK.maxUpgrade) { btn.disabled = true; btn.textContent = t('max'); }
        else { btn.disabled = cost > g.s.money; btn.innerHTML = `${t('buy')}<small>${money(cost)}</small>`; }
        const pips = Array.from({ length: COOK.maxUpgrade }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('');
        upBox.append(h('div', { class: 'row' }, h('div', { class: 'em', html: icon(UP_ICON[key]) }),
          h('div', { class: 'info' }, h('div', { class: 'name', html: `${t(`ckUp_${key}` as StrKey)} <span class="pips">${pips}</span>` }), h('div', { class: 'desc' }, t(`ckUp_${key}D` as StrKey))), btn));
      }
    };
    renderDays();
    renderUps();
    this.root.append(h('div', { class: 'ck-card ck-menu', role: 'dialog', 'aria-label': `${L(d.name)} ${t('ckKitchen')}` },
      h('div', { class: 'ck-card-head' },
        h('div', { class: 'big-em', html: shopIcon(shop) }),
        h('div', { class: 'grow' }, h('div', { class: 'ttl' }, `${L(d.name)} ${t('ckKitchen')}`), h('div', { class: 'sub' }, `${prog.stars.reduce((a, b) => a + b, 0)} / ${COOK_DAYS * 3} ★`)),
        h('button', { class: 'x-btn', 'aria-label': t('close'), onclick: () => this.close() }, '✕'),
      ),
      h('div', { class: 'ck-card-body' },
        h('div', { class: 'section-ttl' }, t('ckChoose')), dayGrid, mission, playBtn,
        h('div', { class: 'section-ttl' }, `🍽️ ${t('ckMenuToday')}`), menuBox,
        h('div', { class: 'section-ttl' }, `🔧 ${t('ckUpgrades')}`), upBox,
      ),
    ));
    this.show();
  }

  /** Yemeğin küçük görseli: temel + üstünde malzemeler */
  private dishHtml(base: string, toppings: string[], chips = false): string {
    const strip = chips && toppings.length ? `<span class="tp">${toppings.map((x) => foodIcon(x)).join('')}</span>` : '';
    return `<span class="ck-dish"><span class="b ck-art">${dishArt(base, toppings)}</span>${strip}</span>`;
  }

  // ---------- Mesai ----------
  start(shop: number, day: number) {
    const g = this.game;
    const kit = g.kitchen(shop);
    if (!kit) return;
    audio.unlock();
    this.shop = shop;
    this.day = Math.min(day, g.cookNextDay(shop));
    this.shift = new Shift(kit, this.day, g.cookUpgrades(shop));
    this.paused = false;
    this.finished = false;
    this.guide = g.s.stats.shifts < 2;
    this.hinted = null;
    this.warnT = 0;
    g.inShift = true;
    this.buildShift();
    this.show();
    audio.play('whoosh');
  }

  private buildShift() {
    const sh = this.shift!;
    const d = SHOPS[this.shop];
    const r = this.root;
    r.replaceChildren();
    this.faces.clear();
    r.style.setProperty('--aw1', d.awning[0]);
    r.style.setProperty('--aw2', d.awning[1]);
    const press = (fn: () => boolean | void) => (e: Event) => { e.preventDefault(); if (this.paused || !this.shift || this.finished) return; const ok = fn(); if (ok === true) { audio.play('tap'); haptic('light'); } this.drain(); this.render(); };
    const btn = (cls: string, label: string, fn: () => boolean | void) => {
      const b = h('button', { class: cls, 'aria-label': label });
      const action = press(fn);
      b.addEventListener('pointerdown', action);
      b.addEventListener('click', e => { if (e.detail === 0) action(e); });
      return b;
    };

    const money = h('div', { class: 'ck-money' });
    const left = h('div', { class: 'ck-left' });
    const bar = h('i', {});
    const stars = COOK.stars.map((th) => h('span', { class: 'ck-star', style: `left:${Math.min(100, (th * 100) / BAR_MAX)}%` }, '★'));
    const hint = h('div', { class: 'ck-hint' });
    const status = h('div', { class: 'shift-goal' });
    const streak = h('div', { class: 'shift-chain' });
    const help = h('button', { class: 'shift-help', 'aria-label': t('ckHelp'), html: icon('mascot') + '?', onclick: () => {
      this.guide = !(this.guide || sh.priority !== null);
      sh.priority = null;
      this.render();
    } });
    const spots = sh.spots.map((_, index) => {
      const spot = h('button', { class: 'ck-spot', 'aria-label': t('ckPriority'), onclick: () => {
        const c = sh.spots[index];
        if (!c || c.leaving || this.paused || this.finished) return;
        sh.prioritize(c.id);
        audio.play('tap');
        this.warnT = 0;
        this.render();
      } });
      return spot;
    });
    const slots = new Map<string, El[]>();
    // İçecek gözleri ocaktan daha dar. Boşluk ve kenarlık payını ayrıca ayır.
    const burners = sh.cookers.reduce((n, c) => n + c.slots.length, 0);
    const cups = sh.drinks.reduce((n, d) => n + d.slots.length, 0);
    const units = burners + cups * .8;
    const padding = sh.cookers.length * 26 + burners * 4 + (cups ? 22 + cups * 4 : 0);
    const cookRow = h('div', {
      class: 'ck-row ck-cookers',
      style: `--units:${units};--gaps:${padding}px`,
    });
    for (const ck of sh.cookers) {
      const list = ck.slots.map((_, i) => btn('ck-slot', L(ck.def.name), () => sh.tapCooker(ck.def.id, i)));
      slots.set(ck.def.id, list);
      cookRow.append(h('div', { class: `ck-appl k-${ck.def.cook!.applianceIcon}` }, h('div', { class: 'ck-appl-name', html: `${applianceIcon(ck.def.cook!.applianceIcon)}<span>${L(ck.def.cook!.appliance)}</span>` }), h('div', { class: 'ck-slots' }, ...list)));
    }
    const plates = sh.plates.map((_, i) => {
      const p = btn('ck-plate', `${t('ckPlate')} ${i + 1}`, () => sh.tapPlate(i));
      const x = h('span', { class: 'ck-trash', role: 'button', 'aria-label': t('ckTrash'), html: TRASH_ICON });
      x.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (this.paused || this.finished) return; if (sh.trashPlate(i)) audio.play('whoosh'); this.render(); });
      const wrap = h('div', { class: 'ck-plate-wrap' }, p, x);
      return wrap;
    });
    const drinks = new Map<string, El[]>();
    const toolRow = cookRow;
    // tüm içecekler tek tepside durur (dar ekranda alt satıra taşmasın)
    if (sh.drinks.length) {
      const tray = h('div', { class: 'ck-drinks' });
      for (const dr of sh.drinks) {
        const list = dr.slots.map((_, i) => btn('ck-drink', L(dr.def.name), () => sh.tapDrink(dr.def.id, i)));
        drinks.set(dr.def.id, list);
        tray.append(h('div', { class: 'ck-drink-group' }, h('div', { class: 'ck-appl-name' }, L(dr.def.name)), h('div', { class: 'ck-slots' }, ...list)));
      }
      toolRow.append(tray);
    }
    const tool = (def: StationDef, fn: () => boolean) => { const b = btn('ck-tool', L(def.name), fn); b.innerHTML = `<span class="bin ck-art">${foodIcon(def.id)}</span><span class="tag">${L(def.name)}</span>`; return b; };
    const bases = new Map<string, El>();
    const tops = new Map<string, El>();
    const ingRow = h('div', { class: 'ck-row ck-ings' });
    for (const b of sh.instantBases()) { const e = tool(b, () => sh.tapBase(b.id)); e.classList.add('base'); bases.set(b.id, e); ingRow.append(e); }
    for (const b of sh.instantToppings()) { const e = tool(b, () => sh.tapTopping(b.id)); tops.set(b.id, e); ingRow.append(e); }
    const floats = h('div', { class: 'ck-floats' });
    this.els = { money, left, bar, stars, hint, status, streak, help, spots, slots, plates, drinks, bases, tops, floats };

    r.append(
      h('div', { class: 'ck-scene' },
        h('div', { class: 'ck-bg', html: icon('ferry', 'ck-ferry') }),
        h('div', { class: 'ck-awning' }),
        h('div', { class: 'ck-top' },
          h('button', { class: 'x-btn', 'aria-label': t('ckPause'), onclick: () => this.askQuit() }, 'Ⅱ'),
          h('div', { class: 'ck-daylabel' }, h('b', { html: shopIcon(this.shop) }), h('span', {}, `${t('ckDay')} ${this.day}`)),
          h('div', { class: 'ck-progress' }, h('div', { class: 'ck-bar' }, bar, ...stars), money),
          left,
        ),
        h('div', { class: 'ck-custs' }, ...spots),
      ),
      h('div', { class: 'ck-counter' }, status, streak, help),
      h('div', { class: 'ck-advice' }, h('span', { class: 'nm' }, t('ckPin')), hint),
      h('div', { class: 'ck-kitchen' }, cookRow, h('div', { class: 'ck-row ck-plates', style: `--places:${plates.length}` }, ...plates), ingRow),
      floats,
    );
    this.render();
  }

  /** Ana döngüden her karede çağrılır */
  frame(dt: number) {
    const sh = this.shift;
    if (!sh || this.paused || this.finished) return;
    sh.tick(Math.min(dt, 0.1) * this.speed);
    this.drain();
    this.render();
    if (sh.ended) this.finish();
  }

  /** Mantıktan gelen olayları ses ve uçan yazılara çevirir */
  private drain() {
    const sh = this.shift;
    if (!sh) return;
    const ev = sh.events;
    sh.events = [];
    for (const e of ev) this.onEvent(e, sh);
  }

  private onEvent(e: CookEvent, sh: Shift) {
    switch (e.type) {
      case 'arrive': audio.play('tap'); break;
      case 'cooked': audio.play('level'); break;
      case 'burnt': audio.play('error'); haptic('medium'); this.floatAt(this.els.slots.get(e.station)?.[e.slot], t('ckBurnt'), 'bad'); break;
      case 'deliver': {
        audio.play('buy');
        const c = sh.spots.find(x => x?.id === e.customer);
        if (c) this.els.spots[c.spot].classList.add('served');
        break;
      }
      case 'paid': {
        const c = sh.spots.find((x) => x && x.id === e.customer);
        const unit = this.game.cookUnit(this.shop);
        if (sh.rushLeft === COOK.rushSeconds) {
          audio.play('special');
          this.floatAt(this.els.streak, t('ckRush') + ' ×2', 'good hot');
        } else audio.play('coin');
        haptic(e.combo >= 3 ? 'medium' : 'light');
        if (c) this.floatAt((this.els.spots[c.spot].querySelector('.ck-face') as El | null) ?? this.els.spots[c.spot], `+${money((e.value + e.tip) * unit)}${e.combo >= 2 ? ` ×${e.combo}` : ''}`, e.combo >= 3 ? 'good hot' : 'good');
        break;
      }
      case 'left': audio.play('error'); break;
      case 'fail': audio.play('error'); this.flashHint(e.why === 'noplate' ? t('ckNoPlate') : e.why === 'nomatch' ? t('ckNoMatch') : t('ckNoTopping')); break;
      case 'end': break;
    }
  }

  private floatAt(el: El | undefined, text: string, cls: string) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const f = h('div', { class: `ck-float ${cls}` }, text);
    f.style.left = `${r.left + r.width / 2}px`;
    f.style.top = `${r.top + 8}px`;
    this.els.floats.append(f);
    setTimeout(() => f.remove(), 1100);
  }

  private warnT = 0;
  private flashHint(text: string) {
    this.warnT = performance.now() + 1400;
    this.els.hint.className = 'ck-hint warn show';
    this.els.hint.dataset.k = '';
    this.els.hint.textContent = text;
  }

  /** Sıradaki en yararlı hamle (ilk mesailerde gösterilir) */
  private suggest(sh: Shift): { el: El | undefined; text: string } {
    for (const ck of sh.cookers) {
      const burnt = ck.slots.findIndex(s => s.state === 'burnt');
      if (burnt >= 0) return { el: this.els.slots.get(ck.def.id)?.[burnt], text: t('ckClear') };
    }
    const wait = sh.waiting().filter(c => sh.priority === null || sh.priority === c.id);
    const want = wait.flatMap((c) => c.items.filter((it) => !it.done));
    const wantDish = want.filter((it) => it.kind === 'dish').map((it) => sh.dish(it.id)!);
    // 1) hazır tabak
    const ready = sh.plates.findIndex((p) => { const d = sh.plateDish(p); return !!d && wantDish.some((x) => x.id === d.id); });
    if (ready >= 0) return { el: this.els.plates[ready], text: t('ckHintServe') };
    // 2) dolu içecek
    for (const dr of sh.drinks) {
      const k = dr.slots.findIndex((s) => s.ready);
      if (k >= 0 && want.some((it) => it.kind === 'drink' && it.id === dr.def.id)) return { el: this.els.drinks.get(dr.def.id)?.[k], text: `${L(dr.def.name)} ${t('ckHintDrink')}` };
    }
    // 3) tabaktaki temele eksik malzeme
    for (const p of sh.plates) {
      if (!p.base) continue;
      const d = wantDish.find((x) => x.base === p.base && p.toppings.every((y) => x.toppings.includes(y)) && x.toppings.length > p.toppings.length);
      if (!d) continue;
      const miss = d.toppings.find((y) => !p.toppings.includes(y))!;
      const ck = sh.cookers.find((c) => c.def.id === miss);
      if (!ck) { const def = sh.kitchen.toppings.find((x) => x.id === miss)!; return { el: this.els.tops.get(miss), text: `${L(def.name)} ${t('ckHintTop')}` }; }
      const done = ck.slots.findIndex((s) => s.state === 'done');
      if (done >= 0) return { el: this.els.slots.get(miss)?.[done], text: t('ckHintTakeTop') };
      const empty = ck.slots.findIndex((s) => s.state === 'empty' || s.state === 'burnt');
      if (!ck.slots.some((s) => s.state === 'cooking') && empty >= 0) return { el: this.els.slots.get(miss)?.[empty], text: `${L(ck.def.cook!.appliance)}: ${t('ckHintCook')}` };
      return { el: undefined, text: t('ckHintWait') };
    }
    // 4) istenen yemeğin temeli
    const hasFree = sh.plates.some((p) => p.base === null);
    for (const d of wantDish) {
      if (sh.plates.some((p) => p.base === d.base && p.toppings.every((y) => d.toppings.includes(y)))) continue;
      const ck = sh.cookers.find((c) => c.def.id === d.base);
      if (!ck) { if (hasFree) { const def = sh.kitchen.bases.find((x) => x.id === d.base)!; return { el: this.els.bases.get(d.base), text: `${L(def.name)}: ${t('ckHintBase')}` }; } continue; }
      const done = ck.slots.findIndex((s) => s.state === 'done');
      if (done >= 0 && hasFree) return { el: this.els.slots.get(d.base)?.[done], text: t('ckHintTake') };
      const empty = ck.slots.findIndex((s) => s.state === 'empty' || s.state === 'burnt');
      if (!ck.slots.some((s) => s.state === 'cooking' || s.state === 'done') && empty >= 0) return { el: this.els.slots.get(d.base)?.[empty], text: `${L(ck.def.cook!.appliance)}: ${t('ckHintCook')}` };
      return { el: undefined, text: t('ckHintWait') };
    }
    if (!hasFree && wantDish.length) {
      const spare = sh.plates.findIndex(p => !wantDish.some(d => d.base === p.base && p.toppings.every(id => d.toppings.includes(id))));
      if (spare >= 0) return { el: this.els.plates[spare].querySelector<El>('.ck-trash') ?? undefined, text: t('ckFreePlate') };
    }
    // 5) müşteri yokken ocağı hazırla
    for (const ck of sh.cookers) {
      if (!sh.remaining() || ck.slots.some((s) => s.state !== 'empty')) continue;
      return { el: this.els.slots.get(ck.def.id)?.[0], text: `${L(ck.def.cook!.appliance)}: ${t('ckHintCook')}` };
    }
    return { el: undefined, text: wait.length ? t('ckHintWait') : t('ckHintIdle') };
  }

  private hinted: El | null = null;

  /** Sipariş kalemi. Üç kalemli siparişte baloncuk taşmasın diye malzeme şeridi gösterilmez (resimde zaten görünür) */
  private itemHtml(sh: Shift, it: OrderItem, chips = true): string {
    if (it.kind === 'drink') return `<span class="ck-dish drink"><span class="b ck-art">${foodIcon(it.id)}</span></span>`;
    const d = sh.dish(it.id)!;
    return this.dishHtml(d.base, d.toppings, chips);
  }

  private render() {
    const sh = this.shift;
    if (!sh) return;
    const e = this.els;
    const unit = this.game.cookUnit(this.shop);
    const res = sh.result();
    const goal = goalProgress(this.day, res);
    set(e.status, String(goal.count) + goal.met, () => `${icon('trophy')} ${goalTitle(this.day)} <b>${Math.min(goal.count,goal.target)}/${goal.target}</b>${goal.met ? ' ✓' : ''}`);
    const seconds = Math.ceil(sh.rushLeft);
    set(e.streak, sh.combo + '/' + seconds, () => seconds
      ? `${icon('u_speed')} ×2 · ${seconds}s`
      : `${t('ckChain')} <b>×${sh.combo}</b>`);
    e.streak.classList.toggle('rush', seconds > 0);
    e.streak.style.setProperty('--remaining', Math.round(100 * (seconds ? sh.rushLeft / COOK.rushSeconds : sh.comboFraction)) + '%');
    e.help.setAttribute('aria-pressed', String(this.guide || sh.priority !== null));
    set(e.money, money(sh.value * unit), () => `${icon('coin')}<span>${money(sh.value * unit)}</span>`);
    set(e.left, String(sh.remaining()), () => `<b>${sh.remaining()}</b><span>${t('ckLeft')}</span>`);
    e.bar.style.width = `${Math.min(100, (sh.value / (res.maxValue * BAR_MAX || 1)) * 100)}%`;
    e.stars.forEach((s, k) => s.classList.toggle('on', res.stars > k));
    // Aynı anda bekleyen iki müşteriye aynı yüzü verme.
    for (const id of this.faces.keys()) {
      if (!sh.spots.some(c => c?.id === id)) this.faces.delete(id);
    }
    sh.spots.forEach((c, i) => {
      const el = e.spots[i];
      (el as HTMLButtonElement).disabled = !c || !!c.leaving;
      el.setAttribute('aria-pressed', String(!!c && sh.priority === c.id));
      if (!c) { set(el, '', () => ''); el.className = 'ck-spot'; return; }
      let face = this.faces.get(c.id);
      if (face === undefined) {
        const used = new Set(this.faces.values());
        face = c.look % portraitCount;
        while (used.size < portraitCount && used.has(face)) face = (face + 1) % portraitCount;
        this.faces.set(c.id, face);
      }
      const f = Math.max(0, c.patience / c.max);
      const mood = c.leaving === 1 ? 3 : c.leaving === 2 ? 2 : f > 0.5 ? 0 : f > 0.22 ? 1 : 2;
      const key = `${c.id}|${mood}|${c.items.map((x) => (x.done ? 1 : 0)).join('')}|${c.leaving}`;
      if (el.dataset.k !== key) {
        const names = c.items.filter(it => !it.done).map(it => it.kind === 'dish'
          ? L(sh.dish(it.id)!.name)
          : L(sh.drinkDefs.find(d => d.id === it.id)!.name));
        el.setAttribute('aria-label', [t('ckPriority'), ...names].join(' · '));
      }
      set(el, key, () => `
        <div class="ck-order${c.items.length >= 3 ? ' many' : ''}">${c.items.map((it) => `<div class="ck-item${it.done ? ' done' : ''}">${this.itemHtml(sh, it, c.items.length < 3)}</div>`).join('')}</div>
        <div class="ck-pat"><i></i></div>
        <div class="ck-face ck-art">${portrait(face, mood as 0 | 1 | 2 | 3)}</div>`);
      el.className = `ck-spot on${c.items.some(it => it.done) ? ' served' : ''}${c.leaving === 1 ? ' happy' : c.leaving === 2 ? ' angry' : ''}${f < 0.22 && !c.leaving ? ' late' : ''}`;
      const bar = el.querySelector('.ck-pat i') as HTMLElement | null;
      if (bar) { bar.style.width = `${f * 100}%`; bar.style.background = f > 0.5 ? '#3fbf7f' : f > 0.22 ? '#f2b632' : '#e8563f'; }
    });
    // pişiriciler
    for (const ck of sh.cookers) {
      const list = e.slots.get(ck.def.id)!;
      ck.slots.forEach((s, i) => {
        const el = list[i];
        const prog = s.state === 'cooking' ? s.t / ck.time : s.state === 'done' ? s.t / ck.burn : 0;
        set(el, s.state, () => (s.state === 'empty' ? `<span class="plus">+</span>` : `<span class="ring"></span><span class="food ck-art">${foodIcon(ck.def.id)}</span>`));
        el.className = `ck-slot ${s.state}${s.state === 'done' && prog > 0.6 ? ' hurry' : ''}`;
        if (s.state === 'cooking' || s.state === 'done') el.style.setProperty('--p', `${Math.round(prog * 100)}%`);
      });
    }
    // tabaklar
    const waitDish = new Set((sh.spots.filter((c) => c && !c.leaving) as Customer[]).flatMap((c) => c.items.filter((it) => !it.done && it.kind === 'dish').map((it) => it.id)));
    sh.plates.forEach((p, i) => {
      const wrap = e.plates[i];
      const el = wrap.firstElementChild as El;
      const d = sh.plateDish(p);
      const ok = !!d && waitDish.has(d.id);
      set(el, `${p.base}|${p.toppings.join(',')}`, () => (p.base ? this.dishHtml(p.base, p.toppings) : ''));
      wrap.className = `ck-plate-wrap${p.base ? ' full' : ''}${ok ? ' ok' : ''}`;
    });
    // içecekler
    for (const dr of sh.drinks) {
      const list = e.drinks.get(dr.def.id)!;
      dr.slots.forEach((s, i) => {
        const el = list[i];
        set(el, 'x', () => `<span class="food ghost ck-art">${foodIcon(dr.def.id)}</span><span class="food fill ck-art">${foodIcon(dr.def.id)}</span>`);
        el.className = `ck-drink${s.ready ? ' ready' : ''}`;
        el.style.setProperty('--f', `${Math.round((s.ready ? 1 : s.t / dr.time) * 100)}%`);
      });
    }
    // ipucu
    if (performance.now() > this.warnT) {
      if ((this.guide || sh.priority !== null) && sh.remaining() > 0) {
        const sg = this.suggest(sh);
        // sınıflar her karede yeniden yazıldığı için vurgu da her karede eklenir
        if (this.hinted !== sg.el) { this.hinted?.classList.remove('hint-on'); this.hinted = sg.el ?? null; }
        this.hinted?.classList.add('hint-on');
        e.hint.className = 'ck-hint show';
        if (e.hint.dataset.k !== sg.text) { e.hint.dataset.k = sg.text; e.hint.innerHTML = `${icon('mascot')}<span>${sg.text}</span>`; }
      } else {
        this.hinted?.classList.remove('hint-on');
        this.hinted = null;
        e.hint.className = 'ck-hint';
      }
    }
  }

  private askQuit() {
    if (this.finished || !this.shift) { this.close(); return; }
    this.paused = true;
    const ov = h('div', { class: 'ck-overlay' }, h('div', { class: 'ck-card small' },
      h('div', { class: 'pause-head', html: `${shopIcon(this.shop)} ${L(SHOPS[this.shop].name)} · ${t('ckDay')} ${this.day}` }),
      h('div', { class: 'pause-recipes' }, ...this.shift.dishes.map(d => h('div', { class: 'pause-recipe' },
        h('span', {}, L(d.name)),
        h('b', { html: [d.base, ...d.toppings].map(foodIcon).join(' + ') })))),
      h('p', { class: 'rush-note' }, t('ckRushNote')),
      h('div', { class: 'ck-actions' },
        h('button', { class: 'btn', onclick: () => { ov.remove(); this.paused = false; } }, t('ckResume')),
        h('button', { class: 'btn red', onclick: () => this.close() }, t('ckQuit')),
      )));
    this.root.append(ov);
  }

  // ---------- Sonuç ----------
  private finish() {
    const sh = this.shift!;
    this.finished = true;
    this.hinted?.classList.remove('hint-on');
    const g = this.game;
    const res = sh.result();
    const out = g.finishShift(this.shop, this.day, res);
    g.inShift = false;
    this.hooks.save();
    audio.play(out.passed ? 'achieve' : 'error');
    haptic(out.passed ? 'heavy' : 'medium');
    const goal = goalProgress(this.day, res);
    const canNext = out.passed && this.day < COOK_DAYS;
    const unlocked = canNext ? [...sh.kitchen.dishes, ...sh.kitchen.drinks].filter(x => x.unlock === this.day + 1) : [];
    const stars = h('div', { class: 'ck-result-stars' }, ...[0, 1, 2].map((k) => h('span', { class: k < out.stars ? 'on' : '', style: `animation-delay:${0.25 + k * 0.3}s` }, '★')));
    const stat = (v: string, k: string, cls = '') => h('div', { class: cls }, h('b', {}, v), h('span', {}, k));
    const ov = h('div', { class: 'ck-overlay' }, h('div', { class: `ck-card ck-result${out.passed ? '' : ' failed'}`, role: 'dialog', 'aria-label': t('ckDone') },
      h('div', { class: 'ck-result-ttl' }, out.passed ? t('ckDone') : t('ckFailed')),
      stars,
      h('div', { class: 'shift-brief', html: `${icon('trophy')}<span>${goalTitle(this.day)} · ${Math.min(goal.count,goal.target)}/${goal.target}</span><b>${goal.met ? t('ckWon') : t('ckBonus')}</b>` }),
      out.passed ? null : h('p', { class: 'lead' }, t('ckFailedNote')),
      h('div', { class: 'ck-result-money', html: `${icon('coin')}<b>+${money(out.money)}</b>${out.gems ? `<span class="gem">${icon('gem')} +${out.gems}</span>` : ''}` }),
      h('div', { class: 'report-grid three' }, stat(String(res.served), t('ckServed')), stat(String(res.lost), t('ckLost'), res.lost ? 'bad' : ''), stat(`×${res.bestCombo}`, t('ckBestCombo'))),
      unlocked.length ? h('div', { class: 'next-recipes' }, t('ckNext') + ' · ' + unlocked.map(d => L(d.name)).join(', ')) : null,
      h('div', { class: 'ck-actions col' },
        canNext ? h('button', { class: 'btn wide', onclick: () => this.start(this.shop, this.day + 1) }, `▶ ${t('ckNext')}`) : null,
        h('button', { class: `btn ${canNext ? 'blue' : ''} wide`, onclick: () => this.start(this.shop, this.day) }, `↻ ${t('ckRetry')}`),
        h('button', { class: 'btn wide kitchen-return', onclick: () => this.openMenu(this.shop) }, t('ckAgain')),
        h('button', { class: 'btn gold wide', onclick: () => this.close() }, t('ckStreet')),
      )));
    ov.classList.add('arming');
    window.setTimeout(() => ov.classList.remove('arming'), RESULT_ARM_MS);
    this.root.append(ov);
  }
}

// Dükkân paneli, boş arsa (yeni dükkân) paneli ve dükkân listesi.
import { SHOPS, PRICE_TIERS, MAX_STAFF, MAX_MASTERY, MASTERY_TITLES, DISTRICT_SLOT, MENU, RECIPE_LEVELS, recipeCount, type PriceTier } from '../../game/data.ts';
import { levelCost, staffCost, masteryCost, nextMilestone, milestoneCount, satisfactionMult } from '../../game/economy.ts';
import { t, L, fmt, money, percent, getLang, type StrKey } from '../../i18n.ts';
import { audio } from '../../audio.ts';
import { icon, shopIcon, seasonIcon } from '../icons.ts';
import { haptic } from '../../platform.ts';
import { type El, h } from '../dom.ts';
import type { PanelHost } from './host.ts';

export function buildShopPanel(ui: PanelHost) {
  const i = ui.panelShop;
  const d = SHOPS[i];
  const g = ui.game;
  ui.sheet.classList.add('awn');
  ui.sheet.style.setProperty('--aw1', d.awning[0]);
  ui.sheet.style.setProperty('--aw2', d.awning[1]);
  const titleSub = h('div', { class: 'sub' });
  ui.sheetHead.append(
    h('div', { class: 'big-em', html: shopIcon(i) }),
    h('div', { class: 'grow' }, h('div', { class: 'ttl' }, L(d.name)), titleSub),
    h('button', { class: 'x-btn', onclick: () => ui.close() }, '✕'),
  );
  const lvlBadge = h('span', { class: 'lvl-badge' });
  const msMeter = h('i', {});
  const msText = h('div', { class: 'lvl-note' });
  const incomeV = h('div', { class: 'v' });
  const regV = h('div', { class: 'v' });
  const demV = h('div', { class: 'v sm' });
  const capV = h('div', { class: 'v sm' });
  const demM = h('i', {});
  const capM = h('i', {});
  const hint = h('div', { class: 'hint' });
  const specialHint = h('div', { class: 'hint gold', html: `${icon('star')} ${t('specialHint')}` });
  const tutHint = h('div', { class: 'hint tut' });
  const lvlBtn = h('button', { class: 'btn wide', onclick: () => {
    const n = g.buyLevels(i, ui.buyMode === 'max' ? 'max' : ui.levelCount(i));
    if (n > 0) { audio.play('buy'); haptic('light'); ui.world?.popShop(i); if (g.s.tutorial === 1) g.s.tutorial = 2; } else { audio.play('error'); }
    update();
  } });
  const staffBtn = h('button', { class: 'btn blue', onclick: () => {
    if (g.hire(i)) { audio.play('level'); haptic('medium'); ui.world?.popShop(i, true); ui.world && ui.float(window.innerWidth / 2, window.innerHeight * 0.3, '🧑‍🍳 +1', 'big'); } else audio.play('error');
    update();
  } });
  const staffInfo = h('div', { class: 'info' });
  const mgrBtn = h('button', { class: 'btn gold', onclick: () => {
    if (g.hireManager(i)) { audio.play('unlock'); haptic('heavy'); ui.world?.popShop(i, true); ui.confetti(); ui.toast('👔', `${L(d.name)}: ${t('hasManager')}`); } else audio.play('error');
    update();
  } });
  const mgrInfo = h('div', { class: 'info' });
  const trainBtn = h('button', { class: 'btn plum', onclick: () => {
    if (g.train(i)) {
      audio.play('achieve'); haptic('medium'); ui.world?.popShop(i, true);
      ui.toast('🎓', `${L(d.name)}: ${L(MASTERY_TITLES[g.s.shops[i].mastery])} · ${t('masteryUp')}`);
    } else audio.play('error');
    update();
  } });
  const trainInfo = h('div', { class: 'info' });
  const seasonHint = h('div', { class: 'hint season' });
  const recipeBox = h('div', { class: 'recipes' });
  // fiyat politikası ve müşteri memnuniyeti (sokak yönetimi)
  const tierSeg = h('div', { class: 'seg tier-seg', role: 'radiogroup', 'aria-label': t('pricePolicy') });
  const tierNote = h('div', { class: 'desc' });
  const satV = h('span', { class: 'sat-v' });
  const satM = h('i', {});
  const tierBtns = PRICE_TIERS.map((tr, k) => {
    const b = h('button', { role: 'radio', onclick: () => {
      if (g.setPriceTier(i, k as PriceTier)) { audio.play('tap'); haptic('light'); }
      update();
    } }, t(`tier_${tr.id}` as StrKey)) as HTMLButtonElement;
    tierSeg.append(b);
    return b;
  });

  const cookBtn = h('button', { class: 'btn red wide ck-open', onclick: () => { ui.close(); ui.hooks.openKitchen(i); } });
  const cp = g.cookProgress(i);
  cookBtn.innerHTML = `<span class="lvl-in">🍳 ${t('ckStart')}</span><small>${t('ckDay')} ${g.cookNextDay(i)} · ${cp.stars.reduce((a, b) => a + b, 0)} ★</small>`;
  ui.sheetBody.append(
    tutHint,
    cookBtn,
    h('div', { class: 'lvl-row' }, lvlBadge, h('div', { class: 'lvl-mid' }, h('div', { class: 'meter gold' }, msMeter), msText)),
    h('div', { class: 'level-actions' }, ui.modeSeg(() => update()), lvlBtn),
    recipeBox,
    h('div', { class: 'stat-grid' },
      h('div', { class: 'stat' }, h('div', { class: 'k', html: `${icon('level')} ${t('income')}` }), incomeV),
      h('div', { class: 'stat' }, h('div', { class: 'k', html: `${icon('coin')} ${t('collect')}` }), regV),
      h('div', { class: 'stat' }, h('div', { class: 'k', html: `${icon('walker')} ${t('demand')}` }), demV, h('div', { class: 'meter red' }, demM)),
      h('div', { class: 'stat' }, h('div', { class: 'k', html: `${icon('staff')} ${t('capacity')}` }), capV, h('div', { class: 'meter' }, capM)),
    ),
    h('div', { class: 'manage' },
      h('div', { class: 'manage-row' }, h('div', { class: 'k', html: `${icon('coin')} ${t('pricePolicy')}` }), tierSeg),
      tierNote,
      h('div', { class: 'manage-row' }, h('div', { class: 'k' }, `😊 ${t('satisfaction')}`), satV),
      h('div', { class: 'meter sat' }, satM),
    ),
    specialHint,
    seasonHint,
    hint,
    h('div', { class: 'row' }, h('div', { class: 'em', html: icon('staff') }), staffInfo, staffBtn),
    h('div', { class: 'row' }, h('div', { class: 'em', html: icon('mastery') }), trainInfo, trainBtn),
    h('div', { class: 'row' }, h('div', { class: 'em', html: icon('manager') }), mgrInfo, mgrBtn),
  );

  const update = () => {
    const s = g.s;
    const sh = s.shops[i];
    const r = g.rates[i];
    titleSub.textContent = `${t('level')} ${sh.level} · ${sh.staff} ${t('staff').toLowerCase()} · ${L(MASTERY_TITLES[sh.mastery])}`;
    lvlBadge.textContent = `Lv ${sh.level}`;
    const nm = nextMilestone(sh.level);
    const prevMs = [0, 25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].filter((x) => x <= sh.level).pop() ?? 0;
    msMeter.style.width = `${((sh.level - prevMs) / (nm - prevMs)) * 100}%`;
    msText.textContent = `${t('nextBonus')}: Lv ${nm} → ×2 (${milestoneCount(sh.level)}×)`;
    const n = ui.levelCount(i);
    const cost = levelCost(i, sh.level, n);
    lvlBtn.innerHTML = `<span class="lvl-in">${icon('level')} ${t('level')} +${n}</span><small>${money(cost)}</small>`;
    lvlBtn.disabled = cost > s.money;
    incomeV.textContent = `${money(r.income)}${t('perSec')}`;
    tierBtns.forEach((b, k) => { const on = sh.tier === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
    const tr = PRICE_TIERS[sh.tier];
    const pct = (v: number) => `${v >= 1 ? '+' : '−'}${percent(Math.round(Math.abs(v - 1) * 100))}`;
    tierNote.textContent = sh.tier === 1 ? t('tierNormalNote') : `${t('priceWord')} ${pct(tr.price)} · ${t('demand').toLowerCase()} ${pct(tr.demand)} — ${t(r.bottleneck === 'staff' ? 'tierHintQueue' : 'tierHintIdle')}`;
    const sat = Math.round(sh.sat);
    satV.textContent = `${percent(sat)} · ${t('demand').toLowerCase()} ${pct(satisfactionMult(sh.sat))}`;
    satM.style.width = `${sat}%`;
    satM.parentElement!.className = `meter sat ${sat >= 70 ? 'good' : sat >= 45 ? 'mid' : 'bad'}`;
    regV.textContent = sh.manager ? `${t('manager')} ✓` : money(sh.register);
    demV.textContent = `${fmt(r.demand)} ${t('custPerSec')}`;
    capV.textContent = `${fmt(r.capacity)} ${t('custPerSec')}`;
    const mx = Math.max(r.demand, r.capacity, 1e-9);
    demM.style.width = `${(r.demand / mx) * 100}%`;
    capM.style.width = `${(r.capacity / mx) * 100}%`;
    specialHint.style.display = s.special === i ? '' : 'none';
    const tk = s.tutorial === 1 ? 'tut1' : s.tutorial === 2 ? 'tut2' : '';
    tutHint.style.display = tk ? '' : 'none';
    if (tk && tutHint.dataset.k !== tk) { tutHint.dataset.k = tk; tutHint.innerHTML = `${icon('mascot')}<span>${t(tk as StrKey)}</span>`; }
    if (r.bottleneck === 'staff') { hint.className = 'hint warn'; hint.textContent = '⚠️ ' + t('bottleStaff'); }
    else { hint.className = 'hint ok'; hint.textContent = '💡 ' + t('bottleDemand'); }
    staffInfo.innerHTML = `<div class="name">${t('staff')} ${sh.staff}/${MAX_STAFF}</div><div class="desc">+${fmt(1 / d.prep * g.mods.speed[i])} ${t('custPerSec')}</div>`;
    if (sh.staff >= MAX_STAFF) { staffBtn.disabled = true; staffBtn.innerHTML = t('max'); }
    else { const c = staffCost(i, sh.staff); staffBtn.disabled = c > s.money; staffBtn.innerHTML = `${t('hire')}<small>${money(c)}</small>`; }
    const rc = recipeCount(sh.level);
    if (recipeBox.dataset.k !== `${d.id}${rc}`) {
      recipeBox.dataset.k = `${d.id}${rc}`;
      const names = MENU[d.id]?.[getLang()] ?? [];
      recipeBox.innerHTML = `<span class="k">📖 ${t('recipes')}</span>` + names.map((nm, k) => (k < rc
        ? `<span class="chip on">${nm}</span>`
        : `<span class="chip">${icon('lock')} Lv ${RECIPE_LEVELS[k]}</span>`)).join('');
    }
    const pips = Array.from({ length: MAX_MASTERY }, (_, k) => `<i class="${k < sh.mastery ? 'on' : ''}"></i>`).join('');
    const tk2 = `${sh.mastery}`;
    if (trainInfo.dataset.k !== tk2) {
      trainInfo.dataset.k = tk2;
      trainInfo.innerHTML = `<div class="name">${t('mastery')}: ${L(MASTERY_TITLES[sh.mastery])} <span class="pips">${pips}</span></div><div class="desc">${t('masteryDesc')}</div>`;
    }
    if (sh.mastery >= MAX_MASTERY) { trainBtn.disabled = true; trainBtn.innerHTML = t('max'); }
    else { const c = masteryCost(i, sh.mastery); trainBtn.disabled = c > s.money; trainBtn.innerHTML = `${t('train')}<small>${money(c)}</small>`; }
    const se = g.season;
    const sm = se ? se.demand * (se.shops[d.id] ?? 1) : 1;
    seasonHint.style.display = se && (sm > 1.001 || se.night > 0) ? '' : 'none';
    if (se && seasonHint.dataset.k !== se.id + d.id + getLang()) {
      seasonHint.dataset.k = se.id + d.id + getLang();
      const parts = [sm > 1.001 ? `${t('seasonBoost')} +${percent(Math.round((sm - 1) * 100))}` : '', se.night > 0 ? `${t('seasonNight')} +${percent(Math.round(se.night * 100))}` : ''].filter(Boolean).join(' · ');
      seasonHint.innerHTML = `${seasonIcon(se.id)}<span><b>${L(se.name)}</b> — ${parts}</span>`;
    }
    mgrInfo.innerHTML = `<div class="name">${t('manager')}</div><div class="desc">${sh.manager ? t('hasManager') : t('managerDesc')}</div>`;
    if (sh.manager) { mgrBtn.disabled = true; mgrBtn.textContent = '✓'; }
    else { mgrBtn.disabled = d.managerCost > s.money; mgrBtn.innerHTML = `${t('hire')}<small>${money(d.managerCost)}</small>`; }
  };
  ui.panelUpdate = update;
}

export function buildPlotPanel(ui: PanelHost) {
  const i = ui.panelShop;
  const g = ui.game;
  const d = SHOPS[i];
  const first = g.s.shops.findIndex((x) => x.level <= 0);
  ui.head(shopIcon(i), L(d.name), t('unlockTitle'));
  const btn = h('button', { class: 'btn wide', onclick: () => unlock(ui, i) });
  const info = h('p', { class: 'small-note' });
  const prev = h('div', { class: 'row' },
    h('div', { class: 'em', html: shopIcon(i) }),
    h('div', { class: 'info' }, h('div', { class: 'name' }, `${L(d.item)} · ${fmt(d.demand)} ${t('custPerSec')}`), h('div', { class: 'desc' }, `${t('income')}: ~${money(d.price * Math.min(d.demand, 1 / d.prep) * g.mods.stars)}${t('perSec')} @ Lv 1`)),
  );
  ui.sheetBody.append(prev, info, btn);
  ui.panelUpdate = () => {
    const cost = g.unlockCost(i);
    if (i !== first) { btn.disabled = true; btn.textContent = t('locked'); return; }
    btn.disabled = cost > g.s.money;
    btn.innerHTML = `🔑 ${t('open')} <small>${money(cost)}</small>`;
    info.textContent = '';
  };
}

export function unlock(ui: PanelHost, i: number) {
  const g = ui.game;
  if (g.buyLevels(i, 1) > 0) {
    audio.play('unlock');
    haptic('heavy');
    ui.close();
    setTimeout(() => ui.openShop(i), 350);
    if (g.s.tutorial === 3) g.s.tutorial = 99;
  } else audio.play('error');
}

export function buildShopsPanel(ui: PanelHost) {
  const g = ui.game;
  ui.head(icon('shop'), t('shopsTitle'), `${g.s.shops.filter((x) => x.level > 0).length}/${SHOPS.length}`);
  const track = h('div', { class: 'kitchen-track' });
  for (const [i, d] of SHOPS.entries()) {
    const owned = g.s.shops[i].level > 0;
    const p = g.cookProgress(i);
    const link = h('button', { onclick: () => {
      if (!owned) return;
      ui.close();
      ui.world?.focusShop(i);
      ui.hooks.openKitchen(i);
    } }, h('span', { html: shopIcon(i) }), h('strong', {}, L(d.name)),
    h('small', {}, owned ? `▶ ${t('ckDay')} ${g.cookNextDay(i)} · ${p.stars.reduce((sum,v) => sum + v, 0)} ★` : t('locked')));
    link.disabled = !owned;
    track.append(link);
    if (!owned) break;
  }
  ui.sheetBody.append(h('div', { class: 'section-ttl' }, t('ckChoose')), track);
  const rep = g.lastReport;
  if (rep) {
    const advice = rep.worst >= 0 ? `${L(SHOPS[rep.worst].name)} ${t('adviceLost')}` : t('adviceGood');
    ui.sheetBody.append(h('div', { class: 'report' },
      h('div', { class: 'report-ttl' }, `📊 ${t('dayReport')}`),
      h('div', { class: 'report-grid' },
        h('div', {}, h('b', {}, `+${money(rep.earned)}`), h('span', {}, t('reportEarned'))),
        h('div', {}, h('b', {}, fmt(rep.served)), h('span', {}, t('reportServed'))),
        h('div', {}, h('b', {}, fmt(rep.hand)), h('span', {}, t('reportHand'))),
        h('div', { class: rep.lost ? 'bad' : '' }, h('b', {}, fmt(rep.lost)), h('span', {}, t('reportLost'))),
      ),
      rep.best >= 0 ? h('div', { class: 'report-line', html: `${shopIcon(rep.best)}<span>${t('reportBest')}: <b>${L(SHOPS[rep.best].name)}</b></span>` }) : null,
      h('div', { class: `report-line ${rep.worst >= 0 ? 'warn' : 'ok'}` }, rep.worst >= 0 ? `⚠️ ${advice}` : `✅ ${advice}`),
    ));
  }
  const seg = ui.modeSeg(() => update());
  ui.sheetBody.append(h('div', { class: 'lvl-row' }, seg));
  const rows: { row: El; info: El; btn: HTMLButtonElement; i: number }[] = [];
  SHOPS.forEach((d, i) => {
    const info = h('div', { class: 'info' });
    const btn = h('button', { class: 'btn' }) as HTMLButtonElement;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sh = g.s.shops[i];
      if (sh.level <= 0) { unlock(ui, i); return; }
      const n = g.buyLevels(i, ui.buyMode === 'max' ? 'max' : ui.levelCount(i));
      if (n > 0) { audio.play('buy'); haptic('light'); ui.world?.popShop(i); } else audio.play('error');
      update();
    });
    const row = h('div', { class: 'row', onclick: () => { if (g.s.shops[i].level > 0) ui.openShop(i); } }, h('div', { class: 'em', html: shopIcon(i) }), info, btn);
    rows.push({ row, info, btn, i });
    ui.sheetBody.append(row);
  });
  const update = () => {
    const s = g.s;
    const first = s.shops.findIndex((x) => x.level <= 0);
    for (const r of rows) {
      const sh = s.shops[r.i];
      const d = SHOPS[r.i];
      if (sh.level <= 0) {
        const visible = r.i === first;
        r.row.style.display = r.i <= first + 1 || first < 0 ? '' : 'none';
        r.row.classList.toggle('dim', !visible);
        r.info.innerHTML = `<div class="name">${L(d.name)}${r.i === DISTRICT_SLOT ? ` <span class="tag">📍 ${t('districtOnly')}</span>` : ''}</div><div class="desc">${visible ? t('unlockTitle') : t('locked')}</div>`;
        const c = g.unlockCost(r.i);
        r.btn.disabled = !visible || c > s.money;
        r.btn.innerHTML = `${t('open')}<small>${money(c)}</small>`;
      } else {
        r.row.style.display = '';
        r.row.classList.remove('dim');
        const rate = g.rates[r.i];
        r.info.innerHTML = `<div class="name">${L(d.name)} <span class="lvl-badge" style="font-size:12px">Lv ${sh.level}</span></div><div class="desc">${money(rate.income)}${t('perSec')} ${rate.bottleneck === 'staff' ? '· ⚠️ ' + t('staff') : ''} ${sh.manager ? '· 👔' : ''} ${sh.mastery > 0 ? `· 🎓${sh.mastery}` : ''}${r.i === DISTRICT_SLOT ? ' · 📍' : ''}</div>`;
        const n = ui.levelCount(r.i);
        const c = levelCost(r.i, sh.level, n);
        r.btn.disabled = c > s.money;
        r.btn.innerHTML = `+${n}<small>${money(c)}</small>`;
      }
    }
  };
  ui.panelUpdate = update;
}

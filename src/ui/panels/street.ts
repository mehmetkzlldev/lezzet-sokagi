// Sokak paneli: süsler ve süren mevsim etkinliğinin kartı.
import { SHOPS, DECOR, SEASON_GOALS, type SeasonDef } from '../../game/data.ts';
import { t, L, fmt, money, percent } from '../../i18n.ts';
import { audio } from '../../audio.ts';
import { icon, decorIcon, seasonIcon } from '../icons.ts';
import { haptic } from '../../platform.ts';
import { type El, h } from '../dom.ts';
import type { PanelHost } from './host.ts';

/** Süren mevsim etkinliğinin özeti ve hedefleri (Sokak panelinde gösterilir) */
export function seasonCard(ui: PanelHost, se: SeasonDef): { el: El; update: () => void } {
  const g = ui.game;
  const chips: string[] = [];
  if (se.demand > 1) chips.push(`<span class="chip">+${percent(Math.round((se.demand - 1) * 100))} ${t('seasonAll')}</span>`);
  if (se.night > 0) chips.push(`<span class="chip">+${percent(Math.round(se.night * 100))} ${t('seasonNight')}</span>`);
  for (const [id, m] of Object.entries(se.shops)) {
    // başka semtlerin özel dükkânları bu semtte yok: gösterme
    if (!SHOPS.some((x) => x.id === id)) continue;
    chips.push(`<span class="chip">${icon(id)} +${percent(Math.round((m - 1) * 100))}</span>`);
  }
  const meter = h('i', {});
  const goalTxt = h('div', { class: 'goal-txt' });
  const claim = h('button', { class: 'btn gold', onclick: () => {
    const r = g.claimSeasonGoal();
    if (r) {
      audio.play('achieve'); haptic('medium');
      ui.float(window.innerWidth / 2, window.innerHeight / 2, `+${r.gems} 🧿`, 'gem');
      if (r.badge) { ui.confetti(); ui.toast('🎖️', `${t('seasonBadge')}: ${L(se.name)}`); }
      ui.hooks.save();
    } else audio.play('error');
    update();
  } }) as HTMLButtonElement;
  const el = h('div', { class: `season-card s-${se.id}` },
    h('div', { class: 'em', html: seasonIcon(se.id) }),
    h('div', { class: 'grow' },
      h('div', { class: 'k' }, t('seasonNow')),
      h('div', { class: 'name' }, L(se.name)),
      h('div', { class: 'desc' }, L(se.desc)),
      h('div', { class: 'chips', html: chips.join('') }),
      h('div', { class: 'goal' }, h('div', { class: 'grow' }, goalTxt, h('div', { class: 'meter gold' }, meter)), claim),
    ),
  );
  const update = () => {
    const goal = g.seasonGoal();
    if (!goal) {
      goalTxt.textContent = `🎖️ ${t('seasonDone')}`;
      meter.style.width = '100%';
      claim.style.display = 'none';
      return;
    }
    goalTxt.textContent = `${t('seasonGoal')} ${goal.tier + 1}/${SEASON_GOALS.length}: ${fmt(Math.min(goal.served, goal.target))} / ${fmt(goal.target)} ${t('seasonServed')}`;
    meter.style.width = `${Math.min(100, (goal.served / goal.target) * 100)}%`;
    claim.disabled = !goal.ready;
    claim.innerHTML = `${t('seasonClaim')}<small>+${goal.gems} 🧿${goal.tier === SEASON_GOALS.length - 1 ? ' · 🎖️' : ''}</small>`;
  };
  return { el, update };
}

export function buildDecorPanel(ui: PanelHost) {
  const g = ui.game;
  ui.head(icon('street'), t('decorTitle'), t('decorDesc'));
  const se = g.season;
  const card = se ? seasonCard(ui, se) : null;
  if (card) ui.sheetBody.append(card.el);
  const rows: { row: El; btn: HTMLButtonElement; i: number }[] = [];
  DECOR.forEach((d, i) => {
    const btn = h('button', { class: 'btn', onclick: () => {
      if (g.buyDecor(i)) { audio.play('unlock'); haptic('medium'); ui.toast(d.icon, L(d.name)); ui.confetti(); } else audio.play('error');
      update();
    } }) as HTMLButtonElement;
    const extra = d.nightBonus ? ` · +${Math.round(d.nightBonus * 100)}% ${t('nightDemand')}` : '';
    const row = h('div', { class: 'row' }, h('div', { class: 'em', html: decorIcon(d.id) }),
      h('div', { class: 'info' }, h('div', { class: 'name' }, L(d.name)), h('div', { class: 'desc' }, `+${Math.round(d.demand * 100)}% ${t('allDemand')}${extra}`)), btn);
    rows.push({ row, btn, i });
    ui.sheetBody.append(row);
  });
  const update = () => {
    const s = g.s;
    card?.update();
    const next = s.decor.indexOf(false);
    for (const r of rows) {
      const owned = s.decor[r.i];
      r.row.style.display = owned || r.i <= next + 1 ? '' : 'none';
      r.row.classList.toggle('dim', !owned && r.i !== next);
      if (owned) { r.btn.disabled = true; r.btn.textContent = '✓'; }
      else { r.btn.disabled = r.i !== next || DECOR[r.i].cost > s.money; r.btn.innerHTML = `${t('buy')}<small>${money(DECOR[r.i].cost)}</small>`; }
    }
  };
  ui.panelUpdate = update;
}

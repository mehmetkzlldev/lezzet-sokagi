// Esnaf Defteri: geliştirmeler.
import { UPGRADES } from '../../game/data.ts';
import { t, L, money } from '../../i18n.ts';
import { audio } from '../../audio.ts';
import { icon, upgradeIcon } from '../icons.ts';
import { haptic } from '../../platform.ts';
import { h } from '../dom.ts';
import type { PanelHost } from './host.ts';

export function buildUpgradesPanel(ui: PanelHost) {
  const g = ui.game;
  ui.head(icon('ledger'), t('upgradesTitle'), t('upgradesDesc'));
  const list = h('div', {});
  const note = h('div', { class: 'small-note' });
  ui.sheetBody.append(list, note);
  let shown = '';
  const update = () => {
    const s = g.s;
    const avail = UPGRADES.filter((u) => !s.upgrades.includes(u.id)).slice(0, 8);
    const key = avail.map((u) => u.id).join(',');
    if (key !== shown) {
      shown = key;
      list.innerHTML = '';
      for (const u of avail) {
        const btn = h('button', { class: 'btn', 'data-id': u.id, onclick: () => {
          if (g.buyUpgrade(u.id)) { audio.play('level'); haptic('medium'); ui.toast(u.icon, L(u.name)); } else audio.play('error');
          update();
        } });
        list.append(h('div', { class: 'row', 'data-row': u.id }, h('div', { class: 'em', html: upgradeIcon(u.effect.kind, 'shop' in u.effect ? u.effect.shop : -1) }),
          h('div', { class: 'info' }, h('div', { class: 'name' }, L(u.name)), h('div', { class: 'desc' }, L(u.desc))), btn));
      }
      if (!avail.length) list.append(h('p', { class: 'small-note' }, t('noUpgrades')));
    }
    for (const u of avail) {
      const btn = list.querySelector(`button[data-id="${u.id}"]`) as HTMLButtonElement | null;
      const row = list.querySelector(`[data-row="${u.id}"]`) as HTMLElement | null;
      if (!btn || !row) continue;
      const ok = ui.upgradeAvailable(u.effect);
      btn.disabled = !ok || u.cost > s.money;
      btn.innerHTML = ok ? `${t('buy')}<small>${money(u.cost)}</small>` : icon('lock');
      row.classList.toggle('dim', !ok);
    }
    note.textContent = `${s.upgrades.length}/${UPGRADES.length} ✓`;
  };
  ui.panelUpdate = update;
}

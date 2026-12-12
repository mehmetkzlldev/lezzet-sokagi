// Taşınma (prestij) paneli.
import { DISTRICTS, DISTRICT_SHOPS } from '../../game/data.ts';
import { starsFor, PRESTIGE_DIV, STAR_STEP } from '../../game/economy.ts';
import { t, L, money } from '../../i18n.ts';
import { audio } from '../../audio.ts';
import { icon } from '../icons.ts';
import { haptic } from '../../platform.ts';
import { h } from '../dom.ts';
import type { PanelHost } from './host.ts';

export function buildMovePanel(ui: PanelHost) {
  const g = ui.game;
  ui.head(icon('move'), t('moveTitle'), `${t('district')}: ${L(DISTRICTS[g.s.prestiges % DISTRICTS.length].name)}`);
  const nowV = h('div', { class: 'v' });
  const gainV = h('div', { class: 'v good' });
  const nextV = h('div', { class: 'v' });
  const multV = h('div', { class: 'v' });
  const meter = h('i', {});
  const meterTxt = h('div', { class: 'lvl-note' });
  const btn = h('button', { class: 'btn red wide', onclick: () => {
    ui.modal('🚚 ' + t('moveTitle'), t('moveConfirm'), [
      { label: t('moveBtn'), cls: 'red', fn: () => {
        const gain = g.prestige();
        if (gain > 0) {
          audio.play('unlock');
          haptic('heavy');
          ui.close();
          ui.toast('⭐', `+${gain} ${t('stars')} · ${L(DISTRICTS[g.s.prestiges % DISTRICTS.length].name)}`);
          ui.hooks.save();
        }
      } },
      { label: t('close'), cls: 'blue', fn: () => {} },
    ]);
  } }) as HTMLButtonElement;
  ui.sheetBody.append(
    h('p', { class: 'lead' }, t('moveDesc')),
    h('div', { class: 'stat-grid' },
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '⭐ ' + t('starsNow')), nowV),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '✨ ' + t('starsGain')), gainV),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '📍 ' + t('nextDistrict')), nextV),
      h('div', { class: 'stat' }, h('div', { class: 'k' }, '💰 ' + t('starBonus')), multV),
    ),
    h('div', { class: 'hint gold', html: (() => {
      const nd = (g.s.prestiges + 1) % DISTRICTS.length;
      return `${icon(DISTRICT_SHOPS[nd].id)}<span>${L(DISTRICTS[nd].name)} ${t('districtShop')}: <b>${L(DISTRICT_SHOPS[nd].name)}</b></span>`;
    })() }),
    h('div', { class: 'meter gold' }, meter), meterTxt, h('div', { class: 'spacer' }), btn,
  );
  ui.panelUpdate = () => {
    const s = g.s;
    const gain = g.starsAvailable();
    nowV.textContent = String(s.stars);
    gainV.textContent = `+${gain}`;
    nextV.textContent = L(DISTRICTS[(s.prestiges + 1) % DISTRICTS.length].name);
    multV.textContent = `×${(1 + s.stars * STAR_STEP).toFixed(1)} → ×${(1 + (s.stars + gain) * STAR_STEP).toFixed(1)}`;
    // bir sonraki yıldıza ilerleme
    const cur = starsFor(s.runEarned);
    const needNext = Math.pow((cur + 1) / 10, 2) * PRESTIGE_DIV;
    const needCur = Math.pow(cur / 10, 2) * PRESTIGE_DIV;
    meter.style.width = `${Math.min(100, ((s.runEarned - needCur) / (needNext - needCur)) * 100)}%`;
    meterTxt.textContent = `${money(s.runEarned)} / ${money(needNext)} → ⭐ ${cur + 1}`;
    btn.disabled = gain < 1;
    btn.textContent = gain < 1 ? t('moveNotYet') : `🚚 ${t('moveBtn')} (+${gain} ⭐)`;
  };
}

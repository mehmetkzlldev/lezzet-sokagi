// Görevler paneli: günlük görevler, nazar boncuğu, rozetler, kedi albümü, başarımlar, istatistik.
import { TASK_POOL, ACHIEVEMENTS, GEM_COSTS, CAT_NAMES, SEASONS } from '../../game/data.ts';
import { t, L, fmt, money, duration, getLang, type StrKey } from '../../i18n.ts';
import { audio } from '../../audio.ts';
import { icon, seasonIcon } from '../icons.ts';
import { haptic } from '../../platform.ts';
import { h, catColor } from '../dom.ts';
import type { PanelHost } from './host.ts';

export function buildTasksPanel(ui: PanelHost) {
  const g = ui.game;
  ui.head(icon('tasks'), t('tasksTitle'), t('gems'));
  const taskBox = h('div', {});
  const bonusBtn = h('button', { class: 'btn gold wide', onclick: () => {
    const v = g.claimTaskBonus();
    if (v) { audio.play('achieve'); ui.float(window.innerWidth / 2, window.innerHeight / 2, `+${v} 🧿`, 'gem'); }
    update();
  } });
  const achGrid = h('div', { class: 'ach-grid' });
  const catGrid = h('div', { class: 'ach-grid' });
  const statsBox = h('div', {});
  const gemBox = h('div', {});
  const badgeGrid = h('div', { class: 'ach-grid' });
  ui.sheetBody.append(taskBox, bonusBtn, h('div', { class: 'section-ttl' }, '🧿 ' + t('gems')), gemBox,
    h('div', { class: 'section-ttl' }, '🐈 ' + t('catAlbum')), catGrid,
    h('div', { class: 'section-ttl' }, '🎖️ ' + t('badges')), badgeGrid,
    h('div', { class: 'section-ttl' }, '🏆 ' + t('achTitle')), achGrid, h('div', { class: 'section-ttl' }, '📊 ' + t('stats')), statsBox);

  // nazar boncuğu harcama
  const warpBtn = h('button', { class: 'btn gold', onclick: () => {
    const v = g.timeWarp();
    if (v > 0) { audio.play('unlock'); haptic('heavy'); ui.float(window.innerWidth / 2, window.innerHeight * 0.4, `+${money(v)}`, 'big'); } else audio.play('error');
    update();
  } }) as HTMLButtonElement;
  gemBox.append(h('div', { class: 'row' }, h('div', { class: 'em', html: icon('u_speed') }), h('div', { class: 'info' }, h('div', { class: 'name' }, t('warp')), h('div', { class: 'desc' }, t('warpDesc'))), warpBtn));

  const update = () => {
    const s = g.s;
    taskBox.innerHTML = '';
    for (const ts of s.tasks.list) {
      const d = TASK_POOL.find((p) => p.id === ts.id);
      if (!d) continue;
      const done = ts.progress >= d.target;
      const btn = h('button', { class: 'btn gold', onclick: () => {
        const v = g.claimTask(ts.id);
        if (v) { audio.play('achieve'); haptic('medium'); ui.float(window.innerWidth / 2, window.innerHeight / 2, `+${v} 🧿`, 'gem'); }
        update();
      } }) as HTMLButtonElement;
      btn.disabled = !done || ts.claimed;
      btn.innerHTML = ts.claimed ? '✓' : `${t('claim')}<small>+${d.reward} 🧿</small>`;
      taskBox.append(h('div', { class: `row${ts.claimed ? ' dim' : ''}` }, h('div', { class: 'em', html: icon(done ? 'star' : 'tasks') }),
        h('div', { class: 'info' }, h('div', { class: 'name' }, L(d.text)),
          h('div', { class: 'meter gold' }, h('i', { style: `width:${(ts.progress / d.target) * 100}%` })),
          h('div', { class: 'desc' }, `${fmt(ts.progress)} / ${fmt(d.target)}`)), btn));
    }
    bonusBtn.disabled = s.tasks.bonusClaimed || !s.tasks.list.every((x) => x.claimed);
    bonusBtn.textContent = s.tasks.bonusClaimed ? '✓' : `🎁 ${t('allTasksBonus')}`;
    warpBtn.disabled = s.gems < GEM_COSTS.warp1h;
    warpBtn.innerHTML = `${money(g.averageIncome(true) * 3600)}<small>${GEM_COSTS.warp1h} 🧿</small>`;
    achGrid.innerHTML = '';
    for (const a of ACHIEVEMENTS) {
      const got = s.ach.includes(a.id);
      achGrid.append(h('div', { class: `ach${got ? '' : ' locked'}` }, h('div', { class: 'em', html: icon(got ? 'trophy' : 'lock') }), h('div', {}, L(a.name)), h('div', { class: 'ach-desc' }, L(a.desc))));
    }
    const bk = s.badges.join(',');
    if (badgeGrid.dataset.k !== bk + getLang()) {
      badgeGrid.dataset.k = bk + getLang();
      badgeGrid.innerHTML = '';
      for (const se of SEASONS) badgeGrid.append(h('div', { class: `ach${s.badges.includes(se.id) ? '' : ' locked'}` }, h('div', { class: 'em', html: seasonIcon(se.id) }), h('div', {}, L(se.name))));
    }
    catGrid.innerHTML = '';
    CAT_NAMES.forEach((n, id) => {
      const met = s.catsMet.includes(id);
      catGrid.append(h('div', { class: `ach${met ? '' : ' locked'}` }, h('div', { class: 'cat-dot', style: `background:${catColor(id)}` }, met ? '🐾' : '?'), h('div', {}, met ? n : '???')));
    });
    statsBox.innerHTML = '';
    const st: [StrKey, string][] = [
      ['totalEarned', money(s.totalEarned)], ['served', fmt(s.stats.served)], ['catPets', fmt(s.stats.catPets)], ['playTime', duration(s.stats.playTime)], ['stars', String(s.stars)],
    ];
    for (const [k, v] of st) statsBox.append(h('div', { class: 'set-row' }, h('span', {}, t(k)), h('span', {}, v)));
  };
  update();
  let last = '';
  ui.panelUpdate = () => {
    const s = g.s;
    const key = JSON.stringify([s.tasks, s.ach.length, s.gems, Math.floor(s.stats.served / 10)]);
    if (key !== last) { last = key; update(); }
  };
}

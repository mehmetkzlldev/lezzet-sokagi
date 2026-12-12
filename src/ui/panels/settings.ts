// Ayarlar paneli.
import { type Lang } from '../../game/data.ts';
import { t } from '../../i18n.ts';
import { audio } from '../../audio.ts';
import { icon } from '../icons.ts';
import { setHaptics, askNotifyPermission } from '../../platform.ts';
import { h } from '../dom.ts';
import type { PanelHost } from './host.ts';

export function buildSettingsPanel(ui: PanelHost) {
  const g = ui.game;
  const s = g.s;
  ui.head(icon('gear'), t('settings'), `Lezzet Sokağı v${__APP_VERSION__}`);
  // Hareket azaltma tercihi olanlarda kutlama efektleri kapalıdır
  const sw = (on: boolean, fn: (v: boolean) => void) => {
    const b = h('button', { class: `switch${on ? ' on' : ''}`, role: 'switch', 'aria-checked': String(on) });
    b.addEventListener('click', () => { const v = !b.classList.contains('on'); b.classList.toggle('on', v); b.setAttribute('aria-checked', String(v)); fn(v); audio.play('tap'); });
    return b;
  };
  const seg = <T extends string>(opts: [T, string][], cur: T, fn: (v: T) => void) => {
    const el = h('div', { class: 'seg' });
    const render = (c: T) => {
      el.innerHTML = '';
      for (const [v, label] of opts) el.append(h('button', { class: v === c ? 'on' : '', 'aria-pressed': String(v === c), onclick: () => { render(v); fn(v); audio.play('tap'); } }, label));
    };
    render(cur);
    return el;
  };
  ui.sheetBody.append(
    h('div', { class: 'set-row' }, h('span', {}, '🔊 ' + t('sound')), sw(s.settings.sound, (v) => { s.settings.sound = v; audio.setSound(v); })),
    h('div', { class: 'set-row' }, h('span', {}, '🎵 ' + t('music')), sw(s.settings.music, (v) => { s.settings.music = v; audio.setMusic(v); })),
    h('div', { class: 'set-row' }, h('span', {}, '📳 ' + t('haptics')), sw(s.settings.haptics, (v) => { s.settings.haptics = v; setHaptics(v); })),
    h('div', { class: 'set-row' }, h('span', {}, '🔔 ' + t('notifications')), sw(s.settings.notify, (v) => { s.settings.notify = v; if (v) void askNotifyPermission(); })),
    h('div', { class: 'set-row' }, h('span', {}, '🔍 ' + t('fxToggle')), sw(s.settings.fx, (v) => ui.hooks.setFx(v))),
    h('div', { class: 'set-row' }, h('span', {}, '🌐 ' + t('language')), seg<'auto' | Lang>([['auto', t('auto')], ['tr', 'TR'], ['en', 'EN']], s.settings.lang, (v) => ui.hooks.setLang(v))),
    h('div', { class: 'set-row' }, h('span', {}, '🎨 ' + t('quality')), seg<'auto' | 'high' | 'low'>([['auto', t('auto')], ['high', t('high')], ['low', t('low')]], s.settings.quality, (v) => ui.hooks.setQuality(v))),
    // gizlilik politikası: aynı sayfada açılır, oradan "Geri" ile buraya dönülür
    h('button', { class: 'set-row set-link', onclick: () => { audio.play('tap'); ui.open('privacy'); } },
      h('span', { class: 'set-link-l', html: icon('lock') }, t('privacy')),
      h('span', { class: 'chev', 'aria-hidden': 'true' }, '›')),
    h('div', { class: 'spacer' }),
    h('button', { class: 'btn red wide', onclick: () => ui.modal('⚠️', t('resetConfirm'), [{ label: t('reset'), cls: 'red', fn: () => ui.hooks.reset() }, { label: t('close'), cls: 'blue', fn: () => {} }]) }, t('reset')),
    h('p', { class: 'small-note' }, `© 2026 Lezzet Sokağı · ${t('credits3d')}: KayKit (Kay Lousberg, CC0)`),
  );
  // her anahtarı kendi satır yazısıyla etiketle (ekran okuyucu)
  ui.sheetBody.querySelectorAll('.set-row').forEach((row) => {
    const label = row.querySelector('span')?.textContent?.replace(/^\S+\s/, '') ?? '';
    row.querySelector('.switch')?.setAttribute('aria-label', label);
    row.querySelector('.seg')?.setAttribute('aria-label', label);
    row.querySelector('.seg')?.setAttribute('role', 'group');
  });
}

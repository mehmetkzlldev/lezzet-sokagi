// Gizlilik politikası paneli: Ayarlar'dan açılır, ağ olmadan, seçili dilde.
// Metin tek kaynaktan gelir: docs/store/privacy-policy-<dil>.md derleme sırasında pakete gömülür.
// Kaynak hikâye: production/epics/magaza-hazirligi/story-006-gizlilik-politikasi.md
import policyTr from '../../../docs/store/privacy-policy-tr.md?raw';
import policyEn from '../../../docs/store/privacy-policy-en.md?raw';
import { t, getLang } from '../../i18n.ts';
import { audio } from '../../audio.ts';
import { icon } from '../icons.ts';
import { h } from '../dom.ts';
import { parsePolicy } from '../policy-text.ts';
import type { PanelHost } from './host.ts';

export function buildPrivacyPanel(ui: PanelHost) {
  const doc = parsePolicy(getLang() === 'tr' ? policyTr : policyEn);
  ui.head(icon('lock'), doc.title || t('privacy'));
  const body = h('div', { class: 'policy', lang: getLang() });
  for (const b of doc.blocks) {
    if (b.kind === 'heading') body.append(h('h3', {}, b.text));
    else if (b.kind === 'para') body.append(h('p', {}, b.text));
    else body.append(h('ul', {}, ...b.items.map((it) => h('li', {}, it))));
  }
  ui.sheetBody.append(
    body,
    h('div', { class: 'spacer' }),
    h('button', { class: 'btn blue wide', onclick: () => { audio.play('tap'); ui.open('settings'); } }, t('back')),
  );
}

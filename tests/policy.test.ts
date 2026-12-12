// Gizlilik politikası metninin bloklara ayrılması (src/ui/policy-text.ts). Hikâye: magaza-hazirligi/story-006.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePolicy } from '../src/ui/policy-text.ts';

const FIXTURE = [
  '# Gizlilik Politikası',
  '',
  'Yürürlük tarihi: 1 Ocak 2027',
  '',
  'İlk satır',
  'ikinci satır.',
  '',
  '## Cihazda',
  '',
  '- birinci madde',
  '- ikinci madde',
  'madde sonrası paragraf',
  '',
  '## Bildirimler',
  '- tek madde',
].join('\r\n');

test('politika metni: başlık ayrılır, ara başlık, paragraf ve maddeler sırayla bloklara ayrılır', () => {
  const doc = parsePolicy(FIXTURE);
  assert.equal(doc.title, 'Gizlilik Politikası');
  assert.deepEqual(doc.blocks, [
    { kind: 'para', text: 'Yürürlük tarihi: 1 Ocak 2027' },
    { kind: 'para', text: 'İlk satır ikinci satır.' },
    { kind: 'heading', text: 'Cihazda' },
    { kind: 'list', items: ['birinci madde', 'ikinci madde'] },
    { kind: 'para', text: 'madde sonrası paragraf' },
    { kind: 'heading', text: 'Bildirimler' },
    { kind: 'list', items: ['tek madde'] },
  ]);
});

test('politika metni: HTML yorumlanmaz, düz yazı olarak kalır; boş metin boş belge verir', () => {
  const doc = parsePolicy('<b>kalın</b> <script>x</script>');
  assert.deepEqual(doc.blocks, [{ kind: 'para', text: '<b>kalın</b> <script>x</script>' }]);
  assert.deepEqual(parsePolicy(''), { title: '', blocks: [] });
});

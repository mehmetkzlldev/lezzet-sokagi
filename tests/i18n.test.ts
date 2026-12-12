// Dile göre biçimleme (src/i18n.ts)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setLang, percent } from '../src/i18n.ts';

test('yüzde biçimi: Türkçede işaret önde (%12), İngilizcede arkada (12%)', () => {
  setLang('tr');
  assert.equal(percent(12), '%12');
  assert.equal(percent(0), '%0');
  setLang('en');
  assert.equal(percent(12), '12%');
  assert.equal(percent(150), '150%');
  setLang('tr');
});

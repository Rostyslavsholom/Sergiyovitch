import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseRandom, validIds } from '../src/lib/discovery.ts';
const entries = ['a', 'b', 'c'].map(id => ({ id }));
test('empty and single article libraries are safe', () => {
  assert.equal(chooseRandom([], []), undefined);
  assert.equal(chooseRandom([entries[0]], ['a'], 'a')?.id, 'a');
});
test('unread articles are preferred and current article is avoided', () => {
  assert.equal(chooseRandom(entries, ['a', 'b'], 'b', () => 0)?.id, 'c');
  for (const random of [() => 0, () => .5, () => .999]) assert.notEqual(chooseRandom(entries, ['a', 'b', 'c'], 'c', random)?.id, 'c');
});
test('oldest recently read article is used when everything was read', () => {
  assert.equal(chooseRandom(entries, ['b', 'a', 'c'], 'c', () => 0)?.id, 'b');
});
test('malformed saved storage is normalized and bounded', () => {
  assert.deepEqual(validIds({ malicious: true }), []);
  assert.deepEqual(validIds(['a', null, 5, 'a', 'b']), ['a', 'b']);
  assert.equal(validIds(Array.from({length:1100}, (_,i) => `id-${i}`)).length, 1000);
});

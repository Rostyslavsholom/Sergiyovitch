import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseRandom, validIds, rememberRead, shuffleForVisit } from '../src/lib/discovery.ts';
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

test('60 random stories stay unique until the entire library has been read, across page reloads', () => {
  const library = Array.from({length:60},(_,i)=>({id:`story-${i}`}));
  for(const random of [()=>0,()=>.5,()=>.999]) {
    let recent = [];
    let current;
    for(let i=0;i<library.length;i++) {
      const next=chooseRandom(library,recent,current,random);
      assert(next);
      assert(!recent.includes(next.id),`Repeated story before all 60 were read: ${next.id}`);
      current=next.id;
      recent=validIds(JSON.parse(JSON.stringify(rememberRead(recent,current))));
    }
    assert.equal(new Set(recent).size,60);
    assert.notEqual(chooseRandom(library,recent,current,random)?.id,current);
    assert.deepEqual(rememberRead(recent,recent[0]).slice(-1),[recent[0]]);
  }
});


test('visit shuffling preserves every item without mutation and changes the opening item',()=>{
 const ids=Array.from({length:60},(_,i)=>`story-${i}`),original=[...ids];
 for(const random of [()=>0,()=>.5,()=>.999]){
  const first=shuffleForVisit(ids,undefined,random),second=shuffleForVisit(ids,first[0],random);
  assert.deepEqual(ids,original);assert.equal(new Set(first).size,60);assert.deepEqual([...first].sort(),[...ids].sort());assert.notEqual(second[0],first[0]);
 }
 assert.deepEqual(shuffleForVisit([]),[]);assert.deepEqual(shuffleForVisit(['one'],'one'),['one']);
});

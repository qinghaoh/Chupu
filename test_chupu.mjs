import test from 'node:test';
import assert from 'node:assert/strict';
import './chupu.js';
import './strings.js';

const { CASTS, castOf, toss, waysOf } = globalThis.Chupu;

// Every one of the 2^5 ways the woods can land.
const throws = Array.from({ length: 32 }, (_, bits) => {
  let i = 0;
  return toss(() => ((bits >> i++) & 1) === 1);
});

test('every throw is a cast', () => {
  for (const { faces, cast } of throws) assert.ok(cast, faces.join(''));
});

test('stated odds match the enumerated throws', () => {
  for (const cast of CASTS) {
    assert.equal(throws.filter((t) => t.cast === cast).length, waysOf(cast), cast.name);
  }
});

test('all black is 盧, all white is 白', () => {
  assert.equal(toss(() => true).cast.name, '盧');
  assert.equal(toss(() => false).cast.name, '白');
});

test('order of the woods does not matter', () => {
  assert.equal(castOf([...'雉白牛白白']).name, '開');
});

test('both languages define the same strings', () => {
  const { en, 'zh-Hant': zh } = globalThis.ChupuStrings;
  assert.deepEqual(Object.keys(en), Object.keys(zh));
});

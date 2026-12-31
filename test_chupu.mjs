import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './chupu.js';
import './board.js';
import './strings.js';
import './history.js';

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

test('history matches the README, and each short line is quoted from its note', () => {
  const { NOTES, LINES } = globalThis.ChupuHistory;
  const readme = readFileSync(new URL('README.md', import.meta.url), 'utf8');
  assert.equal(NOTES.length, readme.match(/^\* .*：「/gm).length);
  for (const { 'zh-Hant': zh } of NOTES) assert.ok(readme.includes(`* ${zh.source}：「${zh.text}」`), zh.source);
  for (const line of LINES) assert.ok(NOTES[line.note]['zh-Hant'].text.includes(line['zh-Hant']), line['zh-Hant']);
});

// ---- The board ----

const { HOME, newGame, movesFor, play, chooseMove } = globalThis.ChupuBoard;
const cast = (name) => CASTS.find((c) => c.name === name);
const withHorses = (own, rival) => ({ ...newGame(own.length), horses: [own, rival] });
const targets = (game, name) => movesFor(game, cast(name)).map((m) => m.to);

test('a horse moves by the points of the cast, and the turn passes', () => {
  const game = newGame(2);
  const [move, ...others] = movesFor(game, cast('開'));
  assert.equal(others.length, 0);
  const after = play(game, cast('開'), move);
  assert.deepEqual(after.horses, [[12, 0], [0, 0]]);
  assert.equal(after.turn, 1);
});

test('only a royal cast passes a gate or leaves a pit', () => {
  assert.deepEqual(targets(withHorses([35, 0], [0, 0]), '開'), [12]);
  assert.deepEqual(targets(withHorses([35, 0], [0, 0]), '雉'), [49, 14]);
  for (const pit of [40, 41, 80, 81]) {
    assert.deepEqual(targets(withHorses([pit, HOME], [0, 0]), '塔'), []);
    assert.deepEqual(targets(withHorses([pit, HOME], [0, 0]), '白'), [pit + 8]);
  }
  assert.deepEqual(targets(withHorses([35, HOME], [0, 0]), '塔'), [40], 'a common cast can fall into a pit');
});

test('a capture sends every horse there back and earns another throw', () => {
  const game = withHorses([50, 0], [55, 55]);
  const move = movesFor(game, cast('塔')).find((m) => m.from === 50);
  assert.equal(move.captures, 2);
  const after = play(game, cast('塔'), move);
  assert.deepEqual(after.horses, [[55, 0], [0, 0]]);
  assert.equal(after.turn, 0);
});

test('a royal cast earns another throw even when no horse can move', () => {
  assert.equal(play(newGame(2), cast('盧'), null).turn, 0);
  assert.equal(play(newGame(2), cast('梟'), null).turn, 1);
});

test('horses that meet move together only past the first gate', () => {
  const before = withHorses([20, 20], [0, 0]);
  assert.deepEqual(play(before, cast('塔'), movesFor(before, cast('塔'))[0]).horses[0], [25, 20]);
  const past = withHorses([60, 60], [0, 0]);
  assert.deepEqual(play(past, cast('塔'), movesFor(past, cast('塔'))[0]).horses[0], [65, 65]);
});

test('the first side with every horse home wins, without an exact throw', () => {
  const game = withHorses([118, HOME], [119, 119]);
  const after = play(game, cast('開'), movesFor(game, cast('開'))[0]);
  assert.equal(after.winner, 0);
});

test('whole games between computers follow the rules and finish', () => {
  for (let n = 0; n < 40; n++) {
    let game = newGame(n % 2 ? 2 : 4);
    let throws = 0;
    while (game.winner === null) {
      const { cast: thrown } = toss();
      const move = chooseMove(game, thrown);
      assert.equal(move === null, movesFor(game, thrown).length === 0);
      game = play(game, thrown, move);
      assert.ok(!game.horses[0].some((p) => p > 0 && p < HOME && game.horses[1].includes(p)), 'rivals share a position');
      assert.ok(++throws < 5000, 'the game never ends');
    }
  }
});

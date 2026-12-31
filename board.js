// Rules of moving the horses (行棋), after 《五木經》. No DOM access here, so Node can test it.
globalThis.ChupuBoard = (() => {
  'use strict';

  // Positions run from 1 to 120, in three stretches of 40. 0 is waiting, HOME is finished.
  const LENGTH = 120;
  const HOME = LENGTH + 1;
  const GATES = [40, 80]; // a gate stands right after each of these positions
  const PITS = [40, 41, 80, 81]; // the positions on either side of a gate

  function newGame(horsesEach = 4) {
    return {
      horses: [Array(horsesEach).fill(0), Array(horsesEach).fill(0)],
      turn: 0,
      cast: null, // name of a cast that is thrown but not yet played
      winner: null,
    };
  }

  const crossesGate = (from, to) => GATES.some((gate) => from <= gate && to > gate);

  // Horses that have passed the first gate and share a position move as one.
  const movesTogether = (position) => position > GATES[0];

  // The moves open to the player whose turn it is, at most one for each position.
  function movesFor(game, cast) {
    const own = game.horses[game.turn];
    const rival = game.horses[1 - game.turn];
    return [...new Set(own)]
      .filter((from) => from !== HOME)
      .map((from) => {
        const to = Math.min(from + cast.points, HOME);
        return {
          from,
          to,
          count: movesTogether(from) ? own.filter((p) => p === from).length : 1,
          captures: to === HOME ? 0 : rival.filter((p) => p === to).length,
        };
      })
      .filter(({ from, to }) => cast.royal || !(PITS.includes(from) || crossesGate(from, to)))
      .sort((a, b) => b.from - a.from);
  }

  // The game after a move, or after a throw that allows none (move = null).
  // A royal cast or a capture earns the same player another throw.
  function play(game, cast, move) {
    const horses = game.horses.map((side) => [...side]);
    let captures = 0;
    if (move) {
      let left = move.count;
      horses[game.turn] = horses[game.turn].map((p) => (p === move.from && left-- > 0 ? move.to : p));
      if (move.to !== HOME) {
        horses[1 - game.turn] = horses[1 - game.turn].map((p) => {
          if (p !== move.to) return p;
          captures++;
          return 0;
        });
      }
    }
    const won = horses[game.turn].every((p) => p === HOME);
    const again = cast.royal || captures > 0;
    return {
      horses,
      turn: won || again ? game.turn : 1 - game.turn,
      cast: null,
      winner: won ? game.turn : null,
    };
  }

  // How likely one throw is to move a rival horse from `from` exactly onto `to`.
  function threat(from, to, casts, waysOf) {
    return casts.reduce((sum, cast) => {
      const blocked = !cast.royal && (PITS.includes(from) || crossesGate(from, to));
      return from + cast.points === to && !blocked ? sum + waysOf(cast) / 32 : sum;
    }, 0);
  }

  // The computer's choice: capture, get through gates, stay out of pits and out of reach.
  function chooseMove(game, cast, { CASTS, waysOf } = globalThis.Chupu) {
    const own = game.horses[game.turn];
    const rivals = game.horses[1 - game.turn].filter((p) => p !== HOME);
    const danger = (position, count) => (position === 0 || position === HOME ? 0
      : count * position * rivals.reduce((sum, p) => sum + threat(p, position, CASTS, waysOf), 0));
    const score = ({ from, to, count, captures }) => {
      const joined = movesTogether(to) && to !== HOME ? own.filter((p) => p === to).length : 0;
      return (to - from) * count
        + captures * (to + 20)
        + (crossesGate(from, to) ? 30 * count : 0)
        + (PITS.includes(from) ? 12 : 0)
        - (PITS.includes(to) ? 25 * count : 0)
        + (to === HOME ? 10 * count : 0)
        + joined * 12
        + danger(from, count) - danger(to, count + joined);
    };
    return movesFor(game, cast).reduce((best, move) => (!best || score(move) > score(best) ? move : best), null);
  }

  return { LENGTH, HOME, GATES, PITS, newGame, movesFor, play, movesTogether, chooseMove };
})();

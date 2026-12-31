// The board (行棋): drawing it, taking turns, and the computer player.
globalThis.ChupuBoardView = (() => {
  'use strict';

  const { CASTS } = globalThis.Chupu;
  const Rules = globalThis.ChupuBoard;
  const { HOME, LENGTH, GATES, PITS } = Rules;
  const { reducedMotion } = globalThis.ChupuWoods;

  const SAVE_KEY = 'chupu-board';
  const $ = (id) => document.getElementById(id);
  const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

  // ---- Where everything is drawn, in units of one position ----

  // The path winds down the board; each stretch of 40 starts and ends on the left.
  function plan(columns) {
    const rowHeight = columns === 20 ? 1.2 : 0.92;
    const gateHeight = columns === 20 ? 1 : 0.85;
    const edgeHeight = 1.3; // the rows for waiting and finished horses
    const rows = 40 / columns;
    const width = columns + 0.8;
    const height = edgeHeight * 2 + rowHeight * rows * 3 + gateHeight * 2;
    const at = (position) => {
      const stretch = Math.floor((position - 1) / 40);
      const k = (position - 1) % 40;
      const row = Math.floor(k / columns);
      const column = row % 2 ? columns - 1 - (k % columns) : k % columns;
      return {
        x: 0.9 + column,
        y: edgeHeight + stretch * (rows * rowHeight + gateHeight) + (row + 0.5) * rowHeight,
      };
    };
    const edge = (y) => (side) => ({ x: 2.6 + side * 1.7, y });
    return {
      columns, width, height, at,
      waiting: edge(edgeHeight / 2 + 0.05),
      finished: edge(height - edgeHeight / 2 - 0.05),
    };
  }

  function boardMarkup({ width, height, at, waiting, finished }) {
    const first = { x: at(1).x, y: waiting(0).y };
    const last = { x: at(LENGTH).x, y: finished(0).y };
    const path = [first, ...Array.from({ length: LENGTH }, (_, i) => at(i + 1)), last];
    const track = path.map(({ x, y }) => `${x},${y}`).join(' ');

    // The 矢: a jade rod between each two positions, except where a gate stands.
    let rods = '';
    let gates = '';
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      if (GATES.includes(i)) {
        gates += `<path class="gate-bar" d="M.4 ${y}H${width - 0.4}"/>
          <rect class="gate" x="${x - 0.5}" y="${y - 0.3}" width="1" height=".6" rx=".08"/>
          <text class="gate-name" x="${x}" y="${y}">關</text>`;
      } else {
        const across = Math.abs(a.y - b.y) < 0.01;
        rods += across ? `M${x} ${y - 0.28}V${y + 0.28}` : `M${x - 0.28} ${y}H${x + 0.28}`;
      }
    }
    const pits = PITS.map((p) => {
      const { x, y } = at(p);
      return `<ellipse class="pit" cx="${x}" cy="${y}" rx=".41" ry=".37"/><text class="pit-name" x="${x}" y="${y}">坑</text>`;
    }).join('');
    const end = ({ x, y }, name) => `<rect class="end" x="${x - 0.5}" y="${y - 0.36}" width="1" height=".72" rx=".08"/><text class="end-name" x="${x}" y="${y}">${name}</text>`;
    return `<polyline class="track" points="${track}"/><path class="rods" d="${rods}"/>${pits}${gates}${end(first, '起')}${end(last, '終')}`;
  }

  function create({ throwNow, showCast, getText }) {
    const svg = $('board-svg');
    const status = $('status');
    const picks = { opponent: $('opponent'), horses: $('horses') };

    let active = false; // is the board on screen?
    let phase = 'busy'; // 'throw', 'move', 'busy' or 'over'
    let run = 0; // raised to drop whatever the board was waiting for
    let match = load() ?? newMatch('computer', 2);
    let layout = null;
    let say = () => ''; // the current message, kept as a function so it follows the language

    // ---- The match, kept between visits because a game can be long ----

    function newMatch(opponent, horses) {
      return { opponent, again: null, ...Rules.newGame(horses) };
    }

    function save() {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(match)); } catch { /* storage blocked */ }
    }

    function load() {
      try {
        const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
        const sound = ['computer', 'person'].includes(saved.opponent)
          && [0, 1].includes(saved.turn)
          && [null, 0, 1].includes(saved.winner)
          && [null, 'royal', 'capture'].includes(saved.again)
          && (saved.cast === null || CASTS.some((c) => c.name === saved.cast))
          && saved.horses.length === 2
          && [2, 4].includes(saved.horses[0].length)
          && saved.horses[1].length === saved.horses[0].length
          && saved.horses.flat().every((p) => Number.isInteger(p) && p >= 0 && p <= HOME);
        return sound ? saved : null;
      } catch {
        return null;
      }
    }

    function setPhase(next) {
      phase = next;
      document.body.dataset.phase = next;
    }

    const isComputer = (side) => side === 1 && match.opponent === 'computer';
    const nameOf = (side) => getText().sideName(side, match.opponent);

    // ---- Drawing ----

    const place = (side, position) => {
      if (position === 0) return layout.waiting(side);
      if (position === HOME) return layout.finished(side);
      return layout.at(position);
    };
    const shift = ({ x, y }) => `translate(${x}px, ${y}px)`;

    function token(side, count) {
      const badge = count > 1
        ? `<circle class="badge" cx=".34" cy="-.3" r=".22"/><text class="badge-count" x=".34" y="-.3">${count}</text>` : '';
      return `<circle class="tap" r=".55"/><circle class="horse" r=".42"/><text class="horse-name">馬</text>${badge}`;
    }

    function group(cls, side, position, inner) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', cls);
      g.style.transform = shift(place(side, position));
      g.innerHTML = inner;
      svg.append(g);
      return g;
    }

    // Draws the board, and makes the horses in `moves` clickable.
    function draw(horses = match.horses, moves = []) {
      if (!layout) return;
      svg.replaceChildren();
      svg.innerHTML = boardMarkup(layout);
      horses.forEach((own, side) => {
        for (const position of new Set(own)) {
          const count = own.filter((p) => p === position).length;
          const g = group(`token side-${side}`, side, position, token(side, count));
          const move = side === match.turn && moves.find((m) => m.from === position);
          if (move) offer(g, move);
        }
      });
      // Where each move would end. Several may finish, so that one is not a target.
      for (const move of moves) {
        if (move.to === HOME) continue;
        const g = group(`target${move.captures ? ' capture' : ''}`, match.turn, move.to,
          '<circle class="tap" r=".5"/><circle class="ring" r=".47"/>');
        g.addEventListener('click', () => commit(move));
        link(g, move);
      }
      $('board-text').textContent = getText().boardState(horses.map((own, side) => ({ name: nameOf(side), own })), HOME);
    }

    function offer(g, move) {
      g.classList.add('movable');
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', getText().moveLabel(move, HOME));
      g.addEventListener('click', () => commit(move));
      g.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        commit(move);
      });
      link(g, move);
    }

    // Pointing at a horse or at its target lights up both.
    function link(g, move) {
      g.dataset.from = move.from;
      const light = (on) => {
        for (const el of svg.querySelectorAll(`[data-from="${move.from}"]`)) el.classList.toggle('lit', on);
      };
      for (const [type, on] of [['pointerenter', true], ['focus', true], ['pointerleave', false], ['blur', false]]) {
        g.addEventListener(type, () => light(on));
      }
    }

    function tell(message) {
      say = message;
      status.textContent = say();
      status.dataset.side = match.winner ?? match.turn;
    }

    // ---- Moving a horse along the path ----

    async function animate(before, move, side) {
      if (reducedMotion.matches || !layout) return;
      const staying = before.map((own, s) => {
        let left = s === side ? move.count : 0;
        return own.filter((p) => !(p === move.from && left-- > 0));
      });
      draw(staying);
      const steps = [];
      for (let p = move.from; p <= move.to; p++) steps.push({ transform: shift(place(side, p)) });
      const g = group(`token side-${side} moving`, side, move.to, token(side, move.count));
      await g.animate(steps, { duration: 60 * steps.length + 120, easing: 'linear' }).finished;
      if (move.captures) {
        const sentBack = staying.map((own, s) => (s === side ? own : own.filter((p) => p !== move.to)));
        sentBack[side] = [...sentBack[side], ...Array(move.count).fill(move.to)];
        draw(sentBack);
        const rival = group(`token side-${1 - side} moving`, 1 - side, 0, token(1 - side, move.captures));
        await rival.animate(
          [{ transform: shift(place(side, move.to)) }, { transform: shift(place(1 - side, 0)) }],
          { duration: 450, easing: 'ease-in' },
        ).finished;
      }
    }

    // ---- Turns ----

    // Starts the next throw, or ends the match.
    async function next() {
      const me = ++run;
      setPhase('busy');
      draw();
      if (match.winner !== null) {
        setPhase('over');
        tell(() => getText().sayWin(nameOf(match.winner)));
        return;
      }
      const again = match.again;
      if (!isComputer(match.turn)) {
        setPhase('throw');
        tell(() => getText().sayThrow(nameOf(match.turn), again));
        return;
      }
      tell(() => getText().sayComputerThrows(again));
      await wait(600);
      if (me === run) throwNow();
    }

    // Plays the cast on the mat: by itself if there is no choice, otherwise by the player's pick.
    async function resolve() {
      const me = ++run;
      const cast = CASTS.find((c) => c.name === match.cast);
      const moves = Rules.movesFor(match, cast);
      setPhase('busy');
      if (!isComputer(match.turn) && moves.length > 1) {
        setPhase('move');
        draw(match.horses, moves);
        tell(() => getText().sayChoose(cast));
        return;
      }
      const name = nameOf(match.turn);
      tell(() => (moves.length ? getText().sayMoves(name, cast) : getText().sayStuck(name, cast)));
      await wait(moves.length ? 700 : 1300);
      if (me !== run) return;
      commit(isComputer(match.turn) ? Rules.chooseMove(match, cast) : moves[0] ?? null);
    }

    // The match changes at once; the animation only shows it, so leaving midway is safe.
    async function commit(move) {
      const me = ++run;
      setPhase('busy');
      const cast = CASTS.find((c) => c.name === match.cast);
      const { horses: before, turn: side, opponent } = match;
      const again = move?.captures ? 'capture' : cast.royal ? 'royal' : null;
      match = { opponent, again, ...Rules.play(match, cast, move) };
      save();
      if (move) await animate(before, move, side);
      if (me === run) next();
    }

    // ---- From the page ----

    function resume() {
      if (match.cast) resolve();
      else next();
    }

    function fit() {
      const columns = $('board-frame').clientWidth < 560 ? 10 : 20;
      if (layout?.columns === columns) return;
      layout = plan(columns);
      svg.setAttribute('viewBox', `0 0 ${layout.width} ${layout.height}`);
      if (active) resume();
    }

    function startNew() {
      const started = match.winner === null && match.horses.flat().some((p) => p > 0);
      if (started && !confirm(getText().confirmNew)) return;
      match = newMatch(picks.opponent.value, Number(picks.horses.value));
      save();
      next();
    }

    $('new-game').addEventListener('click', startNew);
    picks.opponent.value = match.opponent;
    picks.horses.value = String(match.horses[0].length);
    new ResizeObserver(() => { if (active) fit(); }).observe($('board-frame'));

    return {
      canThrow: () => active && phase === 'throw',
      settled(cast) {
        match.cast = cast.name;
        save();
        resolve();
      },
      enter() {
        fit();
        active = true;
        if (match.cast) showCast(CASTS.find((c) => c.name === match.cast));
        resume();
      },
      leave() {
        active = false;
        run++;
        setPhase('busy');
      },
      write() {
        $('rules').replaceChildren(...getText().rules.map((rule) => {
          const li = document.createElement('li');
          li.textContent = rule;
          return li;
        }));
        if (!active) return;
        status.textContent = say();
        if (phase !== 'busy') resume(); // redraws the labels
      },
    };
  }

  return { create };
})();

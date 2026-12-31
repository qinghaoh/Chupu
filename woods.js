// The five woods on their mat: drawing, shaking and throwing them, and the input for it.
globalThis.ChupuWoods = (() => {
  'use strict';

  const { MARKED, toss } = globalThis.Chupu;

  const ALMOND = 'M2 32C45 -4 155 -4 198 32 155 68 45 68 2 32Z';
  const IVORY = '#f3ecda';
  const LACQUER = '#171413';

  // The marks are pictures, not characters: a note to 《五木經》 says 「於白上刻為鳥」.
  // `ink` draws the animal and `ground`, the wood's own colour, its cut lines.
  const MARKS = {
    牛: (ink, ground) => `<g transform="translate(66 11)" stroke-linecap="round" stroke-linejoin="round">
      <path fill="${ink}" d="M57 12C50 9 44 12 37 10 33 3 25 1 20 7 16 9 13 12 11 16L4 25C2 29 6 32 10 29L17 25C18 28 20 29 22 28L18 41H23L28 30 31 41H36L35 29C40 31 46 30 50 27L47 41H52L56 30 59 41H64C62 33 65 26 63 19 62 15 60 13 57 12Z"/>
      <path fill="none" stroke="${ink}" stroke-width="2.6" d="M11 17C4 16 1 11 3 5M15 12C11 8 11 3 15-1M62 16C69 14 70 7 65 3"/>
      <path fill="none" stroke="${ground}" stroke-width="1.7" d="M30 9C35 14 34 22 28 26M53 13C48 17 48 23 53 27M8.5 22.5h.1"/></g>`,
    雉: (ink, ground) => `<g transform="translate(52 14) scale(.93)" stroke-linecap="round" stroke-linejoin="round">
      <path fill="${ink}" d="M1 13L8 9C9 4 16 3 18 8 19 12 19 14 22 15 30 11 39 12 47 15 64 16 85 12 104 3 94 14 76 21 56 22 48 29 38 33 29 32 19 31 13 25 12 16 9 15 5 14 1 13Z"/>
      <path fill="${ink}" d="M52 23.5C70 25 86 23 100 16 89 27 70 31 50 27Z"/>
      <path fill="none" stroke="${ink}" stroke-width="2.2" d="M14 5C15 1 19-1 23 0M25 31L22 40M22 40h-4M22 40h4M33 32L33 40M33 40h-4M33 40h4"/>
      <path fill="none" stroke="${ground}" stroke-width="1.7" d="M13 16C16 17 19 16 21 14M25 19C30 26 40 26 48 19M31 18C35 21 39 21 43 18M58 19l2-3M66 18.3l2.5-3.5M74 16.8l3-3.8M82 14.5l3-3.8M12 9.500h.1"/></g>`,
  };

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const lerp = (a, b, t) => a + (b - a) * t;
  const between = (a, b) => lerp(a, b, Math.random());

  // canHold: may the player throw now?  pace: 1 is normal speed, less is quicker.
  // onHold, onCancel and onSettle(cast) report what happens to a throw.
  function create({ stage, mat, button, canHold, pace, onHold, onCancel, onSettle }) {
    // ---- Building the woods ----

    const almond = (cls, transform, body) =>
      `<svg class="${cls}" viewBox="0 0 200 64" style="transform:${transform}">${body}</svg>`;

    // A wood is a stack of almond slices: white half on top, black half below.
    function woodMarkup(marked, thickness) {
      const slices = 14;
      let html = '';
      for (let i = 0; i < slices; i++) {
        const u = (i + 0.5) / slices * 2 - 1; // -1 at the black side, 1 at the white side
        // Rounded belly, with the pointed ends drawing in only slightly.
        const scale = `${1 - 0.03 * u * u},${Math.sqrt(1 - (u * 0.55) ** 2)}`;
        const z = u * thickness / 2;
        html += almond('slice', `translateZ(${z}px) scale(${scale})`,
          `<path d="${ALMOND}" fill="${u > 0 ? '#cdbf9d' : '#2b2523'}"/>`);
      }
      const mark = (name, ink, ground) => (marked ? MARKS[name](ink, ground) : '');
      const z = thickness / 2 + 0.5;
      html += almond('face', `translateZ(${z}px) scale(.93,.8)`,
        `<path d="${ALMOND}" fill="${IVORY}"/><path d="M30 27C70 8 130 8 170 27 130 17 70 17 30 27Z" fill="#fff" opacity=".7"/>${mark('雉', LACQUER, IVORY)}`);
      html += almond('face', `rotateX(180deg) translateZ(${z}px) scale(.93,.8)`,
        `<path d="${ALMOND}" fill="${LACQUER}"/><path d="M30 27C70 8 130 8 170 27 130 17 70 17 30 27Z" fill="#fff" opacity=".18"/>${mark('牛', IVORY, LACQUER)}`);
      return html;
    }

    const woods = MARKED.map((marked, i) => {
      const shadow = document.createElement('div');
      shadow.className = 'shadow';
      shadow.innerHTML = almond('', 'none', `<path d="${ALMOND}" fill="#0b1f19"/>`);
      const el = document.createElement('div');
      el.className = 'wood';
      mat.append(shadow, el);
      // roll 0 is white side up, 180 is black side up
      return { marked, i, el, shadow, pose: { x: 0, y: 0, z: 0, yaw: 0, roll: i % 2 ? 180 : 0 } };
    });

    let size = { length: 0, width: 0, thickness: 0, w: 0, h: 0 };

    function measure() {
      // Inside the border
      const w = mat.clientWidth;
      const h = mat.clientHeight;
      const length = Math.min(190, Math.max(104, w * 0.32), h * 0.62);
      const width = length * 0.32;
      size = { w, h, length, width, thickness: width * 0.34 };
      mat.style.setProperty('--l', `${length}px`);
      mat.style.setProperty('--w', `${width}px`);
      for (const wood of woods) wood.el.innerHTML = woodMarkup(wood.marked, size.thickness);
    }

    function render({ el, shadow, pose }) {
      const { x, y, z, yaw, roll } = pose;
      // A wood on its edge stands taller than one lying flat.
      const edge = Math.abs(Math.sin(roll * Math.PI / 180));
      const lift = z + size.thickness / 2 + 1 + edge * size.width * 0.4;
      el.style.transform =
        `translate3d(${x}px,${y}px,${lift}px) rotateZ(${yaw}deg) rotateX(${roll}deg)`;
      const height = Math.min(1, z / 220);
      shadow.style.transform =
        `translate3d(${x + 3 + z * 0.12}px,${y + 5 + z * 0.2}px,.5px) rotateZ(${yaw}deg) scale(${1 + height * 0.25},${lerp(1, 0.45, edge) * (1 + height * 0.25)})`;
      shadow.style.opacity = lerp(0.5, 0.15, height);
    }

    // ---- Where the woods come to rest ----

    // Points along a wood, each with the wood's half-width there.
    function outline({ x, y, yaw }) {
      const a = yaw * Math.PI / 180;
      return [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((u) => ({
        x: x + Math.cos(a) * u * size.length / 2,
        y: y + Math.sin(a) * u * size.length / 2,
        r: size.width / 2 * (1 - u * u),
      }));
    }

    function overlaps(a, b) {
      return a.some((p) => b.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r + 7));
    }

    // Five random resting places that fit the mat and do not overlap.
    function scatter() {
      const { w, h, length, width } = size;
      for (let attempt = 0; attempt < 60; attempt++) {
        const spots = [];
        const outlines = [];
        for (let tries = 0; tries < 80 && spots.length < 5; tries++) {
          const yaw = between(-50, 50);
          const a = Math.abs(yaw) * Math.PI / 180;
          const maxX = w / 2 - 10 - Math.cos(a) * length / 2;
          const maxY = h / 2 - 10 - Math.max(Math.sin(a) * length / 2, width / 2);
          const spot = { x: between(-maxX, maxX) * 0.9, y: between(-maxY, maxY), yaw };
          const line = outline(spot);
          if (!outlines.some((other) => overlaps(line, other))) {
            spots.push(spot);
            outlines.push(line);
          }
        }
        if (spots.length === 5) return spots;
      }
      return woods.map((_, i) => ({ x: 0, y: (i - 2) * (h - 40) / 5, yaw: 0 }));
    }

    // ---- Motion: rest -> held -> flying -> rest ----

    let mode = 'rest';
    let heldSince = 0;
    let releaseAt = Infinity;
    let launchedAt = 0;
    let outcome = null;
    let lastFrame = 0;

    const SHAKE_MIN = 380; // ms in the hand, so a quick tap still shows a throw

    function hold() {
      if (mode !== 'rest') return;
      button.classList.add('held');
      onHold();
      mode = 'held';
      heldSince = lastFrame = performance.now();
      releaseAt = Infinity;
      if (!reducedMotion.matches) requestAnimationFrame(frame);
    }

    function release() {
      if (mode !== 'held' || releaseAt !== Infinity) return;
      button.classList.remove('held');
      if (reducedMotion.matches) {
        launch(performance.now());
        settle();
      } else {
        releaseAt = Math.max(performance.now(), heldSince + SHAKE_MIN);
      }
    }

    // Put the woods back without throwing, e.g. when a touch turns into a scroll.
    function cancel() {
      if (mode !== 'held' || releaseAt !== Infinity) return;
      button.classList.remove('held');
      mode = 'rest';
      for (const wood of woods) {
        if (wood.rest) Object.assign(wood.pose, wood.rest);
        render(wood);
      }
      onCancel();
    }

    // Stop whatever is happening, without a result.
    function abort() {
      if (mode === 'rest') return;
      if (mode === 'flying') for (const wood of woods) wood.rest = wood.before;
      releaseAt = Infinity;
      mode = 'held';
      cancel();
    }

    // Lays the woods out as a cast that was thrown earlier.
    function show(cast) {
      const faces = [...cast.patterns[0]];
      for (const wood of woods) {
        const [black, white] = wood.marked ? ['牛', '雉'] : ['玄', '白'];
        const face = faces.splice(faces.findIndex((f) => f === black || f === white), 1)[0];
        wood.pose.roll = face === black ? 180 : 0;
        if (wood.rest) wood.rest.roll = wood.pose.roll;
        render(wood);
      }
    }

    // A throw nobody holds, for the computer.
    function throwNow() {
      hold();
      release();
    }

    function launch(now) {
      outcome = toss();
      const spots = scatter();
      const height = Math.min(1, size.h / 260); // lower throws on a small mat
      for (const wood of woods) {
        const from = { ...wood.pose };
        const up = outcome.blacks[wood.i] ? 180 : 0;
        const turns = Math.ceil((from.roll - up) / 360) + 2 + Math.floor(Math.random() * 2);
        wood.before = wood.rest;
        wood.rest = { ...spots[wood.i], z: 0, roll: up };
        wood.flight = {
          from,
          delay: wood.i * 35 + between(0, 40),
          time: between(1000, 1350) * pace(),
          peak: between(110, 190) * height,
          roll: up + turns * 360,
          yaw: spots[wood.i].yaw + (Math.random() < 0.5 ? -360 : 360) * (Math.random() < 0.6 ? 1 : 0),
        };
      }
      launchedAt = now;
      mode = 'flying';
    }

    const arc = (q) => 4 * q * (1 - q);
    const ROCK = 550; // ms of rocking on the curved belly after the last bounce

    // Moves one wood along its flight. Returns true once it lies still.
    function fly(wood, now) {
      const { pose, rest, flight } = wood;
      const t = now - launchedAt - flight.delay;
      if (t < 0) return false;
      const p = Math.min(1, t / flight.time);

      const slide = 1 - (1 - p) ** 2.2;
      pose.x = lerp(flight.from.x, rest.x, slide);
      pose.y = lerp(flight.from.y, rest.y, slide);
      pose.yaw = lerp(flight.from.yaw, flight.yaw, slide);

      // One throw and two bounces; each bounce takes speed off the tumble.
      let spin;
      if (p < 0.5) {
        const q = p / 0.5;
        pose.z = flight.from.z * (1 - q) + flight.peak * arc(q);
        spin = lerp(0, 0.72, q);
      } else if (p < 0.8) {
        const q = (p - 0.5) / 0.3;
        pose.z = flight.peak * 0.24 * arc(q);
        spin = lerp(0.72, 0.95, q);
      } else {
        const q = (p - 0.8) / 0.2;
        pose.z = flight.peak * 0.06 * arc(q);
        spin = lerp(0.95, 1, q);
      }
      pose.roll = lerp(flight.from.roll, flight.roll, spin);

      const after = t - flight.time;
      if (after > 0) pose.roll += 13 * Math.exp(-after / 140) * Math.sin(after / 45);
      return after > ROCK * pace();
    }

    function shake(wood, now, dt) {
      const { pose, i } = wood;
      const t = (now - heldSince) / 1000;
      const pull = 1 - Math.exp(-dt / 60);
      const beat = Math.sin(t * 26);
      pose.x = lerp(pose.x, Math.sin(t * 31 + i * 1.9) * 16 + beat * 14, pull);
      pose.y = lerp(pose.y, size.h * 0.24 + (i - 2) * size.width * 0.38 + Math.cos(t * 27 + i * 2.3) * 10, pull);
      pose.z = lerp(pose.z, 80 + i * size.thickness + beat * 12, pull);
      pose.yaw = lerp(pose.yaw, (i - 2) * 7 + Math.sin(t * 22 + i) * 10, pull);
      pose.roll += Math.sin(t * 24 + i * 2) * dt * 0.7;
    }

    function frame(now) {
      if (mode === 'rest') return;
      const dt = Math.min(50, Math.max(0, now - lastFrame));
      lastFrame = now;
      if (mode === 'held' && now >= releaseAt) launch(now);

      if (mode === 'held') {
        for (const wood of woods) shake(wood, now, dt);
      } else if (woods.map((wood) => fly(wood, now)).every(Boolean)) {
        settle();
        return;
      }
      woods.forEach(render);
      requestAnimationFrame(frame);
    }

    function settle() {
      mode = 'rest';
      for (const wood of woods) {
        Object.assign(wood.pose, wood.rest);
        render(wood);
      }
      onSettle(outcome.cast);
    }

    // ---- Input ----

    for (const target of [stage, button]) {
      target.addEventListener('pointerdown', (e) => {
        if (e.button === 0 && canHold()) hold();
      });
      target.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    addEventListener('pointerup', release);
    addEventListener('pointercancel', cancel);
    addEventListener('blur', cancel);

    // Assistive technology clicks the button without pointer or key events.
    button.addEventListener('click', (e) => {
      if (e.detail === 0 && canHold()) throwNow();
    });

    const isThrowKey = (e) =>
      (e.key === ' ' || e.key === 'Enter') && !e.ctrlKey && !e.metaKey && !e.altKey &&
      !e.target.closest?.('a, summary, select, [role="button"], button:not(#throw)');

    addEventListener('keydown', (e) => {
      if (!isThrowKey(e)) return;
      e.preventDefault();
      if (!e.repeat && canHold()) hold();
    });
    addEventListener('keyup', (e) => {
      if (!isThrowKey(e)) return;
      e.preventDefault();
      release();
    });

    // ---- Start ----

    function layOut() {
      measure();
      const spots = scatter();
      for (const wood of woods) {
        wood.rest = { ...spots[wood.i], z: 0, roll: wood.rest?.roll ?? wood.pose.roll };
        if (mode === 'rest') Object.assign(wood.pose, wood.rest);
        render(wood);
      }
    }

    new ResizeObserver(() => {
      if (mat.clientWidth !== size.w || mat.clientHeight !== size.h) layOut();
    }).observe(mat);

    return { abort, throwNow, show };
  }

  return { ALMOND, IVORY, LACQUER, reducedMotion, create };
})();

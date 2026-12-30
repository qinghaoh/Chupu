(() => {
  'use strict';

  const { CASTS, MARKED, toss, waysOf } = globalThis.Chupu;
  const STRINGS = globalThis.ChupuStrings;
  const { NOTES, LINES } = globalThis.ChupuHistory;

  let language = 'en';
  let text = STRINGS[language];

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const mat = $('mat');
  const button = $('throw');
  const result = $('result');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const ALMOND = 'M2 32C45 -4 155 -4 198 32 155 68 45 68 2 32Z';
  const IVORY = '#f3ecda';
  const LACQUER = '#171413';

  const lerp = (a, b, t) => a + (b - a) * t;
  const between = (a, b) => lerp(a, b, Math.random());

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
    const mark = (char, fill) => (marked ? `<text x="100" y="33" fill="${fill}">${char}</text>` : '');
    const z = thickness / 2 + 0.5;
    html += almond('face', `translateZ(${z}px) scale(.93,.8)`,
      `<path d="${ALMOND}" fill="${IVORY}"/><path d="M30 27C70 8 130 8 170 27 130 17 70 17 30 27Z" fill="#fff" opacity=".7"/>${mark('雉', LACQUER)}`);
    html += almond('face', `rotateX(180deg) translateZ(${z}px) scale(.93,.8)`,
      `<path d="${ALMOND}" fill="${LACQUER}"/><path d="M30 27C70 8 130 8 170 27 130 17 70 17 30 27Z" fill="#fff" opacity=".18"/>${mark('牛', IVORY)}`);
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
    const length = Math.min(190, Math.max(104, w * 0.32));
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
    result.dataset.state = result.dataset.state === 'empty' ? 'empty' : 'pending';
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
    if (result.dataset.state === 'pending') result.dataset.state = 'done';
  }

  function launch(now) {
    outcome = toss();
    const spots = scatter();
    for (const wood of woods) {
      const from = { ...wood.pose };
      const up = outcome.blacks[wood.i] ? 180 : 0;
      const turns = Math.ceil((from.roll - up) / 360) + 2 + Math.floor(Math.random() * 2);
      wood.rest = { ...spots[wood.i], z: 0, roll: up };
      wood.flight = {
        from,
        delay: wood.i * 35 + between(0, 40),
        time: between(1000, 1350),
        peak: between(110, 190),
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
    return after > ROCK;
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
    showResult(outcome.cast);
  }

  // ---- Result and the table of casts ----

  let shown = null; // the cast on display

  function rankOf(cast) {
    return cast.royal ? text.royal : text.common;
  }

  function showResult(cast) {
    shown = cast;
    result.dataset.rank = cast.royal ? 'royal' : 'common';
    result.dataset.state = 'done';
    for (const row of document.querySelectorAll('tr[data-cast]')) {
      row.classList.toggle('hit', row.dataset.cast === cast.name);
    }
    writeResult();
    pickLine(cast.name);
    $('announce').textContent = '';
    // Clearing first makes screen readers repeat a cast thrown twice in a row.
    setTimeout(() => { $('announce').textContent = text.announce(cast, rankOf(cast)); }, 50);
  }

  function writeResult() {
    $('cast').textContent = shown ? shown.name : '';
    $('points').textContent = shown ? shown.points : '';
    $('unit').textContent = shown ? text.unit : '';
    $('rank').textContent = shown ? text.reading(shown, rankOf(shown)) : text.empty;
  }

  function patternMarkup(pattern) {
    const woodsInPattern = [...pattern].map((face, i) => {
      const black = face === '玄' || face === '牛';
      const marked = face === '牛' || face === '雉';
      const dot = marked ? `<circle cx="100" cy="32" r="11" fill="${black ? IVORY : LACQUER}"/>` : '';
      return `<g transform="translate(${i * 212 + 6} 6)"><path d="${ALMOND}" fill="${black ? LACQUER : IVORY}" stroke="#d3b08c" stroke-width="7"/>${dot}</g>`;
    });
    return `<svg viewBox="0 0 1060 76" role="img" aria-label="${text.pattern(pattern)}">${woodsInPattern.join('')}</svg>`;
  }

  function writeTable() {
    for (const row of document.querySelectorAll('tr[data-cast]')) row.remove();
    for (const cast of CASTS) {
      const row = document.createElement('tr');
      row.dataset.cast = cast.name;
      row.classList.toggle('hit', cast === shown);
      const pinyin = text.pinyin ? ` <span class="pinyin">${cast.pinyin}</span>` : '';
      row.innerHTML = `
        <th scope="row" class="name"><span lang="zh-Hant">${cast.name}</span>${pinyin}</th>
        <td>${cast.patterns.map(patternMarkup).join('')}</td>
        <td class="num">${cast.points}</td>
        <td class="num">${waysOf(cast)}/32</td>`;
      $(cast.royal ? 'royal' : 'common').append(row);
    }
  }

  // ---- History: a line that changes with each throw, and all the notes below ----

  let line = null;

  // 盧 and 雉 bring up a line about that cast, other casts a general one.
  function pickLine(castName) {
    const about = LINES.filter((l) => l.cast === castName);
    const choices = (about.length ? about : LINES.filter((l) => !l.cast)).filter((l) => l !== line);
    line = choices[Math.floor(Math.random() * choices.length)];
    writeLine();
  }

  function writeLine() {
    $('line-text').textContent = text.quote(line[language]);
    $('line-source').textContent = NOTES[line.note][language].source;
  }

  function writeNotes() {
    $('notes').replaceChildren(...NOTES.map((note) => {
      const figure = document.createElement('figure');
      const quote = document.createElement('blockquote');
      const source = document.createElement('figcaption');
      quote.textContent = note[language].text;
      source.textContent = note[language].source;
      figure.append(source, quote);
      return figure;
    }));
  }

  $('line-more').addEventListener('click', (e) => {
    e.preventDefault();
    $('history').open = true;
    const note = $('notes').children[line.note];
    note.tabIndex = -1;
    note.focus({ preventScroll: true });
    note.scrollIntoView({ block: 'center', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });

  // ---- Share: plain links, so no third-party scripts run here ----

  const SHARE_URL = 'https://qinghaoh.github.io/Chupu/';
  const shareMenu = $('share-menu');

  function writeShareLinks() {
    const url = encodeURIComponent(SHARE_URL);
    const message = encodeURIComponent(text.shareText);
    const title = encodeURIComponent(text.title);
    const links = {
      email: `mailto:?subject=${title}&body=${message}%0A%0A${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      x: `https://x.com/intent/post?text=${message}&url=${url}`,
      whatsapp: `https://wa.me/?text=${message}%20${url}`,
      line: `https://social-plugins.line.me/lineit/share?url=${url}`,
      weibo: `https://service.weibo.com/share/share.php?url=${url}&title=${message}`,
    };
    for (const link of document.querySelectorAll('[data-share]')) {
      link.href = links[link.dataset.share];
      if (link.dataset.share !== 'email') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    }
  }

  shareMenu.addEventListener('toggle', (e) => {
    if (e.newState === 'closed') $('copy-link').textContent = text.copyLink;
  });
  shareMenu.addEventListener('click', (e) => {
    if (e.target.closest('a')) shareMenu.hidePopover();
  });
  $('copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      $('copy-link').textContent = text.copied;
    } catch {
      prompt(text.copyLink, SHARE_URL); // clipboard blocked: let people copy it by hand
    }
  });
  // The device's own share sheet, which is also the way to reach WeChat.
  $('share-more').hidden = !navigator.share;
  $('share-more').addEventListener('click', () => {
    shareMenu.hidePopover();
    navigator.share({ title: text.title, text: text.shareText, url: SHARE_URL }).catch(() => {});
  });

  // ---- Help: hover or focus shows the meaning, a click or tap keeps it open ----

  const tip = $('tip');
  let helpButton = null; // the ? whose meaning is showing
  let helpPinned = false;
  let helpTimer = 0;

  function showHelp(target, pinned) {
    clearTimeout(helpTimer);
    helpButton = target;
    helpPinned = pinned;
    tip.textContent = text[target.dataset.help];
    tip.showPopover();
    const at = target.getBoundingClientRect();
    const left = at.left + at.width / 2 - tip.offsetWidth / 2;
    const room = document.documentElement.clientWidth - tip.offsetWidth - 8;
    const above = at.top - 8 - tip.offsetHeight;
    const below = at.bottom + 8;
    // In the table head, open upwards: the next ? is right below.
    const up = below + tip.offsetHeight > innerHeight - 8 || (target.closest('thead') && above >= 8);
    tip.style.left = `${Math.max(8, Math.min(left, room))}px`;
    tip.style.top = `${up ? Math.max(8, above) : below}px`;
  }

  function hideHelp() {
    clearTimeout(helpTimer);
    if (!helpButton) return;
    helpButton = null;
    helpPinned = false;
    tip.hidePopover();
  }

  // A short delay lets the pointer travel from the ? onto the text.
  function hideHelpSoon() {
    clearTimeout(helpTimer);
    if (!helpPinned) helpTimer = setTimeout(hideHelp, 200);
  }

  for (const target of document.querySelectorAll('.help')) {
    target.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && !(helpPinned && helpButton === target)) showHelp(target, false);
    });
    target.addEventListener('pointerleave', hideHelpSoon);
    target.addEventListener('focus', () => {
      if (target.matches(':focus-visible')) showHelp(target, false);
    });
    target.addEventListener('blur', hideHelpSoon);
    target.addEventListener('click', () => {
      if (helpPinned && helpButton === target) hideHelp();
      else showHelp(target, true);
    });
  }
  tip.addEventListener('pointerenter', () => clearTimeout(helpTimer));
  tip.addEventListener('pointerleave', hideHelpSoon);
  addEventListener('pointerdown', (e) => {
    if (!tip.contains(e.target) && !e.target.closest?.('.help')) hideHelp();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hideHelp(); });
  addEventListener('scroll', hideHelp, { passive: true });
  addEventListener('resize', hideHelp);

  // ---- Language ----

  function setLanguage(next) {
    language = next;
    text = STRINGS[language];
    document.documentElement.lang = language;
    document.title = text.title;
    for (const el of document.querySelectorAll('[data-text]')) el.textContent = text[el.dataset.text];
    for (const el of document.querySelectorAll('[data-label]')) el.setAttribute('aria-label', text[el.dataset.label]);
    for (const el of document.querySelectorAll('.help')) el.setAttribute('aria-label', text[el.dataset.help]);
    hideHelp();
    const other = language === 'en' ? 'zh-Hant' : 'en';
    $('language').lang = other;
    $('language').textContent = STRINGS[other].languageName;
    $('announce').textContent = '';
    writeResult();
    writeTable();
    writeLine();
    writeNotes();
    writeShareLinks();
  }

  function preferredLanguage() {
    let saved = null;
    try { saved = localStorage.getItem('chupu-language'); } catch { /* storage blocked */ }
    if (Object.hasOwn(STRINGS, saved)) return saved;
    const first = navigator.languages.find((tag) => /^(en|zh)\b/i.test(tag));
    return first && /^zh/i.test(first) ? 'zh-Hant' : 'en';
  }

  $('language').addEventListener('click', () => {
    setLanguage(language === 'en' ? 'zh-Hant' : 'en');
    try { localStorage.setItem('chupu-language', language); } catch { /* storage blocked */ }
  });

  line = LINES[Math.floor(Math.random() * LINES.length)];
  setLanguage(preferredLanguage());

  // ---- Input ----

  for (const target of [stage, button]) {
    target.addEventListener('pointerdown', (e) => {
      if (e.button === 0) hold();
    });
    target.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  addEventListener('pointerup', release);
  addEventListener('pointercancel', cancel);
  addEventListener('blur', cancel);

  // Assistive technology clicks the button without pointer or key events.
  button.addEventListener('click', (e) => {
    if (e.detail === 0) {
      hold();
      release();
    }
  });

  const isThrowKey = (e) =>
    (e.key === ' ' || e.key === 'Enter') && !e.ctrlKey && !e.metaKey && !e.altKey &&
    !e.target.closest?.('a, button:not(#throw)');

  addEventListener('keydown', (e) => {
    if (!isThrowKey(e)) return;
    e.preventDefault();
    if (!e.repeat) hold();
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
})();

(() => {
  'use strict';

  const { CASTS, waysOf } = globalThis.Chupu;
  const { ALMOND, IVORY, LACQUER, reducedMotion } = globalThis.ChupuWoods;
  const STRINGS = globalThis.ChupuStrings;
  const { NOTES, LINES } = globalThis.ChupuHistory;

  let language = 'en';
  let text = STRINGS[language];

  const $ = (id) => document.getElementById(id);
  const result = $('result');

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
  }

  function announceResult(cast) {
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
    writeMode();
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
    board.write();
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

  // ---- The two parts of the game: 擲采 throws only, 行棋 moves horses on the board ----

  let mode = 'toss';

  const woods = globalThis.ChupuWoods.create({
    stage: $('stage'),
    mat: $('mat'),
    button: $('throw'),
    canHold: () => mode === 'toss' || board.canThrow(),
    pace: () => (mode === 'toss' ? 1 : 0.7),
    onHold: () => { if (shown) result.dataset.state = 'pending'; },
    onCancel: () => { if (shown) result.dataset.state = 'done'; },
    onSettle: (cast) => {
      showResult(cast);
      if (mode === 'toss') {
        pickLine(cast.name);
        announceResult(cast);
      } else {
        // Many throws in a row: only 盧 and 雉 are worth a new line.
        if (LINES.some((l) => l.cast === cast.name)) pickLine(cast.name);
        board.settled(cast);
      }
    },
  });

  const board = globalThis.ChupuBoardView.create({
    throwNow: woods.throwNow,
    showCast: (cast) => {
      woods.show(cast);
      showResult(cast);
    },
    getText: () => text,
  });

  function writeMode() {
    document.body.dataset.mode = mode;
    $('tagline').textContent = mode === 'toss' ? text.tagline : text.boardTagline;
    for (const tab of document.querySelectorAll('.tabs a')) {
      if (tab.hash === `#${mode}`) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
  }

  function setMode() {
    const next = location.hash === '#board' ? 'board' : 'toss';
    if (next === mode) return;
    woods.abort();
    if (mode === 'board') board.leave();
    mode = next;
    hideHelp();
    writeMode();
    if (mode === 'board') board.enter();
  }

  line = LINES[Math.floor(Math.random() * LINES.length)];
  setLanguage(preferredLanguage());
  setMode();
  addEventListener('hashchange', setMode);
})();

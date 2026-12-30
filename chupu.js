// Rules of the throw. No DOM access here, so Node can test it.
// A plain script rather than a module, so index.html also works opened from disk.
globalThis.Chupu = (() => {
  'use strict';

  // Five woods, each black (玄) on one side and white (白) on the other.
  // Two of them are marked: 牛 on the black side, 雉 on the white side.
  const MARKED = [true, true, false, false, false];

  // 王采 (royal casts) first, then 甿采 (common casts), each by points.
  // Patterns are sorted by code point, the order Array.prototype.sort() gives.
  const CASTS = [
    { name: '盧', pinyin: 'Lu', royal: true, points: 16, patterns: ['牛牛玄玄玄'] },
    { name: '雉', pinyin: 'Zhi', royal: true, points: 14, patterns: ['玄玄玄雉雉'] },
    { name: '犢', pinyin: 'Du', royal: true, points: 10, patterns: ['牛牛白白白'] },
    { name: '白', pinyin: 'Bai', royal: true, points: 8, patterns: ['白白白雉雉'] },
    { name: '開', pinyin: 'Kai', royal: false, points: 12, patterns: ['牛白白白雉'] },
    { name: '塞', pinyin: 'Sai', royal: false, points: 11, patterns: ['牛玄玄玄雉'] },
    { name: '塔', pinyin: 'Ta', royal: false, points: 5, patterns: ['玄白白雉雉'] },
    { name: '禿', pinyin: 'Tu', royal: false, points: 4, patterns: ['牛牛玄玄白'] },
    { name: '撅', pinyin: 'Jue', royal: false, points: 3, patterns: ['玄玄白雉雉', '牛玄白白雉'] },
    { name: '梟', pinyin: 'Xiao', royal: false, points: 2, patterns: ['牛玄玄白雉', '牛牛玄白白'] },
  ];

  const byPattern = new Map(CASTS.flatMap((cast) => cast.patterns.map((p) => [p, cast])));

  function faceOf(marked, black) {
    if (marked) return black ? '牛' : '雉';
    return black ? '玄' : '白';
  }

  function castOf(faces) {
    return byPattern.get([...faces].sort().join(''));
  }

  const coin = () => (crypto.getRandomValues(new Uint8Array(1))[0] & 1) === 1;

  // Throws all five woods. `blacks[i]` says whether wood i landed black side up.
  function toss(flip = coin) {
    const blacks = MARKED.map(() => flip());
    const faces = blacks.map((black, i) => faceOf(MARKED[i], black));
    return { blacks, faces, cast: castOf(faces) };
  }

  // How many of the 32 equally likely throws produce this cast.
  function waysOf(cast) {
    const choose2 = [1, 2, 1];
    const choose3 = [1, 3, 3, 1];
    const count = (pattern, face) => [...pattern].filter((f) => f === face).length;
    return cast.patterns.reduce(
      (sum, p) => sum + choose2[count(p, '牛')] * choose3[count(p, '玄')], 0);
  }

  return { MARKED, CASTS, faceOf, castOf, toss, waysOf };
})();

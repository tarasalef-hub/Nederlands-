/* Проверка ответов: варианты, порядок слов, опечатки */
(function (root) {
'use strict';
const SAME = { jij: 'je', wij: 'we', zij: 'ze', mij: 'me', "'t": 'het', "m'n": 'mijn', "z'n": 'zijn', "'n": 'een', alstublieft: 'alsjeblieft', tv: 'televisie', okay: 'oke' };
const TIME = new Set('vandaag morgen gisteren nu vanavond vanmiddag vanochtend vannacht straks soms vaak altijd nooit meestal misschien natuurlijk eergisteren overdag zondag maandag dinsdag woensdag donderdag vrijdag zaterdag dan daarna trouwens gelukkig helaas ook'.split(' '));
const MOVE = new Set('vandaag morgen gisteren nu vanavond vanmiddag vanochtend vannacht straks vaak soms altijd meestal misschien natuurlijk'.split(' '));
const DET = new Set('de het een mijn jouw zijn haar ons onze hun uw deze die dit dat'.split(' '));
const bare = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function norm(s) {
  return bare(String(s).toLowerCase()).replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”„«»()…—–]/g, ' ').replace(/\s+/g, ' ').trim()
    .split(' ').map(w => SAME[w] || w).join(' ');
}
/* расстояние с перестановкой соседних букв */
function dist(a, b) {
  const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[m][n];
}
/* «Vandaag werk ik…» → подлежащее, глагол, время, остальное */
function straight(t) {
  if (t.length < 3 || !TIME.has(t[0])) return t;
  const n = DET.has(t[2]) && t.length > 3 ? 2 : 1, S = t.slice(2, 2 + n); let v = t[1];
  if (S[0] === 'je' && !/t$/.test(v)) v += '~';
  return [...S, v, t[0], ...t.slice(2 + n)];
}
function flex(a, b) { // допустимый другой порядок
  const q = s => /\?$/.test(s.trim()); if (q(a) !== q(b) && q(b)) { /* знак вопроса ученик может не поставить */ }
  let x = straight(norm(a).split(' ')), y = straight(norm(b).split(' '));
  if (x.length !== y.length) return false;
  const eqv = (p, q) => p === q || p.replace(/~$/, '') === q.replace(/(t|~)$/, '') && /~$/.test(p) || q.replace(/~$/, '') === p.replace(/(t|~)$/, '') && /~$/.test(q);
  const rest = z => z.filter((w, i) => !(i >= 2 && MOVE.has(w))), mv = z => z.filter((w, i) => i >= 2 && MOVE.has(w)).sort().join();
  const rx = rest(x), ry = rest(y);
  if (rx.length !== ry.length || mv(x) !== mv(y)) return false;
  if (!rx.every((w, i) => eqv(w, ry[i]))) return false;
  // слово времени не может стоять перед глаголом в середине или в самом конце, если в образце иначе
  const last = x[x.length - 1]; if (MOVE.has(last) && !MOVE.has(y[y.length - 1]) && x.length > 4) return false;
  return true;
}
function check(input, answers, known) {
  const u = norm(input); if (!u) return { r: 'no' };
  for (const a of answers) if (norm(a) === u) return { r: 'ok', a };
  for (const a of answers) if (a.includes(' ') && flex(input, a)) return { r: 'ok', a, alt: 1 };
  for (const a of answers) {
    const n = norm(a); if (n.length < 4 || dist(u, n) !== 1) continue;
    const ut = u.split(' '), nt = n.split(' ');
    if (ut.length !== nt.length) { if (u.replace(/ /g, '') === n.replace(/ /g, '')) return { r: 'typo', a }; continue; }
    const i = ut.findIndex((w, k) => w !== nt[k]);
    if (known && known(ut[i])) continue; // другая существующая форма — это не опечатка
    if (nt[i].length < 3) continue;
    return { r: 'typo', a };
  }
  return { r: 'no', a: answers[0] };
}
root.AN = { norm, check, dist, flex, bare };
if (typeof module !== 'undefined') module.exports = root.AN;
})(typeof window !== 'undefined' ? window : globalThis);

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
/* Формы с je/jij: «werk je» → «je werkt». Таблица строится из глаголов уроков, для остальных действует правило. */
const INV = {};
const put = (inv, str) => { inv = bare(inv.toLowerCase()); (INV[inv] = INV[inv] || new Set()).add(bare(str.toLowerCase())); };
for (const p of 'kun-kunt kun-kan kan-kunt kan-kan zul-zult zul-zal zal-zult zal-zal wil-wilt wil-wil mag-mag ben-bent heb-hebt ga-gaat sta-staat doe-doet zie-ziet'.split(' ')) put(...p.split('-'));
/* основа на -t и частые неправильные формы прошедшего времени: с je не меняются */
for (const f of 'zit eet weet heet moet laat praat wacht zet rust past groet haat sluit schiet geniet vergeet verlaat ontmoet was had ging stond deed zag kwam kon wou zou at zat liet bracht dacht kocht zocht mocht wist vergat las gaf nam lag liep sliep riep hield viel hing schreef bleef keek kreeg reed sprak dronk vond begon zwom vroeg droeg werd zei ontbeet'.split(' ')) put(f, f);
function setVerbs(words) {
  for (const w of words) if (w.pos === 'verb') {
    const [a, b] = w.pres; put(a, b); if (w.past[0]) put(w.past[0], w.past[0]);
    if (/(ijd|houd)$/.test(a)) put(a.slice(0, -1), b);
  }
}
const jeOk = (inv, str) => INV[inv] ? INV[inv].has(str) : /(te|de)$/.test(inv) ? inv === str : !/t$/.test(inv) && str === inv + 't';
/* «Vandaag werk ik…» → подлежащее, глагол, время, остальное. n — сколько слов в подлежащем */
function straight(t) {
  if (t.length < 3 || !TIME.has(t[0])) return [{ t, inv: 0, v: 1 }];
  const f = n => ({ t: [...t.slice(2, 2 + n), t[1], t[0], ...t.slice(2 + n)], inv: 1, v: n });
  return DET.has(t[2]) && t.length > 3 ? [f(2)] : t[2] === 'je' && t.length > 3 ? [f(1), f(2)] : [f(1)]; // je moeder
}
function flex(a, b) { // допустимый другой порядок
  return straight(norm(a).split(' ')).some(x => straight(norm(b).split(' ')).some(y => same(x, y)));
}
function same(X, Y) {
  const x = X.t, y = Y.t; if (x.length !== y.length) return false;
  if (X.inv && Y.inv && X.v !== Y.v) return false;
  const p = X.inv ? X.v : Y.v, je = X.inv !== Y.inv && p === 1 && x[0] === 'je' && y[0] === 'je';
  const rest = z => z.filter((w, i) => !(i >= 2 && MOVE.has(w))), mv = z => z.filter((w, i) => i >= 2 && MOVE.has(w)).sort().join();
  const rx = rest(x), ry = rest(y);
  if (rx.length !== ry.length || mv(x) !== mv(y)) return false;
  if (!rx.every((w, i) => je && i === 1 ? (X.inv ? jeOk(w, ry[i]) : jeOk(ry[i], w)) : w === ry[i])) return false;
  // слово времени не может стоять в самом конце, если в образце иначе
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
    if (nt.length > 1 && (ut[i] + 't' === nt[i] || nt[i] + 't' === ut[i])) continue; // лишняя или пропущенная -t — ошибка в форме, а не опечатка
    return { r: 'typo', a };
  }
  return { r: 'no', a: answers[0] };
}
root.AN = { setVerbs, norm, check, dist, flex, bare };
if (typeof module !== 'undefined') module.exports = root.AN;
})(typeof window !== 'undefined' ? window : globalThis);

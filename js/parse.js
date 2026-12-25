/* Разбор файлов content/lesN.txt и грамматика форм. Работает и в браузере, и в Node. */
(function (root) {
'use strict';
const V = 'aeiou';
/* глаголы с безударным последним слогом: гласную в основе не удваиваем */
const UNSTR = new Set('herinneren wandelen kikkeren regenen antwoorden luisteren winkelen openen tekenen rekenen veranderen wisselen schilderen bewonderen oefenen verhinderen wapperen twijfelen dobbelen nodigen eindigen vestigen tintelen stapelen fluisteren ergeren vuldigen regelen'.split(' '));
const PRES = { zijn: ['ben', 'bent', 'is'], hebben: ['heb', 'hebt', 'heeft'], gaan: ['ga', 'gaat', 'gaat'], staan: ['sta', 'staat', 'staat'], doen: ['doe', 'doet', 'doet'], zien: ['zie', 'ziet', 'ziet'],
  kunnen: ['kan', 'kunt', 'kan'], willen: ['wil', 'wilt', 'wil'], mogen: ['mag', 'mag', 'mag'], zullen: ['zal', 'zult', 'zal'], komen: ['kom', 'komt', 'komt'], schijnen: ['schijn', 'schijnt', 'schijnt'], 'skiën': ['ski', 'skiet', 'skiet'] };
const BASES = ['gaan', 'staan', 'doen', 'zien', 'komen'];

function stem(inf) {
  let b = inf.slice(0, -2), n = b.length, c = b[n - 1], v = b[n - 2], p = b[n - 3];
  if (c === v) b = b.slice(0, -1);
  else if (!V.includes(c) && V.includes(v) && !(p && (V.includes(p))) && ![...UNSTR].some(u => inf.endsWith(u)) && c !== 'w' && c !== 'j') b = b.slice(0, -1) + v + c;
  return b.replace(/z$/, 's').replace(/v$/, 'f');
}
function present(inf) {
  if (PRES[inf]) return PRES[inf];
  for (const b of BASES) if (inf.endsWith(b)) { const p = inf.slice(0, -b.length); return PRES[b].map(x => p + x); }
  const s = stem(inf), t = /t$/.test(s) ? s : s + 't';
  return [s, t, t];
}
/* прилагательное с окончанием -e */
function adjE(a) {
  if (/(oranje|roze|lila)$/.test(a)) return a;
  if (/e$/.test(a)) return a;
  if (/(ig|lijk|en|er|el|em)$/.test(a) && a.length > 4 && !/(geel|heel|veel)$/.test(a)) return a + 'e';
  const m = a.match(/^(.*?)([aeiou])\2([^aeiou])$/);
  if (m) return m[1] + m[2] + m[3].replace('s', 'z').replace('f', 'v') + 'e';
  if (/[^aeiou][aeiou][^aeiouwj]$/.test(a)) return a + a.slice(-1) + 'e';
  if (/[aeiou]{2}s$|ijs$/.test(a)) return a.slice(0, -1) + 'ze';
  if (/ief$/.test(a)) return a.slice(0, -1) + 've';
  return a + 'e';
}
const cut = s => s.split(' | ').map(x => x.trim());
const pair = s => { const i = s.indexOf(' = '); return i < 0 ? { nl: s.trim(), ru: '' } : { nl: s.slice(0, i).trim(), ru: s.slice(i + 3).trim() }; };

function word(line, les, dag) {
  let extra = false;
  if (line[0] === '+') { extra = true; line = line.slice(1); }
  const f = line.split('|').map(x => x.trim());
  const [nl, form, ru, prep, ant, ex, exru] = f;
  const w = { id: nl, nl, ru, prep: prep || '', ant: ant || '', ex, exru, les, dag, extra, bad: f.length !== 7, exs: ex ? [{ nl: ex, ru: exru }] : [] };
  let m;
  if ((m = form.match(/^(de|het|de\/het) (.+)$/))) {
    w.pos = 'noun'; w.art = m[1]; w.pl = m[2] === '-' || m[2] === 'mv' ? '' : m[2]; w.only = m[2] === 'mv';
  } else if (/^v /.test(form)) {
    const p = form.split(' '); w.pos = 'verb';
    const sp = p[1].split('-'); w.sep = (sp[1] || '').replace(/_/g, ' '); w.base = w.sep ? nl.slice(w.sep.length).trim() : nl; // «wakker worden» — как отделяемый: werd-wakker
    w.past = [sp[0], p[2].split('-')[0]]; w.part = p[3] === '-' ? '' : p[3].replace(/_/g, ' '); w.aux = p[4]; w.refl = p[5] === 'zich';
    w.imp = p[4] === '-'; // нет перфекта
    w.pres = present(w.base);
  } else if (/^adj/.test(form)) { w.pos = 'adj'; w.e = form.split(' ')[1] || adjE(nl); }
  else w.pos = form;
  return w;
}
function parse(txt) {
  const L = { days: [], words: [] }; let D = null, sec = '';
  for (const raw of txt.split('\n')) {
    const l = raw.trimEnd(); if (!l || l.startsWith('//')) continue;
    if (l[0] === '@') {
      const m = l.match(/^@(\w+) ?(.*)$/); const a = cut(m[2]); sec = m[1];
      if (sec === 'les') { L.n = +a[0]; L.ru = a[1]; L.nl = a[2]; L.page = +a[3]; }
      if (sec === 'dag') { D = { les: L.n, n: +a[0], ru: a[1], nl: a[2], words: [], g: null, x: [], z: [], d: null, v: [], p: [], s: null }; L.days.push(D); D.refs = []; D.k = []; D.note = []; }
      if (sec === 'g') D.g = { ru: a[0], nl: a[1], text: [], t: [], e: [], f: [] };
      if (sec === 'd') D.d = { title: a[0], intro: a[1], lines: [] };
      if (sec === 'n') D.note.push({ t: m[2], text: [] });
      if (sec === 's') D.s = { ru: a[0], nl: a[1], tr: a[2] };
      continue;
    }
    if (sec === 'w' && l[0] === '=') D.refs.push(l.slice(1).trim()); // слово из уроков 1–10 или из прошлых занятий
    else if (sec === 'w' && l[0] === '>') { const w = D.words[D.words.length - 1]; w.exs.push(pair(l.slice(1).trim())); }
    else if (sec === 'w') { const w = word(l, L.n, D.n); D.words.push(w); L.words.push(w); }
    else if (sec === 'k') D.k.push(pair(l));
    else if (sec === 'n') D.note[D.note.length - 1].text.push(l);
    else if (sec === 'g') D.g.text.push(l);
    else if (sec === 't') D.g.t.push(l.replace(/^ ?\|/, ' |').split('|').map(x => x.trim()));
    else if (sec === 'e') D.g.e.push(pair(l));
    else if (sec === 'f') D.g.f.push(l);
    else if (sec === 'x' || sec === 'z' || sec === 'v') {
      const [k, ...r] = [l[0], ...cut(l.slice(2))];
      const t = { k, id: `${L.n}.${D.n}.${sec}${D[sec].length}`, les: L.n, dag: D.n };
      if (k === 'o' || k === 't') { if (k === 'o') { t.a = r[0].split(' / '); t.q = r[1]; } else { t.q = r[0]; t.a = r[1].split(' / '); } t.why = r[2] || ''; }
      else if (k === 'c') { t.q = r[0]; t.o = r[1].split(' / '); t.a = t.o.filter(x => x[0] === '*').map(x => x.slice(1)); t.o = t.o.map(x => x.replace(/^\*/, '')); t.why = r[2] || ''; }
      else { t.q = r[0]; t.a = (r[1] || '').split(' / '); t.why = r[2] || ''; }
      D[sec].push(t);
    }
    else if (sec === 'd') {
      const star = l[0] === '*', s = l.replace(/^\*/, ''), i = s.indexOf(': '), o = pair(s.slice(i + 2));
      o.who = s.slice(0, i); if (star) o.star = 1; D.d.lines.push(o);
    }
    else if (sec === 'p') { const [q, a] = cut(l); D.p.push({ q: pair(q), a: pair(a || '') }); }
  }
  return L;
}
/* content/exN.txt: «слово | предложение = перевод». Возвращает строки, для которых нет слова */
function ex(txt, words) {
  const by = {}, bad = []; words.forEach(w => by[w.id] = w);
  for (const l of txt.split('\n').map(x => x.trim())) { if (!l || l.startsWith('//')) continue; const [id, p] = cut(l), w = by[id]; if (w && p) w.exs.push(pair(p)); else bad.push(l); }
  return bad;
}
/* content/hulp.txt: фразы под рукой, репетиции, письма */
function hulp(txt) {
  const H = { sos: [], tab: [], rep: [], brief: [] }; let sec = '', o = null;
  for (const l of txt.split('\n').map(x => x.trim())) {
    if (!l || l.startsWith('//')) continue;
    if (l[0] === '@') { const m = l.match(/^@(\w+) ?(.*)$/), a = cut(m[2]); sec = m[1]; if (sec !== 'sos') H[sec].push(o = sec === 'tab' ? { t: a[0], l: [] } : sec === 'rep' ? { t: a[0], intro: a[1], who: a[2], turns: [], note: '' } : { t: a[0], intro: a[1], subj: a[2], l: [], f: [] }); continue; }
    if (sec === 'sos') { const [t, p] = cut(l); H.sos.push({ t, ...pair(p) }); }
    else if (sec === 'tab') o.l.push(pair(l));
    else if (sec === 'rep') { if (l[0] === '!') o.note = l.slice(2); else if (l[0] === '>') o.turns.push({ ...pair(l.slice(2)), o: [] }); else { const [p, why] = cut(l.slice(2)); o.turns[o.turns.length - 1].o.push({ ...pair(p), why, ok: l[0] === '+' }); } }
    else { const p = pair(l); p.p = p.nl.split(/(\{[^}]+\})/).filter(Boolean).map(x => { if (x[0] !== '{') return x; const [t, ex] = x.slice(1, -1).split(': '); o.f.push({ t, ex }); return o.f.length - 1; }); p.nl = p.p.map(x => typeof x === 'number' ? o.f[x].ex : x).join(''); o.l.push(p); }
  }
  return H;
}
/* имя аудиофайла: хэш текста. Одно слово — без знаков и с маленькой буквы, чтобы не дублировать */
const sayNorm = t => { t = t.replace(/___/g, ' ').replace(/ \/ /g, ', ').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim(); if (!t.includes(' ')) { t = t.replace(/[.,!?:;…]+$/, ''); if (!/^[A-Z]{2,}$/.test(t)) t = t.toLowerCase(); } return t; };
function hash(t) {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return ((b >>> 0) % 1048576 * 4294967296 + (a >>> 0)).toString(36).padStart(11, '0').slice(-8);
}
function glos(txt) {
  const o = {};
  for (const l of txt.split('\n')) { const i = l.indexOf(' = '); if (i > 0 && !l.startsWith('//')) for (const k of l.slice(0, i).split(', ')) o[k.trim().toLowerCase()] = l.slice(i + 3).trim(); }
  return o;
}
/* все формы слова */
function forms(w) {
  const s = new Set([w.nl]);
  if (w.pl) s.add(w.pl);
  if (w.pos === 'adj') s.add(w.e); if (/^(welk|elk|ieder|zulk|meest|minst)$/.test(w.nl)) s.add(w.nl + 'e');
  if (w.pos === 'verb') { w.pres.forEach(x => s.add(x)); if (/(ijd|houd)$/.test(w.pres[0])) s.add(w.pres[0].slice(0, -1)); s.add(w.base); w.past.forEach(x => s.add(x)); if (w.nl === 'kunnen') s.add('kun'); if (w.part) { s.add(w.part);} 
    if (w.sep && !w.nl.includes(' ')) { w.pres.forEach(x => s.add(w.sep + x)); w.past.forEach(x => s.add(w.sep + x)); } }
  return [...s];
}
/* какие слова предложения — это само слово: номера в списке TOK. У отделяемых глаголов ещё и приставка */
function hits(w, text) {
  const T = [...text.matchAll(new RegExp(TOK.source, 'g'))].map(m => m[0].toLowerCase().replace(/’/g, "'")), o = new Set();
  for (const f of forms(w)) { const p = f.toLowerCase().split(' ').filter(x => !/^\d+$/.test(x)); for (let i = 0; i + p.length <= T.length; i++) if (p.every((x, k) => x === T[i + k])) p.forEach((x, k) => o.add(i + k)); }
  if (w.sep && o.size) { const p = w.sep.split(' '), i = T.lastIndexOf(p[p.length - 1]); if (i >= 0) p.forEach((x, k) => o.add(i - k)); }
  return o;
}
const TOK = /[A-Za-zÀ-ÿ]+(?:['’][A-Za-z]+)*(?:-[A-Za-zÀ-ÿ]+)*|['’][smtnk]\b/g;
root.GZ = { ex, hits, sayNorm, hash, parse, hulp, glos, forms, stem, present, adjE, TOK };
if (typeof module !== 'undefined') module.exports = root.GZ;
})(typeof window !== 'undefined' ? window : globalThis);

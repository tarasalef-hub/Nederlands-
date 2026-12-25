// Проверка примеров: node tools/ex.js [1 … 10 | werk | a2] [-v]. Нужное число, слово в примере, повторы, кириллица, непройденные слова.
const fs = require('fs'), path = require('path'), GZ = require('../js/parse.js');
const D = path.join(__dirname, '../content'), rd = f => fs.existsSync(`${D}/${f}.txt`) ? fs.readFileSync(`${D}/${f}.txt`, 'utf8') : '';
const NUM = 'nul een twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien twintig dertig veertig vijftig zestig honderd'.split(' ');
const NAMES = 'Daan Sofia Els Anna Jan Karim Oleg Vera Pavel Lotte Utrecht Rotterdam Kyiv Odessa Leiden Gent Amsterdam Den Haag'.toLowerCase().split(' ');
function run(only, verbose) {
  const out = [], P = (id, ...a) => out.push([id, ...a].join(' ')), W = [], S = Object.assign(Object.create(null), {}), sents = [];
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => ['' + n, GZ.parse(rd('les' + n)), 'ex' + n]); all.push(['werk', GZ.parse(rd('werk')), 'ex-werk']); const a2 = rd('a2'); if (a2) all.push(['a2', GZ.parse(a2), '']);
  const known = new Set([...NUM, ...NAMES]), pastF = new Map(), seen = new Map(); let total = 0;
  const course = all.filter(x => x[0] !== 'a2').flatMap(x => x[1].words);
  const tok = s => (s.replace(/_|\*\*/g, '').match(GZ.TOK) || []).map(t => t.toLowerCase().replace(/’/g, "'"));
  for (const [name, L, f] of all) {
    const show = !only.length || only.includes(name); if (f) { const t = rd(f); if (!t) continue; GZ.ex(t, L.words).forEach(l => P(name, '!! строка без слова:', l)); }
    for (const d of L.days) {
      for (const w of d.words) {
        const p5 = L.n >= 5, p4 = L.n >= 4; for (const x of GZ.forms(w)) for (const y of x.toLowerCase().split(' ')) { const past = w.pos === 'verb' && w.past.includes(x), part = w.pos === 'verb' && x === w.part && x !== w.nl && !w.pres.includes(x); if (past || part) pastF.set(y, Math.min(pastF.get(y) || 99, past ? 5 : 4)); else known.add(y); }
        tok(w.prep).forEach(t => known.add(t));
      }
      (d.g ? [...d.g.e, ...(d.g.text.join(' ').match(/_[^_]+_/g) || []).map(nl => ({ nl }))] : []).concat(d.d ? d.d.lines : [], d.k, d.p.flatMap(p => [p.q, p.a]), d.s ? [d.s] : [], d.words.map(w => ({ nl: w.ex || '' }))).forEach(l => tok(l.nl).forEach(t => known.add(t)));
      for (const w of d.words) {
        const id = `${name}.${d.n} ${w.nl}`, need = name === 'a2' ? (w.extra ? 1 : 3) : (w.extra ? 2 : 4), T = w.exs.map(e => e.nl); total += w.exs.length - (name === 'a2' ? 0 : 1);
        if (!show) { T.forEach(x => seen.set(x.toLowerCase(), id)); continue; } if (T.length !== need) P(id, `!! примеров ${T.length}, нужно ${need}`);
        w.exs.forEach((e, i) => {
          const k = e.nl.toLowerCase(); if (!i && name !== 'a2') { seen.set(k, id); return; } const t = tok(e.nl), n = e.nl.split(' ').length; sents.push([id, e.nl]);
          if (!e.nl || !e.ru) P(id, '!! пусто', e.nl); if (/[а-яё]/i.test(e.nl)) P(id, '!! кириллица', e.nl); if (/[a-z]/i.test(e.ru.replace(/\b(sms|A1|A2|UWV)\b/gi, ''))) P(id, '? латиница в переводе', e.ru);
          if (!/[.!?]$/.test(e.nl) || !/[.!?…)»]$/.test(e.ru)) P(id, '!! знак', e.nl, '=', e.ru); if (!/^['’A-ZÀ-Ý]/.test(e.nl)) P(id, '!! заглавная', e.nl); if (/\?/.test(e.nl) !== /\?/.test(e.ru)) P(id, '!! вопрос', e.nl, '=', e.ru);
          if (n < 3 || n > 9) P(id, `? слов ${n}:`, e.nl); if (!GZ.hits(w, e.nl).size) P(id, '!! нет слова', e.nl);
          if (seen.has(k)) P(id, '!! повтор', e.nl, '—', seen.get(k)); seen.set(k, id);
          for (const x of t) { const pf = pastF.get(x); if (!known.has(x) && !/^\d/.test(x) && (!pf || L.n < pf)) P(id, pf ? '? форма ещё не пройдена:' : '? слово не пройдено:', x, '::', e.nl); }
        });
        // какие формы видны среди примеров
        const j = T.join(' '), has = r => new RegExp(`(^|[^\\p{L}'])(${r})(?![\\p{L}'])`, 'iu').test(j), A = [];
        if (w.extra) continue;
        if (w.pos === 'noun') { if (w.art && !w.only && !T.some(x => new RegExp(`(^|[^\\p{L}])(${w.art.replace('/', '|')})( [\\p{L}'-]+){0,2} ${w.nl}(?!\\p{L})`, 'iu').test(x))) A.push('артикль'); if (w.pl && !has(w.pl)) A.push('мн.'); }
        if (w.pos === 'adj' && w.e !== w.nl && L.n > 2) { if (!has(w.nl)) A.push('без -e'); if (!has(w.e)) A.push('с -e'); }
        if (w.pos === 'verb') { if (!T.some(x => /(^|[^\p{L}])ik /iu.test(x))) A.push('ik'); if (L.n >= 4 && !w.imp && !(w.part && has(w.part)) && !w.past.some(p => has(p)) ) A.push('прошедшее'); if (w.sep && L.n >= 7) { if (!has(w.nl)) A.push('инфинитив'); if (!T.some(x => GZ.hits(w, x).size > 1)) A.push('приставка в конце'); if (w.part && !has(w.part)) A.push('причастие'); } if (!has(w.pres[2])) A.push('hij'); }
        if (w.prep && !w.prep.split(', ').some(p => has(p))) A.push('предлог ' + w.prep);
        if (A.length && verbose) P(id, '~', A.join(', '));
      }
    }
  }
  return { out, sents, total };
}
module.exports = { run };
if (require.main === module) { const a = process.argv.slice(2), r = run(a.filter(x => x !== '-v'), a.includes('-v')); console.log(r.out.join('\n')); console.log('новых примеров:', r.total); }

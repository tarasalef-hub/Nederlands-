/* Генерация заданий. Задание — простой объект, его можно сохранить и продолжить позже. */
(function (root) {
'use strict';
const GZ = root.GZ || require('./parse.js'), AN = root.AN || require('./answer.js');
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PREPS = 'aan achter bij binnen boven door in langs met na naar naast om onder op over sinds tegen tot tussen uit van vanaf voor zonder tijdens'.split(' ');
const PERS = ['ik', 'jij', 'u', 'hij', 'zij (она)', 'wij', 'jullie', 'zij (они)'];
const IMPERS = new Set('regenen gebeuren waaien lukken meevallen tegenvallen duren kosten kloppen opengaan dichtgaan overgaan'.split(' '));
const MOTION = new Set('fietsen wandelen lopen reizen rijden vliegen zwemmen varen rennen'.split(' '));
const TENSE = { p: 'настоящее', i: 'имперфект', f: 'перфект', z: 'будущее' };
const C = { days: [], words: [], alld: [], allw: [], byId: {}, lex: {}, sents: [], xi: {} };
const means = s => s.toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,]/).map(x => x.trim()).filter(Boolean);
const label = w => w.art ? (w.art + ' ' + w.nl) : w.nl;

/* werk — раздел «Здоровье и работа»: в days и words (курс A1) он не входит, в alld и allw входит */
/* раздел «Слова A0–A2»: темы делятся на порции по 15 слов, порция — это «занятие» с номером тема * 10 + порция */
const PORT = 15;
function portions(L) {
  const T = { ...L, topics: [], gram: L.days.filter(d => d.n > 1000), words: [], ports: [] }, e = () => ({ x: [], z: [], v: [], k: [], p: [], note: [], refs: [], d: { title: '', intro: '', lines: [] }, g: { ru: '', nl: '', text: [], t: [], e: [], f: [] }, s: null });
  T.gram.forEach(d => { const w = d.words; Object.assign(d, { ...e(), ...Object.fromEntries(Object.entries(d).filter(([k, v]) => v)) }, { words: w }); });
  for (const d of L.days.filter(d => d.n < 1000)) {
    const W = [...d.words.filter(w => !w.extra), ...d.words.filter(w => w.extra)], P = [];
    for (let i = 0; i < W.length; i += PORT) P.push(W.slice(i, i + PORT)); if (P.length > 1 && P[P.length - 1].length < 4) { const z = P.pop(); P[P.length - 1].push(...z); }
    const t = { n: d.n, ru: d.ru, nl: d.nl, words: W, ports: P.map((words, i) => ({ ...e(), les: L.n, n: d.n * 10 + i + 1, topic: d.n, part: i + 1, ru: d.ru, nl: d.nl, words })) };
    t.ports.forEach(p => p.words.forEach(w => w.dag = p.n)); T.topics.push(t); T.words.push(...W); T.ports.push(...t.ports);
  }
  return T;
}
function load(lessons, gl, werk, a2) {
  C.lessons = lessons; C.gl = gl; C.days = lessons.flatMap(l => l.days); C.words = lessons.flatMap(l => l.words); 
  C.werk = werk || null; C.a2 = a2 ? portions(a2) : null; C.alld = [...C.days, ...(werk ? werk.days : []), ...(a2 ? [...C.a2.ports, ...C.a2.gram] : [])]; C.allw = [...C.words, ...(werk ? werk.words : []), ...(a2 ? C.a2.words : [])]; AN.setVerbs(C.allw);
  C.lex = {}; C.byId = {}; C.sents = []; C.tasks = {};
  const put = (f, w) => { f = AN.bare(f.toLowerCase()); (C.lex[f] = C.lex[f] || []).includes(w) || C.lex[f].push(w); };
  for (const w of C.allw) { C.byId[w.id] = w; for (const f of GZ.forms(w)) if (!f.includes(' ')) put(f, w); }
  for (const w of C.allw) w.exs.forEach((e, i) => C.sents.push({ nl: e.nl, ru: e.ru, les: w.les, dag: w.dag, w: w.id, x: w.extra && w.les !== 102, i }));
  for (const d of C.alld) {
    if (d.refs && d.refs.length) d.words = [...d.refs.map(x => C.byId[x]).filter(Boolean), ...d.words];
    d.k.forEach(l => C.sents.push({ nl: l.nl, ru: l.ru, les: d.les, dag: d.n, star: 1 }));
    d.d.lines.forEach(l => C.sents.push({ nl: l.nl, ru: l.ru, les: d.les, dag: d.n, dlg: 1, star: l.star }));
    d.g.e.forEach(l => C.sents.push({ nl: l.nl, ru: l.ru, les: d.les, dag: d.n }));
    [...d.x, ...d.z, ...d.v].forEach(t => C.tasks[t.id] = t);
  }
}
/* каждый раз другой пример: C.xi помнит, какой был последним. ok — какие примеры годятся */
function nextEx(w, ok = () => true) {
  const a = w.exs.map((e, i) => i).filter(i => ok(w.exs[i])); if (!a.length) return null;
  const last = w.id in C.xi ? C.xi[w.id] : rnd(w.exs.length) - 1, i = a.find(i => i > last); return w.exs[C.xi[w.id] = i === undefined ? a[0] : i];
}
const known = t => { t = AN.bare(t.toLowerCase()); return !!(C.lex[t] || C.gl[t]); };
const day = (l, n) => C.alld.find(d => d.les === l && d.n === n);

/* ---- задания из файла ---- */
function fromX(t) {
  const b = { key: t.id, top: t.les + '.' + t.dag, why: t.why, skill: 'g' };
  if (t.k === 'c') return { ...b, type: 'choice', title: 'Выберите правильный ответ', q: t.q, opts: shuf(t.o), ans: t.a };
  if (t.k === 'g') return { ...b, type: 'type', title: 'Заполните пропуск', q: t.q, ans: t.a };
  if (t.k === 'o') return order(t.a[0], t.q, { ...b, ans: t.a });
  if (t.k === 't') return { ...b, type: 'type', title: 'Переведите на нидерландский', q: t.q, ans: t.a, soft: 1, skill: 'g' };
  if (t.k === 'n') return { ...b, type: 'type', title: 'Скажите наоборот: с geen или niet', q: t.q, ans: t.a, soft: 1 };
  if (t.k === 'q') return { ...b, type: 'type', title: 'Составьте вопрос к ответу', q: t.q, ans: t.a, soft: 1 };
  return { ...b, type: 'type', title: 'Измените по заданию', q: t.q, ans: t.a };
}
function order(nl, ru, b = {}) {
  const end = (nl.match(/[.?!]$/) || [''])[0], toks = nl.replace(/[.?!]$/, '').split(' ');
  let s = shuf(toks); if (toks.length > 2) while (s.join(' ') === toks.join(' ')) s = shuf(toks);
  return { type: 'order', title: 'Соберите предложение', q: ru, toks: s, end, ans: b.ans || [nl], why: b.why || 'Порядок слов: ' + nl, skill: 'g', soft: 1, ...b };
}
/* ---- слова ---- */
const wwhy = w => `${label(w)} — ${w.ru}. ${w.pl ? 'Мн. число: de ' + w.pl + '. ' : ''}`;
const wb = w => ({ w: w.id, top: w.les + '.' + w.dag, say: label(w), why: wwhy(w), skill: 'w' });
function others(w, n, key) {
  const m = new Set(means(w.ru)), seen = new Set([key(w)]), out = [];
  const src = w.les > 100 ? C.allw : C.words, near = src.filter(x => x !== w && x.pos === w.pos && (w.les > 100 ? x.les === w.les : x.les <= Math.max(w.les, 2))), pool = [...shuf(near), ...shuf(src)];
  for (const x of pool) { if (out.length >= n) break; if (x === w || seen.has(key(x)) || means(x.ru).some(a => m.has(a)) || x.ant === w.nl && w.pos === 'x') continue; seen.add(key(x)); out.push(x); }
  return out;
}
const chooseRu = w => ({ ...wb(w), type: 'choice', title: 'Что это значит?', q: `_${label(w)}_`, autosay: 1, opts: shuf([w.ru, ...others(w, 3, x => x.ru).map(x => x.ru)]), ans: [w.ru] });
const chooseNl = w => ({ ...wb(w), type: 'choice', title: 'Как это по-нидерландски?', q: w.ru, nlo: 1, opts: shuf([label(w), ...others(w, 3, label).map(label)]), ans: [label(w)] });
const listen = w => ({ ...wb(w), type: 'choice', title: 'Послушайте и выберите значение', q: '', audio: label(w), opts: shuf([w.ru, ...others(w, 3, x => x.ru).map(x => x.ru)]), ans: [w.ru], skill: 'l' });
const synonyms = w => { const m = means(w.ru); return C.allw.filter(x => x !== w && x.pos === w.pos && means(x.ru).some(a => m.includes(a))).flatMap(x => [x.nl, label(x)]); };
const spell = w => ({ ...wb(w), type: 'type', title: 'Напишите по-нидерландски', q: w.ru + (w.pos === 'verb' ? ' (инфинитив)' : ''), ans: [...new Set([label(w), w.nl, ...(w.art ? ['een ' + w.nl] : [])])], syn: [...new Set(synonyms(w))], skill: 's' });
const article = w => ({ ...wb(w), type: 'choice', title: 'de или het?', q: `___ ${w.nl}`, sub: w.ru, opts: ['de', 'het'], ans: w.art === 'de/het' ? ['de', 'het'] : [w.art], art: 1,
  why: /(je)$/.test(w.nl) && w.art === 'het' ? `Уменьшительные на -je всегда с het: het ${w.nl}.` : /(ing|heid|teit|ie|ij)$/.test(w.nl) && w.art === 'de' && !/ei$/.test(w.nl) ? `Слова на -ing, -heid, -teit, -ie, -ij обычно с de: de ${w.nl}.` : `Запомните вместе: ${label(w)}${w.pl ? ', de ' + w.pl : ''}.` });
function plural(w) {
  const p = w.pl; let why = p.endsWith("'s") ? "После a, i, o, u, y пишем 's." : p === w.nl + 's' ? 'Обычно -s: после безударных -el, -em, -en, -er, -je и у многих заимствованных слов.' : /en$/.test(p) ? (p === w.nl + 'en' ? 'Обычное окончание -en.' : 'Окончание -en, при этом меняется написание основы.') : 'Особая форма, её нужно запомнить.';
  return { ...wb(w), type: 'type', title: 'Множественное число', q: `_${label(w)}_ → _de_ ___`, sub: w.ru, ans: [p, 'de ' + p], why: `${why} ${label(w)} — de ${p}.`, say: 'de ' + p, skill: 'g' };
}
const gapForm = (w, ex) => GZ.forms(w).filter(x => !x.includes(' ')).sort((a, b) => b.length - a.length).find(x => new RegExp(`(^|[^\\p{L}'-])${x}(?![\\p{L}'-])`, 'iu').test(ex));
function gapWord(w) {
  const e = nextEx(w, e => gapForm(w, e.nl)); if (!e) return null;
  const f = gapForm(w, e.nl), m = e.nl.match(new RegExp(`(^|[^\\p{L}'-])(${f})(?![\\p{L}'-])`, 'iu')), at = m.index + m[1].length;
  const q = e.nl.slice(0, at) + '___' + e.nl.slice(at + f.length), ans = m[2], lemma = ans.toLowerCase() === w.nl.toLowerCase();
  const b = { ...wb(w), title: 'Заполните пропуск', q, sub: e.ru, say: e.nl, ans: [ans], why: `${e.nl} ${label(w)} — ${w.ru}.` };
  if (lemma && w.pos !== 'verb' && Math.random() < .5) { const o = others(w, 3, x => x.nl).map(x => x.nl), up = ans[0] !== ans[0].toLowerCase() && w.nl[0] === w.nl[0].toLowerCase(); return { ...b, type: 'choice', nlo: 1, opts: shuf([ans, ...o.map(x => up ? x[0].toUpperCase() + x.slice(1) : x)]) }; }
  return { ...b, type: 'type', q: q + (w.pos === 'verb' ? ` (${w.nl})` : ''), skill: 's', syn: lemma ? synonyms(w) : [] };
}
const dict = s => ({ type: 'type', title: 'Диктант: напишите, что слышите', q: '', audio: s.nl, ans: [s.nl], sub2: s.ru, why: `${s.nl} — ${s.ru}`, skill: 'l', top: s.les + '.' + s.dag, w: s.w, dict: 1 });
const trans = s => ({ type: 'type', title: 'Переведите на нидерландский', q: s.ru, ans: [s.nl], why: `Образец: ${s.nl}`, say: s.nl, soft: 1, skill: 's', top: s.les + '.' + s.dag, hint: 1 });
const orderS = s => order(s.nl, s.ru, { top: s.les + '.' + s.dag, say: s.nl });
const okOrder = s => { const n = s.nl.split(' ').length; return n >= 3 && n <= 9 && !/[.!?,:].+/.test(s.nl.slice(0, -1)); };
const short = s => { const n = s.nl.split(' ').length; return n >= 2 && n <= 8; };
/* фраза занятия раздела «Здоровье и работа» */
function phrase(d, l, back) {
  const o = shuf(d.k.filter(x => x !== l)).slice(0, 2), b = { key: null, top: d.les + '.' + d.n, say: l.nl, why: `${l.nl} — ${l.ru}`, skill: 'w', type: 'choice' };
  return back ? { ...b, title: 'Как это сказать?', q: l.ru, nlo: 1, opts: shuf([l, ...o]).map(x => x.nl), ans: [l.nl] } : { ...b, title: 'Что значит эта фраза?', q: `_${l.nl}_`, autosay: 1, opts: shuf([l, ...o]).map(x => x.ru), ans: [l.ru] };
}
/* ---- глаголы ---- */
function conj(w, p, t) { // p: номер лица; возвращает варианты
  const sg = p < 5, sep = w.sep ? ' ' + w.sep : '';
  const pi = p === 0 ? 0 : p < 3 ? 1 : p < 5 ? 2 : 3;
  if (t === 'p') { let v = pi === 3 ? w.base : w.pres[pi]; const o = [v + sep]; if (p === 0 && /(ijd|houd)$/.test(v)) o.push(v.slice(0, -1) + sep);
    if (w.nl === 'kunnen' && (p === 1 || p === 2)) o.push('kan'); if (w.nl === 'zullen' && (p === 1 || p === 2)) o.push('zal'); if (w.nl === 'willen' && (p === 1 || p === 2)) o.push('wil'); if (w.nl === 'hebben' && p === 2) o.push('heeft'); return o; }
  if (t === 'i') return [w.past[sg ? 0 : 1] + sep];
  const H = ['heb', 'hebt', 'heeft', 'hebben'][pi], Z = ['ben', 'bent', 'is', 'zijn'][pi], Zl = ['zal', 'zult', 'zal', 'zullen'][pi], G = ['ga', 'gaat', 'gaat', 'gaan'][pi];
  if (t === 'f') { const o = []; if (w.aux.includes('h')) o.push(H + ' ' + w.part); if (w.aux.includes('z')) o.push(Z + ' ' + w.part); if (w.aux.includes('h') && p === 2) o.push('heeft ' + w.part); return o; }
  return [Zl + ' ' + w.nl, G + ' ' + w.nl, ...(p === 1 || p === 2 ? ['zal ' + w.nl] : [])];
}
const RULE = {
  p: w => 'Настоящее: ik — основа, jij/u/hij — основа + t, wij/jullie/zij — инфинитив.',
  i: w => /(te|de)$/.test(w.past[0]) && w.part && /[td]$/.test(w.part) ? `Правильный глагол: основа + ${w.past[0].slice(-2)} / ${w.past[0].slice(-2)}n.` : 'Неправильный глагол, формы нужно запомнить.',
  f: w => `Перфект: ${w.aux === 'h' ? 'hebben' : w.aux === 'z' ? 'zijn' : 'hebben или zijn'} + ${w.part}.${w.aux === 'hz' && MOTION.has(w.nl) ? ' С целью движения — zijn, просто действие — hebben.' : ''}`,
  z: w => 'Будущее: zullen или gaan + инфинитив.' };
function verb(w, tenses) {
  let ts = tenses.filter(t => !(t === 'f' && (w.imp || !w.part)) && !(t === 'z' && (w.nl === 'zullen'))); if (!ts.length) ts = ['p'];
  const t = pick(ts), im = IMPERS.has(w.nl), p = im ? 3 : rnd(8), who = im ? 'het' : PERS[p], ans = conj(w, p, t);
  return { ...wb(w), type: 'type', title: `${w.nl} — ${TENSE[t]} время`, q: `_${who.split(' ')[0]}_${who.includes('(') ? ' ' + who.slice(who.indexOf('(')) : ''} ___`, sub: `${w.nl} — ${w.ru}`, ans: [...ans, ...ans.map(a => who.split(' ')[0] + ' ' + a)], why: RULE[t](w) + ` ${who.split(' ')[0]} ${ans[0]}.`, say: who.split(' ')[0] + ' ' + ans[0], skill: 'g' };
}
/* ---- отрицание, вопросы, предлоги ---- */
function negAuto(w) {
  const b = { ...wb(w), title: 'geen или niet?', type: 'choice', opts: ['geen', 'niet'], skill: 'g' };
  if (w.pos === 'noun') return w.art && w.pl ? { ...b, q: `Is dat een ${w.nl}? – Nee, dat is ___ ${w.nl}.`, sub: w.ru, ans: ['geen'], say: `Nee, dat is geen ${w.nl}.`, why: 'Существительное с een или без артикля → geen.' } : null;
  if (w.pos === 'adj') return { ...b, q: `Is het ${w.nl}? – Nee, het is ___ ${w.nl}.`, sub: w.ru, ans: ['niet'], say: `Nee, het is niet ${w.nl}.`, why: 'Перед прилагательным → niet.' };
  if (w.pos === 'verb' && !w.sep && !IMPERS.has(w.nl) && !['zijn', 'hebben', 'heten', 'zullen', 'hoeven', 'lijken', 'schijnen'].includes(w.nl)) return { ...b, q: `Ik ${w.pres[0]} ___.`, sub: w.ru, ans: ['niet'], say: `Ik ${w.pres[0]} niet.`, why: 'Отрицаем само действие → niet.' };
  return null;
}
function prepAuto(s) {
  const t = s.nl.split(' '), ix = t.map((x, i) => i).filter(i => i < t.length - 1 && PREPS.includes(t[i].toLowerCase()) && !/^te$/i.test(t[i + 1]) && !(t[i] === 'om' && / te /.test(s.nl)) && !/[.,?!]$/.test(t[i])); if (!ix.length) return null;
  const i = pick(ix), a = t[i], q = t.map((x, k) => k === i ? '___' : x).join(' '), cap = a[0] !== a[0].toLowerCase();
  const o = shuf(PREPS.filter(p => p !== a.toLowerCase())).slice(0, 3).map(p => cap ? p[0].toUpperCase() + p.slice(1) : p);
  return { type: 'choice', title: 'Выберите предлог', q, sub: s.ru, opts: shuf([a, ...o]), nlo: 1, ans: [a], why: `${s.nl} — ${s.ru}`, say: s.nl, skill: 'g', top: s.les + '.' + s.dag };
}
function questChoice(d) {
  const p = pick(d.p), pool = shuf(C.alld.filter(x => d.les > 100 ? x.les === d.les : x.les <= Math.max(d.les, 1)).flatMap(x => x.p)).filter(x => x.q.nl !== p.q.nl && x.q.nl.split(' ')[0] !== p.q.nl.split(' ')[0]).filter((x, i, l) => l.findIndex(y => y.q.nl === x.q.nl) === i).slice(0, 2);
  return { type: 'choice', title: 'Какой вопрос подходит к ответу?', q: `_${p.a.nl}_`, sub: p.a.ru, opts: shuf([p.q.nl, ...pool.map(x => x.q.nl)]), nlo: 1, ans: [p.q.nl], why: `${p.q.nl} — ${p.q.ru}`, say: p.q.nl, skill: 'g', top: d.les + '.' + d.n };
}
/* ---- числа и время ---- */
const N1 = 'nul een twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien'.split(' ');
const N10 = ['', '', 'twintig', 'dertig', 'veertig', 'vijftig', 'zestig', 'zeventig', 'tachtig', 'negentig'];
function num(n) {
  if (n < 20) return N1[n];
  if (n < 100) { const e = n % 10, t = N10[(n - e) / 10]; return e ? N1[e] + (/e$/.test(N1[e]) ? 'ën' : 'en') + t : t; }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return (h > 1 ? N1[h] : '') + 'honderd' + (r ? num(r) : ''); }
  const k = Math.floor(n / 1000), r = n % 1000; return (k > 1 ? num(k) : '') + 'duizend' + (r ? ' ' + num(r) : '');
}
function clock(h, m) {
  const H = x => N1[(x + 11) % 12 + 1].replace(/^een$/, 'één'), n = H(h + 1);
  return m === 0 ? H(h) + ' uur' : m === 15 ? 'kwart over ' + H(h) : m === 30 ? 'half ' + n : m === 45 ? 'kwart voor ' + n : m < 15 ? N1[m] + ' over ' + H(h) : m < 30 ? N1[30 - m] + ' voor half ' + n : m < 45 ? N1[m - 30] + ' over half ' + n : N1[60 - m] + ' voor ' + n;
}
/* числа, для которых есть звук: 0–99, сто чисел до 1000 и семьдесят до 2100 */
const NUMS = [...Array(270)].map((_, i) => i < 100 ? i : i < 200 ? 100 + (i - 100) * 9 + (i * 7) % 9 : 1000 + (i - 200) * 15 + (i * 11) % 15);
function numTask(max) {
  if (Math.random() < .5) { const n = max < 5 ? 1 + rnd(20) : pick([rnd(100), rnd(100), pick(NUMS.slice(100, 200)), pick(NUMS.slice(200))]); return { type: 'type', title: 'Послушайте и запишите число цифрами', q: '', audio: num(n), ans: [String(n)], numeric: 1, exact: 1, why: `${n} — ${num(n)}`, say: num(n), skill: 'l' }; }
  const h = 1 + rnd(12), m = rnd(12) * 5, s = clock(h, m), f = (a, b) => `${(a + 11) % 12 + 1}:${String(b).padStart(2, '0')}`, set = new Set([f(h, m)]);
  [[h + 1, m], [h - 1 || 12, m], [h, (m + 30) % 60], [h, 60 - m === 60 ? 15 : 60 - m]].forEach(([a, b]) => set.size < 4 && set.add(f(a, b)));
  return { type: 'choice', title: 'Послушайте: который час?', q: '', audio: 'Het is ' + s + '.', opts: shuf([...set]), ans: [f(h, m)], why: `${f(h, m)} — het is ${s}.${m === 30 ? ' half + следующий час.' : ''}`, say: 'Het is ' + s + '.', skill: 'l' };
}
/* ---- тексты для озвучки ---- */
const cyr = s => /[а-яё]/i.test(s);
function full(t) { // что прозвучит после ответа
  if (t.say) return t.say; if (t.numeric) return ''; const a = t.ans[0]; if (a === '—') return cyr(t.q) ? '' : t.q.replace(/ ?\([^)]*\)/g, '').replace(/___ ?/, '');
  if (/___/.test(t.q || '')) { const q = t.q.replace(/ ?\([^)]*\)/g, '').replace(/_{3}/, a).replace(/_/g, ''); return cyr(q) ? (cyr(a) ? '' : a) : q; } return cyr(a) ? '' : a;
}
/* вопрос задания, рядом с которым есть кнопка звука */
const asks = t => t.q && !cyr(t.q) && !/___/.test(t.q) && !['order', 'card', 'say'].includes(t.type) ? t.q.replace(/_/g, '') : '';
/* всё, что приложение может произнести в этих занятиях: [текст, второй голос] */
function texts(days, words, hulp) {
  const o = [], add = (t, b) => t && o.push([t, b ? 1 : 0]), tok = s => (s || '').replace(/\*\*/g, '').match(GZ.TOK)?.forEach(t => add(t));
  const say = (t, b) => { add(t, b); tok(t); };
  for (const w of words) {
    add(label(w)); w.exs.forEach(e => say(e.nl)); GZ.forms(w).forEach(f => add(f)); tok(w.ant); if (w.pl) add('de ' + w.pl); const n = negAuto(w); if (n) add(n.say);
    if (w.pos === 'verb') for (const t of ['p', 'i', ...(w.imp || !w.part ? [] : ['f']), ...(w.nl === 'zullen' ? [] : ['z'])]) for (const p of IMPERS.has(w.nl) ? [3] : [0, 1, 2, 3, 4, 5, 6, 7]) add((IMPERS.has(w.nl) ? 'het' : PERS[p].split(' ')[0]) + ' ' + conj(w, p, t)[0]);
  }
  for (const d of days) {
    const sp = [...new Set(d.d.lines.map(l => l.who))]; d.d.lines.forEach(l => { say(l.nl); if (sp.indexOf(l.who) % 2) add(l.nl, 1); });
    [...d.g.e, ...d.k, ...d.p.flatMap(p => [p.q, p.a]), ...(d.s ? [{ nl: d.s.nl }] : [])].forEach(l => say(l.nl)); tok(d.g.nl); [...d.g.text, ...d.g.f, ...d.note.flatMap(n => n.text), ...d.g.t.flat()].forEach(l => tok(l));
    [...d.x, ...d.z, ...d.v].map(fromX).forEach(t => { say(full(t)); say(asks(t)); tok(t.q); });
  }
  if (hulp) {
    [...hulp.sos, ...hulp.tab.flatMap(t => t.l), ...hulp.brief.flatMap(b => b.l)].forEach(l => add(l.nl)); hulp.rep.forEach(r => { tok(r.note); r.turns.forEach(t => { say(t.nl); add(t.nl, 1); say(t.o.find(x => x.ok).nl); }); });
  }
  return o;
}
const numTexts = () => [...NUMS.map(num), ...[...Array(144)].map((_, i) => 'Het is ' + clock(1 + Math.floor(i / 12), i % 12 * 5) + '.')].map(t => [t, 0]);
/* ---- наборы ---- */
function many(n, f, key = t => t.key || t.q + (t.audio || '')) { const out = [], seen = new Set(); for (let i = 0; i < n * 12 && out.length < n; i++) { const t = f(i); if (!t || seen.has(key(t))) continue; seen.add(key(t)); out.push(t); } return out; }
const cyc = a => { let q = []; return () => { if (!q.length) q = shuf(a); return q.pop(); }; };
function drill(type, days, words, n, o = {}) {
  if (!words.length || !days.length) return [];
  const W = f => words.filter(f || (() => 1)), inD = s => days.some(d => d.les === s.les && d.n === s.dag) && !s.x;
  const all = C.sents.filter(inD), X = days.flatMap(d => [...d.x, ...d.z]), mx = Math.max(...days.map(d => d.les));
  const from = (a, f) => { if (!a.length) return []; const c = cyc(a); return many(n, () => f(c())); };
  const mix = (x, m) => { const a = shuf(x).slice(0, Math.ceil(n / 2)).map(fromX), b = m.slice(0, n - a.length); return shuf([...a, ...b]); };
  /* из примеров к одному слову берём один, каждый раз другой */
  const S = { filter(f) { const by = new Map(), o = []; for (const s of all) if (f(s)) s.w ? by.set(s.w, [...(by.get(s.w) || []), s]) : o.push(s); for (const [id, a] of by) { const e = nextEx(C.byId[id], e => a.some(s => s.nl === e.nl)); o.push(a.find(s => s.nl === e.nl)); } return o; } };
  switch (type) {
    case 'cards': return from(W(), w => ({ ...wb(w), type: 'card', dir: o.dir || pick(['nr', 'rn']) , q: w.id }));
    case 'art': return from(W(w => w.art), article);
    case 'choice': return from(W(), w => Math.random() < .5 ? chooseRu(w) : chooseNl(w));
    case 'spell': return from(W(), spell);
    case 'trans': return mix(X.filter(t => t.k === 't'), from(S.filter(short), trans));
    case 'gaps': return mix(X.filter(t => t.k === 'g'), from(W(), gapWord));
    case 'order': return mix(X.filter(t => t.k === 'o'), from(S.filter(okOrder), orderS));
    case 'quest': { const Q = S.filter(s => /\?$/.test(s.nl) && okOrder(s)); const a = X.filter(t => t.k === 'q'); const D = days.filter(d => d.p.length), p = D.length ? from(D, questChoice) : [], q = from(Q, orderS); return shuf([...shuf(a).slice(0, 4).map(fromX), ...q.slice(0, D.length ? 4 : n), ...p]).slice(0, n); }
    case 'neg': { const a = X.filter(t => t.k === 'n' || t.a.some(x => /^(geen|niet)$/i.test(x))); return mix(a, from(W(), negAuto)); }
    case 'verbs': return from(o.verb ? [C.byId[o.verb]] : W(w => w.pos === 'verb'), w => verb(w, o.tenses || ['p']));
    case 'plural': return from(W(w => w.pl && !/en\/|s\//.test(w.pl)), plural);
    case 'prep': { const a = X.filter(t => 'gc'.includes(t.k) && t.a.some(x => PREPS.includes(x.toLowerCase()))); return mix(a, from(S.filter(s => prepAuto(s)), prepAuto)); }
    case 'dict': return shuf([...from(S.filter(short), dict).slice(0, Math.ceil(n * .6)), ...from(W(), listen)]).slice(0, n);
    case 'say': return from([...S.filter(short)], s => ({ type: 'say', q: s.nl, sub: s.ru, say: s.nl, top: s.les + '.' + s.dag }));
    case 'num': return many(n, () => numTask(mx), t => t.audio);
    case 'topic': return shuf(X).slice(0, n).map(fromX);
  }
  return [];
}
/* слово на повторении: чем дальше, тем труднее */
const review = (w, s, audio) => s <= 0 ? chooseRu(w) : s === 1 ? (audio ? listen(w) : chooseNl(w)) : s === 2 ? spell(w) : gapWord(w) || spell(w);
function training(d, words, audio) {
  const w = shuf(words), D = [d], t = [];
  t.push(...drill('choice', D, words, 2), ...(audio ? [listen(w[0])] : [chooseNl(w[0])]), ...drill('art', D, words, 2).slice(0, 2), ...shuf(d.z).slice(0, 3).map(fromX), ...drill('gaps', D, words, 2).filter(x => !x.key).slice(0, 2), ...drill('spell', D, words, 2), ...drill('order', D, words, 4).filter(x => !x.key).slice(0, 1), ...(audio ? drill('dict', D, words, 6).filter(x => x.dict).slice(0, 1) : []));
  return t.slice(0, 13);
}
function test(days, words, n, audio) {
  const X = days.flatMap(d => [...d.x, ...d.z]), g = Math.round(n * .5), out = [];
  const per = shuf(days.flatMap(d => shuf([...d.x, ...d.z]).slice(0, Math.ceil(g / days.length)))).slice(0, g); out.push(...per.map(fromX));
  const k = n - out.length, a = Math.floor(k / 5);
  out.push(...drill('art', days, words, a), ...drill('spell', days, words, a), ...drill('gaps', days, words, a * 2 + 2).filter(t => !t.key).slice(0, a), ...(audio ? drill('dict', days, words, a) : drill('trans', days, words, a)));
  out.push(...drill('choice', days, words, Math.max(0, n - out.length)));
  return shuf(out).slice(0, n);
}
root.GEN = { nextEx, portions, full, asks, texts, numTexts, phrase, C, load, known, day, fromX, review, training, test, drill, chooseRu, chooseNl, listen, spell, dict, conj, num, clock, label, PERS, TENSE, IMPERS, shuf, gapWord, verb };
if (typeof module !== 'undefined') module.exports = root.GEN;
})(typeof window !== 'undefined' ? window : globalThis);

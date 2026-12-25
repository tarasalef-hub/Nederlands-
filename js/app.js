/* Экраны и упражнения */
(function () {
'use strict';
const $ = s => document.querySelector(s), G = GEN, C = GEN.C, S = () => ST.S;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = { talk: 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5', mail: 'M3 6h18v12H3zM3 7l9 7 9-7', star: 'M12 4l2.500 5.200 5.500.8-4 4 1 5.700-5-2.700-5 2.700 1-5.700-4-4 5.500-.8z', heart: 'M12 20S4 15 4 9a4 4 0 018-1.500A4 4 0 0120 9c0 6-8 11-8 11zM7 12h3l1.500-3 2 5 1.200-2H17', home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 21a2 2 0 002 0h13M8 7h7', dict: 'M5 4h14v16H5zM9 4v16M12 9h4M12 13h4', play: 'M7 4l13 8-13 8z', run: 'M4 12l5 5L20 6', chart: 'M4 20V10M10 20V4M16 20v-8M21 20H3', vol: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12', back: 'M15 5l-7 7 7 7', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', x: 'M6 6l12 12M18 6L6 18', mic: 'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4', stop: 'M7 7h10v10H7z', ok: 'M5 12l5 5 9-11', rep: 'M4 12a8 8 0 0113.7-5.7L20 8M20 4v4h-4M20 12a8 8 0 01-13.7 5.7L4 16M4 20v-4h4', pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', card: 'M4 8h12v12H4zM8 8V4h12v12h-4', ear: 'M7 9a5 5 0 0110 0c0 4-4 5-4 8a3 3 0 01-5 2M10 9a2 2 0 014 0', num: 'M9 4L7 20M17 4l-2 16M4 9h16M3 15h16', clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2', warn: 'M12 4l9 16H3zM12 10v4M12 17v.5', list: 'M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5', q: 'M9 9a3 3 0 116 0c0 2-3 2-3 5M12 18v.5', no: 'M12 3a9 9 0 100 18 9 9 0 000-18zM6 6l12 12', swap: 'M4 8h14l-4-4M20 16H6l4 4', copy: 'M8 8h12v12H8zM4 16V4h12', down: 'M12 4v11M7 11l5 5 5-5M4 20h16', up: 'M12 16V5M7 9l5-5 5 5M4 20h16', next: 'M9 5l7 7-7 7' };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const SLOW = '<b class="slow">0,4×</b>';
const cyr = s => /[а-яё]/i.test(s);

/* ---- нидерландский текст: каждое слово нажимается, артикли цветные ---- */
const look = t => { const k = AN.bare(t.toLowerCase().replace(/’/g, "'")); return { ws: C.lex[k] || [], gl: C.gl[k] || C.gl[t.toLowerCase()] }; };
function nl(text, hit) { // hit — номера слов, которые надо выделить
  const re = new RegExp(GZ.TOK.source, 'g'); let out = '', at = 0, m; const T = [...text.matchAll(re)];
  T.forEach((m, i) => {
    out += esc(text.slice(at, m.index)); at = m.index + m[0].length; let c = ''; const l = m[0].toLowerCase();
    if (l === 'de' || l === 'het') {
      for (let j = i + 1; j < Math.min(i + 4, T.length); j++) { if (/[.,?!:]/.test(text.slice(T[j - 1].index, T[j].index))) break; const ns = look(T[j][0]).ws.filter(w => w.pos === 'noun'); const n = ns.find(w => l === 'het' ? w.art !== 'de' && w.nl === T[j][0].toLowerCase() : true); if (n) { c = l; break; } }
    }
    out += `<i data-w="${esc(m[0])}"${c || hit && hit.has(i) ? ` class="${c}${hit && hit.has(i) ? ' me' : ''}"` : ''}>${esc(m[0])}</i>`;
  });
  return `<span class="nl" lang="nl">${out + esc(text.slice(at))}</span>`;
}
function md(s) { // _нидерландский_ и **важное**, можно одно внутри другого
  let i = 0, b = 0, o = '';
  for (const p of s.split(/(\*\*|_)/)) { if (p === '_') i = !i; else if (p === '**') b = !b; else if (p) { const h = i || b && !cyr(p) && /[a-z]/i.test(p) ? nl(p) : esc(p); o += b ? `<strong>${h}</strong>` : h; } }
  return o;
}
function qfmt(q) { // вопрос задания
  return q.split('___').map(part => cyr(part) || part.includes('_') ? part.split(/(_[^_]+_|\([^)]*\))/).map(p => /^_.+_$/.test(p) ? nl(p.slice(1, -1)) : cyr(p) || !/[a-z]/i.test(p) ? esc(p) : nl(p)).join('') : nl(part)).join('<span class="gap">&nbsp;</span>');
}
const lab = w => (w.art ? `<span class="${w.art === 'het' ? 'het' : 'de'}">${w.art}</span> ` : '') + esc(w.nl);
const spk = (t, slow, second) => `<button class="ib" data-say="${esc(t)}"${slow ? ' data-slow="1"' : ''}${second ? ' data-sec="1"' : ''} aria-label="${slow ? 'Прослушать медленно' : 'Прослушать'}">${slow ? SLOW : ic('vol')}</button>`;
const POS = { noun: 'существительное', verb: 'глагол', adj: 'прилагательное', adv: 'наречие', pron: 'местоимение', prep: 'предлог', conj: 'союз', num: 'числительное', int: 'восклицание', art: 'артикль', name: 'имя собственное', phr: 'выражение' };
const AUX = { h: 'heeft', z: 'is', hz: 'heeft / is' };
const past = (w, i) => w.past[i] + (w.sep ? ' ' + w.sep : '');
const formsLine = w => w.pos === 'noun' ? (w.pl ? 'мн. de ' + w.pl : w.only ? 'только мн. число' : 'обычно без мн. числа') : w.pos === 'verb' ? `${past(w, 0)}, ${past(w, 1)}${w.part && !w.imp ? ', ' + AUX[w.aux] + ' ' + w.part : ''}` : w.pos === 'adj' && w.e !== w.nl ? w.e : '';
const exH = (w, e) => nl(e.nl, GZ.hits(w, e.nl));
const moreT = n => `Ещё ${n} ${plur(n, 'пример', 'примера', 'примеров')}`;
/* остальные примеры раскрываются прямо в списке */
function xopen(row, on) {
  const w = C.byId[row.dataset.row], b = row.querySelector('.xb'), box = row.querySelector('.xs'); if (!b) return;
  if (on && !box.innerHTML) box.innerHTML = w.exs.slice(1).map((e, i) => `<div class="xl" data-x="${i + 1}"><p>${exH(w, e)}</p><p class="mut sm">${esc(e.ru)}</p>${spk(e.nl)}</div>`).join('');
  box.hidden = !on; b.setAttribute('aria-expanded', !!on); b.textContent = on ? 'Скрыть примеры' : moreT(w.exs.length - 1);
}
function wordRow(w) {
  const f = formsLine(w), n = w.exs.length - 1;
  return `<li class="w" data-row="${esc(w.id)}"><button class="h" data-a="word" data-v="${esc(w.id)}" lang="nl">${lab(w)}${f ? ` <small>${esc(f)}</small>` : ''}</button><p>${esc(w.ru)}${w.prep ? ` <span class="mut sm">+ ${esc(w.prep)}</span>` : ''}</p><div class="xl" data-x="0"><p class="ex">${exH(w, w.exs[0])}</p><p class="mut sm">${esc(w.exru)}</p>${spk(w.ex)}</div>${n > 0 ? `<button class="xb" data-a="xs" aria-expanded="false">${moreT(n)}</button><div class="xs" hidden></div>` : ''}<div class="bt">${spk(w.pos === 'noun' ? G.label(w) : w.nl)}</div></li>`;
}
const stat = w => { const e = S().w[w.id]; return !e ? 'не начато' : e.s >= 4 ? 'изучено' : 'в изучении'; };

/* ---- листы и сообщения ---- */
let sheetBack = null;
function sheet(h) { const e = $('#sheet'); if (e.hidden) sheetBack = document.activeElement; e.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1">${h}</div>`; e.hidden = false; e.firstChild.focus({ preventScroll: true }); }
function closeSheet() { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; if (sheetBack && sheetBack.isConnected) sheetBack.focus({ preventScroll: true }); }
let tt; function toast(t) { $('#toast').innerHTML = `<span>${esc(t)}</span>`; clearTimeout(tt); tt = setTimeout(() => $('#toast').innerHTML = '', 3200); }
const shead = (t, say) => `<div class="row"><h2 style="flex:1" lang="nl">${t}</h2>${say ? spk(say) + spk(say, 1) : ''}<button class="ib" data-a="close" aria-label="Закрыть">${ic('x')}</button></div>`;
function wordSheet(id) {
  const w = C.byId[id]; if (!w) return; const e = S().w[w.id], say = G.label(w), kv = [];
  kv.push(['Часть речи', POS[w.pos] || w.pos]);
  if (w.pos === 'noun') kv.push(['Мн. число', w.pl ? `<span class="de">de</span> ${esc(w.pl)}` : w.only ? 'только мн. число' : 'обычно не используется']);
  if (w.pos === 'adj') kv.push(['С окончанием -e', esc(w.e)]);
  if (w.prep) kv.push(['С предлогом', w.prep.split(', ').map(p => esc(w.nl + ' ' + p)).join('; ')]);
  if (w.ant) kv.push(['Антоним', nl(w.ant)]);
  kv.push(['Урок', dname({ les: w.les, n: w.dag })], ['Состояние', stat(w) + (e ? `, повторить ${dru(e.d)}` : '')]);
  const vt = w.pos !== 'verb' ? '' : verbTable(w);
  sheet(shead(lab(w), say) + `<p style="font-size:20px;margin-top:6px">${esc(w.ru)}</p>${w.extra ? '<p class="mut sm">Дополнительное слово: редкое или необязательное сейчас.</p>' : ''}<dl class="kv">${kv.map(x => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>${vt}<h3 style="margin-top:6px">${w.exs.length > 1 ? 'Примеры' : 'Пример'}</h3>${w.exs.map(e => `<div class="line"><p>${exH(w, e)}</p><p class="ru">${esc(e.ru)}</p>${spk(e.nl)}</div>`).join('')}<div class="sp"></div>${e ? '' : `<button class="btn sec" data-a="learn" data-v="${esc(w.id)}">Добавить в изучение</button>`}`);
}
function verbTable(w) {
  const im = G.IMPERS.has(w.nl), ps = im ? [3] : [0, 1, 3, 5], who = p => im ? 'het' : G.PERS[p], ts = ['p', 'i', ...(w.imp || !w.part ? [] : ['f']), ...(w.nl === 'zullen' ? [] : ['z'])];
  return `<div class="scroll"><table><tr><th></th>${ps.map(p => `<th lang="nl">${who(p)}</th>`).join('')}</tr>${ts.map(t => `<tr><td>${G.TENSE[t]}</td>${ps.map(p => { const f = G.conj(w, p, t)[t === 'f' && w.aux === 'hz' ? 0 : 0]; return `<td lang="nl">${esc(f)}</td>`; }).join('')}</tr>`).join('')}</table></div>${w.aux === 'hz' ? '<p class="mut sm" style="margin-top:8px">Перфект: с целью движения — zijn, просто действие — hebben.</p>' : ''}<div class="sp"></div>`;
}
function tapWord(t) {
  if (PL && PL.on) { PL.on = 0; awake(0); plUI(); } VO.say(t); const { ws, gl } = look(t);
  if (R && here() === 'run' && !R.fb) { const k = R.tasks[R.q[0]]; if (k && (k.w || k.type === 'choice' && k.key == null)) return; }
  if (ws.length === 1 && !gl) return wordSheet(ws[0].id);
  sheet(shead(esc(t), t) + (gl ? `<p style="font-size:20px;margin-top:6px">${esc(gl)}</p>` : '') + (ws.length ? `<div class="list" style="margin-top:12px">${ws.map(w => `<button class="card" data-a="word" data-v="${esc(w.id)}"><div><h3 lang="nl">${lab(w)}</h3><span class="mut">${esc(w.ru)}</span></div>${ic('next')}</button>`).join('')}</div>` : '') + (!gl && !ws.length ? '<p class="mut">Перевода для этого слова пока нет.</p>' : ''));
}
function voiceSheet() {
  sheet(shead('Нужен нидерландский голос') + `<p style="margin-top:10px">На телефоне нет нидерландского голоса, поэтому звук выключен. Скачайте его один раз, это бесплатно:</p><ol class="ol"><li>Откройте «Настройки» телефона.</li><li>В поиске настроек наберите «синтез речи» (или «преобразование текста в речь»).</li><li>Выберите «Синтезатор речи Google» и нажмите шестерёнку рядом.</li><li>«Установить голосовые данные» → «Нидерландский (Нидерланды)» → скачать.</li><li>Вернитесь сюда и нажмите «Проверить». Если голос не появился, закройте Chrome и откройте снова.</li></ol><button class="btn" data-a="vtest">Проверить голос</button><p id="vres" class="mut" style="margin:12px 0 0" role="status"></p>`);
}
VO.onnone = net => { if (net) return toast('Нет интернета, а этот звук ещё не скачан.'); if (!/голос/.test($('#sheet').textContent || '')) voiceSheet(); };
const dru = d => { const t = ST.today(); if (d <= t) return 'сегодня'; if (d === ST.today(1)) return 'завтра'; const [y, m, x] = d.split('-'); return `${+x}.${m}`; };
const plur = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? b : c;

/* ---- звук для работы без интернета ---- */
const AC = 'goedzo-audio'; let dlOn = '';
const dlTexts = k => k === 'a2' ? G.texts([...C.a2.ports, ...C.a2.gram], C.a2.words) : k === 'werk' ? G.texts(C.werk.days, C.werk.words, HU) : (l => G.texts(l.days, l.words))(C.lessons.find(l => l.n === +k));
const dlBtn = k => VO.voice && window.caches ? `<div class="sp"></div><button class="btn ln" data-a="dl" data-v="${k}" id="dl">${ic('down')}<span>${dlOn === k ? 'Скачиваю…' : !+k ? 'Скачать звук раздела' : 'Скачать звук урока'}</span></button><p class="mut sm" id="dls" role="status" style="margin:8px 0 0">Для работы без интернета. Лучше через Wi-Fi.</p>` : '';
async function dlState(k) {
  if (!VO.voice || !window.caches || dlOn) return; const c = await caches.open(AC), have = new Set((await c.keys()).map(r => new URL(r.url).pathname)), u = VO.urls(dlTexts(k)), left = u.filter(x => !have.has(new URL(x, location.href).pathname)); const s = $('#dls'); if (!s) return left;
  if (!left.length) { $('#dl').disabled = true; $('#dl span').textContent = 'Звук скачан'; s.textContent = 'Работает без интернета.'; } return left;
}
async function dl(k) {
  if (dlOn) return toast('Уже скачиваю, подождите'); const left = await dlState(k); if (!left || !left.length) return; dlOn = k; const c = await caches.open(AC), n = left.length; let i = 0, bad = 0;
  const say = t => { const e = $('#dl span'); if (e && $('#dl').dataset.v === k) e.textContent = t; };
  await Promise.all([...Array(6)].map(async () => { while (i < n && bad < 10) { const u = left[i++]; try { const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, r); } catch (e) { bad++; } if (i % 10 === 0) say(`Скачано ${i} из ${n}`); } }));
  dlOn = ''; if (bad) { say('Продолжить скачивание'); toast('Скачалось не всё. Проверьте интернет и нажмите ещё раз.'); } else { toast('Звук скачан'); if ($('#dl') && $('#dl').dataset.v === k) dlState(k); }
}

/* ---- навигация ---- */
const here = () => (location.hash || '#course').slice(1), go = h => { if (here() === h) render(); else location.hash = h; };
const STEP = ['Повторение', 'Новые слова', 'Грамматика', 'Диалог', 'Тренировка', 'Речь и письмо'], SI = ['rep', 'card', 'book', 'ear', 'run', 'mic'];
const isW = d => d.les > 100, isA = d => d.les === 102, dname = d => isA(d) ? (d.topic ? `Слова A0–A2, тема ${d.topic}, порция ${d.part}` : 'Слова A0–A2, грамматика') : isW(d) ? `Здоровье и работа, занятие ${d.n}` : `Les ${d.les}, занятие ${d.n}`, homeOf = d => isA(d) ? 'a2' : isW(d) ? 'werk' : 'les-' + d.les;
const DISC = '<p class="disc">Это учебные фразы, а не юридический или медицинский совет.</p>';
const key = d => d.les + '.' + d.n, byKey = k => { const [a, b] = k.split('.'); return G.day(+a, +b); };
function curDay() {
  let i = C.days.findIndex(d => key(d) === S().cur); if (i < 0) i = 0;
  for (let k = 0; k < C.days.length; k++) { const d = C.days[(i + k) % C.days.length]; if (!ST.full(key(d))) return d; }
  return C.days[i];
}
const nextStep = d => { for (let i = 0; i < 6; i++) if (!ST.step(key(d), i)) return i; return -1; };
const stepH = (d, i) => `step-${d.les}-${d.n}-${i + 1}`;
function top(t, back) { $('#top').innerHTML = (back ? `<button class="ib" data-go="${back}" aria-label="Назад">${ic('back')}</button>` : '') + `<b>${t}</b>` + `<button class="ib" data-go="setup" aria-label="Настройки">${ic('gear')}</button>`; }
const NAV = [['course', 'home', 'Курс'], ['lessons', 'book', 'Уроки'], ['words', 'dict', 'Словарь'], ['practice', 'run', 'Практика'], ['progress', 'chart', 'Прогресс']];
function nav(cur) { $('#nav').innerHTML = NAV.map(([h, i, t]) => `<button data-go="${h}"${cur === h ? ' aria-current="page"' : ''}>${ic(i)}${t}</button>`).join(''); }
function show(h, sec) { const m = $('#main'); m.style.animation = 'none'; m.offsetWidth; m.style.animation = ''; m.innerHTML = h; nav(sec); }
let lastH = '';
function render() {
  if (!C.days.length) return; VO.stop(); if (!$('#sheet').hidden) closeSheet();
  const h = here(), p = h.split('-'); C.xi = S().xi = S().xi || {}; stopPl(); document.body.classList.toggle('run', h === 'run'); if (h !== lastH) scrollTo(0, 0); lastH = h;
  if (p[0] === 'les' && C.lessons.find(l => l.n === +p[1])) return lesson(+p[1]);
  if (p[0] === 'rep' && HU && HU.rep[p[1] - 1]) return repPage(+p[1] - 1); if (p[0] === 'brief' && HU && HU.brief[p[1] - 1]) return briefPage(+p[1] - 1);
  if (p[0] === 'a2' && C.a2 && p[1]) { if (p[1] === 'g') { const g = C.a2.gram[p[2] - 1]; if (g) return a2gram(g, +p[2]); } const t = C.a2.topics.find(t => t.n === +p[1]), q = t && t.ports[p[2] - 1]; return q ? p[3] ? a2check(q) : a2port(q) : t ? a2topic(t) : a2(); }
  if (p[0] === 'day' && G.day(+p[1], +p[2])) return dayPage(G.day(+p[1], +p[2]));
  if (p[0] === 'step' && G.day(+p[1], +p[2])) return stepPage(G.day(+p[1], +p[2]), +p[3] - 1);
  (({ course, werk, a2: C.a2 && a2, frazy, brief, rep, lessons, words, practice, progress, setup, verbs, run: runPage })[h] || course)();
}

/* ---- Курс ---- */
const HC = [['#a8432f', 's'], ['#2c5a48', 'n'], ['#d9a441', 'b'], ['#7a3b2e', 't'], ['#3f6d8a', 'l'], ['#c2603a', 'n'], ['#e8dcc4', 's'], ['#54372f', 'b'], ['#4b7a5a', 'l'], ['#b5533c', 't']];
function town() {
  const B = 196; let o = '';
  HC.forEach(([c, g], i) => {
    const L = C.lessons.find(l => l.n === i + 1), x = 4 + i * 35.8, w = 33, H = [104, 118, 98, 112, 106, 120, 102, 114, 100, 110][i], y = B - H, m = x + w / 2, lit = L ? L.days.map(d => ST.full(key(d))) : [];
    const roof = g === 's' ? `M${x} ${y}v-6h5v-6h5v-6h5v-6h3v6h5v6h5v6h5v6z` : g === 'n' ? `M${x} ${y}q8 0 8-10v-10h2l6.500-6 6.500 6h2v10q0 10 8 10z` : g === 'b' ? `M${x} ${y}c6-2 5-10 7-15 2-6 17-6 19 0 2 5 1 13 7 15z` : g === 't' ? `M${x} ${y}l12-19v-5h9v5l12 19z` : `M${x - 1.5} ${y}v-5h${w + 3}v5z`;
    const lt = c === '#e8dcc4' || c === '#d9a441', tr = lt ? '#5a4632' : '#f3ead8';
    const win = (X, Y, k) => `<rect x="${X}" y="${Y}" width="8.500" height="14" rx="1" fill="${lit[k] ? 'var(--lit)' : 'var(--win)'}" stroke="${tr}" stroke-width="1.300"/><path d="M${X} ${Y + 6}h8.500" stroke="${tr}" stroke-width="1"/>`;
    const n = lit.filter(Boolean).length;
    o += `<g ${L ? `role="button" tabindex="0" data-go="les-${i + 1}" aria-label="Les ${i + 1}: пройдено ${n} из ${L.days.length}"` : 'opacity=".55"'}><rect x="${x}" y="${y - 26}" width="${w}" height="${H + 40}" fill="transparent"/><path class="hs" d="${roof}" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${H}" fill="${c}"/><rect x="${x + w - 5}" y="${y}" width="5" height="${H}" fill="#000" opacity=".13"/><path d="${roof}" fill="none" stroke="${tr}" stroke-width="1.200" opacity=".7"/>${win(x + 5.5, y + 12, 0)}${win(x + 18, y + 12, 1)}${win(x + 5.5, y + 37, 2)}${win(x + 18, y + 37, 3)}${win(x + 18, B - 26, 4)}<path d="M${x + 5} ${B}v-22q4.500-5 9 0v22z" fill="${lt ? '#2c5a48' : '#1c2f28'}"/><circle cx="${x + 12}" cy="${B - 10}" r=".9" fill="#f3d27a"/><text x="${m}" y="${B + 13}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">${i + 1}</text></g>`;
    lit.forEach((v, k) => { if (v) o += `<rect x="${x + 4 + k * 5.4}" y="${B + 24 + k % 2 * 7}" width="4" height="${11 + k % 3 * 5}" rx="2" fill="var(--lit)" opacity=".5"/>`; });
  });
  return `<svg class="town" viewBox="0 0 364 248" role="group" aria-label="Десять домов — десять уроков. Окно загорается, когда занятие пройдено."><circle cx="318" cy="30" r="13" fill="var(--lit)"/><path d="M28 34h42a9 9 0 00-3-17 14 14 0 00-26 1 9 9 0 00-13 16zM196 26h34a7 7 0 00-3-13 11 11 0 00-20 1 7 7 0 00-11 12z" fill="#fff" opacity=".55"/><rect y="196" width="364" height="18" fill="var(--pan2)"/><rect y="214" width="364" height="34" fill="var(--water)"/>${o}<path d="M0 214h364" stroke="var(--ink)" stroke-width="1.500" opacity=".35"/><g transform="translate(232 219)"><path d="M0 8h62q-3 11-11 11H9Q2 19 0 8z" fill="#b5533c"/><path d="M14 8V1h24l6 7z" fill="#f3ead8"/><path d="M18 3.500h5v3h-5zM26 3.500h5v3h-5z" fill="#3f6d8a"/></g></svg>`;
}
function course() {
  const d = curDay(), i = nextStep(d), k = key(d), due = ST.due().filter(x => C.byId[x]).length, st = ST.streak(), all = i < 0, run = ST.run();
  top('Нидерландский каждый день');
  show(`<div class="hero">${town()}</div><section class="today"><h1>${all ? 'Все занятия пройдены' : esc(d.ru)}</h1><p class="mut" style="margin:0">Les ${d.les}, занятие ${d.n} из 5 · <span lang="nl">${esc(d.nl)}</span></p><div class="dots" role="img" aria-label="Пройдено шагов: ${ST.steps(k)} из 6">${STEP.map((s, j) => `<i class="${ST.step(k, j) ? 'on' : ''}"></i>`).join('')}</div>
  <button class="btn big" data-a="cont">${ic('play')}Продолжить</button><p class="mut" style="text-align:center;margin:10px 0 0">${run ? 'Незаконченная серия заданий' : all ? 'Повторение слов и практика' : 'Дальше: ' + STEP[i].toLowerCase()}</p></section>
  <div class="facts"><button data-a="due"><b>${due}</b><span>${plur(due, 'слово', 'слова', 'слов')} повторить</span></button><div><b>${st}</b><span>${plur(st, 'день', 'дня', 'дней')} подряд</span></div></div>
  ${C.werk ? `<div class="list" style="margin-top:14px">${wcard()}${HU ? `<button class="card" data-go="frazy"><span class="n">${ic('talk')}</span><div><h3>Фразы под рукой</h3><span class="mut">для приёма, встречи и звонка</span></div></button>` : ''}${C.a2 ? acard() : ''}</div>` : ''}
  ${VO.ok ? '' : `<button class="warn" data-a="voice"><b>Нет нидерландского голоса.</b> Нажмите, чтобы включить звук.</button>`}`, 'course');
}
function startDue(ctx) {
  const ws = ST.due().map(x => C.byId[x]).filter(Boolean).slice(0, 20); if (!ws.length) { toast('Сегодня повторять нечего'); return false; }
  start(ws.map(w => G.review(w, S().w[w.id].s, VO.ok)), ctx || { t: 'due', title: 'Повторение слов', back: 'course' }); return true;
}

/* ---- Уроки ---- */
function lessons() {
  top('Уроки');
  show(`<h1>Уроки</h1><p class="mut">Все занятия открыты, начинать можно с любого.</p><div class="list">${C.lessons.map(l => { const n = l.days.filter(d => ST.full(key(d))).length; return `<button class="card ${n === l.days.length ? 'done' : ''}" data-go="les-${l.n}"><span class="n">${l.n}</span><div><h3>${esc(l.ru)}</h3><span class="mut" lang="nl">${esc(l.nl)}</span></div><span class="c">${n} / ${l.days.length}</span></button>`; }).join('')}${C.werk ? wcard() : ''}${C.a2 ? acard() : ''}</div>`, 'lessons');
}
/* ---- Здоровье и работа ---- */
const wdone = () => C.werk.days.filter(d => ST.full(key(d))).length;
const wcard = () => `<button class="card" data-go="werk"><span class="n">${ic('heart')}</span><div><h3>${esc(C.werk.ru)}</h3><span class="mut" lang="nl">${esc(C.werk.nl)}</span></div><span class="c">${wdone()} / ${C.werk.days.length}</span></button>`;
const line = x => `<div class="line"><p>${nl(x.nl)}</p><p class="ru">${esc(x.ru)}</p>${spk(x.nl)}</div>`;
const notes = d => d.note.map(n => `<div class="${n.t === 'Не говорить' ? 'err' : 'info'}"><h3>${esc(n.t)}</h3>${n.text.map(t => `<p>${md(t)}</p>`).join('')}</div>`).join('');
function werk() {
  const D = C.werk.days, cur = D.find(d => key(d) === S().wcur && !ST.full(key(d))) || D.find(d => !ST.full(key(d))); top(esc(C.werk.ru), 'course');
  show(`<h1>${esc(C.werk.ru)}</h1><p class="mut">Для разговоров с врачом, bedrijfsarts и работодателем. Все занятия открыты, начинайте с того, что нужно сейчас.</p>${HU ? `<div class="list">${TOOLS.map(([h, i, t, u]) => `<button class="card" data-go="${h}"><span class="n">${ic(i)}</span><div><h3>${t}</h3><span class="mut">${u}</span></div></button>`).join('')}</div>` : ''}<h2>Занятия</h2><div class="list">${D.map(d => { const s = ST.steps(key(d)); return `<button class="card ${s === 6 ? 'done' : ''} ${d === cur ? 'next' : ''}" data-go="day-${d.les}-${d.n}"><span class="n">${s === 6 ? ic('ok') : d.n}</span><div><h3>${esc(d.ru)}</h3><span class="mut" lang="nl">${esc(d.nl)}</span></div><span class="c">${s} / 6</span></button>`; }).join('')}</div><div class="sp"></div><button class="btn sec" data-a="lwords" data-v="${C.werk.n}">Слова раздела: ${C.werk.words.length}</button>${dlBtn('werk')}${DISC}`, 'course'); dlState('werk');
}
/* ---- Слова A0–A2 ---- */
const known2 = ws => ws.filter(w => S().w[w.id] && S().w[w.id].s >= 4).length, inw = ws => ws.filter(w => S().w[w.id]).length;
const cnt2 = ws => `${ws.length} ${plur(ws.length, 'слово', 'слова', 'слов')}${inw(ws) ? `, учу ${inw(ws)}` : ''}`;
const acard = () => `<button class="card" data-go="a2"><span class="n">${ic('dict')}</span><div><h3>Слова: Nederlands A0–A2</h3><span class="mut">${C.a2.topics.length} ${plur(C.a2.topics.length, 'тема', 'темы', 'тем')}, ${cnt2(C.a2.words)}</span></div><span class="c">${known2(C.a2.words)}</span></button>`;
const ph = p => `a2-${p.topic}-${p.part}`, pdone = p => p.words.every(w => S().w[w.id]);
function a2() {
  const T = C.a2.topics, nx = T.find(t => !t.ports.every(pdone)); top('Слова A0–A2', 'course');
  show(`<h1>Слова: Nederlands A0–A2</h1><p class="mut">Слова из второй книги по темам. Сначала учите список, потом проверяете себя. В прогресс курса A1 они не входят. Справа — сколько слов выучено.</p><div class="list">${T.map(t => `<button class="card ${known2(t.words) === t.words.length ? 'done' : ''} ${t === nx ? 'next' : ''}" data-go="a2-${t.n}"><span class="n">${t.n}</span><div><h3>${esc(t.ru)}</h3><span class="mut">${cnt2(t.words)}</span></div><span class="c">${known2(t.words)} / ${t.words.length}</span></button>`).join('')}</div>${C.a2.gram.length ? `<h2>Грамматика</h2><div class="list">${C.a2.gram.map((g, i) => `<button class="card ${(S().a2g || {})[i + 1] ? 'done' : ''}" data-go="a2-g-${i + 1}"><span class="n">${ic((S().a2g || {})[i + 1] ? 'ok' : 'book')}</span><div><h3>${esc(g.g.ru)}</h3><span class="mut" lang="nl">${esc(g.g.nl)}</span></div></button>`).join('')}</div>` : ''}${dlBtn('a2')}`, 'course'); dlState('a2');
}
function a2topic(t) {
  const nx = t.ports.find(p => !pdone(p)); top(`Тема ${t.n}`, 'a2');
  show(`<h1>${esc(t.ru)}</h1><p class="mut" lang="nl">${esc(t.nl)}</p><div class="list">${t.ports.map(p => { const x = p.words.filter(w => w.extra).length; return `<button class="card ${pdone(p) ? 'done' : ''} ${p === nx ? 'next' : ''}" data-go="${ph(p)}"><span class="n">${pdone(p) ? ic('ok') : p.part}</span><div><h3>Порция ${p.part}${x === p.words.length ? ': редкие слова' : ''}</h3><span class="mut" lang="nl">${esc(p.words.slice(0, 3).map(w => w.nl).join(', '))}…</span></div><span class="c">${known2(p.words)} / ${p.words.length}</span></button>`; }).join('')}</div><p class="mut sm" style="margin-top:14px">Галочка — вы проверили себя, и слова приходят на повторение. Справа — сколько слов уже выучено.</p>`, 'course');
}
function a2port(p) {
  const m = p.words.filter(w => !w.extra), x = p.words.filter(w => w.extra); top(`${p.topic}. ${esc(p.ru)} · ${p.part}`, 'a2-' + p.topic);
  show(`<h1>Учу</h1><p class="mut">Послушайте и повторите вслух. Проверить себя можно позже, когда будете готовы.</p>${plBtns(key(p))}${m.length ? `<ul class="list wl" style="gap:0">${m.map(wordRow).join('')}</ul>` : ''}${x.length ? `<h2>Редкие</h2><ul class="list wl" style="gap:0">${x.map(wordRow).join('')}</ul>` : ''}<div class="act"><button class="btn" data-go="${ph(p)}-t">Проверить себя</button></div>`, 'course');
}
function a2check(p) {
  top('Проверить себя', ph(p)); const W = p.words, ok = { art: w => w.art, verbs: w => w.pos === 'verb', plural: w => w.pl };
  show(`<h1>Проверить себя</h1><p class="mut">${p.topic}. ${esc(p.ru)}, порция ${p.part}. После первой проверки эти слова начнут приходить на повторение.</p><div class="list">${[['mix', 'ok', 'Быстрая проверка', 'все слова порции, значение и слух'], ...DR.filter(d => d[0] !== 'num')].filter(d => (VO.ok || !['dict', 'say'].includes(d[0])) && (!ok[d[0]] || W.filter(ok[d[0]]).length > 2)).map(([k, i, t, u]) => `<button class="card ${k === 'mix' ? 'next' : ''}" data-a="a2t" data-v="${key(p)}.${k}"><span class="n">${ic(i)}</span><div><h3>${t}</h3><span class="mut">${k === 'verbs' ? 'формы в четырёх временах' : u}</span></div></button>`).join('')}</div>`, 'course');
}
function a2run(v) {
  const [a, b, k] = v.split('.'), p = G.day(+a, +b), W = p.words, name = k === 'mix' ? 'Быстрая проверка' : DR.find(d => d[0] === k)[2];
  const T = k === 'mix' ? G.shuf(W).map((w, j) => j % 3 === 2 ? (VO.ok ? G.listen(w) : G.chooseNl(w)) : j % 3 ? G.chooseNl(w) : G.chooseRu(w)) : G.drill(k, [p], W, Math.min(15, Math.max(10, W.length)), { tenses: ['p', 'i', 'f', 'z'] });
  T.forEach(t => t.hold = 1); start(T, { t: 'a2', k: key(p), title: name, back: ph(p) + '-t', again: { a2: v }, say: k === 'say' });
}
function a2gram(d, n) {
  const g = d.g; top('Грамматика', 'a2'); show(gramH(g, '') + `<div class="act"><button class="btn" data-a="a2g" data-v="${n}">${d.x.length} заданий</button></div>`, 'course');
}
/* ---- прослушивание списка: экран не гаснет, можно остановить и продолжить ---- */
let PL = null, wl = null, plSlow = false;
const plBtns = k => `<div class="pls" data-pl="${k}"><button class="btn sec" data-a="pl" data-v="w">${ic('vol')}<span>Слова</span></button><button class="btn sec" data-a="pl" data-v="x">${ic('vol')}<span>Слова с примерами</span></button><button class="ib" data-a="pls" aria-label="Очень медленно" aria-pressed="${plSlow}">${SLOW}</button></div><button class="chip" id="plr" data-a="plr" hidden>Начать сначала</button>`;
async function awake(on) { try { if (on && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => wl = null); if (!PL || !PL.on) awake(0); } else if (!on && wl) { const x = wl; wl = null; await x.release(); } } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && PL && PL.on) awake(1); });
const PLT = { w: 'Слова', x: 'Слова с примерами' };
function plUI() { const on = PL && PL.on; document.querySelectorAll('[data-a=pl]').forEach(b => { const me = PL && PL.m === b.dataset.v; b.querySelector('span').textContent = me && on ? 'Остановить' : me && PL.i ? 'Продолжить' : PLT[b.dataset.v]; b.classList.toggle('on', !!(me && on)); }); const r = $('#plr'); if (r) r.hidden = !(PL && !on && PL.i); }
function stopPl() { if (PL) { PL = null; awake(0); } }
async function playList(k, m) {
  if (PL && PL.on && PL.m === m) { PL.on = 0; VO.stop(); awake(0); return plUI(); }
  if (!PL || PL.m !== m || PL.k !== k) PL = { k, m, i: 0 }; const me = PL; me.on = 1; plUI(); awake(1);
  const W = byKey(k).words.filter(w => isA(byKey(k)) || !w.extra), it = W.flatMap((w, j) => { const row = () => document.querySelector(`[data-row="${CSS.escape(w.id)}"]`), at = n => () => { const r = row(); if (r && n) xopen(r, 1); return r && r.querySelector(`[data-x="${n}"]`); }; return [{ t: G.label(w), el: row, j }, ...(m === 'w' ? w.exs.slice(0, 1) : w.exs).map((e, n) => ({ t: e.nl, el: at(n), j }))]; });
  const r = await VO.all(it.slice(it.findIndex(x => x.j === me.i)), () => plSlow, m === 'x' ? 'say' : 700, x => me.i = x.j);
  if (PL !== me || !me.on) return; me.on = 0; if (r === 'end') me.i = 0; awake(0); plUI();
}
const TESTS = { A: 'Контрольная А: Les 1–5', B: 'Контрольная Б: Les 6–10' };
const tline = id => { const t = S().test[id]; return t ? `лучший результат ${t.b}%` : 'ещё не сдавали'; };
const tcard = (id, name, n) => `<button class="card ${S().test[id] && S().test[id].b >= 80 ? 'done' : ''}" data-a="test" data-v="${id}"><span class="n">${ic('ok')}</span><div><h3>${name}</h3><span class="mut">${n} заданий, ${tline(id)}</span></div></button>`;
const lesTests = n => tcard('L' + n, 'Тест урока', 20) + (n === 5 ? tcard('A', TESTS.A, 40) : n === 10 ? tcard('B', TESTS.B, 40) : '');
function lesson(n) {
  const l = C.lessons.find(x => x.n === n), cd = curDay(); top('Les ' + n, 'lessons');
  show(`<h1>${esc(l.ru)}</h1><p class="mut">Goed zo! 1, Les ${n}, со стр. ${l.page}</p><div class="list">${l.days.map(d => { const s = ST.steps(key(d)); return `<button class="card ${s === 6 ? 'done' : ''} ${d === cd ? 'next' : ''}" data-go="day-${n}-${d.n}"><span class="n">${s === 6 ? ic('ok') : d.n}</span><div><h3>${esc(d.ru)}</h3><span class="mut">${esc(d.g.ru)}</span></div><span class="c">${s} / 6</span></button>`; }).join('')}${lesTests(n)}</div><h2>Слова урока</h2><button class="btn sec" data-a="lwords" data-v="${n}">Открыть ${l.words.length} ${plur(l.words.length, 'слово', 'слова', 'слов')} в словаре</button>${dlBtn(String(n))}`, 'lessons'); dlState(String(n));
}
function dayPage(d) {
  const k = key(d), nx = nextStep(d); top(isW(d) ? `Занятие ${d.n}` : dname(d), homeOf(d));
  const sub = i => i === 0 ? 'слова, которые пора вспомнить' : i === 1 ? `${d.words.filter(w => !w.extra).length} слов и проверка` : i === 2 ? esc(d.g.ru) : i === 3 ? esc(d.d.title) : i === 4 ? 'слова и правило вместе' : '4 вопроса и короткий текст';
  show(`<h1>${esc(d.ru)}</h1><p class="mut" lang="nl">${esc(d.nl)}</p><div class="list">${STEP.map((s, i) => `<button class="card ${ST.step(k, i) ? 'done' : ''} ${i === nx ? 'next' : ''}" data-go="${stepH(d, i)}"><span class="n">${ic(ST.step(k, i) ? 'ok' : SI[i])}</span><div><h3>${s}</h3><span class="mut">${sub(i)}</span></div></button>`).join('')}${d.n === 5 && !isW(d) ? lesTests(d.les) : ''}</div>${notes(d)}${isW(d) ? DISC : ''}`, isW(d) ? 'course' : 'lessons');
}
function afterStep(d, i) { const n = nextStep(d); return n < 0 ? 'day-' + d.les + '-' + d.n : i < 5 && !ST.step(key(d), i + 1) ? stepH(d, i + 1) : stepH(d, n); }

/* ---- шаги занятия ---- */
function stepPage(d, i) {
  const k = key(d), back = `day-${d.les}-${d.n}`; if (isW(d)) { if (S().wcur !== k) { S().wcur = k; ST.save(); } } else if (S().cur !== k) { S().cur = k; ST.save(); }
  top(`${isW(d) ? d.n : d.les + '.' + d.n} · ${STEP[i] || ''}`, back); const goBtn = (t, a = 'series') => `<div class="act"><button class="btn" data-a="${a}" data-v="${k}.${i}">${t}</button></div>`;
  if (i === 0) {
    const n = ST.due().filter(x => C.byId[x]).length;
    return show(n ? `<h1>${n} ${plur(n, 'слово', 'слова', 'слов')} на сегодня</h1><p>Слова возвращаются через 1, 3, 7, 14 и 30 дней. Если ошиблись, слово придёт снова завтра.</p>${n > 20 ? '<p class="mut">За один раз повторяем до 20 слов.</p>' : ''}${goBtn('Повторить')}<button class="btn ln" data-a="pass" data-v="${k}.${i}">Пропустить сегодня</button>` : `<h1>Повторять пока нечего</h1><p>${Object.keys(S().w).length ? 'Все слова на сегодня повторены.' : 'Выучите первые слова, и завтра они появятся здесь.'}</p>${goBtn('Дальше: новые слова', 'pass')}`, 'lessons');
  }
  if (i === 1) {
    const m = d.words.filter(w => !w.extra), x = d.words.filter(w => w.extra);
    return show(`<h1>Новые слова</h1><p class="mut">Послушайте и повторите вслух. Любое слово можно нажать. Проверить себя можно позже, например вечером.</p>${plBtns(k)}<ul class="list wl" style="gap:0">${m.map(wordRow).join('')}</ul>${d.k.length ? `<h2>Фразы занятия</h2>${d.k.map(line).join('')}${notes(d)}` : ''}${goBtn('Проверить себя')}${x.length ? `<h2>Дополнительно</h2><p class="mut sm">Редкие или необязательные слова. В проверку они не входят.</p><ul class="list wl" style="gap:0">${x.map(wordRow).join('')}</ul>` : ''}`, 'lessons');
  }
  if (i === 2) {
    const L = C.lessons.find(l => l.n === d.les);
    return show(gramH(d.g, L ? ` · Goed zo! 1, Les ${d.les}, со стр. ${L.page}` : '') + goBtn('10 заданий'), 'lessons');
  }
  if (i === 3) {
    const o = S().set.dl || {}; const sp = [...new Set(d.d.lines.map(l => l.who))], mono = sp.length < 2;
    return show(`<h1>${esc(d.d.title)}</h1><p>${esc(d.d.intro)}</p><div class="row"><button class="btn sec" data-a="playd" data-v="${k}">${ic('vol')}Прослушать всё</button><button class="ib" data-a="playd" data-v="${k}" data-slow="1" aria-label="Прослушать всё медленно">${SLOW}</button></div><div class="chips"><button class="chip" data-a="hide" data-v="tx" aria-pressed="${!!o.tx}">Скрыть текст</button><button class="chip" data-a="hide" data-v="ru" aria-pressed="${!!o.ru}">Скрыть перевод</button></div><div id="dlg" class="${o.tx ? 'hidetx' : ''} ${o.ru ? 'hideru' : ''}">${d.d.lines.map((l, j) => `<div class="line" data-l="${j}">${mono ? '' : `<span class="who">${esc(l.who)}</span>`}<p class="t">${nl(l.nl)}</p><p class="ru">${esc(l.ru)}</p>${spk(l.nl, 0, sp.indexOf(l.who) % 2)}</div>`).join('')}</div>${goBtn('Вопросы и диктант')}`, 'lessons');
  }
  if (i === 4) return show(`<h1>Тренировка</h1><p>Слова занятия и правило «${esc(d.g.ru)}» в одной серии: выбор, артикли, пропуски, написание, порядок слов.</p>${goBtn('Начать')}`, 'lessons');
  speakPage(d, i);
}
const gramH = (g, src) => { const h = g.t[0] || []; return `<div class="gt"><h1>${esc(g.ru)}</h1><p class="mut"><span lang="nl">${esc(g.nl)}</span>${src}</p>${g.text.map(t => `<p>${md(t)}</p>`).join('')}${h.length ? `<div class="scroll"><table><tr>${h.map(c => `<th>${tcell(c)}</th>`).join('')}</tr>${g.t.slice(1).map(r => `<tr>${r.map(c => `<td>${tcell(c)}</td>`).join('')}</tr>`).join('')}</table></div>` : ''}<h2>Примеры</h2>${g.e.map(e => `<div class="line"><p>${nl(e.nl)}</p><p class="ru">${esc(e.ru)}</p>${spk(e.nl)}</div>`).join('')}<div class="err"><h3>Частая ошибка</h3>${g.f.map(t => `<p>${md(t)}</p>`).join('')}</div></div>`; };
const tcell = c => !c ? '' : cyr(c) ? md(c) : /[a-z]/i.test(c) ? nl(c.replace(/_/g, '')) : esc(c);
function speakPage(d, i) {
  const k = key(d);
  show(`<h1>Речь</h1><p class="mut">Послушайте вопрос, ответьте вслух о себе, потом сравните с образцом.</p>${d.p.map((p, j) => `<div class="line" style="grid-template-columns:1fr auto"><p>${nl(p.q.nl)}</p><p class="ru">${esc(p.q.ru)}</p>${spk(p.q.nl)}</div><div class="row wrap" style="padding:6px 0 0">${VO.canRec ? `<button class="ib recb" data-a="rec" aria-label="Записать свой ответ">${ic('mic')}</button><button class="ib" data-a="recplay" aria-label="Послушать мою запись">${ic('play')}</button>` : ''}<button class="chip" data-a="samp" data-v="${j}">Показать образец</button></div><div id="sm${j}" hidden style="padding-top:8px"><div class="line"><p>${nl(p.a.nl)}</p><p class="ru">${esc(p.a.ru)}</p>${spk(p.a.nl)}</div></div>`).join('')}
  <h2>Письмо</h2><p>${esc(d.s.ru)}</p><textarea id="txt" data-k="${k}" lang="nl" autocapitalize="sentences" spellcheck="false" aria-label="Ваш текст" placeholder="Пишите по-нидерландски">${esc(S().txt[k] || '')}</textarea><div class="sp"></div><button class="btn sec" data-a="wsamp">Сравнить с образцом</button><div id="ws" hidden><div class="line" style="margin-top:10px"><p>${nl(d.s.nl)}</p><p class="ru">${esc(d.s.tr)}</p>${spk(d.s.nl)}</div><h2>Проверьте в своём тексте</h2><ul class="ol"><li>В каждом предложении есть подлежащее и глагол.</li><li>Глагол стоит на втором месте, форма подходит к лицу.</li><li>Перед предметами есть de, het или een.</li><li>Предложение начинается с большой буквы и кончается точкой.</li></ul></div><div class="act"><button class="btn" data-a="pass" data-v="${k}.${i}">Готово</button></div>`, 'lessons');
}
function series(d, i) {
  const k = key(d), m = d.words.filter(w => !w.extra), ctx = { t: 'step', k, i, title: STEP[i], back: stepH(d, i) }; let T = [];
  if (i === 0) return startDue(ctx);
  if (i === 1) { const s = G.shuf(m); T = s.map((w, j) => j % 3 === 2 ? (VO.ok ? G.listen(w) : G.chooseNl(w)) : j % 3 ? G.chooseNl(w) : G.chooseRu(w)); if (d.k.length) T.push(...G.shuf(d.k).slice(0, 5).map((l, j) => G.phrase(d, l, j % 2))); }
  if (i === 2) T = d.x.map(G.fromX);
  if (i === 3) { T = d.v.map(G.fromX); T.forEach(t => { t.skill = 'l'; t.title = 'Ответьте по диалогу'; }); d.d.lines.filter(l => l.star).slice(0, 3).forEach(l => { const s = { ...l, les: d.les, dag: d.n }; T.push(VO.ok ? G.dict(s) : { ...G.fromX({ k: 'o', id: '', a: [l.nl], q: l.ru, why: l.nl + ' — ' + l.ru, les: d.les, dag: d.n }), key: null, say: l.nl }); }); }
  if (i === 4) T = G.training(d, m, VO.ok);
  start(T, ctx);
}
function runTest(id) {
  const L = id[0] === 'L' ? [+id.slice(1)] : id === 'A' ? [1, 2, 3, 4, 5] : [6, 7, 8, 9, 10], ds = C.days.filter(d => L.includes(d.les)), ws = C.words.filter(w => L.includes(w.les) && !w.extra), n = id[0] === 'L' ? 20 : 40;
  start(G.test(ds, ws, n, VO.ok), { t: 'test', id, title: id[0] === 'L' ? 'Тест Les ' + L[0] : TESTS[id], back: 'les-' + L[L.length - 1] });
}

/* ---- серия заданий ---- */
let R = null, order = [];
function start(tasks, ctx) { if (!tasks.length) return toast('Здесь пока не из чего составить задания. Выберите ещё один урок.'); R = { tasks, q: tasks.map((_, i) => i), first: {}, ctx, n: tasks.length }; saveRun(); ST.touch(); if (here() === 'run') render(); else go('run'); }
const saveRun = () => ST.run(R && { ...R, fb: null });
function runPage() {
  if (!R) R = ST.run(); if (!R || !R.tasks) { R = null; return course(); }
  if (!R.q.length) return result(); R.fb = null; order = [];
  const t = R.tasks[R.q[0]], done = R.n - new Set(R.q).size;
  $('#top').innerHTML = `<button class="ib" data-a="quit" aria-label="Закончить серию">${ic('x')}</button><div class="bar" role="progressbar" aria-valuenow="${done}" aria-valuemax="${R.n}" aria-label="Пройдено"><i style="width:${done / R.n * 100}%"></i></div><span class="mut sm" style="padding-right:8px">${done + 1 > R.n ? R.n : done + 1} / ${R.n}</span>`;
  const m = $('#main'); m.innerHTML = `<section class="task">${taskH(t)}</section>`; scrollTo(0, 0);
  if (!VO.ok) ; else if (t.audio) setTimeout(() => VO.say(t.audio), 250); else if (t.autosay && t.say) setTimeout(() => VO.say(t.say), 200); else if (t.type === 'say' || t.type === 'card' && t.dir === 'nr') setTimeout(() => VO.say(t.say), 200);
  const inp = $('#ans'); if (inp) inp.focus({ preventScroll: true });
}
function taskH(t) {
  const gap = /___/.test(t.q || ''), nq = t.q && !cyr(t.q) && !gap && t.type !== 'order';
  const head = `<p class="tt">${esc(t.title || '')}</p>${t.audio ? `<div class="ear"><button data-say="${esc(t.audio)}" aria-label="Прослушать">${ic('vol')}</button><button data-say="${esc(t.audio)}" data-slow="1" aria-label="Прослушать медленно">${SLOW}</button></div>` : ''}${t.q && !['card', 'say'].includes(t.type) ? `<div class="row" style="align-items:flex-start"><p class="q" style="flex:1">${qfmt(t.q)}</p>${nq ? spk(t.q.replace(/_/g, '')) : ''}</div>` : ''}${t.sub && t.type !== 'say' ? `<p class="sub">${esc(t.sub)}</p>` : ''}`;
  if (t.type === 'choice') return head + `<div class="opts ${t.art ? 'art' : ''}">${t.opts.map((o, i) => `<button class="opt ${/^de$/i.test(o) ? 'ade' : /^het$/i.test(o) ? 'ahet' : ''}" data-a="opt" data-v="${i}"><span${cyr(o) ? '' : ' lang="nl"'}>${optH(o)}</span></button>`).join('')}</div><div id="fb"></div>`;
  if (t.type === 'type') return head + `<div class="sp"></div><input type="text" id="ans" ${t.numeric ? 'inputmode="numeric"' : 'lang="nl"'} autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Ваш ответ" placeholder="${t.numeric ? 'Цифрами' : 'Ваш ответ'}">${t.hint || t.soft && t.ans[0].includes(' ') ? `<div id="hint"><button class="chip" data-a="hint" style="margin-top:10px">Подсказка</button></div>` : ''}<div class="act" id="act"><button class="btn" data-a="chk">Проверить</button><button class="btn ln" data-a="dunno">Не знаю</button></div><div id="fb"></div>`;
  if (t.type === 'order') return head + `<div class="tiles out" id="out"></div><div class="tiles" id="pool">${t.toks.map((x, i) => `<button class="tile" lang="nl" data-a="tile" data-v="${i}">${esc(x)}</button>`).join('')}</div><div class="act" id="act"><button class="btn" data-a="chk" disabled id="chk">Проверить</button><button class="btn ln" data-a="dunno">Не знаю</button></div><div id="fb"></div>`;
  if (t.type === 'card') { const w = C.byId[t.q]; return `<p class="tt">Вспомните перевод и нажмите на карточку</p><button class="flash" data-a="flip" aria-live="polite"><b ${t.dir === 'nr' ? 'lang="nl"' : ''}>${t.dir === 'nr' ? lab(w) : esc(w.ru)}</b></button><div class="act" id="act"></div>`; }
  return `<p class="tt">Послушайте и повторите вслух</p><p class="q">${nl(t.q)}</p><p class="sub">${esc(t.sub)}</p><div class="ear"><button data-say="${esc(t.say)}" aria-label="Прослушать">${ic('vol')}</button><button data-say="${esc(t.say)}" data-slow="1" aria-label="Прослушать медленно">${SLOW}</button></div>${VO.canRec ? `<div class="row" id="recrow"><button class="btn ln" data-a="rec">${ic('mic')}Записать себя</button><button class="btn ln" data-a="recplay">${ic('play')}Моя запись</button></div>` : ''}<div class="act"><button class="btn" data-a="said">Дальше</button></div>`;
}
const optH = o => { const m = o.match(/^(de|het) (.+)$/); return m ? `<span class="${m[1]}">${m[1]}</span> ${esc(m[2])}` : esc(o); };
const full = G.full;
function answer(val, el) {
  const t = R.tasks[R.q[0]]; if (R.fb) return; let c;
  if (t.type === 'choice') c = { r: t.ans.includes(val) ? 'ok' : 'no', a: t.ans[0] };
  else if (val == null) c = { r: 'no', a: t.ans[0], skip: 1 };
  else if (t.exact) c = { r: t.ans.includes(val.replace(/[ .]/g, '')) ? 'ok' : 'no', a: t.ans[0] };
  else { c = AN.check(val, t.ans, G.known); if (c.r !== 'ok' && t.syn && t.syn.some(x => AN.norm(x) === AN.norm(val))) c = { r: 'ok', a: t.ans[0], syn: 1 }; }
  const id = R.q[0], fst = !(id in R.first); if (fst) { R.first[id] = c.r; ST.mark(t, c.r); } ST.touch();
  R.fb = c; R.last = { id, fst, val }; if (R.ctx.t === 'test') { R.given = R.given || {}; R.given[id] = val == null ? '—' : val; return next(); }
  if (t.type === 'choice') document.querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; if (t.ans.includes(t.opts[i])) { b.classList.add('good'); b.insertAdjacentHTML('beforeend', ic('ok')); } else if (b === el) { b.classList.add('badd'); b.insertAdjacentHTML('beforeend', ic('x')); } });
  const a = $('#act'); if (a) a.remove(); const h = $('#hint'); if (h) h.remove(); const inp = $('#ans'); if (inp) { inp.disabled = true; inp.blur(); }
  document.querySelectorAll('.tile').forEach(b => b.disabled = true);
  const f = full(t), T = { ok: ['ok', c.syn ? 'Тоже верно' : 'Верно'], typo: ['pen', 'Почти: одна буква'], no: ['x', c.skip ? 'Правильный ответ' : 'Неверно'] }[c.r];
  const showA = c.r !== 'ok' && t.type !== 'choice' || c.alt || c.syn;
  $('#fb').outerHTML = `<div class="fb ${c.r}" id="fb" role="status"><div class="row"><h3 style="flex:1">${ic(T[0])}${T[1]}</h3>${f ? spk(f) + spk(f, 1) : ''}</div>${showA ? `<p class="ans" lang="nl">${c.alt ? 'Так тоже можно. В образце: ' : c.syn ? 'Здесь учим: ' : ''}${esc(c.a || t.ans[0])}</p>` : ''}${t.why && (c.r !== 'ok') ? `<p>${esc(t.why)}</p>` : c.r === 'ok' && t.dict ? `<p>${esc(t.sub2)}</p>` : ''}${c.r === 'typo' ? '<p>Слово вы знаете, проверьте написание. Задание вернётся в конце.</p>' : ''}<div style="display:grid;gap:8px"><button class="btn" data-a="next">Дальше</button>${t.soft && c.r !== 'ok' && !c.skip ? '<button class="btn ln" data-a="mine">Мой ответ тоже верный</button>' : ''}</div></div>`;
  if (f && VO.ok) VO.say(f); const b = $('#fb [data-a=next]'); b.focus({ preventScroll: true }); $('#fb').scrollIntoView({ block: 'end', behavior: 'smooth' });
}
function next(force) {
  const id = R.q.shift(); if (!force && R.fb && R.fb.r !== 'ok' && R.ctx.t !== 'test') R.q.push(id); R.fb = null; saveRun(); VO.stop(); runPage();
}
function result() {
  const ok = Object.values(R.first).filter(x => x === 'ok').length, n = R.n, c = R.ctx, typ = Object.values(R.first).filter(x => x === 'typo').length, bad = R.tasks.map((t, i) => [t, i]).filter(([t, i]) => R.first[i] && R.first[i] !== 'ok'); let head = '', btn = '';
  if (!R.saved) {
    R.saved = 1;
    if (c.t === 'step') { if (c.i === 1) byKey(c.k).words.filter(w => !w.extra).forEach(w => ST.learn(w.id)); ST.stepOn(c.k, c.i); }
    if (c.t === 'a2') byKey(c.k).words.forEach(w => ST.learn(w.id));
    if (c.t === 'a2g') { S().a2g = { ...S().a2g, [c.n]: 1 }; ST.save(); }
    if (c.t === 'test') { const p = Math.round(ok / n * 100), o = S().test[c.id]; S().test[c.id] = { b: Math.max(p, o ? o.b : 0), l: p, d: ST.today() }; ST.save(); }
    saveRun();
  }
  if (c.t === 'test') { const p = Math.round(ok / n * 100); head = `<p class="score">${p}%</p><h1 style="margin-top:0">${p >= 80 ? 'Тест сдан' : 'Стоит повторить'}</h1><p class="mut">Верно ${ok} из ${n}. Хороший результат — от 80%.</p>`; btn = `<button class="btn" data-a="fin" data-v="${c.back}">Готово</button><button class="btn ln" data-a="test" data-v="${c.id}">Пройти ещё раз</button>`; }
  else {
    head = c.say ? `<h1>Готово</h1><p class="mut">Фраз повторили: ${n}.</p>` : `<p class="score">${ok} / ${n}</p><h1 style="margin-top:0">с первого раза</h1>${typ ? `<p class="mut">Из остальных ${typ} — только опечатка.</p>` : ''}`;
    if (c.t === 'step') { const d = byKey(c.k), nx = afterStep(d, c.i), all = nextStep(d) < 0; btn = `<button class="btn" data-a="fin" data-v="${nx}">${all ? 'Занятие пройдено' : 'Дальше: ' + STEP[+nx.split('-')[3] - 1].toLowerCase()}</button><button class="btn ln" data-a="fin" data-v="course">На главную</button>`; }
    else btn = `${c.again ? `<button class="btn" data-a="again">${c.again.a2 ? 'Ещё раз' : 'Ещё 10 заданий'}</button>` : ''}<button class="btn ${c.again ? 'ln' : ''}" data-a="fin" data-v="${c.back}">Готово</button>`;
  }
  $('#top').innerHTML = `<b>${esc(c.title || '')}</b>`;
  $('#main').innerHTML = `<section class="task">${head}${bad.length ? `<h2>Обратите внимание</h2>${bad.map(([t, i]) => { const f = full(t), q = t.type === 'card' ? '' : (t.q || (t.audio ? 'На слух' : '')); return `<div class="rv row"><div style="flex:1">${q ? `<p class="mut sm">${qfmt(q)}</p>` : ''}${R.given && R.given[i] ? `<p class="sm">Ваш ответ: ${esc(R.given[i])}</p>` : ''}<p><b lang="nl">${esc(t.type === 'card' ? G.label(C.byId[t.q]) : t.ans[0])}</b></p><p class="sm">${esc(t.why || '')}</p></div>${f ? spk(f) : ''}</div>`; }).join('')}` : ''}<div class="act">${btn}</div></section>`; scrollTo(0, 0);
}

/* ---- Фразы под рукой, репетиция, письма ---- */
let HU = null; const TOOLS = [['frazy', 'talk', 'Фразы под рукой', 'крупный текст и звук для встречи'], ['rep', 'mic', 'Репетиция разговора', '6 разговоров с выбором ответа'], ['brief', 'mail', 'Письма', '6 образцов, которые можно скопировать']];
const FZ = { t: 0, q: '' }, fav = () => S().fav || [];
function frazy() {
  top('Фразы под рукой', 'course');
  show(`<div class="sos">${HU.sos.map((x, i) => `<button data-a="big" data-v="${i}">${esc(x.t)}</button>`).join('')}</div><input type="search" id="fq" placeholder="Поиск: боль или pijn" aria-label="Поиск фразы" value="${esc(FZ.q)}" autocomplete="off" autocapitalize="none"><div class="chips scroll">${['Избранное', ...HU.tab.map(t => t.t)].map((t, i) => `<button class="chip" data-a="ft" data-v="${i - 1}" aria-pressed="${FZ.t === i - 1}">${i ? esc(t) : ic('star') + '<span class="vh">' + t + '</span>'}</button>`).join('')}</div><div id="fr"></div>${DISC}`, 'course'); flist();
}
function flist() {
  const box = $('#fr'); if (!box) return; const n = s => AN.bare(s.toLowerCase().replace(/ё/g, 'е')), q = n(FZ.q.trim()), all = HU.tab.flatMap(t => t.l), f = fav();
  const a = q ? all.filter((x, i) => (n(x.nl).includes(q) || n(x.ru).includes(q)) && all.findIndex(y => y.nl === x.nl) === i) : FZ.t < 0 ? all.filter(x => f.includes(x.nl)) : HU.tab[FZ.t].l;
  box.innerHTML = a.map(x => `<div class="fz"><button class="tx" data-a="big" data-v="${esc(x.nl)}"><b lang="nl">${esc(x.nl)}</b><span>${esc(x.ru)}</span></button><button class="ib st ${f.includes(x.nl) ? 'on' : ''}" data-a="fav" data-v="${esc(x.nl)}" aria-label="В избранное" aria-pressed="${f.includes(x.nl)}">${ic('star')}</button>${spk(x.nl)}</div>`).join('') || `<p style="padding:20px 0">${q ? 'Ничего не нашлось. Попробуйте одно слово.' : 'Пока пусто. Нажмите на звёздочку рядом с фразой, и она появится здесь.'}</p>`;
}
function rep() {
  top('Репетиция разговора', 'werk');
  show(`<h1>Репетиция разговора</h1><p class="mut">Собеседник говорит, вы выбираете ответ или говорите сами. Все разговоры вымышленные.</p><div class="list">${HU.rep.map((r, i) => `<button class="card ${(S().rep || {})[i] ? 'done' : ''}" data-go="rep-${i + 1}"><span class="n">${(S().rep || {})[i] ? ic('ok') : i + 1}</span><div><h3>${esc(r.t)}</h3><span class="mut">${esc(r.intro)}</span></div></button>`).join('')}</div>${DISC}`, 'course');
}
let RP = null;
function repPage(n, keep) {
  const r = HU.rep[n]; if (!keep || !RP || RP.n !== n) RP = { n, i: 0, ok: 0, my: 0, pick: null, open: 0, ord: null }; top(esc(r.t), 'rep'); if (!RP.my) VO.clearRec();
  if (RP.i >= r.turns.length) {
    S().rep = { ...S().rep, [n]: 1 }; ST.save();
    return show(`<h1>Разговор окончен</h1><p>${RP.ok === r.turns.length ? 'Все ответы удачные.' : `Удачных ответов: ${RP.ok} из ${r.turns.length}. Ниже — разговор целиком с лучшими ответами.`}</p>${r.note ? `<div class="info"><h3>Полезно знать</h3><p>${md(r.note)}</p></div>` : ''}<button class="btn sec" data-a="rall">${ic('vol')}Прослушать разговор</button><div>${r.turns.map((t, i) => { const b = t.o.find(x => x.ok); return `<div class="line" data-l="${i * 2}"><span class="who">${esc(r.who)}</span><p>${nl(t.nl)}</p><p class="ru">${esc(t.ru)}</p>${spk(t.nl, 0, 1)}</div><div class="line" data-l="${i * 2 + 1}"><span class="who">Ik</span><p>${nl(b.nl)}</p><p class="ru">${esc(b.ru)}</p>${spk(b.nl)}</div>`; }).join('')}</div><div class="act"><button class="btn" data-a="ragain">Ещё раз</button><button class="btn ln" data-go="rep">К списку разговоров</button></div>${DISC}`, 'course');
  }
  const t = r.turns[RP.i], b = t.o.find(x => x.ok); RP.ord = RP.ord || G.shuf([0, 1, 2]); const pk = RP.pick == null ? null : t.o[RP.pick], done = pk || RP.my === 2;
  show(`<p class="mut">${RP.i ? '' : esc(r.intro) + ' '}Реплика ${RP.i + 1} из ${r.turns.length}</p><div class="says"><span class="who">${esc(r.who)}</span><div class="ear"><button data-say="${esc(t.nl)}" data-sec="1" aria-label="Прослушать">${ic('vol')}</button><button data-say="${esc(t.nl)}" data-slow="1" data-sec="1" aria-label="Прослушать медленно">${SLOW}</button></div>${RP.open || done ? `<p class="q">${nl(t.nl)}</p><p class="sub">${esc(t.ru)}</p>` : '<button class="chip" data-a="ropen">Показать текст</button>'}</div>
  ${done ? `<div class="fb ${!pk || pk.ok ? 'ok' : 'no'}" role="status">${pk ? `<h3>${ic(pk.ok ? 'ok' : 'x')}${pk.ok ? 'Хороший ответ' : 'Можно лучше'}</h3><p><b lang="nl">${esc(pk.nl)}</b><br>${esc(pk.ru)}</p><p>${esc(pk.why)}</p>` : `<h3>Сравните с образцом</h3>`}${pk && pk.ok ? '' : `<p style="margin-top:10px">${pk ? 'Лучше так:' : 'Образец:'}</p><p><b lang="nl">${esc(b.nl)}</b><br>${esc(b.ru)}</p><p>${esc(b.why)}</p>`}<div class="row wrap">${spk(b.nl)}${spk(b.nl, 1)}${VO.canRec ? `<button class="ib recb" data-a="rec" aria-label="Записать себя">${ic('mic')}</button><button class="ib" data-a="recplay" aria-label="Послушать мою запись">${ic('play')}</button>` : ''}</div><button class="btn" data-a="rnext">Дальше</button></div>`
    : RP.my ? `<h2>Скажите свой ответ вслух</h2>${VO.canRec ? `<div class="row" id="recrow"><button class="btn ln" data-a="rec">${ic('mic')}Записать себя</button><button class="btn ln" data-a="recplay">${ic('play')}Моя запись</button></div><div class="sp"></div>` : ''}<button class="btn" data-a="rsee">Сравнить с образцом</button><div class="sp"></div><button class="btn ln" data-a="rmy" data-v="0">Выбрать из трёх</button>`
    : `<h2>Ваш ответ</h2><div class="opts">${RP.ord.map(k => `<button class="opt" data-a="rpick" data-v="${k}"><span><span lang="nl">${esc(t.o[k].nl)}</span><small>${esc(t.o[k].ru)}</small></span></button>`).join('')}</div><div class="sp"></div><button class="btn ln" data-a="rmy" data-v="1">${ic('mic')}Скажу сам</button>`}`, 'course');
  if (!done && !RP.said && VO.ok) { RP.said = 1; const at = here(); setTimeout(() => here() === at && VO.say(t.nl, 0, 1), 250); }
  if (done) { const f = $('#main .fb'); f.scrollIntoView({ block: 'end', behavior: 'smooth' }); $('[data-a=rnext]').focus({ preventScroll: true }); if (VO.ok) VO.say(b.nl); }
}
function brief() {
  top('Письма', 'werk');
  show(`<h1>Письма</h1><p class="mut">Заполните пропуски и скопируйте письмо. То, что вы впишете, не сохраняется и никуда не отправляется.</p><div class="list">${HU.brief.map((r, i) => `<button class="card" data-go="brief-${i + 1}"><span class="n">${ic('mail')}</span><div><h3>${esc(r.t)}</h3><span class="mut">${esc(r.intro)}</span></div></button>`).join('')}</div>${DISC}`, 'course');
}
let BR = { n: -1, v: [] };
function briefPage(n) {
  const b = HU.brief[n]; BR = { n, v: b.f.map(() => '') }; top(esc(b.t), 'brief');
  show(`<h1>${esc(b.t)}</h1><p class="mut">${esc(b.intro)}</p>${b.f.map((f, i) => `<label class="fl">${esc(f.t)}<input type="text" class="bf" data-i="${i}" lang="nl" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${esc(f.ex)}"></label>`).join('')}<p class="mut sm">Пишите по-нидерландски, как в примере. Ничего не сохраняется: закроете страницу — текст исчезнет.</p><h2>Письмо</h2><p class="mut">Тема: <b lang="nl">${esc(b.subj)}</b></p><div class="letter" lang="nl" id="bt"></div><div class="sp"></div><button class="btn" data-a="bcopy">${ic('copy')}Скопировать</button><p class="mut sm" style="margin-top:10px">Имя допишите сами в конце письма.</p><button class="btn sec" data-a="bplay">${ic('vol')}Прослушать образец</button><h2>Перевод</h2><div class="letter tr" id="br"></div>${DISC}`, 'course'); bfill();
}
const btext = () => HU.brief[BR.n].l.map(l => l.p.map(x => typeof x === 'number' ? BR.v[x].trim() || '…' : x).join('')).join('\n');
function bfill() {
  const b = HU.brief[BR.n];
  $('#bt').innerHTML = b.l.map(l => `<p>${l.p.map(x => typeof x === 'number' ? `<mark${BR.v[x].trim() ? '' : ' class="e"'}>${esc(BR.v[x].trim() || b.f[x].ex)}</mark>` : esc(x)).join('')}</p>`).join('');
  $('#br').innerHTML = b.l.map(l => `<p>${esc(l.ru).replace(/\{(\d)\}/g, (m, k) => `<mark lang="nl"${BR.v[k - 1].trim() ? '' : ' class="e"'}>${esc(BR.v[k - 1].trim() || b.f[k - 1].ex)}</mark>`)}</p>`).join('');
}

/* ---- Словарь ---- */
const F = [['all', 'Все'], ['noun', 'Существительные'], ['verb', 'Глаголы'], ['adj', 'Прилагательные'], ['prep', 'С предлогом'], ['ant', 'Антонимы'], ['phr', 'Фразы'], ['learn', 'В изучении'], ['known', 'Изучено'], ['due', 'На повторение']];
const W = { les: 0, f: 'all', q: '', n: 60 };
function words() {
  top('Словарь');
  show(`<h1>Словарь</h1><input type="search" id="wq" placeholder="Поиск: huis или дом" aria-label="Поиск" value="${esc(W.q)}" autocomplete="off" autocapitalize="none"><div class="sp"></div><select id="wl" aria-label="Урок"><option value="0">Все уроки</option>${C.lessons.map(l => `<option value="${l.n}"${W.les === l.n ? ' selected' : ''}>Les ${l.n}. ${esc(l.ru)}</option>`).join('')}${C.werk ? `<option value="${C.werk.n}"${W.les === C.werk.n ? ' selected' : ''}>${esc(C.werk.ru)}</option>` : ''}${C.a2 ? `<option value="${C.a2.n}"${W.les === C.a2.n ? ' selected' : ''}>Слова A0–A2</option>` : ''}</select><div class="chips scroll">${F.map(([k, t]) => `<button class="chip" data-a="wf" data-v="${k}" aria-pressed="${W.f === k}">${t}</button>`).join('')}</div><div id="wr"></div>`, 'words'); wlist();
}
function wlist() {
  const q = AN.bare(W.q.trim().toLowerCase().replace(/ё/g, 'е')).replace(/^(de|het|een) /, ''), t = ST.today(), box = $('#wr'); if (!box) return;
  const hit = (a, b) => !q || AN.bare(a.toLowerCase()).includes(q) || AN.bare(b.toLowerCase()).includes(q);
  if (W.f === 'phr') {
    const a = C.alld.filter(d => !W.les || d.les === W.les).flatMap(d => [...d.k, ...d.d.lines.filter(l => l.star), ...d.p.flatMap(p => [p.q, p.a])]).filter(x => hit(x.nl, x.ru));
    box.innerHTML = `<p class="mut">${a.length} ${plur(a.length, 'фраза', 'фразы', 'фраз')}</p>${a.slice(0, W.n).map(x => `<div class="line"><p>${nl(x.nl)}</p><p class="ru">${esc(x.ru)}</p>${spk(x.nl)}</div>`).join('')}${more(a.length)}`; return;
  }
  let a = C.allw.filter(w => (!W.les || w.les === W.les) && (W.f === 'all' || (W.f === 'prep' ? w.prep : W.f === 'ant' ? w.ant : W.f === 'learn' ? S().w[w.id] && S().w[w.id].s < 4 : W.f === 'known' ? S().w[w.id] && S().w[w.id].s >= 4 : W.f === 'due' ? S().w[w.id] && S().w[w.id].d <= t : w.pos === W.f)) && (hit(w.nl, w.ru) || GZ.forms(w).some(f => q && AN.bare(f.toLowerCase()) === q)));
  if (q) { const sc = w => AN.bare(w.nl.toLowerCase()) === q ? 0 : w.ru.toLowerCase().split(/[;,] ?/).includes(q) ? 1 : AN.bare(w.nl.toLowerCase()).startsWith(q) ? 2 : 3; a = a.map((w, i) => [sc(w), i, w]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]); }
  box.innerHTML = a.length ? `<div class="row"><p class="mut" style="flex:1;margin:0">${a.length} ${plur(a.length, 'слово', 'слова', 'слов')}</p>${W.f === 'due' ? '<button class="chip" data-a="due">Повторить</button>' : ''}</div><ul class="list wl" style="gap:0">${a.slice(0, W.n).map(w => W.f === 'ant' ? wordRow(w).replace('</p><div class="xl"', ` <span class="mut">↔ <span lang="nl">${esc(w.ant)}</span></span></p><div class="xl"`) : wordRow(w)).join('')}</ul>${more(a.length)}` : `<p style="padding:24px 0">${W.f === 'learn' || W.f === 'known' || W.f === 'due' ? 'Пока пусто. Слова попадают сюда после шага «Новые слова».' : 'Ничего не нашлось. Проверьте написание или выберите все уроки.'}</p>`;
}
const more = n => n > W.n ? `<div class="sp"></div><button class="btn ln" data-a="more">Показать ещё</button>` : '';

/* ---- Практика ---- */
const DR = [['cards', 'card', 'Карточки', 'в обе стороны'], ['art', 'swap', 'de или het', 'артикли'], ['choice', 'list', 'Выбор ответа', 'значение слова'], ['spell', 'pen', 'Написание', 'слово по памяти'], ['trans', 'pen', 'Перевод', 'с русского'], ['gaps', 'pen', 'Пропуски', 'слово в предложении'], ['order', 'swap', 'Порядок слов', 'собрать предложение'], ['quest', 'q', 'Вопросы', 'составить и подобрать'], ['neg', 'no', 'geen и niet', 'отрицание'], ['verbs', 'rep', 'Глаголы', '4 времени, любой глагол'], ['plural', 'copy', 'Множественное число', '-en, -s и особые'], ['prep', 'dict', 'Предлоги', 'in, op, aan, bij…'], ['dict', 'ear', 'Аудирование и диктант', 'слова и фразы'], ['say', 'mic', 'Произношение', 'слушать и повторять'], ['num', 'clock', 'Числа и время', 'на слух']];
function scope() {
  const s = S().set.scope || []; let ds = s.length ? C.alld.filter(d => s.includes(d.les)) : C.alld.filter(d => ST.step(key(d), 1) || isA(d) && d.words.length && pdone(d)); if (!ds.length) ds = [C.days[0]];
  const ks = new Set(ds.map(key)); return { ds, ws: C.allw.filter(w => ks.has(w.les + '.' + w.dag) && (!w.extra || w.les === 102 || S().w[w.id])) };
}
function practice() {
  const s = S().set.scope || [], en = Object.keys(S().err).length; top('Практика');
  show(`<h1>Практика</h1><p class="mut" style="margin:0">Что тренируем?</p><div class="chips"><button class="chip" data-a="sc" data-v="0" aria-pressed="${!s.length}">Всё пройденное</button>${C.lessons.map(l => `<button class="chip" data-a="sc" data-v="${l.n}" aria-pressed="${s.includes(l.n)}">Les ${l.n}</button>`).join('')}${C.werk ? `<button class="chip" data-a="sc" data-v="${C.werk.n}" aria-pressed="${s.includes(C.werk.n)}">${esc(C.werk.ru)}</button>` : ''}${C.a2 ? `<button class="chip" data-a="sc" data-v="${C.a2.n}" aria-pressed="${s.includes(C.a2.n)}">Слова A0–A2</button>` : ''}</div>${en ? `<button class="card next" data-a="errs" style="margin:6px 0 10px"><span class="n">${ic('warn')}</span><div><h3>Работа над ошибками</h3><span class="mut">${en} ${plur(en, 'задание', 'задания', 'заданий')} ждут исправления</span></div></button>` : ''}<div class="list">${DR.filter(d => VO.ok || !['num', 'dict', 'say'].includes(d[0])).map(([k, i, t, u]) => `<button class="card" data-a="drill" data-v="${k}"><span class="n">${ic(i)}</span><div><h3>${t}</h3><span class="mut">${u}</span></div></button>`).join('')}</div>${VO.ok ? '' : '<button class="warn" data-a="voice">Аудирование, произношение и числа появятся, когда вы включите нидерландский голос. Нажмите, чтобы узнать как.</button>'}<h2>Тесты</h2><div class="list">${C.lessons.map(l => tcard('L' + l.n, 'Тест Les ' + l.n, 20)).join('')}${C.lessons.length >= 5 ? tcard('A', TESTS.A, 40) : ''}${C.lessons.length >= 10 ? tcard('B', TESTS.B, 40) : ''}</div>`, 'practice');
}
function drill(k, o = {}) {
  const { ds, ws } = scope(), name = (DR.find(d => d[0] === k) || [])[2] || o.title;
  start(G.drill(k, o.days || ds, o.words || ws, 10, o), { t: 'prac', title: name, back: k === 'verbs' ? 'verbs' : o.back || 'practice', again: { k, o: { dir: o.dir, verb: o.verb, tenses: o.tenses, topic: o.topic, back: o.back, title: o.title } }, say: k === 'say' });
}
function errs() { const T = Object.keys(S().err).map(k => k[0] === 'x' ? C.tasks[k.slice(2)] && G.fromX(C.tasks[k.slice(2)]) : C.byId[k.slice(2)] && (Math.random() < .5 ? G.spell : G.chooseNl)(C.byId[k.slice(2)])).filter(Boolean); start(G.shuf(T).slice(0, 10), { t: 'prac', title: 'Работа над ошибками', back: 'practice' }); }
const VB = { v: '', t: ['p'] };
function verbs() {
  top('Глаголы', 'practice'); const { ws } = scope(), vs = C.allw.filter(w => w.pos === 'verb').sort((a, b) => a.nl.localeCompare(b.nl)), w = C.byId[VB.v];
  show(`<h1>Глаголы</h1><label for="vv" class="mut">Какой глагол?</label><select id="vv"><option value="">Все глаголы выбранных уроков (${ws.filter(w => w.pos === 'verb').length})</option>${vs.map(x => `<option value="${esc(x.id)}"${VB.v === x.id ? ' selected' : ''}>${esc(x.nl)} — ${esc(x.ru)}</option>`).join('')}</select><p class="mut" style="margin:18px 0 0">Какое время?</p><div class="chips">${Object.entries(G.TENSE).map(([k, t]) => `<button class="chip" data-a="vt" data-v="${k}" aria-pressed="${VB.t.includes(k)}">${t}</button>`).join('')}</div>${w ? verbTable(w) : '<p class="mut">Настоящее время объясняется в Les 1, перфект — в Les 4, имперфект — в Les 5, будущее — в Les 10.</p>'}<button class="btn" data-a="vgo">Начать</button>`, 'practice');
}

/* ---- Прогресс ---- */
let wk = 0; const SK = { w: 'Слова', g: 'Грамматика', l: 'Слух', s: 'Письмо' };
const cnt = l => l ? l.w[1] + l.g[1] + l.l[1] + l.s[1] : 0;
function weekData(o) { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + o * 7); return [...Array(7)].map((_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return { d: ST.dstr(x), n: x.getDate(), m: x.getMonth() + 1, l: S().log[ST.dstr(x)] }; }); }
function skills() { const r = { w: [0, 0], g: [0, 0], l: [0, 0], s: [0, 0] }; for (let i = 0; i > -30; i--) { const l = S().log[ST.today(i)]; if (l) for (const k in r) { r[k][0] += l[k][0]; r[k][1] += l[k][1]; } } return r; }
const weak = () => Object.entries(S().top).filter(([k, v]) => v[1] >= 8 && v[0] / v[1] < .8 && byKey(k) && !isW(byKey(k))).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 5);
const pc = v => v[1] ? Math.round(v[0] / v[1] * 100) : null;
const cwords = () => Object.entries(S().w).filter(([id]) => !(C.byId[id] && C.byId[id].les === 102)).map(x => x[1]); // без слов A0–A2
function progress() {
  top('Прогресс'); const D = weekData(wk), mx = Math.max(10, ...D.map(x => cnt(x.l))), sk = skills(), ws = cwords(), kn = ws.filter(x => x.s >= 4).length, wt = D.reduce((a, x) => a + (x.l ? x.l.t : 0), 0), wn = D.reduce((a, x) => a + cnt(x.l), 0), wl = weak(), dn = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
  show(`<h1>Прогресс</h1><div class="facts" style="margin-top:12px"><div><b>${ws.length}</b><span>${plur(ws.length, 'слово', 'слова', 'слов')} начато, изучено ${kn}</span></div><div><b>${C.days.filter(d => ST.full(key(d))).length}</b><span>занятий пройдено из ${C.days.length}</span></div></div>
  <div class="row" style="margin-top:22px"><h2 style="flex:1;margin:0">${wk === 0 ? 'Эта неделя' : `${D[0].n}.${String(D[0].m).padStart(2, '0')} – ${D[6].n}.${String(D[6].m).padStart(2, '0')}`}</h2><button class="ib" data-a="wk" data-v="-1" aria-label="Предыдущая неделя">${ic('back')}</button><button class="ib" data-a="wk" data-v="1" aria-label="Следующая неделя"${wk >= 0 ? ' disabled style="opacity:.3"' : ''}>${ic('next')}</button></div><p class="mut">${wn} ${plur(wn, 'ответ', 'ответа', 'ответов')}, ${Math.round(wt / 60)} мин</p><div class="week">${D.map((x, i) => `<div class="${cnt(x.l) ? '' : 'z'}">${cnt(x.l) || ''}<i style="height:${cnt(x.l) / mx * 100}px"></i>${dn[i]}</div>`).join('')}</div>
  <h2>Навыки за 30 дней</h2>${Object.keys(SK).map(k => `<div class="rowb"><span>${SK[k]}</span><span class="t"><i style="width:${pc(sk[k]) || 0}%"></i></span><span>${pc(sk[k]) == null ? '—' : pc(sk[k]) + '%'}</span></div>`).join('')}<p class="mut sm">Доля верных ответов с первого раза.</p>
  <h2>Слабые темы</h2>${wl.length ? `<div class="list">${wl.map(([k, v]) => `<button class="card" data-a="topic" data-v="${k}"><div><h3>${esc(byKey(k).g.ru)}</h3><span class="mut">Les ${k.split('.')[0]}, занятие ${k.split('.')[1]}: верно ${pc(v)}%</span></div>${ic('next')}</button>`).join('')}</div>` : '<p class="mut">Пока не видно. Темы появятся здесь, если в них меньше 80% верных ответов.</p>'}
  <h2>Уроки</h2>${C.lessons.map(l => { const n = l.days.reduce((a, d) => a + ST.steps(key(d)), 0), t = S().test['L' + l.n]; return `<div class="rowb"><span>Les ${l.n}${t ? `, ${t.b}%` : ''}</span><span class="t"><i style="width:${n / l.days.length / 6 * 100}%"></i></span><span>${Math.round(n / l.days.length / 6 * 100)}%</span></div>`; }).join('')}<p class="mut sm">После номера урока — лучший результат теста, если он сдан.</p>${C.werk ? `<h2>Здоровье и работа</h2><p class="mut">Пройдено занятий: ${wdone()} из ${C.werk.days.length}. В прогресс курса A1 этот раздел не входит.</p>` : ''}${C.a2 ? `<h2>Слова: Nederlands A0–A2</h2><p class="mut">Учу слов: ${inw(C.a2.words)}, выучено ${known2(C.a2.words)} из ${C.a2.words.length}. В прогресс курса A1 они не входят.</p>` : ''}<div class="sp"></div><button class="btn sec" data-a="report">${ic('copy')}Скопировать отчёт</button>`, 'progress');
}
function report() {
  const D = weekData(0), sk = skills(), ws = cwords();
  return [`Нидерландский, отчёт за ${ST.today().split('-').reverse().join('.')}`, `Дней подряд: ${ST.streak()}`, `Занятий пройдено: ${C.days.filter(d => ST.full(key(d))).length} из ${C.days.length}. Сейчас: Les ${curDay().les}, занятие ${curDay().n}`, `Слов начато: ${ws.length}, изучено: ${ws.filter(x => x.s >= 4).length}, на повторение сегодня: ${ST.due().length}`, `За неделю: ${D.reduce((a, x) => a + cnt(x.l), 0)} ответов, ${Math.round(D.reduce((a, x) => a + (x.l ? x.l.t : 0), 0) / 60)} мин`, `Навыки (30 дней): ${Object.keys(SK).map(k => `${SK[k].toLowerCase()} ${pc(sk[k]) == null ? '—' : pc(sk[k]) + '%'}`).join(', ')}`, `Тесты: ${Object.entries(S().test).map(([k, v]) => `${k[0] === 'L' ? 'Les ' + k.slice(1) : 'контрольная ' + (k === 'A' ? 'А' : 'Б')} ${v.b}%`).join(', ') || 'ещё не сдавались'}`, `Слабые темы: ${weak().map(([k, v]) => `${byKey(k).g.ru} (${pc(v)}%)`).join('; ') || 'нет'}`].join('\n');
}
async function copy(t, name = 'Отчёт', quiet) { try { await navigator.clipboard.writeText(t); toast(quiet ? 'Скопировано. Вместо пустых пропусков стоит «…»' : 'Скопировано'); } catch (e) { sheet(shead(name) + `<p class="mut">Нажмите на текст и удерживайте, чтобы скопировать.</p><textarea readonly style="min-height:260px">${esc(t)}</textarea>`); } }

/* ---- Настройки ---- */
function setup() {
  const s = S().set; top('Настройки', 'course');
  show(`<h1>Настройки</h1><h2>Голос</h2>${VO.voice ? `<p>${esc(VO.voice)}. Звук записан заранее и играет на любом телефоне.</p>${VO.cur ? '<p class="mut" style="margin:10px 0 6px">Запасной голос телефона, если файла нет:</p>' : ''}` : ''}${VO.cur ? `<select id="sv" aria-label="Голос">${VO.list.map(v => `<option value="${esc(v.voiceURI)}"${VO.cur === v ? ' selected' : ''}>${esc(v.name)} (${esc(v.lang.replace('_', '-'))})</option>`).join('')}</select>` : VO.voice ? '' : '<p>Нидерландский голос не найден.</p>'}<p class="mut" style="margin:14px 0 0">Скорость речи</p><div class="chips">${[[.42, 'Очень медленно'], [.57, 'Медленно'], [.75, 'Средне'], [.95, 'Как в жизни']].map(([v, t]) => `<button class="chip" data-a="rate" data-v="${v}" aria-pressed="${s.rate === v}">${t}</button>`).join('')}</div><div class="row"><button class="btn sec" data-a="vtest">${ic('vol')}Проверить</button>${VO.voice ? '' : '<button class="btn ln" data-a="voice">Как скачать голос</button>'}</div><p id="vres" class="mut" role="status" style="margin:10px 0 0"></p>
  <h2>Вид</h2><div class="chips">${[['auto', 'Как в телефоне'], ['light', 'Светлый'], ['dark', 'Тёмный']].map(([v, t]) => `<button class="chip" data-a="theme" data-v="${v}" aria-pressed="${(s.theme || 'auto') === v}">${t}</button>`).join('')}</div>
  <h2>Сохранение прогресса</h2><p class="mut">Прогресс хранится на этом устройстве. Раз в неделю полезно сохранить его в файл.</p>${ST.ok ? '' : '<p class="warn">Браузер не разрешает хранить данные. Выключите режим инкогнито.</p>'}<div class="row wrap"><button class="btn sec" data-a="bk">${ic('down')}Сохранить в файл</button><button class="btn ln" data-a="rs">${ic('up')}Восстановить из файла</button></div><input type="file" id="fl" accept=".json,application/json" hidden>
  <h2>Значок на главном экране</h2><p>Откройте эту страницу в Chrome, нажмите ⋮ справа вверху и выберите «Добавить на главный экран».</p>
  <h2>Экзамен A2</h2><p><a href="https://www.inburgeren.nl/examen-doen/oefenen.jsp" target="_blank" rel="noopener" style="color:var(--pri)">Официальные пробные экзамены на inburgeren.nl</a></p>`, '');
}
async function backup() {
  const data = JSON.stringify({ app: 'goedzo', S: S() }), filename = `goedzo-${ST.today()}.json`;
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = filename; a.click(); toast('Файл сохранён'); } catch (e) { toast('Файл не сохранён. Попробуйте ещё раз.'); }
}
function restore(f) {
  const r = new FileReader(); r.onload = () => { try { const x = JSON.parse(r.result); if (x.app !== 'goedzo' || !x.S || !x.S.w) throw 0; RS = x.S; sheet(shead('Восстановить прогресс?') + `<p style="margin-top:10px">В файле ${Object.keys(x.S.w).length} слов. Он объединится с тем, что уже есть на устройстве, ничего не пропадёт.</p><button class="btn" data-a="rsok">Восстановить</button>`); } catch (e) { toast('Это не файл прогресса из этого приложения'); } }; r.readAsText(f);
}
let RS = null;
const theme = () => { const t = S().set.theme; if (t && t !== 'auto') document.documentElement.dataset.mode = t; else delete document.documentElement.dataset.mode; };

/* ---- действия ---- */
const A = {
  cont() { const d = curDay(), i = nextStep(d); if (ST.run() && ST.run().q && ST.run().q.length) return go('run'); if (i < 0) return startDue() || go('practice'); go(stepH(d, i)); },
  dl, due() { startDue(); }, word: v => wordSheet(v), close: closeSheet, voice: voiceSheet,
  learn(v) { ST.learn(v); closeSheet(); toast('Слово придёт на повторение завтра'); },
  async vtest() { VO.refresh(); await new Promise(r => setTimeout(r, 400)); const e = $('#sheet #vres') || $('#vres'); if (!VO.ok) { if (e) e.textContent = 'Голос пока не найден.'; else voiceSheet(); return; } if (e) e.textContent = 'Голос работает: ' + (VO.voice || VO.cur.name); VO.say('Goed zo! Je spreekt al een beetje Nederlands.'); },
  series(v) { const [a, b, i] = v.split('.'); series(G.day(+a, +b), +i); },
  pass(v) { const [a, b, i] = v.split('.'), d = G.day(+a, +b); ST.stepOn(a + '.' + b, +i); if (+i === 5 && nextStep(d) < 0) { toast('Занятие пройдено'); return go(`day-${a}-${b}`); } go(afterStep(d, +i)); },
  pl(v, b) { playList(b.closest('[data-pl]').dataset.pl, v); }, pls(v, b) { plSlow = !plSlow; b.setAttribute('aria-pressed', plSlow); }, plr() { const { k, m } = PL; PL = null; playList(k, m); }, xs(v, b) { const r = b.closest('[data-row]'); xopen(r, b.getAttribute('aria-expanded') !== 'true'); },
  a2t: v => a2run(v), a2g(v) { start(C.a2.gram[v - 1].x.map(G.fromX), { t: 'a2g', n: +v, title: 'Грамматика', back: 'a2-g-' + v }); },
  playd(v, b) { const d = byKey(v), sp = [...new Set(d.d.lines.map(l => l.who))]; VO.all(d.d.lines.map((l, i) => ({ t: l.nl, second: sp.indexOf(l.who) % 2, el: () => document.querySelector(`[data-l="${i}"]`) })), b.dataset.slow); },
  hide(v, b) { const o = S().set.dl = { ...S().set.dl }; o[v] = !o[v]; ST.save(); b.setAttribute('aria-pressed', !!o[v]); $('#dlg').classList.toggle('hide' + v, !!o[v]); },
  samp(v) { const e = $('#sm' + v); e.hidden = !e.hidden; }, wsamp() { $('#ws').hidden = false; $('#ws').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
  async rec(v, b) {
    if (VO.recording) { await VO.recStop(); b.classList.remove('on'); if (b.lastChild.nodeType === 3) b.lastChild.data = 'Записать себя'; VO.play(); return; }
    try { await VO.rec(); b.classList.add('on'); if (b.lastChild.nodeType === 3) b.lastChild.data = 'Остановить'; toast('Говорите. Нажмите ещё раз, чтобы остановить.'); VO.fin.then(() => { b.classList.remove('on'); if (b.isConnected && b.lastChild.nodeType === 3) b.lastChild.data = 'Записать себя'; }); }
    catch (e) { document.querySelectorAll('[data-a=rec],[data-a=recplay]').forEach(x => x.remove()); toast('Микрофон недоступен. Слушайте и повторяйте вслух.'); }
  },
  big(v) { const x = /^\d$/.test(v) ? HU.sos[+v] : HU.tab.flatMap(t => t.l).find(y => y.nl === v); if (!x) return; sheet(`<div class="bigp"><p lang="nl">${esc(x.nl)}</p><p class="mut">${esc(x.ru)}</p><div class="ear"><button data-say="${esc(x.nl)}" aria-label="Прослушать">${ic('vol')}</button><button data-say="${esc(x.nl)}" data-slow="1" aria-label="Прослушать медленно">${SLOW}</button></div><button class="btn ln" data-a="close">Закрыть</button></div>`); if (VO.ok) VO.say(x.nl); },
  ft(v) { FZ.t = +v; FZ.q = ''; $('#fq').value = ''; document.querySelectorAll('[data-a=ft]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); flist(); },
  fav(v) { const f = fav(); S().fav = f.includes(v) ? f.filter(x => x !== v) : [...f, v]; ST.save(); flist(); },
  ropen() { RP.open = 1; repPage(RP.n, 1); }, rpick(v) { const o = HU.rep[RP.n].turns[RP.i].o[+v]; RP.pick = +v; if (o.ok) RP.ok++; ST.touch(); repPage(RP.n, 1); }, rmy(v) { RP.my = +v; repPage(RP.n, 1); }, rsee() { RP.my = 2; RP.ok++; ST.touch(); repPage(RP.n, 1); },
  rnext() { VO.stop(); RP = { ...RP, i: RP.i + 1, pick: null, my: 0, open: 0, ord: null, said: 0 }; scrollTo(0, 0); repPage(RP.n, 1); }, ragain() { const n = RP.n; RP = null; scrollTo(0, 0); repPage(n); },
  rall() { VO.all(HU.rep[RP.n].turns.flatMap((t, i) => [{ t: t.nl, second: 1, el: () => document.querySelector(`[data-l="${i * 2}"]`) }, { t: t.o.find(x => x.ok).nl, el: () => document.querySelector(`[data-l="${i * 2 + 1}"]`) }])); },
  bcopy() { copy(btext(), 'Письмо', BR.v.some(x => !x.trim())); }, bplay() { VO.all(HU.brief[BR.n].l.map(l => ({ t: l.nl }))); },
  recplay() { VO.url ? VO.play() : toast('Сначала запишите себя'); },
  opt(v, b) { const t = R.tasks[R.q[0]]; answer(t.opts[+v], b); },
  chk() { const t = R.tasks[R.q[0]]; if (t.type === 'order') return answer(order.map(i => t.toks[i]).join(' ')); const v = $('#ans').value; if (!v.trim()) return $('#ans').focus(); answer(v); },
  dunno() { answer(null); },
  hint(v, b) { const t = R.tasks[R.q[0]]; b.outerHTML = `<p class="sub" style="margin-top:10px">Слова: <span lang="nl">${G.shuf(t.ans[0].replace(/[.?!,]/g, '').split(' ')).map(esc).join(', ')}</span></p>`; $('#ans').focus(); },
  tile(v, b) { const i = +v; if (order.includes(i)) return; order.push(i); b.disabled = true; tiles(); }, untile(v) { const i = order.splice(+v, 1)[0]; document.querySelector(`#pool [data-v="${i}"]`).disabled = false; tiles(); },
  flip(v, b) { const t = R.tasks[R.q[0]], w = C.byId[t.q]; if (b.classList.contains('back')) return; b.classList.add('back'); b.innerHTML = `<b lang="nl">${lab(w)}</b><span style="font-size:20px">${esc(w.ru)}</span><span class="mut">${esc(G.nextEx(w).nl)}</span>`; VO.ok && VO.say(G.label(w)); $('#act').innerHTML = `<div class="row"><button class="btn ln" data-a="grade" data-v="no">Не знал</button><button class="btn" data-a="grade" data-v="ok">Знал</button></div>`; },
  grade(v) { const t = R.tasks[R.q[0]], id = R.q[0]; if (!(id in R.first)) { R.first[id] = v; ST.mark(t, v); } ST.touch(); R.fb = { r: v }; next(); },
  said() { R.first[R.q[0]] = 'ok'; ST.touch(); const l = S().log[ST.today()]; VO.clearRec(); R.fb = { r: 'ok' }; next(); },
  next() { next(); }, mine() { if (R.last.fst) { R.first[R.last.id] = 'ok'; ST.unmark(R.tasks[R.last.id]); } next(true); },
  quit() { const b = R ? R.ctx.back : 'course'; if (R && !R.q.length) { R = null; ST.run(null); return go(b); } sheet(shead('Закончить серию?') + `<p style="margin-top:10px">Ответы уже учтены. К этой серии можно вернуться кнопкой «Продолжить» на главном экране.</p><div style="display:grid;gap:10px"><button class="btn" data-a="close">Продолжить задания</button><button class="btn ln" data-a="leave" data-v="keep">Вернусь позже</button><button class="btn ln" data-a="leave" data-v="drop">Закончить совсем</button></div>`); },
  leave(v) { const b = R ? R.ctx.back : 'course'; if (v === 'drop') ST.run(null); else saveRun(); R = null; closeSheet(); go(b); },
  fin(v) { R = null; ST.run(null); go(v); }, again() { const c = R.ctx.again; R = null; ST.run(null); if (c.a2) return a2run(c.a2); if (c.o.topic) return A.topic(c.o.topic); drill(c.k, c.o); },
  test: v => { R = null; runTest(v); },
  wf(v) { W.f = v; W.n = 60; document.querySelectorAll('[data-a=wf]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); wlist(); }, more() { W.n += 60; wlist(); },
  lwords(v) { W.les = +v; W.f = 'all'; W.q = ''; W.n = 60; go('words'); },
  sc(v) { let s = S().set.scope || []; v = +v; s = !v ? [] : s.includes(v) ? s.filter(x => x !== v) : [...s, v]; S().set.scope = s; ST.save(); document.querySelectorAll('[data-a=sc]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v ? s.includes(+b.dataset.v) : !s.length)); },
  drill(v) { if (v === 'verbs') return go('verbs'); if (v === 'cards') return sheet(shead('Карточки') + `<div style="display:grid;gap:10px;margin-top:14px"><button class="btn" data-a="cards" data-v="nr">С нидерландского на русский</button><button class="btn" data-a="cards" data-v="rn">С русского на нидерландский</button><button class="btn ln" data-a="cards" data-v="">Вперемешку</button></div>`); drill(v); },
  cards(v) { closeSheet(); drill('cards', { dir: v }); }, errs, vt(v) { VB.t = VB.t.includes(v) ? VB.t.filter(x => x !== v) : [...VB.t, v]; if (!VB.t.length) VB.t = [v]; verbs(); }, vgo() { drill('verbs', { verb: VB.v, tenses: VB.t }); },
  topic(v) { const d = byKey(v); drill('topic', { days: [d], words: d.words, topic: v, title: d.g.ru, back: 'progress' }); }, wk(v) { wk = Math.min(0, wk + +v); progress(); }, report() { copy(report()); },
  rate(v) { S().set.rate = +v; ST.save(); setup(); VO.say('Ik leer elke dag Nederlands.'); }, theme(v) { S().set.theme = v; ST.save(); theme(); setup(); }, bk: backup, rs() { $('#fl').click(); }, rsok() { ST.replace(ST.merge(RS, S())); closeSheet(); theme(); render(); toast('Прогресс восстановлен'); }
};
function tiles() { const t = R.tasks[R.q[0]]; $('#out').innerHTML = order.map((i, k) => `<button class="tile" lang="nl" data-a="untile" data-v="${k}">${esc(t.toks[i])}</button>`).join('') + (order.length === t.toks.length ? `<span style="align-self:center;font-size:22px">${esc(t.end)}</span>` : ''); $('#chk').disabled = order.length !== t.toks.length; }
document.addEventListener('click', e => {
  if (e.target.id === 'sheet') return closeSheet(); const w = e.target.closest('[data-w]'); if (w && !e.target.closest('button')) return tapWord(w.dataset.w);
  const b = e.target.closest('[data-say],[data-a],[data-go]'); if (!b || b.disabled) return;
  if (b.dataset.say) return void (PL && PL.on && (PL.on = 0, awake(0), plUI()), VO.say(b.dataset.say, b.dataset.slow, b.dataset.sec)); if (b.dataset.go) return go(b.dataset.go); const f = A[b.dataset.a]; if (f) f(b.dataset.v, b);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#sheet').hidden) return closeSheet(); if (e.key === 'Enter' && e.target.id === 'ans') { e.preventDefault(); A.chk(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('g[role=button]')) { e.preventDefault(); go(e.target.dataset.go); }
});
document.addEventListener('input', e => { if (e.target.id === 'wq') { W.q = e.target.value; W.n = 60; wlist(); } if (e.target.id === 'fq') { FZ.q = e.target.value; flist(); } if (e.target.classList.contains('bf')) { BR.v[+e.target.dataset.i] = e.target.value; bfill(); } if (e.target.id === 'txt') { S().txt[e.target.dataset.k] = e.target.value; ST.touch(); ST.save(); } });
document.addEventListener('change', e => { const v = e.target.value; if (e.target.id === 'wl') { W.les = +v; W.n = 60; wlist(); } if (e.target.id === 'vv') { VB.v = v; verbs(); } if (e.target.id === 'sv') { S().set.voice = v; ST.save(); VO.say('Goed zo! Dit is mijn stem.'); } if (e.target.id === 'fl' && e.target.files[0]) { restore(e.target.files[0]); e.target.value = ''; } });
addEventListener('hashchange', render);
let hadVoice = false; VO.onchange = () => { if (VO.ok !== hadVoice) { hadVoice = VO.ok; if (['course', 'practice', 'setup'].includes(here()) && C.days.length && $('#sheet').hidden) render(); } };

async function boot() {
  theme(); nav('course');
  try {
    const get = async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u); return r.text(); };
    const ix = JSON.parse(await get('content/index.json')); const [g, ...t] = await Promise.all(['content/glos.txt', ...ix.les.map(n => `content/les${n}.txt`), ...(ix.werk ? [`content/${ix.werk}.txt`] : [])].map(get)), L = t.map(GZ.parse), wr = ix.werk ? L.pop() : null;
    const X = await Promise.all((ix.ex || []).map(f => get(`content/${f}.txt`).catch(() => ''))), a2 = ix.a2 ? await get(`content/${ix.a2}.txt`).then(GZ.parse).catch(() => null) : null, all = [...L, ...(wr ? [wr] : [])].flatMap(l => l.words); X.forEach(x => GZ.ex(x, all));
    try { VO.files(JSON.parse(await get('content/audio.json'))); } catch (e) {}
    G.load(L, GZ.glos(g), wr, a2); if (wr) HU = GZ.hulp(await get('content/hulp.txt'));
  } catch (e) { $('#main').innerHTML = `<h1>Уроки не загрузились</h1><p>Проверьте интернет и попробуйте ещё раз. Прогресс сохранён.</p><button class="btn" onclick="location.reload()">Загрузить снова</button>`; return; }
  render(); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
boot();
})();

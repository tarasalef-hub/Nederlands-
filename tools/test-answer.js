// Тесты проверки ответов: node tools/test-answer.js
const fs = require('fs'), path = require('path'), GZ = require('../js/parse.js'), AN = require('../js/answer.js'), G = require('../js/gen.js');
const C = path.join(__dirname, '../content'), rd = f => fs.readFileSync(path.join(C, f), 'utf8');
const T = [ // ответ ученика, образец, ожидаем
  // je/jij: форма глагола зависит от порядка слов
  ['Vandaag werkt je', 'Je werkt vandaag.', 'no'], ['jij werk vandaag', 'Je werkt vandaag.', 'no'],
  ['Vandaag werkt je', 'Vandaag werk je.', 'no'], ['jij werk vandaag', 'Vandaag werk je.', 'no'],
  ['Vandaag werkt jij', 'Jij werkt vandaag.', 'no'], ['je werk vandaag', 'Vandaag werk jij.', 'no'],
  ['Vandaag werk je', 'Je werkt vandaag.', 'ok'], ['Je werkt vandaag', 'Vandaag werk je.', 'ok'],
  ['Vandaag werk jij', 'Je werkt vandaag.', 'ok'], ['Jij werkt vandaag', 'Vandaag werk je.', 'ok'],
  ['Vandaag werk je thuis', 'Je werkt vandaag thuis.', 'ok'], ['Vandaag werkt je thuis', 'Je werkt vandaag thuis.', 'no'], ['Je werk vandaag thuis', 'Je werkt vandaag thuis.', 'no'],
  ['Werkt je vandaag?', 'Werk je vandaag?', 'no'], ['Waar woont je?', 'Waar woon je?', 'no'],
  // особые глаголы
  ['Vandaag ben je thuis', 'Je bent vandaag thuis.', 'ok'], ['Vandaag bent je thuis', 'Je bent vandaag thuis.', 'no'], ['Je ben vandaag thuis', 'Vandaag ben je thuis.', 'no'],
  ['Morgen heb je tijd', 'Je hebt morgen tijd.', 'ok'], ['Morgen hebt je tijd', 'Je hebt morgen tijd.', 'no'], ['Je heb morgen tijd', 'Morgen heb je tijd.', 'no'],
  ['Morgen kun je komen', 'Je kunt morgen komen.', 'ok'], ['Morgen kan je komen', 'Je kan morgen komen.', 'ok'], ['Morgen kunt je komen', 'Je kunt morgen komen.', 'no'],
  ['Morgen ga je naar huis', 'Je gaat morgen naar huis.', 'ok'], ['Morgen gaat je naar huis', 'Je gaat morgen naar huis.', 'no'],
  // основа на -t и прошедшее время: форма одна
  ['Vandaag zit je thuis', 'Je zit vandaag thuis.', 'ok'], ['Gisteren was je ziek', 'Je was gisteren ziek.', 'ok'], ['Gisteren werkte je thuis', 'Je werkte gisteren thuis.', 'ok'], ['Gisteren ging je naar huis', 'Je ging gisteren naar huis.', 'ok'], ['Gisteren at je brood', 'Je at gisteren brood.', 'ok'], ['Je gingt gisteren naar huis', 'Gisteren ging je naar huis.', 'no'],
  // je = твой: глагол в 3-м лице
  ['Vandaag werkt je zus thuis', 'Je zus werkt vandaag thuis.', 'ok'], ['Vandaag werk je zus thuis', 'Je zus werkt vandaag thuis.', 'no'],
  // другие лица
  ['Vandaag werk ik thuis', 'Ik werk vandaag thuis.', 'ok'], ['Vandaag werkt ik thuis', 'Ik werk vandaag thuis.', 'no'], ['Vandaag werkt hij', 'Hij werkt vandaag.', 'ok'], ['Vandaag werk hij', 'Hij werkt vandaag.', 'no'], ['Vandaag werken jullie', 'Jullie werken vandaag.', 'ok'], ['Vandaag werkt u thuis', 'U werkt vandaag thuis.', 'ok'], ['Vandaag werkt mijn zus thuis', 'Mijn zus werkt vandaag thuis.', 'ok'],
  ['Vandaag ik werk thuis', 'Ik werk vandaag thuis.', 'no'],
  // варианты и опечатки
  ['ik blijf thuis', 'Ik blijf thuis.', 'ok'], ['Wij wonen hier', 'We wonen hier.', 'ok'], ['bibliothek', 'bibliotheek', 'typo'],
];
let bad = 0;
const run = (t, known, mode) => T.forEach(([u, a, r]) => { const g = AN.check(u, [a], known).r; if (g !== r) { bad++; console.log(`${mode}: «${u}» / «${a}» → ${g}, ожидалось ${r}`); } });
run(T, undefined, 'без словаря');
const les = JSON.parse(rd('index.json')).les.map(n => GZ.parse(rd(`les${n}.txt`))); G.load(les, GZ.glos(rd('glos.txt')), GZ.parse(rd('werk.txt')));
run(T, G.known, 'со словарём');
// все глаголы уроков: обе формы верны, перепутанные — ошибка
let n = 0;
for (const w of G.C.allw) if (w.pos === 'verb' && !w.sep) {
  const a = w.pres[0], b = w.pres[1], S = `Je ${b} vandaag thuis.`, I = `Vandaag ${a} je thuis.`; n++;
  for (const [u, s] of [[S, I], [I, S]]) if (AN.check(u, [s], G.known).r !== 'ok') { bad++; console.log('не принято', u); }
  if (a !== b && !(G.C.allw.some(v => v.pos === 'verb' && v !== w && [v.pres[0], v.past[0]].some(x => x === a || x === b)))) for (const s of [S, I]) for (const u of [`Je ${a} vandaag thuis`, `Vandaag ${b} je thuis`]) if (!['kan', 'wil', 'zal'].includes(a) && AN.check(u, [s], G.known).r !== 'no') { bad++; console.log('принято неверное', u, '|', s); }
}
console.log(`${T.length * 2} проверок и ${n} глаголов; ошибок: ${bad}`); process.exit(bad ? 1 : 0);

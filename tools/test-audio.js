// Всё ли, что приложение может произнести, есть в списке озвучки и в готовых файлах: node tools/test-audio.js
const fs = require('fs'), path = require('path'), GZ = require('../js/parse.js'), G = require('../js/gen.js'), L = require('./texts.js').list(), C = G.C;
const have = new Set(L.map(x => x[0])), miss = new Map(); let n = 0;
const ck = (t, from, b) => { if (!t) return; n++; const s = GZ.sayNorm(t); if (s && !have.has(GZ.hash(s) + (b ? 'b' : ''))) miss.set(s, from); };
const task = (t, from) => { ck(t.audio, from); ck(G.full(t), from); ck(G.asks(t), from); for (const x of G.asks(t).match(GZ.TOK) || []) ck(x, from + ' слово'); };
const K = 'cards art choice spell trans gaps order quest neg verbs plural prep dict say num topic'.split(' ');
for (const les of [...C.lessons, C.werk, ...(C.a2 ? C.a2.ports.map(p => ({ words: p.words, days: [p] })) : [])]) {
  const w = les.words;
  for (const k of K) for (let i = 0; i < 12; i++) G.drill(k, les.days, w, 10, { tenses: ['p', 'i', 'f', 'z'] }).forEach(t => k === 'cards' ? ck(t.say, k) : task(t, k));
  for (const d of les.days) { for (let i = 0; i < 6 && d.x.length; i++) G.training(d, d.words, true).forEach(t => task(t, 'тренировка')); if (!d.x.length) continue; d.k.forEach(l => [0, 1].forEach(b => task(G.phrase(d, l, b), 'фраза'))); }
  for (const x of w) for (let s = 0; s < 5; s++) task(G.review(x, s, true), 'повторение');
}
console.log(`проверено ${n}, в списке нет: ${miss.size}`); [...miss].slice(0, 40).forEach(x => console.log('  ', x[0], '|', x[1]));
const ix = JSON.parse(fs.readFileSync(path.join(__dirname, '../content/audio.json'), 'utf8')); let no = 0;
if (ix.v) { const f = new Set([...(ix.h.match(/.{8}/g) || []), ...(ix.b.match(/.{8}/g) || []).map(x => x + 'b')]); for (const [h] of L) if (!f.has(h) || !['n', 'l'].every(k => fs.existsSync(path.join(__dirname, '../audio', ix.v, k, h[0], h + '.mp3')))) no++; console.log(`голос ${ix.name}: текстов ${L.length}, без файла ${no}`); } else console.log('аудио ещё не создано');
process.exit(miss.size || no ? 1 : 0);

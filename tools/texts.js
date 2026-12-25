// Список всех текстов для озвучки: node tools/texts.js > texts.json — [[имя файла, текст, 0 | 1 (второй голос)], …]
const fs = require('fs'), path = require('path'), GZ = require('../js/parse.js'), G = require('../js/gen.js');
const rd = f => fs.readFileSync(path.join(__dirname, '../content', f), 'utf8');
function list() {
  const ix = JSON.parse(rd('index.json')); G.load(ix.les.map(n => GZ.parse(rd(`les${n}.txt`))), GZ.glos(rd('glos.txt')), GZ.parse(rd(ix.werk + '.txt')));
  const all = [...G.texts(G.C.alld, G.C.allw, GZ.hulp(rd('hulp.txt'))), ...G.numTexts(), ['Goed zo! Je spreekt al een beetje Nederlands.', 0], ['Ik leer elke dag Nederlands.', 0], ['Goed zo! Dit is mijn stem.', 0]];
  const m = new Map(); for (const [t, b] of all) { const s = GZ.sayNorm(t); if (!s) continue; const h = GZ.hash(s) + (b ? 'b' : ''), old = m.get(h); if (old && old[1] !== s) throw new Error(`Совпал хэш: ${s} / ${old[1]}`); m.set(h, [h, s, b]); }
  return [...m.values()];
}
module.exports = { list };
if (require.main === module) process.stdout.write(JSON.stringify(list()));

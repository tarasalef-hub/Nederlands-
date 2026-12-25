/* Прогресс: хранится только на устройстве */
(function () {
'use strict';
const KEY = 'goedzo.v1', RUN = 'goedzo.run', IV = [1, 3, 7, 14, 30, 60];
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = (add = 0) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + add); return dstr(d); };
const blank = () => ({ v: 1, at: 0, w: {}, st: {}, log: {}, top: {}, err: {}, test: {}, txt: {}, set: { rate: 0.57, rv: 2, theme: 'auto' }, cur: '1.1' });
const slower = s => { if (s.set.rv !== 2) s.set = { ...s.set, rate: 0.57, rv: 2 }; return s; }; // один раз: новая обычная скорость
let S = blank(), ls = true, tm = 0;
try { const t = localStorage.getItem(KEY); if (t) S = slower({ ...blank(), ...JSON.parse(t) }); } catch (e) { ls = false; }
function save(quiet) {
  if (!quiet) S.at = Date.now();
  clearTimeout(tm); tm = setTimeout(flush, 150);
}
function flush() { try { localStorage.setItem(KEY, JSON.stringify(S)); ls = true; } catch (e) { ls = false; } }
function merge(a, b) { // ничего не теряем: берём более свежее по каждому слову
  const n = (a.at || 0) >= (b.at || 0) ? a : b, o = n === a ? b : a, r = { ...blank(), ...n };
  r.w = { ...o.w }; for (const k in n.w) if (!r.w[k] || (n.w[k].l || 0) >= (r.w[k].l || 0)) r.w[k] = n.w[k];
  r.st = { ...o.st }; for (const k in n.st) r.st[k] = r.st[k] | n.st[k];
  r.test = { ...o.test }; for (const k in n.test) if (!r.test[k] || n.test[k].b >= r.test[k].b) r.test[k] = n.test[k];
  const sum = l => (l ? ['w', 'g', 'l', 's'].reduce((x, k) => x + (l[k] ? l[k][1] : 0), 0) + (l.t || 0) / 1000 : -1);
  r.log = { ...o.log }; for (const k in n.log) if (sum(n.log[k]) >= sum(r.log[k])) r.log[k] = n.log[k];
  r.txt = { ...o.txt, ...n.txt }; r.fav = [...new Set([...(n.fav || []), ...(o.fav || [])])]; r.top = { ...o.top, ...n.top };
  return r;
}
function replace(n, quiet) { for (const k in S) delete S[k]; Object.assign(S, slower(n)); save(quiet); flush(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
addEventListener('pagehide', flush);
const day = () => S.log[today()] = S.log[today()] || { w: [0, 0], g: [0, 0], l: [0, 0], s: [0, 0], n: 0, t: 0 };
let last = 0;
window.ST = {
  get S() { return S; }, save, today, dstr, merge, replace, flush, get ok() { return ls; },
  touch() { const n = Date.now(); if (last && n - last < 60000) { day().t += Math.round((n - last) / 1000); } last = n; },
  learn(id) { if (!S.w[id]) { S.w[id] = { s: 0, d: today(1), l: Date.now(), r: 0, w: 0 }; day().n++; save(); } },
  due() { const t = today(); return Object.keys(S.w).filter(k => S.w[k].d <= t).sort((a, b) => S.w[a].d < S.w[b].d ? -1 : 1); },
  mark(t, res) { // res: ok | typo | no
    const D = day(), k = t.skill || 'w'; D[k][1]++; if (res === 'ok') D[k][0]++;
    if (t.top) { const a = S.top[t.top] = S.top[t.top] || [0, 0]; a[1]++; if (res === 'ok') a[0]++; if (a[1] > 60) { a[0] = Math.round(a[0] / 2); a[1] = Math.round(a[1] / 2); } }
    if (t.w) {
      const e = S.w[t.w], n = Date.now();
      if (!e) { if (res !== 'ok' && !t.hold) S.w[t.w] = { s: 0, d: today(1), l: n, r: 0, w: 1 }; }
      else { e.l = n; if (res === 'ok') { e.r++; if (e.d <= today()) { e.s = Math.min(5, e.s + 1); e.d = today(IV[e.s]); } } else if (res === 'typo') { if (e.d <= today(1) || e.d > today(1)) e.d = today(1); } else { e.w++; e.s = 0; e.d = today(1); } }
    }
    const ek = t.key ? 'x:' + t.key : t.w ? 'w:' + t.w : ''; if (ek) { if (res === 'no') S.err[ek] = 2; else if (res === 'ok' && S.err[ek]) { if (--S.err[ek] <= 0) delete S.err[ek]; } }
    save();
  },
  unmark(t) { // ученик подтвердил, что его ответ верный
    const D = day(), k = t.skill || 'w'; D[k][0]++; if (t.top && S.top[t.top]) S.top[t.top][0]++; if (t.key) delete S.err['x:' + t.key]; save();
  },
  stepOn(k, i) { S.st[k] = (S.st[k] || 0) | (1 << i); day(); save(); },
  step(k, i) { return !!((S.st[k] || 0) & (1 << i)); }, steps(k) { let n = 0; for (let i = 0; i < 6; i++) if (this.step(k, i)) n++; return n; }, full(k) { return this.steps(k) === 6; },
  streak() { let n = 0, i = 0; const on = d => { const l = S.log[d]; return l && (l.w[1] + l.g[1] + l.l[1] + l.s[1] > 0 || l.n > 0); }; if (!on(today())) i = -1; while (on(today(i))) { n++; i--; } return n; },
  run(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(RUN) || 'null'); v ? localStorage.setItem(RUN, JSON.stringify(v)) : localStorage.removeItem(RUN); } catch (e) {} return null; }
};
})();

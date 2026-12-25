/* Озвучка: сначала готовый аудиофайл, если его нет — голос телефона. Запись с микрофона */
(function () {
'use strict';
const sy = window.speechSynthesis; let list = [], seq = 0, cb = () => {}, asked = false;
const code = v => (v.lang || '').replace('_', '-').toLowerCase();
function refresh() {
  try { list = (sy ? sy.getVoices() : []).filter(v => /^nl(-|$)/.test(code(v))).sort((a, b) => (code(b) === 'nl-nl') - (code(a) === 'nl-nl')); } catch (e) { list = []; }
  cb();
}
if (sy) { refresh(); try { sy.addEventListener('voiceschanged', refresh); } catch (e) { sy.onvoiceschanged = refresh; } [300, 1000, 2500].forEach(t => setTimeout(refresh, t)); }
const cur = () => list.find(v => v.voiceURI === ST.S.set.voice) || list[0];
/* готовые файлы: две скорости (n — обычная 0,57, l — как в жизни 0,95), остальные через playbackRate */
let AU = null; const pl = new Audio(); pl.preload = 'auto';
const isLife = r => r > .66;
const key = (t, second) => { if (!AU) return ''; const h = GZ.hash(GZ.sayNorm(t)); return second && AU.s.has(h + 'b') ? h + 'b' : AU.s.has(h) ? h : ''; };
const url4 = (k, life) => `audio/${AU.v}/${life ? 'l' : 'n'}/${k[0]}/${k}.mp3`;
let halt = () => {};
function play(u, k) {
  return new Promise(res => {
    let done = false; const end = r => { if (done) return; done = true; clearTimeout(w); pl.onended = pl.onerror = pl.onplaying = null; res(r); };
    let w = setTimeout(() => { pl.pause(); end('fail'); }, 7000); halt = () => { pl.pause(); end('stop'); };
    pl.onended = () => end('ok'); pl.onerror = () => end('fail'); pl.onplaying = () => { clearTimeout(w); w = setTimeout(() => end('time'), 60000); };
    pl.src = u; pl.preservesPitch = pl.webkitPreservesPitch = pl.mozPreservesPitch = true; pl.defaultPlaybackRate = pl.playbackRate = k;
    const p = pl.play(); if (p) p.catch(e => end(/NotAllowed|Abort/.test(e.name) ? 'stop' : 'fail'));
  });
}
function stop() { seq++; halt(); try { sy && sy.cancel(); } catch (e) {} document.querySelectorAll('.playing').forEach(x => x.classList.remove('playing')); }
async function one(text, rate, second) {
  const k = key(text, second), life = isLife(rate), my = seq;
  if (k) { const r = await play(url4(k, life), rate / (life ? .95 : .57)); if (r !== 'fail' || my !== seq) return r; if (!cur()) return 'net'; }
  else if (AU) VO.miss.add(text);
  return phone(text, rate, second);
}
function phone(text, rate, second) {
  return new Promise(res => {
    const v = cur(); if (!v) return res('none');
    const u = new SpeechSynthesisUtterance(text.replace(/___/g, ' ').replace(/ \/ /g, ', ')); let v2 = second && list.find(x => x !== v && code(x) === code(v));
    u.voice = v2 || v; u.lang = v.lang.replace('_', '-'); u.rate = rate; u.pitch = second && !v2 ? .8 : 1;
    let done = false; const end = r => { if (!done) { done = true; clearTimeout(w); res(r); } };
    const w = setTimeout(() => end('time'), 8000 + text.length * 220 / rate);
    u.onend = () => end('ok'); u.onerror = e => end(e.error === 'language-unavailable' || e.error === 'voice-unavailable' ? 'none' : 'err');
    window._u = u; sy.speak(u);
  });
}
const wait = t => new Promise(r => setTimeout(r, t));
async function say(text, slow, second) {
  if (!text) return; if (!cur() && !key(text)) { refresh(); if (!cur()) { VO.onnone(); return 'none'; } }
  const was = sy && (sy.speaking || sy.pending); stop(); const my = seq; if (was) await wait(80); if (my !== seq) return;
  const r = await one(text, slow ? .42 : ST.S.set.rate || .57, second); if ((r === 'none' || r === 'net') && my === seq) VO.onnone(r === 'net'); return r;
}
/* items: [{t, el, second}] */
async function all(items, slow, gap = 450, at) {
  if (!cur() && !AU) { VO.onnone(); return; } stop(); const my = seq; await wait(80);
  for (const it of items) {
    if (my !== seq) return; at && at(it); const t0 = Date.now(); it.el && it.el() && (it.el().classList.add('playing'), it.el().scrollIntoView({ block: 'center', behavior: 'smooth' }));
    const r = await one(it.t, (typeof slow === 'function' ? slow() : slow) ? .42 : ST.S.set.rate || .57, it.second); it.el && it.el() && it.el().classList.remove('playing');
    if (r === 'none' || r === 'net') { if (my === seq) VO.onnone(r === 'net'); return; } if (my !== seq) return; await wait(gap === 'say' ? Math.min(9000, 900 + (Date.now() - t0) * 1.1) : gap); // пауза, чтобы повторить вслух
  }
  if (my === seq) return 'end';
}
let rec = null, chunks = [], url = '';
const VO = window.VO = {
  say, all, stop, refresh, miss: new Set(), get ok() { return !!AU || !!cur(); }, get voice() { return AU && AU.name; }, has: (t, b) => !!key(t, b),
  files(j) { AU = j && j.v && j.h ? { v: j.v, name: j.name, s: new Set([...j.h.match(/.{8}/g), ...(j.b.match(/.{8}/g) || []).map(x => x + 'b')]) } : null; cb(); },
  /* адреса файлов для скачивания: обычная скорость нужна всегда (кнопка «медленно»), быстрая — если выбрана */
  urls(list) { const o = new Set(); if (AU) for (const [t, b] of list) { const k = key(t, b); if (k) { o.add(url4(k, false)); if (isLife(ST.S.set.rate || .57)) o.add(url4(k, true)); } } return [...o]; }, get list() { return list; }, get cur() { return cur(); }, onnone() {}, set onchange(f) { cb = f; },
  get canRec() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) && !VO.noMic; }, noMic: false,
  get recording() { return !!rec; }, get url() { return url; }, clearRec() { if (url) URL.revokeObjectURL(url); url = ''; },
  async rec() {
    stop(); VO.clearRec();
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { VO.noMic = true; throw e; }
    chunks = []; rec = new MediaRecorder(st); rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const r = rec; VO.fin = new Promise(ok => { r.onstop = () => { st.getTracks().forEach(t => t.stop()); url = URL.createObjectURL(new Blob(chunks, { type: r.mimeType })); rec = null; ok(url); }; }); rec.start(); VO.t = setTimeout(() => VO.recStop(), 20000);
  },
  recStop() { clearTimeout(VO.t); if (rec && rec.state !== 'inactive') rec.stop(); return VO.fin; },
  play() { if (url) { stop(); const a = new Audio(url); a.play().catch(() => {}); } }
};
})();

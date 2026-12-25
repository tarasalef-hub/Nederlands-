/* Озвучка нидерландским голосом телефона и запись с микрофона */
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
function stop() { seq++; try { sy && sy.cancel(); } catch (e) {} document.querySelectorAll('.playing').forEach(x => x.classList.remove('playing')); }
function one(text, rate, second) {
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
  if (!text) return; if (!cur()) { refresh(); if (!cur()) { VO.onnone(); return 'none'; } }
  const was = sy.speaking || sy.pending; stop(); const my = seq; if (was) await wait(80); if (my !== seq) return;
  const r = await one(text, slow ? .42 : ST.S.set.rate || .57, second); if (r === 'none' && my === seq) VO.onnone(); return r;
}
/* items: [{t, el, second}] */
async function all(items, slow, gap = 450) {
  if (!cur()) { VO.onnone(); return; } stop(); const my = seq; await wait(80);
  for (const it of items) {
    if (my !== seq) return; it.el && it.el() && (it.el().classList.add('playing'), it.el().scrollIntoView({ block: 'center', behavior: 'smooth' }));
    const r = await one(it.t, slow ? .42 : ST.S.set.rate || .57, it.second); it.el && it.el() && it.el().classList.remove('playing');
    if (r === 'none') { VO.onnone(); return; } if (my !== seq) return; await wait(gap);
  }
  if (my === seq) VO.ondone && VO.ondone();
}
let rec = null, chunks = [], url = '';
const VO = window.VO = {
  say, all, stop, refresh, get ok() { return !!cur(); }, get list() { return list; }, get cur() { return cur(); }, onnone() {}, set onchange(f) { cb = f; },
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

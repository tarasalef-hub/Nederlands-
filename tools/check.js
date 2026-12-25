// Проверка содержания: CHECK_DIR=<папка с hs/ и lt/> node tools/check.js [номера уроков]
// hs/: npm i nspell dictionary-nl; lt/: jar-файлы LanguageTool (org.languagetool:language-nl) и класс LT; lists.json — необязательный список слов.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');const GZ=require('../js/parse.js');
const S=process.env.CHECK_DIR;const C=path.join(__dirname,'../content');
const only=process.argv.slice(2).map(Number);
const nspell=require(S+'/hs/node_modules/nspell');const dd=S+'/hs/node_modules/dictionary-nl/';const sp=nspell(fs.readFileSync(dd+'index.aff'),fs.readFileSync(dd+'index.dic'));
const all=[];for(let i=1;i<=10;i++){const f=`${C}/les${i}.txt`;if(fs.existsSync(f))all.push(GZ.parse(fs.readFileSync(f,'utf8')));}
all.push(GZ.parse(fs.readFileSync(C+'/werk.txt','utf8')));
const gl=GZ.glos(fs.existsSync(C+'/glos.txt')?fs.readFileSync(C+'/glos.txt','utf8'):'');
const lists=fs.existsSync(S+'/lists.json')?JSON.parse(fs.readFileSync(S+'/lists.json','utf8')):{};
const lex=new Set(Object.keys(gl));const seen={};const P=(...a)=>console.log(...a);
for(const L of all)for(const w of L.words){GZ.forms(w).forEach(f=>f.split(' ').forEach(x=>lex.add(x.toLowerCase())));if(seen[w.id])P('DUP',w.id,seen[w.id],w.les+'.'+w.dag);seen[w.id]=w.les+'.'+w.dag;}
const sent=[],unk={},nouns=[],verbs=[];
const add=(s,w)=>{s=s.replace(/_/g,'').replace(/\*\*/g,'');sent.push([w,s]);for(const t of s.match(GZ.TOK)||[]){const k=t.toLowerCase();if(!lex.has(k)&&!lex.has(t))(unk[t]=unk[t]||[]).push(w);}};
for(const L of all){ if(only.length&&!only.includes(L.n))continue;
 const have=new Set(all.filter(x=>x.n<=L.n).flatMap(x=>x.words.map(w=>w.nl.toLowerCase())));
 const miss=(lists[L.n]||'').split(',').map(x=>x.trim()).filter(x=>x&&!have.has(x.toLowerCase()));if(miss.length)P(`Les ${L.n} MISSING`,miss.join(', '));
 if(L.days.length!==(L.n>100?10:5))P('DAYS',L.days.length);
 for(const D of L.days){const id=L.n+'.'+D.n;const m=D.words.filter(w=>!w.extra).length+D.refs.length;D.refs.forEach(r=>seen[r]||P(id,'!! нет слова',r));
  const E=x=>P(id,'!!',x);
  if(m<12||m>20)E('main words '+m);if(D.x.length!==10)E('x '+D.x.length);if(D.z.length<4)E('z '+D.z.length);if(!D.d||D.d.lines.length<8||D.d.lines.length>12)E('dialog');else if(D.d.lines.filter(l=>l.star).length<3)E('stars');
  if(D.v.length<3)E('v');if(D.p.length!==4)E('p');if(!D.s||!D.s.tr)E('s');if(D.g.e.length<4||D.g.e.length>6)E('ex '+D.g.e.length);if(!D.g.f.length)E('no f');
  const tl=D.g.t[0]?.length;D.g.t.forEach(r=>r.length!==tl&&E('table row '+r.join('|')));
  for(const w of D.words){if(w.bad||!w.exru)E('word line '+w.nl);const fs_=GZ.forms(w).map(x=>x.toLowerCase());if(w.ex&&!fs_.some(f=>new RegExp('(^|[^a-zà-ÿ])'+f.replace(/[()]/g,'')+'($|[^a-zà-ÿ])','i').test(w.ex.toLowerCase()))&&!w.sep)E('no form in ex: '+w.nl+' :: '+w.ex);
   add(w.ex||'',id);if(w.pos==='noun')nouns.push(w);if(w.pos==='verb')verbs.push(w);if(!['noun','verb','adj','adv','pron','prep','conj','num','int','art','name','phr'].includes(w.pos))E('pos '+w.nl+' '+w.pos);
   GZ.forms(w).filter(f=>!w.sep||[w.nl,w.base,w.part,...w.pres,...w.past].includes(f)).forEach(f=>f.split(' ').forEach(x=>{if(x&&!sp.correct(x)&&!sp.correct(x[0].toUpperCase()+x.slice(1)))E('spell '+w.nl+': '+x)}));}
  D.k.forEach(e=>{add(e.nl,id+'k');if(!e.ru)P(id,'!! no ru '+e.nl)});if(L.n>100&&D.k.length<5)P(id,'!! k');D.note.forEach(n=>n.text.forEach(t=>(t.match(/_[^_]+_/g)||[]).forEach(s=>add(s,id+'n'))));
  D.g.e.forEach(e=>{add(e.nl,id+'e');if(!e.ru)E('no ru '+e.nl)});(D.g.text.join('\n')+'\n'+D.g.f.join('\n')).match(/_[^_]+_/g)?.forEach(s=>{for(const t of s.match(GZ.TOK)||[])if(!lex.has(t.toLowerCase()))(unk[t]=unk[t]||[]).push(id+'g')});
  D.d.lines.forEach(l=>{add(l.nl,id+'d');if(!l.ru||!l.who)E('no ru '+l.nl)});D.p.forEach(p=>{[p.q,p.a].forEach(o=>{add(o.nl,id+'p');if(!o.ru)E('no ru '+o.nl)})});add(D.s.nl,id+'s');
  for(const t of [...D.x,...D.z,...D.v]){if(!t.why)E('no why '+t.q);if(!t.a.length||!t.a[0])E('no answer '+t.q);
   if(t.k==='c'){if(t.a.length!==1)E('c answers '+t.q);if(new Set(t.o).size!==t.o.length)E('dup opts '+t.q);if(t.o.length<2)E('few '+t.q);}
   if('gc'.includes(t.k)&&/___/.test(t.q))t.a.forEach(a=>{if(!/^[—–]$/.test(a)&&!/[а-я]/i.test(t.q.replace(/\([^)]*\)/g,'')))add(t.q.replace(/ ?\([^)]*\)/g,'').replace('___',a),t.id)});
   else if('ot'.includes(t.k)||(t.k==='n'||t.k==='q'))t.a.forEach(a=>add(a,t.id));
   else if(t.k==='c')t.a.forEach(a=>{if(!/[а-я]/i.test(a))add(a,t.id)});
   if(t.k==='c'&&t.o.some(o=>/[а-я]/i.test(o))&&/^[a-z ?]+$/i.test(t.q))E('ru opts '+t.q);
   if(t.k==='g'&&!/___/.test(t.q))E('gap? '+t.q);if(!'gctonqm'.includes(t.k))E('kind '+t.k);}
 }}
if(!only.length||only.includes(101)){const H=GZ.hulp(fs.readFileSync(C+'/hulp.txt','utf8')),E=(...x)=>P('hulp !!',...x),A=(o,w)=>{add(o.nl,w);if(!o.ru)E('no ru',o.nl);if(/[а-яё]/i.test(o.nl))E('cyr',o.nl);};
 if(H.sos.length!==6||H.tab.length!==5||H.rep.length!==6||H.brief.length!==6)E('состав',H.sos.length,H.tab.length,H.rep.length,H.brief.length);H.sos.forEach(o=>A(o,'sos'));H.tab.forEach(t=>t.l.forEach(o=>A(o,'tab '+t.t)));
 H.rep.forEach(r=>{if(!r.who||r.turns.length<4)E(r.t);r.turns.forEach(t=>{A(t,'rep '+r.t);if(t.o.length!==3||t.o.filter(x=>x.ok).length!==1)E('ответы',t.nl);t.o.forEach(o=>{A(o,'rep '+r.t);if(!o.why)E('why',o.nl);});});});
 H.brief.forEach(b=>{if(!b.subj)E(b.t);add(b.subj,'brief');b.l.forEach(l=>A(l,'brief '+b.t));const n=[...b.l.map(l=>l.ru).join().matchAll(/\{(\d)\}/g)].map(m=>+m[1]).sort().join();if(n!==b.f.map((f,i)=>i+1).join())E('поля',b.t,n);b.f.forEach(f=>f.ex||E('пример',f.t));});}
const A2=fs.existsSync(C+'/a2.txt')?GZ.parse(fs.readFileSync(C+'/a2.txt','utf8')):null;
if(A2)for(const w of A2.words){GZ.forms(w).forEach(f=>f.split(' ').forEach(x=>lex.add(x.toLowerCase())));if(seen[w.id])P('DUP',w.id,seen[w.id],'a2');seen[w.id]='a2.'+w.dag;}
if(A2&&(!only.length||only.includes(102)))for(const w of A2.words){const id='a2.'+w.dag;if(w.bad)P(id,'!! word line',w.nl);if(w.pos==='noun')nouns.push(w);if(w.pos==='verb')verbs.push(w);if(!['noun','verb','adj','adv','pron','prep','conj','num','int','phr','name'].includes(w.pos))P(id,'!! pos',w.nl,w.pos);
 GZ.forms(w).filter(f=>!w.sep||[w.nl,w.base,w.part,...w.pres,...w.past].includes(f)).forEach(f=>f.split(' ').forEach(x=>{if(x&&!sp.correct(x)&&!sp.correct(x[0].toUpperCase()+x.slice(1)))P(id,'!! spell',w.nl,x)}));}
if(A2&&(!only.length||only.includes(102)))for(const D of A2.days.filter(d=>d.n>1000)){const id='a2.'+D.n;if(D.x.length!==10)P(id,'!! x',D.x.length);if(!D.g.f.length)P(id,'!! f');D.g.t.forEach(r=>r.length!==D.g.t[0].length&&P(id,'!! table',r.join('|')));D.g.e.forEach(e=>add(e.nl,id+'e'));D.x.forEach(t=>{if(!t.why||!t.a[0])P(id,'!! task',t.q);if(t.k==='c'&&t.a.length!==1)P(id,'!! c',t.q);t.a.forEach(a=>{const f=t.q.includes('___')?t.q.replace(/ ?\([^)]*\)/g,'').replace('___',a):a;if(!/[а-я]/i.test(f))add(f,t.id)})});}
/* примеры к словам */
const EX=require('./ex.js').run(only.map(n=>n===101?'werk':n===102?'a2':String(n)));EX.out.forEach(x=>P('ex',x));EX.sents.forEach(([id,s])=>add(s,'ex '+id));
P('UNKNOWN:',Object.entries(unk).map(([k,v])=>k+(sp.correct(k)?'':'(!spell)')+'@'+v[0]).join(', '));
const env={...process.env};delete env.JAVA_TOOL_OPTIONS;const J=(m,f)=>execFileSync('java',['-Dfile.encoding=UTF-8','-Dsun.stdout.encoding=UTF-8','-Dstdout.encoding=UTF-8','-cp',`${S}/lt/lib/*:${S}/lt`,'LT',m,f],{env,maxBuffer:1e8,stdio:['ignore','pipe','ignore']}).toString();
fs.writeFileSync(S+'/s.txt',sent.map(x=>x[1]).join('\n')+'\n');
const tg=[...nouns.flatMap(n=>[n.nl,n.pl||n.nl]),...verbs.flatMap(v=>[v.past[0],v.past[1],v.part,v.pres[0],v.pres[1]].map((x,i)=>v.sep&&i!==2?x:x))];fs.writeFileSync(S+'/w.txt',tg.join('\n')+'\n');
const tag={};J('tag',S+'/w.txt').split('\n').forEach(l=>{const[a,b]=l.split('\t');if(a)tag[a]=b||''});
for(const n of nouns){const t=tag[n.nl]||'';const want=n.art==='de'?'DE_':'HET';if(!n.only&&!new RegExp(n.nl+'/ZNW:EKV:'+want).test(t))P('ART?',n.art,n.nl,'→',t.match(/ZNW\S*/g)?.join(' '));if(n.pl&&!(tag[n.pl]||'').includes(n.nl+'/ZNW:MRV'))P('PL?',n.nl,n.pl,'→',tag[n.pl]);}
for(const v of verbs){const b=v.base;const c=(f,re,l)=>{if(f&&!new RegExp(re).test(tag[f]||''))P('V?',v.nl,l,f,'→',tag[f])};c(v.past[0],b+'/WKW:VLT','past');c(v.past[1],b+'/WKW:VLT','pastpl');c(v.part,v.nl+'/WKW:VTD','part');c(v.pres[0],b+'/WKW:TGW','pres1');c(v.pres[1],b+'/WKW:TGW','pres2');}
P('--LT');J('check',S+'/s.txt').split('\n').filter(l=>l&&!/WHITESPACE|TOO_LONG|SENTENCE_START/.test(l)).forEach(l=>{const i=+l.split(' ')[0];P(sent[i-1]?.[0],l.replace(/^\d+ /,'').slice(0,230))});
P('sentences',sent.length,'words',Object.keys(seen).length);

/* Noor's Learners: one app for the Islam quizzes and the Noorani Qaida lessons. */
(function(){
'use strict';
const N='#1D2156', EN=window.QUIZ, V=window.VMAP||{shared:{},p:[]};
const app=document.getElementById('app');
const $=s=>app.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};

/* ---------- saved state (this device only) ---------- */
const KEY='noorsLearners.v1', KEY2='noorsLearners.v2';
const today=()=>new Date().toISOString().slice(0,10);
const AVATARS=['⭐','🌙','🌸','🦁','🐢','🌻','🐬','🦋','🚀','🍉'];
const newProfile=(o={})=>Object.assign({id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),name:'',avatar:'⭐',level:'little',lang:'en',voice:true,timer:true,stars:{},days:[],hifz:{},duas:{},read:[],today:{d:'',acts:[]},pathDays:0,adapt:{hi:0,lo:0}},o);
let P={profiles:{},order:[],cur:null,parent:{music:true,limit:0,focus:'auto',hidden:[]},usage:{}};
try{ const raw=localStorage.getItem(KEY2); if(raw) Object.assign(P,JSON.parse(raw));
  else { const old=JSON.parse(localStorage.getItem(KEY)||'null'); if(old&&(old.level||Object.keys(old.stars||{}).length)){ const p=newProfile(Object.assign({},old,{name:''})); p.id='c1'; P.profiles[p.id]=p; P.order=[p.id]; P.cur=p.id; if(old.music===false) P.parent.music=false } } }catch(e){}
P.parent=Object.assign({music:true,limit:0,focus:'auto',hidden:[]},P.parent||{}); P.usage=P.usage||{};
let S=P.cur&&P.profiles[P.cur]?P.profiles[P.cur]:null;
function fixS(){ if(!S) return; const d=newProfile(); for(const k in d) if(S[k]==null) S[k]=d[k]; S.hifz=S.hifz||{}; S.duas=S.duas||{}; }
fixS();
const save=()=>{ try{ if(S) P.profiles[S.id]=S; localStorage.setItem(KEY2,JSON.stringify(P)) }catch(e){} };
function useProfile(id){ if(!P.profiles[id]) return; P.cur=id; S=P.profiles[id]; fixS(); save(); }
function markToday(){const d=today(); if(!S.days.includes(d)){S.days.push(d);S.days=S.days.slice(-60);save()}}
function doneAct(key){ if(!S) return; if(S.today.d!==today()) S.today={d:today(),acts:[]}; if(!S.today.acts.includes(key)){ S.today.acts.push(key); const p=todayPath(); if(p.length&&p.every(st=>S.today.acts.includes(st.key))&&!S.today.complete){ S.today.complete=true; S.pathDays=(S.pathDays||0)+1; } save(); } }
function streak(){const set=new Set(S.days);let n=0;const d=new Date();for(;;){const k=d.toISOString().slice(0,10);if(set.has(k)){n++;d.setDate(d.getDate()-1)}else if(n===0&&k===new Date().toISOString().slice(0,10)){d.setDate(d.getDate()-1)}else break}return n}
const getStars=(lv,key)=>((S.stars[lv]||{})[key])||0;
function setStars(lv,key,n){S.stars[lv]=S.stars[lv]||{}; if(n>(S.stars[lv][key]||0)){S.stars[lv][key]=n} save()}
const totalStars=()=>Object.values(S.stars).reduce((a,o)=>a+Object.values(o).reduce((x,y)=>x+y,0),0)+(window.SURAHS||[]).reduce((a,s)=>a+surahStars(s.n),0)+Object.values(S.duas||{}).reduce((a,d)=>a+(d.known?1:0),0)+Object.values(S.stories||{}).reduce((a,b)=>a+b,0)+Object.values(S.sahaba||{}).reduce((a,b)=>a+b,0)+Object.keys((S.adab||{}).ok||{}).length;
function surahStars(n){const h=S.hifz[n]; if(!h) return 0; return h.done?3:h.repeated?2:h.listened?1:0}

/* ---------- languages ---------- */
const LANGS={en:{name:'English',dir:'ltr',tts:null},sv:{name:'Svenska',dir:'ltr',tts:'sv',file:'js/data-sv.js'},ar:{name:'العربية',dir:'rtl',tts:'ar',file:'js/data-ar.js'}};
let draftLang=null;
const curLang=()=>(S&&S.lang)||draftLang||'en';
const t=k=>{const u=window.UI[curLang()]||window.UI.en; return u[k]!=null?u[k]:window.UI.en[k]};
function loadLang(l){return new Promise(res=>{if(l==='en'||(window.QUIZ_I18N||{})[l]) return res(); const s=document.createElement('script'); s.src=LANGS[l].file; s.onload=res; s.onerror=res; document.head.appendChild(s)})}
function applyLang(){if(!S)return;document.documentElement.lang=S.lang;document.documentElement.dir=LANGS[S.lang].dir;document.title=t('app')}
function Q(i){const e=EN[i]; const ex=((window.EXTRA_QS||{})[i]||[]).map(x=>Object.assign({a:x.a,extra:true},x[S.lang]||x.en));
  if(S.lang==='en') return ex.length?Object.assign({},e,{qs:e.qs.concat(ex)}):e;
  const tr=((window.QUIZ_I18N||{})[S.lang]||[])[i]; if(!tr) return Object.assign({},e,{qs:e.qs.concat(ex)});
  return {title:tr.title,chips:tr.chips,scenes:e.scenes,qs:e.qs.map((q,k)=>({q:tr.qs[k].q,o:tr.qs[k].o,a:q.a,f:tr.qs[k].f})).concat(ex)}}

/* ---------- levels ---------- */
const LEVELS={
  little:  {n:5, time:0,  tries:2, auto:true,  shuffle:false, picks:3},
  explorer:{n:10,time:25, tries:1, auto:false, shuffle:false, picks:4},
  champion:{n:20,time:12, tries:1, auto:false, shuffle:true,  picks:6}
};
const LV=()=>LEVELS[S.level||'little'];

/* ---------- art ---------- */
const flower=(()=>{let d='';for(let i=0;i<=360;i+=3){const a=i*Math.PI/180,r=44+6*Math.cos(a*10);d+=(i?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}return d+'Z'})();
const mascot=(happy=true)=>`<svg viewBox="-60 -60 120 120" aria-hidden="true"><path d="${flower}" fill="#FFD54A" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><circle cx="-15" cy="-8" r="6" fill="${N}"/><circle cx="15" cy="-8" r="6" fill="${N}"/><circle cx="-13" cy="-10" r="2" fill="#fff"/><circle cx="17" cy="-10" r="2" fill="#fff"/><circle cx="-28" cy="8" r="7" fill="#FF8A80" opacity=".8"/><circle cx="28" cy="8" r="7" fill="#FF8A80" opacity=".8"/>${happy?`<path d="M-13 8 Q0 26 13 8 Z" fill="${N}"/>`:`<ellipse cx="0" cy="13" rx="5" ry="7" fill="${N}"/>`}</svg>`;
const lantern=`<svg width="46" height="112" viewBox="0 0 54 130" aria-hidden="true"><line x1="27" y1="0" x2="27" y2="22" stroke="${N}" stroke-width="3"/><rect x="17" y="20" width="20" height="10" rx="3" fill="#F7A93B" stroke="${N}" stroke-width="3"/><ellipse cx="27" cy="62" rx="20" ry="32" fill="#FFD54A" stroke="${N}" stroke-width="3"/><path d="M27 30v64M17 36q-6 26 0 52M37 36q6 26 0 52" stroke="#F7A93B" stroke-width="3" fill="none"/><rect x="17" y="92" width="20" height="10" rx="3" fill="#F7A93B" stroke="${N}" stroke-width="3"/><line x1="27" y1="102" x2="27" y2="114" stroke="${N}" stroke-width="3"/><circle cx="27" cy="118" r="4" fill="#FF8A80" stroke="${N}" stroke-width="2"/></svg>`;
const mosque=`<svg class="mosque-band" viewBox="0 0 1200 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#33C49B"><path d="M120 70a50 42 0 0 1 100 0z"/><rect x="104" y="68" width="132" height="42"/><path d="M980 70a50 42 0 0 1 100 0z"/><rect x="964" y="68" width="132" height="42"/><path d="M500 64a100 76 0 0 1 200 0z"/><rect x="480" y="60" width="240" height="50"/><rect x="440" y="20" width="24" height="90"/><path d="M436 22l16-30 16 30z"/><rect x="736" y="20" width="24" height="90"/><path d="M732 22l16-30 16 30z"/></g><rect x="0" y="100" width="1200" height="10" fill="#23A27C"/></svg>`;
const star=on=>`<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z" fill="${on?'#FFD54A':'#fff'}" stroke="${N}" stroke-width="2" stroke-linejoin="round"/></svg>`;
const starRow=(n,cls='stars')=>`<span class="${cls}" role="img" aria-label="${n} / 3">${[0,1,2].map(i=>star(i<n)).join('')}</span>`;
const DEFS=`<defs><linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62BFFB"/><stop offset="1" stop-color="#D3F1FD"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#FFF6C2" stop-opacity=".95"/><stop offset=".6" stop-color="#FFE27A" stop-opacity=".35"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient></defs>`;
const scene=key=>`<svg viewBox="0 330 440 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}<rect x="0" y="0" width="440" height="720" fill="url(#skyS)"/><path d="M0 640 Q110 600 220 632 T440 628 V720 H0Z" fill="#33C49B"/>${(window.SCENES||{})[key]||''}</svg>`;
const teacherFace=`<svg class="face" viewBox="0 0 60 64" aria-hidden="true"><circle cx="30" cy="35" r="17" fill="#d9a47e"/><path d="M13 24 Q30 4 47 24 Z" fill="#fff" stroke="${N}" stroke-width="2"/><path d="M15 40 Q17 56 30 57 Q43 56 45 40 Q40 47 30 47 Q20 47 15 40Z" fill="#3a2a22"/><circle cx="24" cy="33" r="2" fill="${N}"/><circle cx="36" cy="33" r="2" fill="${N}"/><path d="M25 41 Q30 44 35 41" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const kidFace=c=>`<svg class="face" viewBox="0 0 60 64" aria-hidden="true"><path d="M30 9 Q8 10 8 36 Q8 58 30 60 Q52 58 52 36 Q52 10 30 9Z" fill="${c}"/><circle cx="30" cy="34" r="17" fill="#f1c7a6"/><circle cx="24" cy="32" r="2" fill="${N}"/><circle cx="36" cy="32" r="2" fill="${N}"/><path d="M25 40 Q30 45 35 40" stroke="${N}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const capFace=`<svg class="face" viewBox="0 0 60 64" aria-hidden="true"><path d="M14 24 Q30 6 46 24 Z" fill="#fff" stroke="${N}" stroke-width="2"/><circle cx="30" cy="36" r="17" fill="#c99470"/><circle cx="24" cy="34" r="2" fill="${N}"/><circle cx="36" cy="34" r="2" fill="${N}"/><path d="M25 42 Q30 47 35 42" stroke="${N}" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;

/* ---------- sound ---------- */
let ac=null, master=null, cur=null, seq=0;
const bufs={};
function unlock(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;ac=new A();master=ac.createGain();master.connect(ac.destination)}if(ac.state==='suspended')ac.resume()}catch(e){}
  try{if(window.speechSynthesis&&curLang()!=='en'){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}}
async function load(path){if(bufs[path]) return bufs[path]; if(!ac) throw 0; const r=await fetch(path); if(!r.ok) throw 0; const ab=await r.arrayBuffer(); return bufs[path]=await new Promise((res,rej)=>ac.decodeAudioData(ab,res,rej))}
function tone(f0,f1,dur,peak,delay=0,type='triangle'){if(!ac) return; const n=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain(); o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+dur);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(peak,n+.02);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(g);g.connect(master||ac.destination);o.start(n);o.stop(n+dur+.05)}
const sfxRight=()=>[523,659,784,1047].forEach((f,k)=>tone(f,f,.4,.15,k*.08));
const sfxWrong=()=>{tone(330,220,.35,.12,0,'sine');tone(262,196,.4,.1,.12,'sine')};
const sfxTick=()=>tone(880,860,.06,.06,0,'sine');
let ttsVoice=null;
function pickTTS(){try{const code=LANGS[curLang()].tts; if(!code||!window.speechSynthesis) return null; const vs=speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith(code));
  for(const r of [/natural|neural|online/i,/google/i]){const v=vs.find(x=>r.test(x.name)); if(v) return v} return vs[0]||null}catch(e){return null}}
if(window.speechSynthesis) speechSynthesis.onvoiceschanged=()=>{ttsVoice=pickTTS()};
function stopVoice(){seq++; try{cur&&cur.stop()}catch(e){} cur=null; try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){} app.querySelectorAll('.reading').forEach(x=>x.classList.remove('reading'))}
function playBuf(b,start,dur){return new Promise(res=>{try{const s=ac.createBufferSource();s.buffer=b;s.connect(master);s.onended=()=>res();cur=s;dur!=null?s.start(0,start,dur):s.start()}catch(e){res()}})}
function speak(text,lang){return new Promise(res=>{let done=false;const f=()=>{if(!done){done=true;res()}};
  try{if(!window.speechSynthesis||!speechSynthesis.getVoices().length){setTimeout(f,Math.min(2500,400+text.length*45));return}
    if(!ttsVoice) ttsVoice=pickTTS(); const u=new SpeechSynthesisUtterance(text); u.lang=ttsVoice?ttsVoice.lang:(lang||'en-US'); if(ttsVoice) u.voice=ttsVoice; u.rate=.9; u.onend=u.onerror=f; setTimeout(f,Math.max(3000,text.length*160)); speechSynthesis.speak(u)}catch(e){f()}})}
/* items: {sp:'s'|'p', part, key} recorded English clips, or {text} spoken by the device voice. */
async function say(items){stopVoice(); const id=seq; if(!S.voice) return;
  for(const it of items){ if(id!==seq) return; if(it.el) it.el.classList.add('reading');
    if(S.lang==='en'&&it.key){ const map=it.sp==='s'?V.shared:(V.p[it.part]||{}); const e=map[it.key]; const path=it.sp==='s'?'voice/voice-shared.mp3':`voice/voice-part${it.part+1}.mp3`;
      const b=bufs[path]; if(e&&b) await playBuf(b,e.s,e.d); else if(it.text) await speak(plain(it.text)); }
    else if(it.text){ await speak(plain(it.text).replace(/ﷺ/g,t('saw'))); }
    if(it.el) it.el.classList.remove('reading'); }
}

/* ---------- frame ---------- */
function topBar(title,backTo){
  return `<div class="top">${backTo?`<a class="chip backbtn" href="#${backTo}" aria-label="${esc(t('back'))}">◀</a>`:''}
  <div class="title">${esc(title)}</div>
  ${S?`<span class="chip" title="${esc(t('stars'))}">${star(true)} ${totalStars()}</span>`:''}
  <label class="sr" for="langSel">Language</label>
  <select class="chip" id="langSel">${Object.entries(LANGS).map(([k,v])=>`<option value="${k}"${k===curLang()?' selected':''}>${v.name}</option>`).join('')}</select></div>`;
}
function wire(){const sel=$('#langSel'); if(sel) sel.onchange=async()=>{stopVoice(); await loadLang(sel.value); if(!S){draftLang=sel.value;return route()} S.lang=sel.value; ttsVoice=null; save(); applyLang(); route()}}

/* ---------- Today's path: one short step from each world, chosen from the child's progress ---------- */
const dayNo=()=>Math.floor(Date.now()/864e5);
const visibleEps=()=>WD.map((e,i)=>i).filter(i=>!(P.parent.hidden||[]).includes(i));
function quranSteps(){
  const out=[], lv=S.level, H=S.hifz||{};
  const sName=n=>{const s=SUR.find(x=>x.n===n);return s?s.en:''};
  const rev=SUR.filter(s=>H[s.n]&&H[s.n].done&&(Date.now()-new Date(H[s.n].last||H[s.n].done))/864e5>7)[0];
  if(rev) out.push({w:'quran',key:'surah-'+rev.n,href:'surah-'+rev.n+'-memo',icon:'📖',title:t('st_review').replace('{s}',sName(rev.n))});
  const next=SUR.find(s=>!(H[s.n]&&H[s.n].done));
  let sur=null; if(next){ const h=H[next.n]||{}; const mode=!h.listened?'listen':!h.repeated?'repeat':'memo';
    sur={w:'quran',key:'surah-'+next.n,href:'surah-'+next.n+(mode==='listen'?'':'-'+mode),icon:'📖',title:t('st_'+mode).replace('{s}',next.en)}; }
  let let_=null; const pr=getStars(lv,'qaida1p'), rd=(S.read||[]).length, R=(window.READER||[]).length;
  if(!(S.today.acts||[]).includes('qaida-learn')&&!pr&&!S.learnedLetters) let_={w:'quran',key:'qaida-learn',href:'qaida',icon:'اب',title:t('st_learn')};
  else if(pr<2) let_={w:'quran',key:'qaida-practice',href:'qaida-practice',icon:'اب',title:t('st_practice')};
  else if(rd<R) let_={w:'quran',key:'qaida-read',href:'qaida-read',icon:'اب',title:t('st_read')};
  else if(getStars(lv,'qshape')<2) let_={w:'quran',key:'qaida-shapes',href:'qaida-shapes',icon:'اب',title:t('shapes')};
  const alt=dayNo()%2===0?[let_,sur]:[sur,let_];
  alt.forEach(x=>x&&out.push(x));
  if(!out.length) out.push({w:'quran',key:'qaida-practice',href:'qaida-practice',icon:'اب',title:t('st_practice')});
  return out;
}
function islamSteps(){ const lv=S.level; const order=EN.map((e,i)=>i).sort((x,y)=>getStars(lv,'t'+x)-getStars(lv,'t'+y)||x-y);
  return order.slice(0,2).map(i=>({w:'islam',key:'topic-'+(i+1),href:(getStars(lv,'t'+i)?'topic-':'learn-')+(i+1),icon:'🕌',title:t(getStars(lv,'t'+i)?'st_quiz':'st_learnq').replace('{t}',Q(i).title)})); }
function duaSteps(){ const td=today(); const list=DUA.slice().sort((x,y)=>((S.duas[x.id]||{}).days||[]).length-((S.duas[y.id]||{}).days||[]).length);
  const d=list.find(x=>!(((S.duas[x.id]||{}).days||[]).includes(td)))||list[0];
  const extra=EN[20]?{w:'duas',key:'topic-21',href:'topic-21',icon:'🌷',title:t('st_quiz').replace('{t}',Q(20).title)}:null;
  return [{w:'duas',key:'dua',href:'dua-'+d.id,icon:d.icon,title:t('st_dua').replace('{t}',d['t_'+S.lang]||d.t_en)},extra].filter(Boolean); }
function wordSteps(){ const lv=S.level, vis=visibleEps(); if(!vis.length) return [];
  const unseen=vis.filter(i=>!getStars(lv,'w'+i)); const out=[];
  if(unseen.length){ const i=unseen[0]; out.push({w:'words',key:'ep-'+(i+1),href:'ep-'+(i+1),icon:'🎬',title:t('st_watch').replace('{t}',epTitle(WD[i]))}); }
  const g=vis.filter(i=>getStars(lv,'w'+i)>0&&getStars(lv,'w'+i)<3).sort((x,y)=>getStars(lv,'w'+x)-getStars(lv,'w'+y))[0];
  if(g!=null) out.push({w:'words',key:'ep-'+(g+1)+'-game',href:'ep-'+(g+1)+'-game',icon:'🎮',title:t('st_game').replace('{t}',epTitle(WD[g]))});
  if(!out.length){ const i=vis[dayNo()%vis.length]; out.push({w:'words',key:'ep-'+(i+1)+'-game',href:'ep-'+(i+1)+'-game',icon:'🎮',title:t('st_game').replace('{t}',epTitle(WD[i]))}); }
  return out; }
function todayPath(){
  if(!S) return []; if(S.today.d!==today()) S.today={d:today(),acts:[]};
  if(S.today.path&&S.today.pathFor===S.level+'|'+P.parent.focus+'|'+S.lang) return S.today.path;
  const W={quran:quranSteps(),islam:islamSteps(),duas:duaSteps(),words:wordSteps()};
  let worlds=['quran','islam','duas','words'], f=P.parent.focus;
  const path=[];
  if(f&&f!=='auto'&&W[f]){ worlds=[f,...worlds.filter(x=>x!==f)]; }
  worlds.forEach(w=>{ if(W[w][0]) path.push(W[w][0]) });
  if(f&&f!=='auto'&&W[f]&&W[f][1]) path.splice(1,0,W[f][1]);
  S.today.path=path; S.today.pathFor=S.level+'|'+P.parent.focus+'|'+S.lang; save();
  return path;
}
const langSelect=()=>`<label class="sr" for="langSel">Language</label><select class="chip" id="langSel">${Object.entries(LANGS).map(([k,v])=>`<option value="${k}"${k===S.lang?' selected':''}>${v.name}</option>`).join('')}</select>`;
const WORLDS=[['quran','world-quran','📖','pw1'],['islam','quizzes','🕌','pw2'],['duas','duas','🤲','pw3'],['words','words','🔤','pw4'],['land','land','🧮','pw5']];

/* ---------- home ---------- */
function home(){
  if(!S) return whoPage();
  const path=todayPath(), acts=S.today.acts||[], n=path.filter(s=>acts.includes(s.key)).length, all=path.length&&n===path.length;
  app.innerHTML=`<div class="top"><a class="chip pchip" href="#who" aria-label="${esc(t('whoTitle'))}"><span class="av">${S.avatar}</span>${esc(S.name||'')}</a><div class="title"></div>
    <span class="chip">${star(true)} ${totalStars()}</span><span class="chip">🔥 ${streak()}</span>${langSelect()}</div>
  <section class="hero hero2"><div class="noor">${mascot()}</div><div><h1>${esc(t('salam').replace('{n}',S.name||t('app')))}</h1><p>${esc(t('lv_'+S.level))} · ${esc(t('lv_'+S.level+'_age'))}</p></div></section>
  <section class="today panel"><div class="thead"><h2>${esc(t('todayPath'))}</h2><span class="tcount">${esc(t('todayD').replace('{a}',n).replace('{b}',path.length))}</span></div>
    <div class="tbar2"><i style="width:${path.length?Math.round(n/path.length*100):0}%"></i></div>
    ${all?`<div class="tdone">🎉 ${esc(t('pathDone'))} <small>${esc(t('pathDays').replace('{n}',S.pathDays||1))}</small></div>`:''}
    <ol class="steps">${path.map((st,i)=>{const d=acts.includes(st.key);return `<li class="step${d?' done':''}"><a href="#${st.href}"><span class="sic${st.icon.length<=2&&/[؀-ۿ]/.test(st.icon)?' ar':''}">${d?'✓':st.icon}</span><span class="stx"><small>${esc(t('w_'+st.w))}</small><b>${esc(st.title)}</b></span><span class="sgo">${d?esc(t('doneLbl')):esc(t('go'))+' ▶'}</span></a></li>`}).join('')}</ol></section>
  <h2 class="sec">${esc(t('explore'))}</h2>
  <div class="worlds">${WORLDS.map(([k,h,ic,c])=>`<a class="world ${c}" href="${k==='land'?'land.html':'#'+h}"><span class="wic">${ic}</span><b>${esc(t('w_'+k))}</b><span>${esc(t('w_'+k+'_d'))}</span></a>`).join('')}</div>
  <p style="text-align:center;margin:22px 0 0"><a class="small" href="#parents" style="text-decoration:none;color:inherit">🔒 ${esc(t('forParents'))}</a></p>`;
  wire(); if(all&&!S.today.cheered){ S.today.cheered=true; save(); confetti(60); unlock(); }
}

/* ---------- who is learning (child profiles) ---------- */
function whoPage(adding){
  const list=P.order.map(id=>P.profiles[id]).filter(Boolean);
  if(!list.length||adding){ let av=AVATARS[list.length%AVATARS.length], lv='little', lg=(S&&S.lang)||'en';
    const draw=()=>{ app.innerHTML=`<div class="top">${list.length?`<a class="chip backbtn" href="#who">◀</a>`:''}<div class="title">${esc(t('addChild'))}</div></div>
      <section class="hero"><div class="noor">${mascot()}</div><h1>${esc(t('app'))}</h1><p>${esc(t('tag'))}</p></section>
      <div class="panel"><label class="flabel" for="cname">${esc(t('childName'))}</label><input id="cname" class="tinput" maxlength="20" autocomplete="off">
      <p class="ferr" id="cerr"></p>
      <div class="flabel">${esc(t('chooseAvatar'))}</div><div class="avs">${AVATARS.map(x=>`<button class="avb" data-a="${x}" aria-pressed="${x===av}">${x}</button>`).join('')}</div>
      <div class="flabel">${esc(t('chooseLevel'))}</div><div class="levels">${['little','explorer','champion'].map(k=>`<button class="lv" data-lv="${k}" aria-pressed="${lv===k}"><b>${esc(t('lv_'+k))}</b><span class="age">${esc(t('lv_'+k+'_age'))}</span><small>${esc(t('lv_'+k+'_d'))}</small></button>`).join('')}</div>
      <div class="flabel">${esc(t('chooseLang'))}</div><div class="row" style="justify-content:flex-start">${Object.entries(LANGS).map(([k,v])=>`<button class="small" data-lg="${k}" aria-pressed="${lg===k}">${v.name}</button>`).join('')}</div>
      <div class="row" style="margin-top:18px"><button class="big mint" id="mk">${esc(t('create'))}</button></div></div>`;
      const nm=$('#cname'); nm.oninput=()=>{$('#cerr').textContent=''};
      app.querySelectorAll('.avb').forEach(b=>b.onclick=()=>{av=b.dataset.a;keep();draw()});
      app.querySelectorAll('.lv').forEach(b=>b.onclick=()=>{lv=b.dataset.lv;keep();draw()});
      app.querySelectorAll('[data-lg]').forEach(b=>b.onclick=async()=>{lg=b.dataset.lg;keep();await loadLang(lg);if(!S){draftLang=lg;document.documentElement.lang=lg;document.documentElement.dir=LANGS[lg].dir}draw()});
      $('#mk').onclick=async()=>{ const name=nm.value.trim(); if(!name){ $('#cerr').textContent=t('childName')+' ✱'; nm.focus(); return }
        const p=newProfile({name,avatar:av,level:lv,lang:lg}); P.profiles[p.id]=p; P.order.push(p.id); useProfile(p.id); await loadLang(lg); applyLang(); unlock(); location.hash='home'; route(); };
      nm.value=draftName; };
    let draftName=''; const keep=()=>{ const nm=$('#cname'); if(nm) draftName=nm.value };
    draw(); return; }
  app.innerHTML=`<div class="top">${S?`<a class="chip backbtn" href="#home">◀</a>`:''}<div class="title">${esc(t('whoTitle'))}</div></div>
    <section class="hero"><div class="noor">${mascot()}</div><h1>${esc(t('whoTitle'))}</h1></section>
    <div class="kids">${list.map(p=>`<button class="kid" data-id="${p.id}"><span class="av big">${p.avatar}</span><b>${esc(p.name||'⭐')}</b><small>${esc((window.UI[p.lang]||window.UI.en)['lv_'+p.level])}</small></button>`).join('')}
    <a class="kid add" href="#who-add"><span class="av big">＋</span><b>${esc(t('addChild'))}</b></a></div>`;
  app.querySelectorAll('.kid[data-id]').forEach(b=>b.onclick=async()=>{ useProfile(b.dataset.id); await loadLang(S.lang); applyLang(); unlock(); location.hash='home'; route(); });
}

/* ---------- Qur'an & Arabic world ---------- */
function worldQuran(){
  const R=window.READER||[];
  app.innerHTML=topBar(t('w_quran'),'home')+`<div class="hub">
    <a class="path p2" href="#qaida"><span class="ic ar">ا ب ت</span><span><b>${esc(t('qaida'))}</b><span>${esc(t('learn'))} · ${esc(t('practice'))}</span></span>${starRow(getStars(S.level,'qaida1p'))}</a>
    <a class="path p2b" href="#qaida-read"><span class="ic ar">كَتَبَ</span><span><b>${esc(t('readWords'))}</b><span>${(S.read||[]).length} / ${R.length}</span></span>${starRow(getStars(S.level,'qread'))}</a>
    <a class="path p2" href="#qaida-shapes"><span class="ic ar">بـ ـبـ</span><span><b>${esc(t('shapes'))}</b><span>${esc(t('shapes_d'))}</span></span>${starRow(getStars(S.level,'qshape'))}</a>
    <a class="path p5" href="#surahs"><span class="ic">📖</span><span><b>${esc(t('surahs'))}</b><span>${esc(t('surahs_d'))}</span></span>${starRow(Math.round(SUR.reduce((x,s)=>x+surahStars(s.n),0)/SUR.length))}</a></div>`;
  wire();
}

/* ---------- topic list ---------- */
function topics(){
  app.innerHTML=topBar(t('choose'),'home')+`<a class="panel ttile" href="#videos"><span class="dic">🎬</span><span><b>${esc(t('videos'))}</b><br><small>${esc(t('videosSub'))}</small></span><span class="tarrow">›</span></a><a class="panel ttile" href="#stories"><span class="dic">📜</span><span><b>${esc(t('stories'))}</b><br><small>${esc(t('storiesSub'))}</small></span><span class="tarrow">›</span></a><a class="panel ttile" href="#sahaba"><span class="dic">🌟</span><span><b>${esc(t('sahaba'))}</b><br><small>${esc(t('sahabaSub'))}</small></span><span class="tarrow">›</span></a><p style="margin:0 4px 12px;font-weight:600">${esc(t('lv_'+S.level))} · ${esc(t('lv_'+S.level+'_d'))}</p>
  <div class="topics">${EN.map((e,i)=>`<a class="topic" href="#topic-${i+1}"><span class="pic">${scene(e.scenes[0])}</span><span class="tx"><b>${esc(Q(i).title)}</b>${starRow(getStars(S.level,'t'+i))}</span></a>`).join('')}</div>`;
  wire();
}


/* ---------- Learn first: a narrated story lesson that teaches the facts the quiz will check ---------- */
let pendingSet=null;
function learnTopic(p){
  stopVoice(); const L=LV(), q=Q(p), n=Math.min(L.n,q.qs.length);
  const prev=(S.learned||{})[p]||[];
  const pool=[...Array(q.qs.length).keys()], fresh=pool.filter(i=>!prev.includes(i));
  const order=(fresh.length>=n?shuffle(fresh):shuffle(fresh).concat(shuffle(pool.filter(i=>prev.includes(i))))).slice(0,n);
  let k=0, auto=S.autoLearn!==false, run=0;
  const scenes=EN[p].scenes;
  async function go(){
    const me=++run; stopVoice();
    const qi=order[k], qq=q.qs[qi], qk=qq.extra?'x':qi;
    app.innerHTML=topBar(q.title,'topic-'+(p+1))+`<div class="qcard lcardx">
      <div class="progress">${order.map((_,j)=>`<i class="${j<k?'ok':''}${j===k?' now':''}"></i>`).join('')}</div>
      <div class="lpic">${scene(scenes[k%scenes.length])}</div>
      <div class="lkicker">💡 ${esc(t('didYouKnow'))}</div>
      <div class="qtext" id="lq">${qq.q}</div>
      <div class="lans" id="la"><span class="tick2">✓</span>${esc(plain(qq.o[qq.a]))}</div>
      <div class="fact" id="lf">${qq.f}</div>
      <div class="row" style="margin-top:14px"><button class="small" id="lp" ${k===0?'disabled':''}>◀ ${esc(t('prevS'))}</button><button class="small" id="lr">🔊</button><button class="small" id="lauto" aria-pressed="${auto}">⏯ ${esc(t('autoPlay'))}</button><button class="big mint" id="ln">${esc(k<order.length-1?t('next'):t('startQuiz'))} ▶</button></div></div>`;
    wire();
    const nextSlide=()=>{ if(k<order.length-1){k++;go()} else finish() };
    $('#ln').onclick=()=>{run++;nextSlide()}; $('#lp').onclick=()=>{if(k>0){run++;k--;go()}};
    $('#lr').onclick=()=>{unlock();speakIt()}; $('#lauto').onclick=e=>{auto=!auto;S.autoLearn=auto;save();e.currentTarget.setAttribute('aria-pressed',auto)};
    async function speakIt(){ const items=S.lang==='en'?[{part:p,key:'q'+qk,el:$('#lq'),text:qq.q},{part:p,key:'a'+qk,el:$('#la'),text:`${t('answerIs')} ${plain(qq.o[qq.a])}.`},{part:p,key:'f'+qk,el:$('#lf'),text:qq.f}]
        :[{text:qq.q,el:$('#lq')},{text:plain(qq.o[qq.a]),el:$('#la')},{text:qq.f,el:$('#lf')}]; await say(items); }
    if(S.voice){ await speakIt(); if(me===run&&auto){ await new Promise(r=>setTimeout(r,900)); if(me===run) nextSlide(); } }
  }
  function finish(){
    stopVoice(); S.learned=S.learned||{}; S.learned[p]=[...new Set([...(S.learned[p]||[]),...order])]; save(); markToday();
    pendingSet={p,order:order.slice()};
    app.innerHTML=topBar(q.title,'topic-'+(p+1))+`<div class="qcard endcard"><div class="noor">${mascot()}</div><h2>${esc(t('nowQuiz'))}</h2>
      <div class="row"><a class="big mint" href="#topic-${p+1}" style="text-decoration:none">${esc(t('startQuiz'))} ▶</a></div></div>`;
    confetti(20); sfxRight();
  }
  if(S.lang==='en'&&S.voice){ app.innerHTML=topBar(q.title,'quizzes')+`<div class="qcard"><p>${esc(t('loading'))}</p></div>`; unlock(); load(`voice/voice-part${p+1}.mp3`).catch(()=>{}).then(go); } else go();
}

/* ---------- quiz ---------- */
let G=null, timerId=null;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function quizStart(p){
  stopVoice(); const L=LV(), q=Q(p), best=getStars(S.level,'t'+p);
  app.innerHTML=topBar(q.title,'quizzes')+`<div class="qcard startcard"><div class="noor">${mascot()}</div>
    <h2 style="margin:8px 0 4px">${esc(q.title)}</h2>
    <p style="margin:0 0 6px;font-weight:600;color:var(--ink2)">${esc(t('lv_'+S.level))} · ${esc(t('lv_'+S.level+'_d'))}</p>
    ${best?`<p style="margin:0 0 8px">${esc(t('best'))}: ${starRow(best)}</p>`:''}
    <div class="row" style="margin:14px 0">${pendingSet&&pendingSet.p===p?'':`<a class="big mint" href="#learn-${p+1}" style="text-decoration:none">${esc(t('learnFirst'))}</a>`}<button class="big${pendingSet&&pendingSet.p===p?' mint':''}" id="go">${esc(t('start'))}</button><a class="big" href="#watch-${p+1}" style="text-decoration:none;color:inherit">🎬 ${esc(t('watch'))}</a></div>
    <div class="row"><button class="small" id="vbtn" aria-pressed="${S.voice}">🔊 ${esc(t('voice'))}: ${esc(S.voice?t('on'):t('off'))}</button>
    ${L.time?`<button class="small" id="tbtn" aria-pressed="${S.timer}">⏱ ${esc(t('timer'))}: ${esc(S.timer?t('on'):t('off'))}</button>`:''}</div></div>`;
  wire();
  $('#vbtn').onclick=e=>{S.voice=!S.voice;save();e.currentTarget.setAttribute('aria-pressed',S.voice);e.currentTarget.textContent=`🔊 ${t('voice')}: ${S.voice?t('on'):t('off')}`};
  const tb=$('#tbtn'); if(tb) tb.onclick=e=>{S.timer=!S.timer;save();e.currentTarget.setAttribute('aria-pressed',S.timer);e.currentTarget.textContent=`⏱ ${t('timer')}: ${S.timer?t('on'):t('off')}`};
  $('#go').onclick=async e=>{ unlock(); const b=e.currentTarget; b.disabled=true; b.textContent=t('loading');
    if(S.lang==='en'&&S.voice){ try{ await load(`voice/voice-part${p+1}.mp3`) }catch(err){} load('voice/voice-shared.mp3').catch(()=>{}); } else ttsVoice=pickTTS();
    const order=pendingSet&&pendingSet.p===p?shuffle(pendingSet.order):shuffle([...Array(Q(p).qs.length).keys()]).slice(0,L.n); pendingSet=null;
    G={p,order,i:0,score:0,res:[]}; markToday(); showQ(); };
}
function showQ(){
  clearInterval(timerId); stopVoice();
  const L=LV(), qi=G.order[G.i], q=Q(G.p).qs[qi], qk=q.extra?'x':qi;
  const optIdx=L.shuffle?shuffle([0,1,2]):[0,1,2];
  const lets=t('letters');
  const timed=L.time&&S.timer;
  app.innerHTML=topBar(Q(G.p).title,'quizzes')+`<div class="qcard">
    <div class="progress">${G.order.map((_,k)=>`<i class="${G.res[k]||''}${k===G.i?' now':''}"></i>`).join('')}</div>
    <div class="qhead"><span class="chip">${esc(t('question'))} ${G.i+1} ${esc(t('of'))} ${G.order.length}</span>
      <button class="chip" id="listen" aria-label="${esc(t('listen'))}">🔊 ${esc(t('listen'))}</button>
      ${timed?`<div class="timer" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="#fff" stroke="${N}" stroke-width="4"/><circle id="arc" cx="32" cy="32" r="22" fill="none" stroke="#34C49B" stroke-width="7" stroke-linecap="round" transform="rotate(-90 32 32)" stroke-dasharray="138.2" stroke-dashoffset="0"/></svg><b id="tnum">${L.time}</b></div>`:''}</div>
    <div class="qtext" id="qt">${q.q}</div>
    <div class="opts">${optIdx.map((o,k)=>`<button class="opt" data-o="${o}"><span class="let">${lets[k]}</span><span>${esc(plain(q.o[o]))}</span></button>`).join('')}</div>
    <div class="feedback" id="fb"></div></div>`;
  wire();
  let tries=0, over=false;
  const opts=[...app.querySelectorAll('.opt')];
  const readItems=()=>S.lang==='en'
    ?[{sp:'s',key:'n'+G.i,text:`${t('question')} ${G.i+1}.`},{part:G.p,key:'q'+qk,el:$('#qt'),text:q.q},...opts.map((el,k)=>({part:G.p,key:`o${qk}_${el.dataset.o}`,el,text:`${lets[k]}. ${plain(q.o[el.dataset.o])}.`}))]
    :[{text:`${t('question')} ${G.i+1}.`},{text:q.q,el:$('#qt')},...opts.map((el,k)=>({text:`${lets[k]}. ${plain(q.o[el.dataset.o])}.`,el}))];
  $('#listen').onclick=()=>{unlock(); say(readItems())};
  const finishQ=(ok,half)=>{ over=true; clearInterval(timerId);
    G.res[G.i]=ok?(half?'half':'ok'):'bad'; if(ok) G.score+=half?.5:1;
    opts.forEach(el=>{el.disabled=true; const o=+el.dataset.o; if(o===q.a) el.classList.add('right'); else el.classList.add('dim')});
    const cheer=t('cheers')[G.i%6];
    const fb=$('#fb'); fb.classList.add('on');
    fb.innerHTML=`<div class="say">${ok?esc(cheer):esc(t('answerIs'))+': '+esc(plain(q.o[q.a]))}</div>
      <div class="fact" id="fact">${q.f}</div>
      <button class="big" id="nextBtn">${esc(G.i+1<G.order.length?t('next'):t('finish'))} ${S.lang==='ar'?'◀':'▶'}</button>`;
    $('#nextBtn').onclick=()=>{G.i++; G.i<G.order.length?showQ():endQuiz()};
    if(ok) confetti(14);
    const items=S.lang==='en'?(ok?[{sp:'s',key:'c'+(G.i%6),text:cheer},{part:G.p,key:'f'+qk,el:$('#fact'),text:q.f}]:[{part:G.p,key:'a'+qk,text:`${t('answerIs')} ${plain(q.o[q.a])}.`},{part:G.p,key:'f'+qk,el:$('#fact'),text:q.f}])
      :(ok?[{text:cheer},{text:q.f}]:[{text:`${t('answerIs')} ${plain(q.o[q.a])}.`},{text:q.f}]);
    say(items);
    $('#nextBtn').focus({preventScroll:true});
  };
  opts.forEach(el=>el.onclick=()=>{ if(over) return; unlock(); stopVoice(); const o=+el.dataset.o;
    if(o===q.a){ sfxRight(); finishQ(true,tries>0); return; }
    sfxWrong(); tries++; el.classList.add('wrong'); el.disabled=true;
    if(tries<L.tries){ const fb=$('#fb'); fb.classList.add('on'); fb.innerHTML=`<div class="say">${esc(t('tryAgain'))}</div>`; say([{text:t('tryAgain')}]); }
    else finishQ(false);
  });
  if(timed){ let left=L.time; const arc=$('#arc'), num=$('#tnum');
    timerId=setInterval(()=>{ left--; if(num) num.textContent=Math.max(left,0); if(arc) arc.setAttribute('stroke-dashoffset',(138.2*(1-left/L.time)).toFixed(1));
      if(left<=3&&left>0) sfxTick(); if(left<=Math.ceil(L.time/4)&&arc) arc.setAttribute('stroke','#FF6B6B');
      if(left<=0){ clearInterval(timerId); if(!over){ sfxWrong(); finishQ(false); const s=$('#fb .say'); if(s) s.textContent=t('timeUp')+' '+t('answerIs')+': '+plain(q.o[q.a]); } } },1000); }
  if(L.auto) say(readItems());
}
function endQuiz(){
  stopVoice(); const n=G.order.length, pct=G.score/n, st=pct>=.9?3:pct>=.6?2:pct>0?1:0;
  setStars(S.level,'t'+G.p,st); doneAct('topic-'+(G.p+1));
  const ad=S.adapt||(S.adapt={hi:0,lo:0}); if(st===3){ad.hi++;ad.lo=0} else if(pct<.6){ad.lo++;ad.hi=0} else {ad.hi=0;ad.lo=0} save();
  const LVS=['little','explorer','champion'], li=LVS.indexOf(S.level);
  const sug=ad.hi>=2&&li<2?LVS[li+1]:ad.lo>=2&&li>0?LVS[li-1]:null;
  const sc=Number.isInteger(G.score)?G.score:G.score.toFixed(1);
  app.innerHTML=topBar(Q(G.p).title,'quizzes')+`<div class="qcard endcard"><div class="noor">${mascot()}</div>
    <div style="margin:10px 0">${starRow(st,'stars bigstars')}</div>
    <h2 style="margin:4px 0">${esc(t('result').replace('{s}',sc).replace('{n}',n))}</h2>
    <p style="font-weight:600;color:var(--ink2);margin:0 0 16px">${esc(t('resultMsg')[Math.max(0,st-1)])}</p>
    ${sug?`<div class="adapt"><b>${esc(t(sug===LVS[li+1]?'lvUp':'lvDown').replace('{l}',t('lv_'+sug)))}</b><div class="row" style="margin-top:8px"><button class="small" id="sugY">${esc(t('tryIt'))}</button><button class="small" id="sugN">${esc(t('noThanks'))}</button></div></div>`:''}
    <div class="row"><button class="big mint" id="again">${esc(t('again'))}</button><a class="big" href="#home" style="text-decoration:none;color:inherit">${esc(t('todayPath'))} ▶</a></div></div>`;
  wire(); confetti(st*25); if(st) sfxRight();
  if(sug){ $('#sugY').onclick=()=>{ S.level=sug; S.adapt={hi:0,lo:0}; S.today.path=null; save(); location.hash='home'; route(); }; $('#sugN').onclick=()=>{ S.adapt={hi:0,lo:0}; save(); app.querySelector('.adapt').remove(); }; }
  const p=G.p; $('#again').onclick=()=>quizStart(p);
}
function confetti(n){ if(!n) return; const c=document.createElement('div'); c.className='confetti'; const cols=['#FFD54A','#FF8A80','#B3A5FF','#34C49B','#62BFFB'];
  for(let i=0;i<n;i++){const s=document.createElement('i'); s.style.left=Math.random()*100+'%'; s.style.background=cols[i%5]; s.style.animationDelay=(Math.random()*.5)+'s'; c.appendChild(s)}
  document.body.appendChild(c); setTimeout(()=>c.remove(),2600); }


/* ---------- Watch: the topic plays by itself like a video (for YouTube / TikTok screen recording) ---------- */
let W=null;
function stopWatch(){ if(!W) return; W.run++; clearInterval(W.music); W=null; try{ac&&ac.state==='suspended'&&ac.resume()}catch(e){} try{speechSynthesis.resume()}catch(e){} }
const STOP={};
const STEP_MS=400, SCALE=[523.25,587.33,659.25,783.99,880], PAT=[0,2,4,2,3,2,1,2,0,2,4,3,4,2,1,-1];
function watch(p){
  stopWatch(); stopVoice();
  const q=Q(p), qs=q.qs.slice(0,20), total=qs.length, lets=t('letters');
  app.innerHTML=topBar(q.title,'topic-'+(p+1))+`<div class="wwrap"><div class="stage" id="stage">
     <div class="slant l1">${lantern}</div><div class="slant l2">${lantern}</div>
     <div class="snoor" id="snoor">${mascot()}</div>
     <div class="scr on" id="sStart"><div class="sbig">${esc(q.title)}</div><div class="spill">${esc(t('watchD').replace('{n}',total))}</div><button class="big mint" id="wgo" style="font-size:6cqw">▶ ${esc(t('watch'))}</button></div>
     <div class="scr" id="sIntro"><div class="spill sun">${esc(t('app'))}</div><div class="sbig">${esc(q.title)}</div><div class="spill">${esc(t('watchD').replace('{n}',total))}</div></div>
     <div class="scr" id="sQ"><div class="spill" id="wnum"></div><div class="sq" id="wq"></div><div class="sopts" id="wopts"></div>
        <div class="sring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fff" stroke="${N}" stroke-width="6"/><circle id="wring" cx="50" cy="50" r="36" fill="none" stroke="#34C49B" stroke-width="11" stroke-linecap="round" transform="rotate(-90 50 50)" stroke-dasharray="226.2" stroke-dashoffset="0"/></svg><b id="wsec">10</b></div>
        <div class="sthink" id="wthink">⏱ ${esc(t('think'))}</div><div class="sfact" id="wfact"></div></div>
     <div class="scr" id="sMid"><div class="sbig">${esc(t('midT'))}</div><div class="spill">${esc(t('midD'))}</div></div>
     <div class="scr" id="sEnd"><div class="sbig">${esc(t('endT'))}</div><div class="spill">${esc(t('endD').replace('{n}',total))}</div><div class="row" style="gap:3cqw"><button class="big mint" id="wre" style="font-size:5cqw">↻ ${esc(t('again'))}</button><a class="big" href="#quizzes" style="font-size:5cqw;text-decoration:none;color:inherit">${esc(t('more'))}</a></div></div>
     ${mosque.replace('mosque-band','smosque')}
   </div>
   <div class="row" style="margin-top:12px"><button class="small" id="wpause" disabled>❚❚ ${esc(t('pauseW'))}</button><button class="small" id="wrestart">↻ ${esc(t('restart'))}</button>
     <button class="small" id="wmusic" ${P.parent.music===false?'hidden':''} aria-pressed="${S.music!==false}">🎵 ${esc(t('music'))}: ${esc(S.music!==false?t('on'):t('off'))}</button>
     <button class="small" id="wvoice" aria-pressed="${S.voice}">🔊 ${esc(t('voice'))}: ${esc(S.voice?t('on'):t('off'))}</button></div>
   <p style="text-align:center;font-size:14px;color:var(--ink2);margin:8px 0 0">${esc(t('recTip'))}</p></div>`;
  wire();
  const scr=id=>app.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id));
  const noor=$('#snoor');
  const mood=m=>{noor.innerHTML=mascot(m!=='think'); noor.className='snoor '+m};
  $('#wmusic').onclick=e=>{S.music=S.music===false;save();e.currentTarget.setAttribute('aria-pressed',S.music);e.currentTarget.textContent=`🎵 ${t('music')}: ${S.music?t('on'):t('off')}`};
  $('#wvoice').onclick=e=>{S.voice=!S.voice;save();if(!S.voice)stopVoice();e.currentTarget.setAttribute('aria-pressed',S.voice);e.currentTarget.textContent=`🔊 ${t('voice')}: ${S.voice?t('on'):t('off')}`};
  $('#wrestart').onclick=()=>begin();
  $('#wpause').onclick=e=>{ if(!W) return; W.paused=!W.paused; e.currentTarget.textContent=W.paused?`▶ ${t('resume')}`:`❚❚ ${t('pauseW')}`;
    try{W.paused?ac.suspend():ac.resume()}catch(_){} try{W.paused?speechSynthesis.pause():speechSynthesis.resume()}catch(_){} $('#stage').classList.toggle('paused',W.paused) };
  $('#wgo').onclick=()=>begin();
  async function begin(){
    stopWatch(); stopVoice(); unlock(); markToday();
    const me={run:0,paused:false}; W=me; const run=++me.run;
    const alive=()=>{ if(W!==me||me.run!==run) throw STOP };
    const wait=async ms=>{ let left=ms; while(left>0){ await new Promise(r=>setTimeout(r,100)); alive(); if(!me.paused) left-=100; } };
    const talk=async items=>{ alive(); await say(items); alive(); while(me.paused){ await wait(100) } };
    $('#wpause').disabled=false; $('#wpause').textContent=`❚❚ ${t('pauseW')}`;
    let step=0; me.music=setInterval(()=>{ if(me.paused||S.music===false||P.parent.music===false||!ac) return; const i=PAT[step%16]; if(i>=0) tone(SCALE[i],SCALE[i],.5,.03); if(step%8===0) tone(130.8,130.8,1.3,.05,0,'sine'); step++; },STEP_MS);
    try{
      scr('sIntro'); mood('happy');
      if(S.lang==='en'&&S.voice){ $('#sIntro .spill:last-child').textContent=t('loading'); try{ await Promise.all([load(`voice/voice-part${p+1}.mp3`),load('voice/voice-shared.mp3')]) }catch(e){} alive(); $('#sIntro .spill:last-child').textContent=t('watchD').replace('{n}',total); }
      const t0=Date.now();
      await talk(S.lang==='en'?[{sp:'s',key:'intro'+p,text:t('introSay').replace('{t}',plain(q.title)).replace('{n}',total)}]:[{text:t('introSay').replace('{t}',plain(q.title)).replace('{n}',total)}]);
      await wait(Math.max(600,4000-(Date.now()-t0)));
      for(let i=0;i<total;i++){
        const qq=qs[i];
        if(i===10&&total===20){ scr('sMid'); mood('happy'); confetti(20); await talk([{sp:'s',key:'mid',text:t('midSay')}]); await wait(1200); }
        scr('sQ'); mood('idle'); const st=$('#stage'); st.classList.remove('reveal','urgent'); 
        $('#wnum').textContent=`${t('question')} ${i+1} ${t('of')} ${total}`;
        $('#wq').innerHTML='<span>'+qq.q+'</span>'; $('#wfact').innerHTML=''; $('#wthink').style.visibility='hidden';
        $('#wopts').innerHTML=qq.o.map((o,k)=>`<div class="sopt" style="animation-delay:${.15+k*.13}s"><span class="let">${lets[k]}</span><span>${esc(plain(o))}</span></div>`).join('');
        const ring=$('#wring'), sec=$('#wsec'); ring.setAttribute('stroke-dashoffset','0'); ring.setAttribute('stroke','#34C49B'); sec.textContent='10';
        const tq=Date.now();
        await talk(S.lang==='en'
          ?[{sp:'s',key:'n'+i,text:`${t('question')} ${i+1}.`},{part:p,key:'q'+i,text:qq.q},...qq.o.map((o,k)=>({part:p,key:`o${i}_${k}`,text:`${lets[k]}. ${plain(o)}.`}))]
          :[{text:`${t('question')} ${i+1}.`},{text:qq.q},...qq.o.map((o,k)=>({text:`${lets[k]}. ${plain(o)}.`}))]);
        await wait(Math.max(300,2500-(Date.now()-tq)));
        mood('think'); $('#wthink').style.visibility='visible';
        for(let s=10;s>0;s--){ sec.textContent=s; ring.setAttribute('stroke-dashoffset',(226.2*(1-s/10)).toFixed(1)); if(s<=3){ ring.setAttribute('stroke','#FF6B6B'); st.classList.add('urgent'); tone(s===1?1046:880,s===1?1046:880,.14,.12,0,'sine') } else sfxTick(); await wait(1000); }
        ring.setAttribute('stroke-dashoffset','226.2'); sec.textContent='0';
        st.classList.remove('urgent'); st.classList.add('reveal'); $('#wthink').style.visibility='hidden'; mood('happy');
        app.querySelectorAll('.sopt').forEach((el,k)=>el.classList.add(k===qq.a?'right':'dim'));
        sfxRight(); confetti(12);
        $('#wfact').innerHTML=qq.f;
        await talk(S.lang==='en'?[{part:p,key:'a'+i,text:`${t('answerIs')} ${plain(qq.o[qq.a])}.`},{part:p,key:'f'+i,text:qq.f}]:[{text:`${t('answerIs')} ${lets[qq.a]}. ${plain(qq.o[qq.a])}.`},{text:qq.f}]);
        await wait(1500);
      }
      scr('sEnd'); mood('happy'); confetti(60);
      $('#wre').onclick=()=>begin();
      doneAct('topic-'+(p+1));
      await talk(S.lang==='en'?[{sp:'s',key:'end'+p,text:t('endSay')}]:[{text:t('endSay')}]);
      clearInterval(me.music); $('#wpause').disabled=true;
    }catch(e){ if(e!==STOP) throw e; clearInterval(me.music); }
  }
}

/* ---------- Noorani Qaida ---------- */
const L29=window.QAIDA;
const cols=['#b8901f','#1f8a4c','#a3203a','#1d3fbf','#8a2fc4','#d0731f','#178a7a','#c2401e','#2a7fc9','#9b5d14'];
const pad=i=>String(i).padStart(2,'0');
async function letterClip(who,i){ unlock(); if(!S.voice) return; try{ const b=await load(`audio/${who}${pad(i)}.mp3?v=2`); await playBuf(b); }
  catch(e){ await new Promise(res=>{try{const u=new SpeechSynthesisUtterance(L29[i][3]);u.lang='ar-SA';u.pitch=who==='t'?.7:1.8;u.rate=.85;u.onend=u.onerror=res;setTimeout(res,2600);speechSynthesis.speak(u)}catch(_){setTimeout(res,600)}}) } }
let qRun=0;
function qaida(tab){
  stopVoice(); qRun++;
  app.innerHTML=topBar(t('qaida'),'world-quran')+`<div class="tabs" role="tablist">${[['learn','learn'],['practice','practice'],['read','readWords'],['shapes','shapes']].map(([k,l])=>`<button role="tab" aria-selected="${tab===k}" data-t="${k}">${esc(t(l))}</button>`).join('')}</div><div id="qbody"></div>`;
  wire(); app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.t==='learn'?'qaida':'qaida-'+b.dataset.t});
  tab==='practice'?qaidaPractice():tab==='read'?qaidaRead():tab==='shapes'?qaidaShapes():qaidaLearn();
}
function qaidaLearn(){
  const body=$('#qbody'); let repeat=true, playing=false, times=S.qTimes||1;
  body.innerHTML=`<div class="board"><div class="head">الدَّرْسُ الأَوَّلُ · حُرُوفُ الهِجَاءِ المُفْرَدَةُ</div>
    <div class="lgrid">${L29.map((l,i)=>`<button class="lcard" data-i="${i}" style="--c:${cols[i%10]}" aria-label="${esc(l[1])}"><span class="g">${l[0]}</span><span class="n">${esc(l[1])}</span></button>`).join('')}</div></div>
    <div class="room"><div class="spk" id="tch"><div class="bubble" id="tb"></div>${teacherFace}<span class="who">👨‍🏫</span></div>
      <div class="spk" id="kds"><div class="bubble" id="kb"></div><div class="kids">${kidFace('#e86a92')}${capFace}${kidFace('#7c6cf0')}</div><span class="who">👧👦</span></div></div>
    <p style="text-align:center;font-weight:600;margin:4px 0 12px" id="tip">${esc(t('tapLetter'))}</p>
    <div class="row"><button class="big mint" id="pa">${esc(t('playAll'))}</button><button class="small" id="rp" aria-pressed="true">${esc(t('repeat'))}: ${esc(t('on'))}</button></div>
    <div class="row" style="margin-top:10px"><span style="font-weight:700">${esc(t('timesEach'))}:</span>${[1,2,3].map(n=>`<button class="small" data-x="${n}" aria-pressed="${times===n}">${n}×</button>`).join('')}</div>`;
  const cards=[...body.querySelectorAll('.lcard')], tch=$('#tch'), kds=$('#kds'), tb=$('#tb'), kb=$('#kb'), tip=$('#tip'), pa=$('#pa');
  const talk=(w,txt)=>{tch.classList.toggle('talk',w==='t');kds.classList.toggle('talk',w==='k');tb.textContent=w==='t'?txt:'';kb.textContent=w==='k'?txt:''};
  async function one(i,run){ cards.forEach(c=>c.classList.toggle('on',c===cards[i])); cards[i].scrollIntoView({block:'nearest',behavior:'smooth'});
    tip.textContent=`${i+1} / 29 · ${L29[i][1]} ${L29[i][0]} · ${L29[i][4]}`;
    for(let n=0;n<times;n++){
      talk('t',L29[i][2]); await letterClip('t',i); if(run!==qRun) return; talk(null);
      if(repeat){ await new Promise(r=>setTimeout(r,250)); if(run!==qRun) return; talk('k',L29[i][2]); await letterClip('k',i); if(run!==qRun) return; talk(null) }
      if(n<times-1) await new Promise(r=>setTimeout(r,350));
    }
    for(let k=i+1;k<Math.min(i+3,29);k++){load(`audio/t${pad(k)}.mp3?v=2`).catch(()=>{});load(`audio/k${pad(k)}.mp3?v=2`).catch(()=>{})}
  }
  const stopAll=()=>{qRun++;playing=false;stopVoice();talk(null);pa.textContent=t('playAll')};
  let tapped=0; cards.forEach((c,i)=>c.onclick=()=>{stopAll(); markToday(); if(++tapped>=5){S.learnedLetters=true;doneAct('qaida-learn')} one(i,qRun)});
  pa.onclick=async()=>{ if(playing){stopAll();return} stopAll(); unlock(); markToday(); playing=true; const run=qRun; pa.textContent=t('pause');
    const startAt=Math.max(0,cards.findIndex(c=>c.classList.contains('on')));
    for(let i=startAt>=28?0:startAt;i<29;i++){ await one(i,run); if(run!==qRun) return; await new Promise(r=>setTimeout(r,500)); if(run!==qRun) return; }
    setStars(S.level,'qaida1',Math.max(1,getStars(S.level,'qaida1'))); S.learnedLetters=true; doneAct('qaida-learn'); stopAll(); };
  body.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{times=+b.dataset.x;S.qTimes=times;save();body.querySelectorAll('[data-x]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#rp').onclick=e=>{repeat=!repeat;e.currentTarget.setAttribute('aria-pressed',repeat);e.currentTarget.textContent=`${t('repeat')}: ${repeat?t('on'):t('off')}`;kds.style.opacity=repeat?1:.4};
}

function qaidaRead(){
  const body=$('#qbody'), R=window.READER||[]; let cur=0, slow=false;
  const got=()=>new Set((S.read||[]));
  function draw(){
    const w=R[cur], done=got();
    body.innerHTML=`<div class="board rboard"><div class="rnav">${R.map((x,i)=>`<button class="rdot${i===cur?' on':''}${done.has(i)?' done':''}" data-i="${i}" aria-label="${i+1}">${i+1}</button>`).join('')}</div>
      <p class="hint2" style="margin-top:8px">${esc(t('readHelp'))}</p>
      <div class="rparts">${w.parts.map((p,k)=>`<button class="rpart" data-k="${k}" style="--c:${cols[(cur*3+k)%10]}"><span class="g">${p[0]}</span><span class="n">${esc(p[1])}</span></button>`).join('')}</div>
      <div class="rword" id="rw">${w.w}</div><div class="vtr" style="text-align:center">${esc(w.tr)}${S.lang!=='ar'?` · <span style="color:var(--ink2);font-style:normal">${esc(S.lang==='sv'?w.sv:w.en)}</span>`:''}</div></div>
      <div class="row" style="margin-top:14px"><button class="big mint" id="rgo">▶ ${esc(t('readIt'))}</button><button class="small" id="rslow" aria-pressed="${slow}">🐢 ${esc(slow?t('slow'):t('normal'))}</button>
      <button class="small" id="rprev" ${cur===0?'disabled':''}>◀</button><button class="small" id="rnext" ${cur===R.length-1?'disabled':''}>▶</button></div>
      <p class="small2" style="text-align:center">${esc(t('readVoice'))}</p>`;
    const parts=[...body.querySelectorAll('.rpart')], rw=$('#rw');
    const clip=async(name,el)=>{ el&&el.classList.add('on'); try{ unlock(); const b=await load(`reader/${name}.mp3`); await playBuf(b) }catch(e){} el&&el.classList.remove('on') };
    parts.forEach((el,k)=>el.onclick=()=>{qRun++;clip(w.parts[k][2],el)});
    rw.onclick=()=>{qRun++;clip(w.audio,rw)};
    $('#rgo').onclick=async()=>{ qRun++; const run=qRun; markToday();
      for(let k=0;k<w.parts.length;k++){ await clip(w.parts[k][2],parts[k]); if(run!==qRun) return; await new Promise(r=>setTimeout(r,slow?650:250)); if(run!==qRun) return; }
      await new Promise(r=>setTimeout(r,slow?500:200)); if(run!==qRun) return; await clip(w.audio,rw);
      doneAct('qaida-read'); const d=got(); if(!d.has(cur)){ d.add(cur); S.read=[...d]; if(d.size===R.length){ setStars(S.level,'qread',3); confetti(40) } save(); sfxRight(); body.querySelectorAll('.rdot')[cur].classList.add('done') } };
    $('#rslow').onclick=()=>{slow=!slow;draw()};
    $('#rprev').onclick=()=>{if(cur>0){cur--;qRun++;draw()}}; $('#rnext').onclick=()=>{if(cur<R.length-1){cur++;qRun++;draw()}};
    body.querySelectorAll('.rdot').forEach(b=>b.onclick=()=>{cur=+b.dataset.i;qRun++;draw()});
  }
  draw();
}

/* Qaida lesson 2: how each letter looks alone, at the start, middle and end of a word */
const NOJOIN=new Set([0,7,8,9,10,25,27]);
function forms(i){ const L=L29[i][0], T='ـ'; if(i===27) return [['f_alone',L]]; if(NOJOIN.has(i)) return [['f_alone',L],['f_end',T+L]]; return [['f_alone',L],['f_start',L+T],['f_mid',T+L+T],['f_end',T+L]]; }
function qaidaShapes(){
  const body=$('#qbody'); let mode='learn';
  function draw(){
    body.innerHTML=`<div class="row" style="margin-bottom:12px"><button class="small" data-sm="learn" aria-pressed="${mode==='learn'}">${esc(t('learn'))}</button><button class="small" data-sm="practice" aria-pressed="${mode==='practice'}">${esc(t('practice'))}</button></div><div id="sbody"></div>`;
    body.querySelectorAll('[data-sm]').forEach(b=>b.onclick=()=>{mode=b.dataset.sm;qRun++;draw()});
    mode==='learn'?learn():practice();
  }
  function learn(){
    const sb=$('#sbody');
    sb.innerHTML=`<div class="board"><div class="head">الدَّرْسُ الثَّانِي · أَشْكَالُ الحُرُوفِ</div><p class="hint2">${esc(t('shapeHelp'))}</p>
      <div class="shapes">${L29.map((l,i)=>`<button class="shrow" data-i="${i}" style="--c:${cols[i%10]}"><span class="shname">${esc(l[1])}</span><span class="shforms">${forms(i).map(([k,f])=>`<span class="shf"><b>${f}</b><small>${esc(t(k))}</small></span>`).join('')}</span>${NOJOIN.has(i)&&i!==27?`<small class="nj">${esc(t('noJoin'))}</small>`:''}</button>`).join('')}</div></div>`;
    sb.querySelectorAll('.shrow').forEach(b=>b.onclick=async()=>{ qRun++; sb.querySelectorAll('.shrow.on').forEach(x=>x.classList.remove('on')); b.classList.add('on'); markToday(); await letterClip('t',+b.dataset.i); b.classList.remove('on'); });
  }
  function practice(){
    const sb=$('#sbody'), L=LV(), rounds=L.n===5?6:10; let r=0, score=0;
    const pool=[...Array(29).keys()].filter(i=>i!==27);
    const next=()=>{ if(r>=rounds) return done(); r++;
      const ans=pool[Math.floor(Math.random()*pool.length)], fs=forms(ans).slice(1), f=fs[Math.floor(Math.random()*fs.length)];
      const set=shuffle([ans,...shuffle(pool.filter(x=>x!==ans)).slice(0,Math.min(L.picks,6)-1)]); let tried=0, over=false;
      sb.innerHTML=`<div class="qcard"><div class="progress">${Array.from({length:rounds},(_,k)=>`<i class="${k<r-1?'ok':''}${k===r-1?' now':''}"></i>`).join('')}</div>
        <h2 style="margin:4px 0">${esc(t('shapeQ'))}</h2><div class="bigform" style="color:${cols[ans%10]}">${f[1]}</div><small style="font-weight:700;color:var(--ink2)">${esc(t(f[0]))}</small>
        <div class="prow n${Math.min(L.picks,6)}">${set.map(i=>`<button class="pick" data-i="${i}" style="color:${cols[i%10]}">${L29[i][0]}</button>`).join('')}</div><div class="feedback" id="fb"></div></div>`;
      sb.querySelectorAll('.pick').forEach(b=>b.onclick=async()=>{ if(over) return; const i=+b.dataset.i;
        if(i===ans){ over=true; b.classList.add('right'); sfxRight(); confetti(10); score+=tried?.5:1; const fb=$('#fb'); fb.classList.add('on');
          fb.innerHTML=`<div class="say">${esc(t('cheers')[r%6])} ${esc(L29[ans][1])}</div><button class="big" id="nx">${esc(r<rounds?t('next'):t('finish'))}</button>`; $('#nx').onclick=next; await letterClip('t',ans); }
        else { sfxWrong(); b.classList.add('wrong'); b.disabled=true; tried++; if(tried>=L.tries){ over=true; sb.querySelector(`.pick[data-i="${ans}"]`).classList.add('right'); const fb=$('#fb'); fb.classList.add('on');
          fb.innerHTML=`<div class="say">${esc(t('answerIs'))}: ${esc(L29[ans][1])}</div><button class="big" id="nx">${esc(r<rounds?t('next'):t('finish'))}</button>`; $('#nx').onclick=next; letterClip('t',ans); } } });
    };
    const done=()=>{ const pct=score/rounds, st=pct>=.9?3:pct>=.6?2:pct>0?1:0; setStars(S.level,'qshape',st); doneAct('qaida-shapes'); const sc=Number.isInteger(score)?score:score.toFixed(1);
      sb.innerHTML=`<div class="qcard endcard"><div class="noor">${mascot()}</div><div style="margin:10px 0">${starRow(st,'stars bigstars')}</div><h2>${esc(t('result').replace('{s}',sc).replace('{n}',rounds))}</h2>
      <div class="row"><button class="big mint" id="again">${esc(t('again'))}</button></div></div>`; confetti(st*25); $('#again').onclick=()=>{r=0;score=0;next()}; };
    unlock(); markToday(); next();
  }
  draw();
}
function qaidaPractice(){
  const body=$('#qbody'), L=LV(), rounds=L.n===5?6:10; let r=0, score=0;
  const intro=()=>{ body.innerHTML=`<div class="qcard startcard"><div class="noor">${mascot()}</div><h2 style="margin:8px 0 4px">${esc(t('practice'))}</h2>
    <p style="font-weight:600;color:var(--ink2)">${esc(t('practiceStart'))}</p>${getStars(S.level,'qaida1p')?`<p>${esc(t('best'))}: ${starRow(getStars(S.level,'qaida1p'))}</p>`:''}
    <button class="big mint" id="go">${esc(t('start'))}</button></div>`; $('#go').onclick=()=>{unlock(); markToday(); next()} };
  const next=()=>{ if(r>=rounds) return done(); r++;
    const ans=Math.floor(Math.random()*29); const others=shuffle([...Array(29).keys()].filter(x=>x!==ans)).slice(0,L.picks-1); const set=shuffle([ans,...others]);
    let tried=0, over=false;
    body.innerHTML=`<div class="qcard"><div class="progress">${Array.from({length:rounds},(_,k)=>`<i class="${k<r-1?'ok':''}${k===r-1?' now':''}"></i>`).join('')}</div>
      <h2 style="margin:4px 0 10px">${esc(t('which'))}</h2><button class="big" id="hear">${esc(t('hearAgain'))}</button>
      <div class="prow n${L.picks}">${set.map(i=>`<button class="pick" data-i="${i}" style="color:${cols[i%10]}">${L29[i][0]}</button>`).join('')}</div><div class="feedback" id="fb"></div></div>`;
    const play=()=>letterClip('t',ans); $('#hear').onclick=play; play();
    body.querySelectorAll('.pick').forEach(b=>b.onclick=async()=>{ if(over) return; const i=+b.dataset.i;
      if(i===ans){ over=true; b.classList.add('right'); sfxRight(); score+=tried?.5:1; confetti(10);
        const fb=$('#fb'); fb.classList.add('on'); fb.innerHTML=`<div class="say">${esc(t('cheers')[r%6])} ${L29[ans][1]} · <span style="font-family:var(--arabic)">${L29[ans][2]}</span></div><button class="big" id="nx">${esc(r<rounds?t('next'):t('finish'))}</button>`;
        $('#nx').onclick=next; await letterClip('k',ans); }
      else { sfxWrong(); b.classList.add('wrong'); b.disabled=true; tried++; if(tried>=L.tries){ over=true; body.querySelector(`.pick[data-i="${ans}"]`).classList.add('right');
        const fb=$('#fb'); fb.classList.add('on'); fb.innerHTML=`<div class="say">${esc(t('answerIs'))}: ${L29[ans][1]} <span style="font-family:var(--arabic)">${L29[ans][0]}</span></div><button class="big" id="nx">${esc(r<rounds?t('next'):t('finish'))}</button>`; $('#nx').onclick=next; letterClip('t',ans); } } });
  };
  const done=()=>{ const pct=score/rounds, st=pct>=.9?3:pct>=.6?2:pct>0?1:0; setStars(S.level,'qaida1p',st); doneAct('qaida-practice');
    const sc=Number.isInteger(score)?score:score.toFixed(1);
    body.innerHTML=`<div class="qcard endcard"><div class="noor">${mascot()}</div><div style="margin:10px 0">${starRow(st,'stars bigstars')}</div>
    <h2>${esc(t('result').replace('{s}',sc).replace('{n}',rounds))}</h2><p style="font-weight:600;color:var(--ink2)">${esc(t('resultMsg')[Math.max(0,st-1)])}</p>
    <div class="row"><button class="big mint" id="again">${esc(t('again'))}</button><a class="big" href="#qaida" style="text-decoration:none;color:inherit">${esc(t('learn'))}</a></div></div>`;
    confetti(st*25); $('#again').onclick=()=>{r=0;score=0;next()}; };
  intro();
}



/* ---------- Short Surahs: listen, repeat, memorise ---------- */
const SUR=window.SURAHS||[], DUA=window.DUAS||[];
const AN=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
let RC={run:0,el:null};
function stopRecite(){ RC.run++; try{ if(RC.el){ RC.el.ontimeupdate=null; RC.el.onended=null; RC.el.pause() } }catch(e){} app.querySelectorAll('.verse.on').forEach(x=>x.classList.remove('on')); }
function hz(n){ return S.hifz[n]=S.hifz[n]||{v:[],listened:false,repeated:false} }
function surahStatus(s){ const h=S.hifz[s.n]; if(!h) return ['new',t('newS')]; if(h.done){ const days=(Date.now()-new Date(h.last||h.done))/864e5; return days>7?['review',t('review')]:['mem',t('memorized')] }
  return (h.v||[]).some(Boolean)||h.listened?['learn',t('learning')]:['new',t('newS')] }
const RECITERS=[{id:'husary',name:'Mahmoud Khalil Al-Husary',ar:'محمود خليل الحصري',dir:'quran',packed:1},{id:'alafasy',name:'Mishary Alafasy',ar:'مشاري العفاسي',dir:'quran-alafasy',ext:'https://bon997.github.io/noors-quran-audio/quran-alafasy',basm:'001001',packed:1},{id:'sudais',name:'Abdul Rahman Al-Sudais',ar:'عبد الرحمن السديس',dir:'quran-sudais',ext:'https://bon997.github.io/noors-quran-audio/quran-sudais',packed:1},{id:'muaiqly',name:'Maher Al-Muaiqly',ar:'ماهر المعيقلي',dir:'quran-muaiqly',ext:'https://bon997.github.io/noors-quran-audio/quran-muaiqly',basm:'001001',packed:1},{id:'minshawi',name:'Mohamed Siddiq Al-Minshawi',ar:'محمد صديق المنشاوي',dir:'quran-minshawi',ext:'https://bon997.github.io/noors-quran-audio-2/quran-minshawi',basm:'001001',packed:1},{id:'shuraim',name:'Saud Al-Shuraim',ar:'سعود الشريم',dir:'quran-shuraim',ext:'https://bon997.github.io/noors-quran-audio-2/quran-shuraim',basm:'001001',packed:1},{id:'afif',name:'Afif Mohammed Taj',ar:'عفيف محمد تاج',dir:'quran-afif',basm:'own',packed:1,only:[12,18,19,36,67],part:{36:'1–40',12:'1–57'}}];
const recFor=n=>{ const ss=(window.SURAHS||[]).find(x=>x.n===n); return RECITERS.filter(r=>(!r.only||r.only.includes(n))&&(!ss||!ss.recs||ss.recs.includes(r.id))); };
const reciter=()=>RECITERS.find(r=>r.id===(S&&S.reciter))||RECITERS[0];
const RIDX={};
async function recIndex(R){ if(!R.packed) return null; if(!RIDX[R.id]){ let ix={}; try{ ix=await (await fetch(`${R.dir}/index.json`)).json() }catch(_){}
    if(R.ext){ try{ const ex=await (await fetch(`${R.ext}/index.json`)).json(); for(const k in ex) if(!ix[k]) ix[k]=[`${R.ext}/${ex[k][0]}`,ex[k][1],ex[k][2]] }catch(_){} }
    RIDX[R.id]=ix } return RIDX[R.id] }
const segURL=(R,f)=>f.includes('/')?`${f}.mp4`:`${R.dir}/${f}.mp4`;
function playAyah(code,rate){ return new Promise(async res=>{ try{ const el=RC.el||(RC.el=new Audio()); el.onended=null; clearInterval(RC.tick); let R=reciter(); if(R.only&&!R.only.includes(code==='001000'?RC.n:+code.slice(0,3))) R=RECITERS[0]; let k=code==='001000'&&R.basm?(R.basm==='own'?String(RC.n).padStart(3,'0')+'000':R.basm):code; el.playbackRate=rate||1; try{el.preservesPitch=true}catch(_){}
  let done=false; const f=(d)=>{ if(!done){done=true; clearInterval(RC.tick); res(d||el.duration||2)} }; el.onerror=()=>f(2);
  let ix=await recIndex(R), seg=ix&&ix[k]; if(!seg&&R!==RECITERS[0]){ R=RECITERS[0]; k=code; ix=await recIndex(R); seg=ix&&ix[k]; }
  if(seg){ const url=segURL(R,seg[0]), a=seg[1], b=seg[2]; RC.dur=b-a;
    if(!el.src.endsWith(url)){ el.src=url; await new Promise(r=>{ if(el.readyState>=1) return r(); el.onloadedmetadata=()=>r(); setTimeout(r,4000) }) }
    el.currentTime=a; el.onended=()=>f(b-a); RC.tick=setInterval(()=>{ if(el.currentTime>=b-0.02){ el.pause(); f(b-a) } },30);
    el.playbackRate=rate||1; const p=el.play(); if(p&&p.catch) p.catch(()=>f(2)); return }
  RC.dur=0; el.src=`${R.dir}/${k}.mp3`; el.playbackRate=rate||1; el.onended=()=>f(); const p=el.play(); if(p&&p.catch) p.catch(()=>f()); }catch(e){ res(2) } }) }
/* Continuous surah playback: one audio file plays straight through, so it keeps going with the screen locked.
   Highlight follows the audio (timeupdate); lock-screen controls via Media Session. */
async function streamSurah(s,from,rate,mark,verses,bas,run){
  const el=RC.el||(RC.el=new Audio()); el.ontimeupdate=null; el.onended=null; clearInterval(RC.tick);
  const pad=String(s.n).padStart(3,'0'); let R=reciter(); if((R.only&&!R.only.includes(s.n))||(s.recs&&!s.recs.includes(R.id))) R=RECITERS[0];
  if(from===0&&s.basmala&&!(R.basm==='own')){ mark(bas); await playAyah('001000',rate); if(run!==RC.run) return false; }
  let startFrom=from;
  while(true){
    let ix=await recIndex(R); if(run!==RC.run) return false;
    const segs=s.v.map(v=>ix&&ix[v.audio]);
    if(!segs[startFrom]){ if(R===RECITERS[0]) return true; R=RECITERS[0]; continue; }
    let last=startFrom; while(last+1<segs.length&&segs[last+1]) last++;
    const own=startFrom===0&&R.basm==='own'&&ix[`${pad}000`]; const t0=own?own[1]:segs[startFrom][1], tEnd=segs[last][2];
    const url=segURL(R,segs[startFrom][0]);
    if(!el.src.endsWith(url)){ el.src=url; await new Promise(r=>{ if(el.readyState>=1) return r(); el.onloadedmetadata=()=>r(); setTimeout(r,5000) }); }
    if(run!==RC.run) return false;
    el.currentTime=t0; el.playbackRate=rate||1; try{el.preservesPitch=true}catch(_){}
    let cur=-2;
    const show=i=>{ if(i===cur) return; cur=i; mark(i===-1?bas:verses[i]); };
    if(own) show(-1);
    if('mediaSession' in navigator){ try{
      navigator.mediaSession.metadata=new MediaMetadata({title:`${s.en} · ${s.ar}`,artist:S.lang==='ar'?R.ar:R.name,album:"Noor's Learners",artwork:[{src:'icons/icon-512.png',sizes:'512x512',type:'image/png'}]});
      navigator.mediaSession.setActionHandler('play',()=>el.play()); navigator.mediaSession.setActionHandler('pause',()=>el.pause());
      navigator.mediaSession.setActionHandler('nexttrack',()=>{ const i=Math.min(last,Math.max(cur,startFrom)+1); el.currentTime=segs[i][1]; });
      navigator.mediaSession.setActionHandler('previoustrack',()=>{ const i=Math.max(startFrom,cur-1); el.currentTime=segs[i][1]; });
    }catch(_){} }
    const ok=await new Promise(res=>{
      const fin=v=>{ el.ontimeupdate=null; el.onended=null; res(v) };
      el.ontimeupdate=()=>{ if(run!==RC.run) return fin(false); const ct=el.currentTime;
        if(ct>=tEnd-0.05){ el.pause(); return fin(true) }
        for(let i=startFrom;i<=last;i++){ if(ct>=segs[i][1]-0.05&&ct<segs[i][2]){ show(i); break } } };
      el.onended=()=>fin(run===RC.run); el.onerror=()=>fin(false);
      const p=el.play(); if(p&&p.catch) p.catch(()=>fin(false));
    });
    if(!ok||run!==RC.run) return false;
    if(last>=s.v.length-1) return true;
    startFrom=last+1; R=RECITERS[0];   /* partial recording (e.g. 1–40): continue with Husary */
  }
}
function surahList(){
  app.innerHTML=topBar(t('surahs'),'world-quran')+`<p style="margin:0 4px 12px;font-weight:600">${esc(t('surahs_d'))}</p>
  ${['short','special','juz','long','all'].map(g=>[g,g==='all'?SUR.filter(s=>s.n<=114).slice().sort((a,b)=>a.n-b.n):SUR.filter(s=>(s.grp||(s.long?'long':'short'))===g)]).filter(([g,l])=>l.length).map(([g,list])=>`<h2 class="sec">${esc(t({short:'shortS',special:'specS',juz:'juzS',long:'longS',all:'allS'}[g]))}</h2><div class="slist">${list.map(s=>{const [k,lab]=surahStatus(s);const h=S.hifz[s.n]||{};const m=(h.v||[]).filter(Boolean).length;
    return `<a class="scard" href="#surah-${s.n}"><span class="sar">${s.ar}</span><span class="stx"><b>${esc(s.en)}</b><small>${esc(S.lang==='sv'?s.mean_sv:s.mean_en)} · ${s.v.length} ${esc(t('verses'))}</small>
    <span class="sbar"><i style="width:${Math.round(m/s.v.length*100)}%"></i></span><span class="badge b-${k}">${esc(lab)}</span></span>${starRow(surahStars(s.n))}</a>`}).join('')}</div>`).join('')}`;
  wire();
}
function surahPage(n,startMode){
  { const ls=SUR.find(x=>x.n===n); if(ls&&ls.lazy&&!ls.loaded){ stopRecite(); app.innerHTML=topBar(ls.en,'surahs')+`<div class="panel" style="text-align:center"><p>${esc(t('loading'))}</p></div>`;
    fetch(ls.lazy).then(r=>r.json()).then(v=>{ ls.v=v; ls.loaded=1; if(location.hash.startsWith('#surah-'+n)) surahPage(n,startMode); }).catch(()=>{ app.innerHTML=topBar(ls.en,'surahs')+`<div class="panel"><p>${esc(t('offline')||'Could not load. Check your internet connection.')}</p></div>`; wire(); }); return; } }
  stopRecite(); RC.n=n; const s=SUR.find(x=>x.n===n), h=hz(n); let mode=startMode||'listen', showTr=S.showTr!==false, showMean=S.showMean!==false&&S.lang!=='ar', rate=1, reps=LV().n===5?3:1;
  const meanOf=v=>S.lang==='sv'&&v.sv?v.sv:v.en; let from=0;
  const header=()=>{ const m=(h.v||[]).filter(Boolean).length; return `<div class="panel shead"><div class="sar sname">${s.ar}</div><div><b style="font-size:20px">${esc(s.en)}</b> · ${esc(S.lang==='sv'?s.mean_sv:s.mean_en)}<br><small>${esc(s['note_'+S.lang]||s.note_en)}</small>
    <div class="sbar" style="margin-top:8px"><i style="width:${Math.round(m/s.v.length*100)}%"></i></div><small>${esc(t('memorizedOf').replace('{a}',m).replace('{b}',s.v.length))}</small> ${starRow(surahStars(n))}</div></div>`; };
  const verseHTML=(v,i,hide)=>`<div class="verse${hide?' hidden':''}${(h.v||[])[i]?' known':''}" data-i="${i}"><div class="vtop"><span class="vnum">${AN(v.num||i+1)}</span><div class="var">${v.ar}</div></div>
    <div class="vcover">${esc(v.ar.split(' ').slice(0,LV().n===5?2:1).join(' '))} …</div>
    ${showTr?`<div class="vtr">${esc(v.tr)}</div>`:''}${showMean?`<div class="vmean">${esc(meanOf(v))}</div>`:''}
    ${mode==='memo'?`<div class="row vbtns"><button class="small" data-k="${i}">${esc(t('knew'))}</button><button class="small" data-a="${i}">${esc(t('again2'))}</button></div>`:''}</div>`;
  const basm=()=>s.basmala?`<div class="basm verse" data-b="1"><div class="var">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div></div>`:'';
  function render(){
    stopRecite();
    const tabs=`<div class="tabs" role="tablist">${[['listen','listen2'],['repeat','repeat2'],['memo','memorize']].map(([k,l])=>`<button role="tab" aria-selected="${mode===k}" data-m="${k}">${esc(t(l))}</button>`).join('')}</div>`;
    const opts=`<div class="row" style="margin:6px 0 12px"><button class="small" id="tTr" aria-pressed="${showTr}">${esc(t('showTr'))}</button>${S.lang!=='ar'?`<button class="small" id="tMe" aria-pressed="${showMean}">${esc(t('showMean'))}</button>`:''}<button class="small" id="tRate" aria-pressed="${rate<1}">🐢 ${esc(rate<1?t('slow'):t('normal'))}</button></div>
    <div class="recrow"><label for="recSel">🎙️ ${esc(t('reciter'))}</label><select id="recSel" class="chip">${recFor(n).map(r=>`<option value="${r.id}"${r.id===(recFor(n).includes(reciter())?reciter():RECITERS[0]).id?' selected':''}>${esc(S.lang==='ar'?r.ar:r.name)}${r.part&&r.part[n]?' ('+r.part[n]+')':''}${r.id==='husary'?' · '+esc(t('teachStyle')):''}</option>`).join('')}</select>${(()=>{ const dR=recFor(n).includes(reciter())?reciter():RECITERS[0]; const part=dR.part&&dR.part[n]?' ('+dR.part[n]+')':''; return `<a class="chip dlbtn" href="${s.grp==='quran'&&dR.ext&&dR.id!=='husary'?dR.ext:dR.dir}/${s.file||String(n).padStart(3,'0')}.mp4" download="Surah ${esc(s.en)} - ${esc(dR.name)}${part}.m4a">⬇ ${esc(t('download'))}</a>` })()}</div>`;
    let ctrl='';
    if(mode==='listen') ctrl=`<div class="row" style="margin-bottom:10px"><button class="big mint" id="playAll">${esc(t('playSurah'))}</button></div><p class="hint2">${esc(t('tapVerse'))}</p>`;
    if(mode==='repeat') ctrl=`<div class="row" style="margin-bottom:10px"><span style="font-weight:700">${esc(t('repeatTimes'))}:</span>${[1,3,5].map(r=>`<button class="small" data-r="${r}" aria-pressed="${reps===r}">${r}×</button>`).join('')}<button class="big mint" id="goRep">${esc(t('startRepeat'))}</button></div><div class="turn" id="turn"><b>${esc(t('yourTurn'))}</b><span class="tbar"><i id="tbar"></i></span></div>`;
    if(mode==='memo') ctrl=`<p class="hint2">${esc(t('memoHelp'))}</p>`;
    app.innerHTML=topBar(s.en,'surahs')+header()+tabs+opts+ctrl+`<div class="mushaf">${basm()}${s.v.map((v,i)=>{const sec=(s.sections||[]).find(x=>x.from===i+1);return (sec?`<button class="secard" data-from="${i}"><small>${esc((sec.from===sec.to?t('verseLbl'):t('sectionLbl')).replace('{a}',s.v[sec.from-1].num||sec.from).replace('{b}',s.v[sec.to-1].num||sec.to))} · ▶ ${esc(t('playFrom'))}</small><span>${esc(sec[S.lang]||sec.en)}</span></button>`:'')+verseHTML(v,i,mode==='memo')}).join('')}</div>${showMean?`<p class="small2">${esc(s.trans?t('transNote').replace('{t}',s.trans):t('meaningNote'))}</p>`:''}`;
    wire();
    app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;render()});
    $('#tTr').onclick=()=>{showTr=!showTr;S.showTr=showTr;save();render()};
    const tm=$('#tMe'); if(tm) tm.onclick=()=>{showMean=!showMean;S.showMean=showMean;save();render()};
    $('#tRate').onclick=()=>{rate=rate<1?1:.75;render()};
    $('#recSel').onchange=e=>{ S.reciter=e.target.value; save(); render(); };
    const verses=[...app.querySelectorAll('.mushaf .verse:not(.basm)')], bas=app.querySelector('.basm');
    const mark=el=>{app.querySelectorAll('.verse.on').forEach(x=>x.classList.remove('on')); if(el){el.classList.add('on'); el.scrollIntoView({block:'center',behavior:'smooth'})}};
    async function seq(list,onEach){ stopRecite(); const run=RC.run; markToday();
      for(const it of list){ if(run!==RC.run) return false; mark(it.el); await playAyah(it.code,rate); if(run!==RC.run) return false; if(onEach){ const ok=await onEach(it,run); if(ok===false) return false } }
      mark(null); return true; }
    const full=()=>[...(bas&&!from?[{el:bas,code:'001000'}]:[]),...s.v.map((v,i)=>({el:verses[i],code:v.audio,i})).slice(from)];
    if(mode==='listen'){
      const pb=$('#playAll'); let on=false;
      pb.onclick=async()=>{ if(on){stopRecite();on=false;pb.textContent=t('playSurah');return} on=true; pb.textContent=t('stop');
        const startedAt=from; stopRecite(); markToday(); const ok=await streamSurah(s,from,rate,mark,verses,bas,RC.run); mark(null); on=false; pb.textContent=t('playSurah'); if(ok&&startedAt===0){ h.listened=true; doneAct('surah-'+n); save(); confetti(20); sfxRight(); app.querySelector('.shead').outerHTML=header(); } };
      verses.forEach((el,i)=>el.onclick=()=>{from=i;seq([{el,code:s.v[i].audio}])}); if(bas) bas.onclick=()=>{from=0;seq([{el:bas,code:'001000'}])};
      app.querySelectorAll('.secard').forEach(b=>b.onclick=()=>{ from=+b.dataset.from; if(on){stopRecite();on=false} pb.onclick(); });
    }
    if(mode!=='listen') app.querySelectorAll('.secard').forEach(b=>b.onclick=()=>{ from=+b.dataset.from; const g=$('#goRep'); if(g&&mode==='repeat'){ stopRecite(); g.textContent=t('startRepeat'); g.click(); } });
    if(mode==='repeat'){
      app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{reps=+b.dataset.r;render()});
      const turn=$('#turn'), bar=$('#tbar'); const go=$('#goRep'); let on=false;
      go.onclick=async()=>{ if(on){stopRecite();on=false;go.textContent=t('startRepeat');turn.classList.remove('on');return} on=true; go.textContent=t('stop');
        app.querySelectorAll('.secard').forEach(()=>{}); const list=[]; full().forEach(it=>{ for(let r=0;r<(it.code==='001000'?1:reps);r++) list.push(it) });
        const ok=await seq(list,async(it,run)=>{ const d=Math.max(2,(RC.dur||RC.el&&RC.el.duration||3)/rate*1.25); turn.classList.add('on'); bar.style.transition='none'; bar.style.width='0%'; void bar.offsetWidth; bar.style.transition=`width ${d}s linear`; bar.style.width='100%';
          await new Promise(r=>setTimeout(r,d*1000)); turn.classList.remove('on'); return run===RC.run; });
        on=false; go.textContent=t('startRepeat'); if(ok){ h.repeated=true; h.listened=true; doneAct('surah-'+n); save(); confetti(30); sfxRight(); app.querySelector('.shead').outerHTML=header(); } };
    }
    if(mode==='memo'){
      verses.forEach((el,i)=>{ el.onclick=e=>{ if(e.target.closest('button')) return; el.classList.toggle('hidden'); if(!el.classList.contains('hidden')) seq([{el,code:s.v[i].audio}]) }; });
      app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.k; h.v[i]=true; h.last=today(); doneAct('surah-'+n); const el=verses[i]; el.classList.add('known'); el.classList.remove('hidden'); sfxRight();
        if(s.v.every((_,k)=>h.v[k])){ const first=!h.done; h.done=h.done||today(); h.last=today(); if(first){confetti(60)} } save(); app.querySelector('.shead').outerHTML=header(); });
      app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.a; h.v[i]=false; save(); const el=verses[i]; el.classList.remove('known'); el.classList.add('hidden'); app.querySelector('.shead').outerHTML=header(); });
    }
  }
  render();
}

/* ---------- Daily Duas ---------- */
function duaPage(focus){
  const td=today();
  const card=d=>{ const x=S.duas[d.id]||{}; const said=(x.days||[]).includes(td);
    return `<div class="panel dua${focus===d.id?' focus':''}" id="d-${d.id}"><div class="dhead"><span class="dic">${d.icon}</span><b>${esc(d['t_'+S.lang]||d.t_en)}</b></div>${d.cat==='adhkar'?`<div class="dwhen">${d.when==='evening'?'🌙 '+esc(t('evening')):'☀️ '+esc(t('morning'))+' · 🌙 '+esc(t('evening'))}${d.times>1?` · <b>×${d.times}</b>`:''}</div>`:''}
    <div class="dar">${d.ar}</div><div class="vtr">${esc(d.tr)}</div>${S.lang!=='ar'?`<div class="vmean">${esc(S.lang==='sv'?d.sv:d.en)}</div>`:''}
    ${d.extra_ar?`<div class="dextra">${d.id==='eat'?`<small>${esc(t('ifForgot'))}:</small>`:d.cat==='adhkar'?`<small>🌙 ${esc(t('evening'))}:</small>`:''}<div class="dar dar2">${d.extra_ar}</div><div class="vtr">${esc(d.extra_tr)}</div>${S.lang!=='ar'?`<div class="vmean">${esc(S.lang==='sv'?d.extra_sv:d.extra_en)}</div>`:''}</div>`:''}
    <div class="dsrc">${esc(t('source'))}: ${esc(d.src)}</div>
    <div class="row" style="margin-top:10px;justify-content:flex-start">${d.link?`<a class="chip small" href="#${d.link}">▶ ${esc(t('openListen'))}</a>`:''}${d.times>1?(()=>{ const n=x.c&&x.c.d===td?x.c.n:0; return `<button class="small counter" data-count="${d.id}" aria-label="${esc(t('tapCount'))}">👆 ${n} / ${d.times}</button>` })():''}<button class="small" data-say="${d.id}" aria-pressed="${said}">${esc(said?t('saidToday'):t('sayToday'))}</button><button class="small" data-know="${d.id}" aria-pressed="${!!x.known}">${esc(x.known?t('knowItOn'):t('knowIt'))}</button>
    <span class="small2" style="margin:0">${(x.days||[]).length?esc(t('daysSaid').replace('{n}',(x.days||[]).length)):''}</span></div></div>`};
  app.innerHTML=topBar(t('duas'),'home')+`<a class="panel ttile" href="#tasbih"><span class="dic">📿</span><span><b>${esc(t('tasbih'))}</b><br><small>${esc(t('tasbihSub'))}</small></span><span class="tarrow">›</span></a><a class="panel ttile" href="#manners"><span class="dic">🌷</span><span><b>${esc(t('manners'))}</b><br><small>${esc(t('mannersSub'))}</small></span><span class="tarrow">›</span></a><p class="hint2" style="margin:0 4px 12px">${esc(t('duaNote'))}</p>`+['adhkar','day','home','clean','manners'].map(c=>`<h2 class="sec">${esc(t('cat_'+c))}</h2>`+DUA.filter(d=>d.cat===c).map(card).join('')).join('');
  wire();
  app.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>{ const x=S.duas[b.dataset.say]=S.duas[b.dataset.say]||{days:[]}; x.days=x.days||[]; if(!x.days.includes(td)){ x.days.push(td); x.days=x.days.slice(-400); markToday(); doneAct('dua'); unlock(); sfxRight(); confetti(10) } save(); duaPage(focus); });
  app.querySelectorAll('[data-count]').forEach(b=>b.onclick=()=>{ const id=b.dataset.count, d=DUA.find(z=>z.id===id); const x=S.duas[id]=S.duas[id]||{days:[]}; x.days=x.days||[]; if(!x.c||x.c.d!==td) x.c={d:td,n:0}; if(x.c.n>=d.times) return; x.c.n++; b.textContent=`👆 ${x.c.n} / ${d.times}`; try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}
    if(x.c.n>=d.times){ if(!x.days.includes(td)){ x.days.push(td); x.days=x.days.slice(-400); markToday(); doneAct('dua'); } unlock(); sfxRight(); confetti(16); save(); duaPage(id); } else save(); });
  app.querySelectorAll('[data-know]').forEach(b=>b.onclick=()=>{ const x=S.duas[b.dataset.know]=S.duas[b.dataset.know]||{days:[]}; x.known=!x.known; if(x.known){unlock();sfxRight();confetti(20)} save(); duaPage(focus); });
  if(focus){ const el=document.getElementById('d-'+focus); if(el) setTimeout(()=>el.scrollIntoView({block:'center'}),50); }
}


/* ---------- Tasbih (dhikr counter) ---------- */
const TASBIH=[
 {id:'after',icon:'🕌',t:{en:'After prayer',sv:'Efter bönen',ar:'أذكار بعد الصلاة'},src:'Muslim 597',
  seq:[{ar:'سُبْحَانَ اللَّهِ',tr:'SubhanAllah',n:33},{ar:'الْحَمْدُ لِلَّهِ',tr:'Alhamdulillah',n:33},{ar:'اللَّهُ أَكْبَرُ',tr:'Allahu Akbar',n:33},{ar:'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',tr:'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, wa huwa ala kulli shay-in qadir',n:1}],
  m:{en:'After each prayer: 33 + 33 + 33, and La ilaha illallah to complete 100. Sins are forgiven even if they were like the foam of the sea.',sv:'Efter varje bön: 33 + 33 + 33, och La ilaha illallah för att fylla 100. Synderna förlåts även om de var som havets skum.',ar:'بعد كل صلاة: ثلاث وثلاثون تسبيحة وتحميدة وتكبيرة، وتمام المئة لا إله إلا الله، غُفرت خطاياه وإن كانت مثل زبد البحر.'}},
 {id:'sleep',icon:'🌙',t:{en:'Before sleep',sv:'Innan sömnen',ar:'قبل النوم'},src:'Bukhari 3113 · Muslim 2727',
  seq:[{ar:'سُبْحَانَ اللَّهِ',tr:'SubhanAllah',n:33},{ar:'الْحَمْدُ لِلَّهِ',tr:'Alhamdulillah',n:33},{ar:'اللَّهُ أَكْبَرُ',tr:'Allahu Akbar',n:34}],
  m:{en:'The Prophet ﷺ taught Fatimah and Ali to say this when going to bed, and said it is better for them than a servant.',sv:'Profeten ﷺ lärde Fatimah och Ali att säga detta när de gick och lade sig, och sa att det är bättre för dem än en tjänare.',ar:'علّمه النبي ﷺ فاطمة وعليًّا عند النوم، وقال: هو خير لكما من خادم.'}},
 {id:'istighfar',icon:'💚',t:{en:'Astaghfirullah',sv:'Astaghfirullah',ar:'الاستغفار'},src:'Muslim 2702',
  seq:[{ar:'أَسْتَغْفِرُ اللَّهَ',tr:'Astaghfirullah',n:100}],
  m:{en:'I ask Allah for forgiveness. The Prophet ﷺ asked Allah for forgiveness 100 times a day.',sv:'Jag ber Allah om förlåtelse. Profeten ﷺ bad Allah om förlåtelse 100 gånger om dagen.',ar:'كان النبي ﷺ يستغفر الله في اليوم مئة مرة.'}},
 {id:'subhan',icon:'✨',t:{en:'SubhanAllahi wa bihamdihi',sv:'SubhanAllahi wa bihamdihi',ar:'سبحان الله وبحمده'},src:'Bukhari 6405 · Muslim 2691',
  seq:[{ar:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',tr:'SubhanAllahi wa bihamdihi',n:100}],
  m:{en:'Glory be to Allah and praise be to Him. Said 100 times a day, sins are wiped away even if they were like the foam of the sea.',sv:'Ära vare Allah och lov vare Honom. Sagt 100 gånger om dagen suddas synderna ut även om de var som havets skum.',ar:'من قالها في يوم مئة مرة حُطّت خطاياه وإن كانت مثل زبد البحر.'}},
 {id:'tahlil',icon:'☝️',t:{en:'La ilaha illallah',sv:'La ilaha illallah',ar:'لا إله إلا الله'},src:'Tirmidhi 3383 (hasan)',
  seq:[{ar:'لَا إِلَٰهَ إِلَّا اللَّهُ',tr:'La ilaha illallah',n:100}],
  m:{en:'There is no god but Allah: the best remembrance of Allah.',sv:'Det finns ingen gud utom Allah: den bästa hågkomsten av Allah.',ar:'أفضل الذكر لا إله إلا الله.'}},
 {id:'salawat',icon:'🌹',t:{en:'Salawat on the Prophet ﷺ',sv:'Salawat över Profeten ﷺ',ar:'الصلاة على النبي ﷺ'},src:'Muslim 408',
  seq:[{ar:'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',tr:'Allahumma salli ala Muhammad',n:10}],
  m:{en:'Whoever sends one blessing on the Prophet ﷺ, Allah sends ten blessings on him.',sv:'Den som sänder en välsignelse över Profeten ﷺ, över honom sänder Allah tio välsignelser.',ar:'من صلّى على النبي ﷺ صلاة واحدة صلّى الله عليه بها عشرًا.'}},
 {id:'free',icon:'📿',t:{en:'Free counting',sv:'Fri räkning',ar:'عدّ حرّ'},src:'',
  seq:[{ar:'',tr:'',n:0}],m:{en:'Count any dhikr you like.',sv:'Räkna vilken dhikr du vill.',ar:'عُدّ أي ذكر تحبّه.'}},
];
function tasbihPage(id){
  const td=today(); const T=S.tasbih=S.tasbih||{total:0,day:{d:td,n:0},cur:{}};
  if(!T.day||T.day.d!==td) T.day={d:td,n:0};
  const set=TASBIH.find(x=>x.id===id)||TASBIH.find(x=>x.id===(T.last||'after'))||TASBIH[0]; T.last=set.id;
  let st=T.cur[set.id]; if(!st||st.d!==td) st=T.cur[set.id]={d:td,i:0,n:0,done:0};
  const L=S.lang, step=set.seq[st.i], goal=step.n;
  const R=88, C=2*Math.PI*R, frac=goal?Math.min(1,st.n/goal):0;
  app.innerHTML=topBar('📿 '+t('tasbih'),'duas')+`
   <div class="tchips">${TASBIH.map(x=>`<button class="chip small${x.id===set.id?' on':''}" data-set="${x.id}">${x.icon} ${esc(x.t[L]||x.t.en)}</button>`).join('')}</div>
   <div class="panel tpanel">
     ${set.seq.length>1?`<div class="tsteps">${set.seq.map((q,k)=>`<span class="tstep${k===st.i?' on':''}${k<st.i||st.done?' ok':''}">${esc(q.tr.split(',')[0])}${q.n>1?' ×'+q.n:''}</span>`).join('')}</div>`:''}
     ${step.ar?`<div class="dar tar">${step.ar}</div><div class="vtr">${esc(step.tr)}</div>`:''}
     <button class="tbead${st.done?' done':''}" id="tbead" aria-label="${esc(t('tapCount'))}">
       <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="${R}" class="tring0"/><circle cx="100" cy="100" r="${R}" class="tring" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-frac)}" transform="rotate(-90 100 100)"/></svg>
       <span class="tnum" id="tnum">${st.done?'✓':st.n}</span><span class="tgoal">${st.done?esc(t('tDone')):goal?'/ '+goal:''}</span></button>
     <div class="vmean" style="text-align:center">${esc(set.m[L]||set.m.en)}</div>
     ${set.src?`<div class="dsrc" style="text-align:center">${esc(t('source'))}: ${esc(set.src)}</div>`:''}
     <div class="row" style="justify-content:center;margin-top:10px"><button class="small" id="treset">↺ ${esc(t('tReset'))}</button></div>
     <div class="tstats"><span>${esc(t('tToday'))}: <b id="tday">${T.day.n}</b></span><span>${esc(t('tTotal'))}: <b id="ttot">${T.total}</b></span></div>
   </div>`;
  wire();
  app.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{ save(); tasbihPage(b.dataset.set) });
  document.getElementById('treset').onclick=()=>{ T.cur[set.id]={d:td,i:0,n:0,done:0}; save(); tasbihPage(set.id) };
  document.getElementById('tbead').onclick=()=>{
    if(st.done){ T.cur[set.id]={d:td,i:0,n:0,done:0}; save(); return tasbihPage(set.id) }
    st.n++; T.total++; T.day.n++; unlock();
    if(goal&&st.n>=goal){
      try{navigator.vibrate&&navigator.vibrate([40,60,40])}catch(_){}
      if(st.i<set.seq.length-1){ st.i++; st.n=0; sfxTick(); }
      else { st.done=1; markToday(); doneAct('dua'); sfxRight(); confetti(20); }
      save(); return tasbihPage(set.id);
    }
    try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
    document.getElementById('tnum').textContent=st.n; document.getElementById('tday').textContent=T.day.n; document.getElementById('ttot').textContent=T.total;
    const ring=app.querySelector('.tring'); if(ring&&goal) ring.setAttribute('stroke-dashoffset',C*(1-st.n/goal));
    if(st.n%10===0) save(); else clearTimeout(tasbihPage._t), tasbihPage._t=setTimeout(save,800);
  };
}

/* ---------- Prophet stories: 5 picture pages, read aloud, a lesson, Qur'an links and a 3-question quiz ---------- */
const KINDS={story:{data:()=>window.STORIES||[],list:'stories',key:'stories',icon:'📜',title:'stories',note:'storiesNote',back:'quizzes',pre:'quranRef'},
  sahabi:{data:()=>window.SAHABA||[],list:'sahaba',key:'sahaba',icon:'🌟',title:'sahaba',note:'sahabaNote',back:'quizzes',pre:''}};
const LI={en:1,sv:2,ar:3};
const stStars=(K,id)=>((S[K.key]||{})[id])||0;
function storiesList(kn){
  stopVoice(); const K=KINDS[kn], STO=K.data();
  app.innerHTML=topBar(K.icon+' '+t(K.title),K.back)+`<p class="hint2" style="margin:0 4px 12px">${esc(t(K.note))}</p>
  <div class="slist">${STO.map(s=>`<a class="panel scard" href="#${kn}-${s.id}"><span class="sic">${s.icon}</span><span class="stx"><b>${esc(s.name[S.lang]||s.name.en)}</b>${starRow(stStars(K,s.id))}</span></a>`).join('')}</div>`;
  wire();
}
function storyPage(kn,id,k){
  stopVoice(); const K=KINDS[kn], STO=K.data(); const s=STO.find(x=>x.id===id); if(!s) return storiesList(kn);
  const L=S.lang, li=LI[L]||1, N=s.pages.length; k=Math.max(0,Math.min(+k||0,N));
  const nm=s.name[L]||s.name.en;
  if(k<N){
    const pg=s.pages[k];
    app.innerHTML=topBar(K.icon+' '+nm,K.list)+`<div class="panel spage">
      <div class="sdots">${s.pages.map((_,i)=>`<span class="${i===k?'on':i<k?'ok':''}"></span>`).join('')}<span class="${'q'}"></span></div>
      <div class="semoji">${pg[0]}</div>
      <p class="stext" id="stext"${L==='ar'?' dir="rtl"':''}>${esc(pg[li])}</p>
      <div class="row" style="justify-content:center;margin-top:14px">
        <a class="small chip" href="#${kn}-${id}-${k-1}" ${k===0?'style="visibility:hidden"':''}>◀ ${esc(t('prevS'))}</a>
        <button class="small" id="sread">🔊</button>${k===0?`<a class="small chip" href="#film-${kn}-${id}" aria-label="${esc(t('videos'))}">🎬</a>`:''}
        <a class="big mint" href="#${kn}-${id}-${k+1}" style="text-decoration:none">${esc(k<N-1?t('next'):t('lessonT'))} ▶</a></div></div>`;
    wire();
    const rd=()=>{ const el=$('#stext'); el.classList.add('reading'); speak(pg[li].replace(/ﷺ/g,t('saw')),L==='ar'?'ar':L==='sv'?'sv-SE':'en-US').then(()=>el&&el.classList.remove('reading')) };
    $('#sread').onclick=()=>{ unlock(); stopVoice(); rd() };
    if(S.voice&&k>0) rd();
    return;
  }
  // lesson, links and quiz
  const qs=s.quiz.map(([q,a])=>{ const order=shuffle([0,1,2]); return {q:q[L]||q.en,o:order.map(i=>a[i][li-1]),c:order.indexOf(0)} });
  let qi=0, right=0, miss=false;
  const links=s.surahs.filter(n=>SUR.find(x=>x.n===n)).map(n=>{ const x=SUR.find(y=>y.n===n); return `<a class="chip small" href="#surah-${n}">📖 ${n}. ${esc(S.lang==='ar'?x.ar:x.en)}</a>` }).join(' ');
  app.innerHTML=topBar(K.icon+' '+nm,K.list)+`<div class="panel slesson"><h2 class="sec" style="margin-top:0">💡 ${esc(t('lessonT'))}</h2>
    <p class="stext"${L==='ar'?' dir="rtl"':''}>${esc(s.lesson[L]||s.lesson.en)}</p>
    <div class="slinks">${links}</div><div class="dsrc">${esc(t('source'))}: ${K.pre?esc(t(K.pre))+' ':''}${esc(s.refs)}</div></div>
    <div class="panel" id="sq"></div>`;
  wire();
  const box=$('#sq');
  const show=()=>{
    if(qi>=qs.length){ const n=right===3?3:right===2?2:1; S[K.key]=S[K.key]||{}; if(n>(S[K.key][id]||0)) S[K.key][id]=n; markToday(); doneAct('quiz'); save(); sfxRight(); confetti(n*8);
      const nx=STO[STO.findIndex(x=>x.id===id)+1];
      box.innerHTML=`<div style="text-align:center"><div class="semoji">🌟</div>${starRow(n)}<p class="stext">${right} / 3</p>
        <div class="row" style="justify-content:center"><a class="chip small" href="#${kn}-${id}">↺ ${esc(t('tReset'))}</a>${nx?`<a class="big mint" href="#${kn}-${nx.id}" style="text-decoration:none">${nx.icon} ${esc(nx.name[L]||nx.name.en)} ▶</a>`:`<a class="big mint" href="#${K.list}" style="text-decoration:none">${K.icon} ${esc(t(K.title))}</a>`}</div></div>`; return; }
    const q=qs[qi]; miss=false;
    box.innerHTML=`<h2 class="sec" style="margin-top:0">❓ ${qi+1} / 3</h2><p class="stext">${esc(q.q)}</p>
      <div class="opts">${q.o.map((o,j)=>`<button class="opt" data-j="${j}"><span class="let">${t('letters')[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
    if(S.voice) speak(q.q,L==='ar'?'ar':L==='sv'?'sv-SE':'en-US');
    box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ unlock(); const j=+b.dataset.j;
      if(j===q.c){ b.classList.add('right'); sfxRight(); if(!miss) right++; box.querySelectorAll('.opt').forEach(x=>x.disabled=true); qi++; setTimeout(show,900) }
      else { b.classList.add('wrong'); b.disabled=true; sfxWrong(); miss=true } });
  };
  show();
}

/* ---------- Good manners: hadith, tips, "What would you do?" and a daily good-deeds list ---------- */
const ADB=window.ADAB||[];
function adabState(){ const td=today(); const A=S.adab=S.adab||{ok:{},day:{d:td,ids:[]},total:0}; if(!A.day||A.day.d!==td) A.day={d:td,ids:[]}; return A }
function mannersList(){
  stopVoice(); const A=adabState(), L=LI[S.lang]||1;
  app.innerHTML=topBar('🌷 '+t('manners'),'duas')+`<div class="panel adeeds"><span class="semoji" style="font-size:40px;margin:0">🌷</span><div><b>${esc(t('deedsToday'))}: <span class="anum">${A.day.ids.length}</span> / ${ADB.length}</b><br><small>${esc(t('deedsHint'))}</small></div></div>
  <div class="slist">${ADB.map(a=>`<a class="panel scard${A.day.ids.includes(a.id)?' did':''}" href="#manner-${a.id}"><span class="sic">${a.icon}</span><span class="stx"><b>${esc(a.name[L-1])}</b><span class="abadge">${A.ok[a.id]?'⭐':''}${A.day.ids.includes(a.id)?' ✅':''}</span></span></a>`).join('')}</div>`;
  wire();
}
function mannerPage(id){
  stopVoice(); const k=ADB.findIndex(x=>x.id===id); if(k<0) return mannersList();
  const a=ADB[k], A=adabState(), L=S.lang, li=(LI[L]||1)-1, rtl=L==='ar'?' dir="rtl"':'';
  const order=shuffle([0,1,2]), corr=order.indexOf(0);
  const did=A.day.ids.includes(id), prev=ADB[k-1], next=ADB[k+1];
  const extra=a.sur&&SUR.find(x=>x.n===a.sur)?`<a class="chip small" href="#surah-${a.sur}">📖 ${a.sur}. ${esc(S.lang==='ar'?SUR.find(x=>x.n===a.sur).ar:SUR.find(x=>x.n===a.sur).en)}</a>`:a.dua?`<a class="chip small" href="#dua-${a.dua}">🤲 ${esc(t('duas'))}</a>`:'';
  app.innerHTML=topBar(a.icon+' '+a.name[li],'manners')+`<div class="panel">
    <div class="semoji" style="text-align:center">${a.icon}</div>
    <div class="evid"><div class="dar">${a.ev.ar}</div><p class="vmean" id="aev"${rtl}>${L==='ar'?'':esc(a.ev.m[li])}</p><div class="dsrc">${esc(t('source'))}: ${esc(a.ev.src)}</div></div>
    <h2 class="sec">✨ ${esc(t('howTo'))}</h2>
    <ul class="atips"${rtl}>${a.tips.map((x,i)=>`<li id="at${i}">${esc(x[li])}</li>`).join('')}</ul>
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="small" id="aread">🔊</button>${extra}</div></div>
    <div class="panel"><h2 class="sec" style="margin-top:0">🤔 ${esc(t('whatDo'))}</h2><p class="stext"${rtl}>${esc(a.q[0][li])}</p>
    <div class="opts">${order.map((o,j)=>`<button class="opt" data-j="${j}"><span class="let">${t('letters')[j]}</span><span>${esc(a.q[1][o][li])}</span></button>`).join('')}</div><div id="afb"></div></div>
    <div class="panel" style="text-align:center"><button class="big${did?' mint':''}" id="adid">${did?'✅ '+esc(t('didIt')):'🌷 '+esc(t('iDid'))}</button></div>
    <div class="row" style="justify-content:space-between;margin:6px 2px 20px">${prev?`<a class="chip small" href="#manner-${prev.id}">◀ ${prev.icon} ${esc(prev.name[li])}</a>`:'<span></span>'}${next?`<a class="chip small" href="#manner-${next.id}">${next.icon} ${esc(next.name[li])} ▶</a>`:''}</div>`;
  wire();
  const lc=L==='ar'?'ar':L==='sv'?'sv-SE':'en-US';
  $('#aread').onclick=async()=>{ unlock(); stopVoice(); const my=seq; const parts=[[$('#aev'),a.ev.m[li]],...a.tips.map((x,i)=>[$('#at'+i),x[li]])];
    for(const [el,tx] of parts){ if(my!==seq) return; el.classList.add('reading'); await speak(tx.replace(/ﷺ/g,t('saw')),lc); el.classList.remove('reading') } };
  let miss=false;
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ unlock(); const j=+b.dataset.j;
    if(j===corr){ b.classList.add('right'); sfxRight(); app.querySelectorAll('.opt').forEach(x=>x.disabled=true);
      if(!miss&&!A.ok[id]){ A.ok[id]=1; save(); confetti(10) } $('#afb').innerHTML=`<p class="stext" style="text-align:center">${miss?'👍':'⭐'} ${esc(t('wellDone'))}</p>`; }
    else { b.classList.add('wrong'); b.disabled=true; sfxWrong(); miss=true } });
  $('#adid').onclick=()=>{ unlock(); const i=A.day.ids.indexOf(id);
    if(i<0){ A.day.ids.push(id); A.total=(A.total||0)+1; markToday(); doneAct('dua'); sfxRight(); confetti(14) } else { A.day.ids.splice(i,1); A.total=Math.max(0,(A.total||1)-1) }
    save(); const on=i<0, btn=$('#adid'); btn.classList.toggle('mint',on); btn.textContent=on?'✅ '+t('didIt'):'🌷 '+t('iDid') };
}

/* ---------- Story cartoons: animated scenes, subtitles and narration in the child's language (no video files) ---------- */
const FX={sea:'🌊🐋⛵🧺🐟',night:'⭐✨🌙🕋🌟☝️🌍',fire:'🔥💥',desert:'🏜️🐪🏃‍♀️⛰️🐏🏛️🐍🪄🗿🪓⚖️🛡️🏳️',garden:'💧🌱🌿🌾🌳🌸🌹🐾🐱🥛🐜🪣',sky:'☁️🌪️🕊️🐦🌬️👼📢👣'};
const fxFor=e=>{ for(const k in FX) if(FX[k].includes(e)) return k; return 'day' };
const PART={sea:'○',night:'✦',fire:'•',desert:'·',garden:'❀',sky:'☁',day:'✧'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let wakeL=null;
const IC={play:'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24" width="26" height="26"><rect x="5" y="4" width="5" height="16" rx="1.5" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.5" fill="currentColor"/></svg>',
  prev:'<svg viewBox="0 0 24 24" width="22" height="22"><rect x="4" y="5" width="3" height="14" fill="currentColor"/><path d="M20 5v14L8 12z" fill="currentColor"/></svg>',next:'<svg viewBox="0 0 24 24" width="22" height="22"><rect x="17" y="5" width="3" height="14" fill="currentColor"/><path d="M4 5v14l12-7z" fill="currentColor"/></svg>',
  full:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>'};
function filmsList(){
  stopVoice(); const W=S.films||{};
  const sec=kn=>{ const K=KINDS[kn]; return `<h2 class="sec">${K.icon} ${esc(t(K.title))}</h2><div class="flist">${K.data().map(s=>`<a class="fcard" href="#film-${kn}-${s.id}"><span class="fthumb fx-${fxFor(s.pages[0][0])}"><span>${s.icon}</span><i>▶</i></span><b>${esc(s.name[S.lang]||s.name.en)}${W[kn+'-'+s.id]?' ✅':''}</b></a>`).join('')}</div>` };
  app.innerHTML=topBar('🎬 '+t('videos'),'quizzes')+`<p class="hint2" style="margin:0 4px 12px">${esc(t('videosNote'))}</p>`+sec('story')+sec('sahabi');
  wire();
}
function filmPage(kn,id){
  stopVoice(); const K=KINDS[kn], s=K.data().find(x=>x.id===id); if(!s) return filmsList();
  const L=S.lang, li=(LI[L]||1)-1, nm=s.name[L]||s.name.en, N=s.pages.length, rtl=L==='ar'?' dir="rtl"':'';
  const lc=L==='ar'?'ar':L==='sv'?'sv-SE':'en-US';
  // cards: 0 title, 1..N pages, N+1 lesson
  const card=i=> i===0?{e:s.icon,tx:nm,sub:t('presents')} : i<=N?{e:s.pages[i-1][0],tx:s.pages[i-1][li+1]} : {e:'💡',tx:(s.lesson[L]||s.lesson.en),sub:t('lessonT')};
  app.innerHTML=topBar('🎬 '+nm,'videos')+`<div class="film" id="film"><div class="fstage" id="fst"></div>
    <div class="fbar"><span id="fprog"></span></div>
    <div class="fctl" dir="ltr"><button class="small" id="fpv" aria-label="back">${IC.prev}</button><button class="big mint" id="fpl" aria-label="play">${IC.pause}</button><button class="small" id="fnx" aria-label="next">${IC.next}</button><button class="small" id="ffs" aria-label="fullscreen">${IC.full}</button></div></div>
    <div class="row" style="justify-content:center;margin:12px 0 20px"><a class="big" href="#${kn}-${id}-${N}" style="text-decoration:none;color:inherit">❓ ${esc(t('startQuiz'))}</a><a class="chip small" href="#${kn}-${id}">📖 ${esc(t(K.title))}</a></div>`;
  wire();
  const st=$('#fst'), seq0=seq; let i=0, tok=0, playing=true;
  const draw=()=>{ const c=card(i), fx=i===N+1?'night':fxFor(c.e);
    st.className='fstage fx-'+fx;
    st.innerHTML=`<div class="fparts">${Array.from({length:14},(_,k)=>`<span style="left:${(k*37)%100}%;top:${(k*53)%90}%;animation-delay:${(k%7)*.6}s">${PART[fx]}</span>`).join('')}</div>
      ${fx==='sea'?'<div class="fwave"></div><div class="fwave w2"></div>':fx==='desert'?'<div class="fdune"></div>':fx==='garden'?'<div class="fgrass"></div>':''}
      <div class="fhero h-${fx}">${c.e}</div>${i>0&&i<=N?`<div class="fbadge">${s.icon}</div>`:''}
      <div class="fcap"${rtl}>${c.sub?`<small>${esc(c.sub)}</small>`:''}<span>${esc(c.tx)}</span></div>`;
    $('#fprog').style.width=(100*i/(N+1))+'%'; $('#fpl').innerHTML=playing?IC.pause:IC.play;
  };
  const narrate=async c=>{ const txt=(c.sub&&i===0?c.tx:c.tx).replace(/ﷺ/g,t('saw'));
    if(S.voice) await speak(txt,lc); else await sleep(Math.max(3500,txt.length*65)); };
  const alive=my=>my===tok&&seq===seq0;
  const run=async()=>{ const my=++tok;
    try{ if(navigator.wakeLock&&!wakeL) wakeL=await navigator.wakeLock.request('screen') }catch(_){}
    while(alive(my)){ draw(); if(!playing) return; await sleep(500); if(!alive(my)) return; await narrate(card(i)); if(!alive(my)) return; await sleep(900); if(!alive(my)) return;
      if(i>=N+1){ playing=false; S.films=S.films||{}; S.films[kn+'-'+id]=1; markToday(); save(); draw(); confetti(16); try{wakeL&&wakeL.release()}catch(_){} wakeL=null; return }
      i++; } };
  const jump=d=>{ tok++; try{speechSynthesis.cancel()}catch(_){} i=Math.max(0,Math.min(N+1,i+d)); if(playing) run(); else draw() };
  $('#fpv').onclick=()=>{ unlock(); jump(-1) }; $('#fnx').onclick=()=>{ unlock(); jump(1) };
  $('#fpl').onclick=()=>{ unlock(); if(playing){ playing=false; tok++; try{speechSynthesis.cancel()}catch(_){} draw() } else { playing=true; if(i>=N+1) i=0; run() } };
  $('#ffs').onclick=()=>{ const f=$('#film'); try{ document.fullscreenElement?document.exitFullscreen():(f.requestFullscreen||f.webkitRequestFullscreen).call(f) }catch(_){} };
  st.onclick=()=>$('#fpl').click();
  unlock(); run();
}

/* ---------- "What is this?" videos and word game (English and Swedish) ---------- */
const WD=window.WORDS||[];
const epTitle=e=>e[S.lang]||e.en;
const pad2=n=>String(n).padStart(2,'0');
const VOICES={};
function voiceFor(code){ if(VOICES[code]) return VOICES[code]; try{ const vs=speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith(code)); return VOICES[code]=vs.find(v=>/natural|neural|online|google/i.test(v.name))||vs[0]||null }catch(e){ return null } }
function speakIn(text,code){ return new Promise(res=>{ let d=false; const f=()=>{if(!d){d=true;res()}}; try{ if(!window.speechSynthesis||!S.voice) return f(); speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); const v=voiceFor(code); u.lang=v?v.lang:(code==='sv'?'sv-SE':'en-US'); if(v) u.voice=v; u.rate=.85; u.onend=u.onerror=f; setTimeout(f,3500); speechSynthesis.speak(u) }catch(e){ f() } }) }
if(window.speechSynthesis) speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',()=>{for(const k in VOICES) delete VOICES[k]});
function wordsList(){
  app.innerHTML=topBar(t('wit'),'home')+`<p style="margin:0 4px 12px;font-weight:600">${esc(t('wit_d'))}</p>
  <div class="topics">${WD.map((e,i)=>(P.parent.hidden||[]).includes(i)?'':`<a class="topic" href="#ep-${i+1}"><span class="pic epic"><img src="video/thumbs/ep${pad2(e.n)}.jpg" alt="" loading="lazy"></span><span class="tx"><small style="font-weight:700;color:var(--mintd)">${esc(t('ep'))} ${e.n}</small><b>${esc(epTitle(e))}</b>${starRow(getStars(S.level,'w'+i))}</span></a>`).join('')}</div>`;
  wire();
}
function episode(i){
  const e=WD[i];
  app.innerHTML=topBar(`${t('ep')} ${e.n} · ${epTitle(e)}`,'words')+`
  <div class="vbox"><video id="vid" controls playsinline preload="metadata" poster="video/thumbs/ep${pad2(e.n)}.jpg" src="video/ep${pad2(e.n)}.mp4"></video></div>
  <div class="row" style="margin:14px 0"><a class="big mint" href="#ep-${i+1}-game" style="text-decoration:none">🎮 ${esc(t('wordGame'))}</a>
    ${i>0?`<a class="small" href="#ep-${i}" style="text-decoration:none;color:inherit">◀ ${e.n-1}</a>`:''}${i<WD.length-1?`<a class="small" href="#ep-${i+2}" style="text-decoration:none;color:inherit">${e.n+1} ▶</a>`:''}</div>
  <div class="panel"><h3>${esc(t('wordsHere'))}</h3><p style="margin-bottom:10px">${esc(t('tapWord'))}</p>
    <div class="wlist">${e.words.map(([en,sv],k)=>`<button class="witem" data-k="${k}"><b>${esc(en)}</b><span lang="sv">${esc(sv)}</span></button>`).join('')}</div></div>`;
  wire();
  const v=$('#vid');
  const mark=()=>{ if(!getStars(S.level,'w'+i)) setStars(S.level,'w'+i,1); markToday(); doneAct('ep-'+(i+1)); };
  v.addEventListener('ended',mark); v.addEventListener('timeupdate',()=>{ if(v.duration&&v.currentTime/v.duration>.9) mark() });
  app.querySelectorAll('.witem').forEach(b=>b.onclick=async()=>{ v.pause(); const [en,sv]=e.words[+b.dataset.k]; b.classList.add('reading'); await speakIn(en,'en'); await speakIn(sv,'sv'); b.classList.remove('reading') });
}
function wordGame(i){
  stopVoice(); const e=WD[i], L=LV(), rounds=L.n===5?6:10, picks=Math.min(L.picks,6);
  const order=shuffle([...Array(20).keys()]).slice(0,rounds); let r=0, score=0;
  const intro=()=>{ app.innerHTML=topBar(`${t('wordGame')} · ${epTitle(e)}`,'ep-'+(i+1))+`<div class="qcard startcard"><div class="noor">${mascot()}</div>
    <h2 style="margin:8px 0 4px">${esc(t('wordGame'))}</h2><p style="font-weight:600;color:var(--ink2)">${esc(t('gameD'))}</p>
    ${getStars(S.level,'w'+i)>1?`<p>${esc(t('best'))}: ${starRow(getStars(S.level,'w'+i))}</p>`:''}<button class="big mint" id="go">${esc(t('start'))}</button></div>`; wire(); $('#go').onclick=()=>{unlock();markToday();next()} };
  const next=()=>{ if(r>=rounds) return done(); const k=order[r++]; const toSv=L.picks<6||r%2===1;
    const [en,sv]=e.words[k], ask=toSv?en:sv, askCode=toSv?'en':'sv', ansCode=toSv?'sv':'en', idx=toSv?1:0;
    const others=shuffle([...Array(20).keys()].filter(x=>x!==k&&e.words[x][idx]!==e.words[k][idx])).slice(0,picks-1); const set=shuffle([k,...others]);
    let tried=0, over=false;
    app.innerHTML=topBar(`${t('wordGame')} · ${epTitle(e)}`,'ep-'+(i+1))+`<div class="qcard"><div class="progress">${Array.from({length:rounds},(_,n)=>`<i class="${n<r-1?'ok':''}${n===r-1?' now':''}"></i>`).join('')}</div>
      <div class="qtext">${esc(t(toSv?'inSv':'inEn').replace('{w}',ask))}</div><button class="small" id="hear">🔊 ${esc(ask)}</button>
      <div class="opts wopts n${picks}">${set.map((x,n)=>`<button class="opt" data-x="${x}"><span class="let">${t('letters')[n]||n+1}</span><span>${esc(e.words[x][idx])}</span></button>`).join('')}</div><div class="feedback" id="fb"></div></div>`;
    wire(); $('#hear').onclick=()=>speakIn(ask,askCode); speakIn(ask,askCode);
    app.querySelectorAll('.opt').forEach(b=>b.onclick=async()=>{ if(over) return; const x=+b.dataset.x;
      if(x===k){ over=true; b.classList.add('right'); app.querySelectorAll('.opt').forEach(o=>o!==b&&o.classList.add('dim')); sfxRight(); confetti(10); score+=tried?.5:1;
        const fb=$('#fb'); fb.classList.add('on'); fb.innerHTML=`<div class="say">${esc(t('cheers')[r%6])}</div><div class="fact"><b>${esc(en)}</b> = <b lang="sv">${esc(sv)}</b></div><button class="big" id="nx">${esc(r<rounds?t('next'):t('finish'))}</button>`;
        $('#nx').onclick=next; await speakIn(e.words[k][idx],ansCode); }
      else { sfxWrong(); b.classList.add('wrong'); b.disabled=true; tried++;
        if(tried>=L.tries){ over=true; app.querySelector(`.opt[data-x="${k}"]`).classList.add('right'); const fb=$('#fb'); fb.classList.add('on');
          fb.innerHTML=`<div class="say">${esc(t('answerIs'))}: ${esc(e.words[k][idx])}</div><div class="fact"><b>${esc(en)}</b> = <b lang="sv">${esc(sv)}</b></div><button class="big" id="nx">${esc(r<rounds?t('next'):t('finish'))}</button>`; $('#nx').onclick=next; speakIn(e.words[k][idx],ansCode); }
        else { const fb=$('#fb'); fb.classList.add('on'); fb.innerHTML=`<div class="say">${esc(t('tryAgain'))}</div>`; } } });
  };
  const done=()=>{ const pct=score/rounds, st=pct>=.9?3:pct>=.6?2:pct>0?1:0; setStars(S.level,'w'+i,st); doneAct('ep-'+(i+1)+'-game'); const sc=Number.isInteger(score)?score:score.toFixed(1);
    app.innerHTML=topBar(`${t('wordGame')} · ${epTitle(e)}`,'ep-'+(i+1))+`<div class="qcard endcard"><div class="noor">${mascot()}</div><div style="margin:10px 0">${starRow(st,'stars bigstars')}</div>
    <h2>${esc(t('result').replace('{s}',sc).replace('{n}',rounds))}</h2><p style="font-weight:600;color:var(--ink2)">${esc(t('resultMsg')[Math.max(0,st-1)])}</p>
    <div class="row"><button class="big mint" id="again">${esc(t('again'))}</button>${i<WD.length-1?`<a class="big" href="#ep-${i+2}" style="text-decoration:none;color:inherit">${esc(t('ep'))} ${e.n+1} ▶</a>`:''}</div></div>`;
    wire(); confetti(st*25); if(st) sfxRight(); $('#again').onclick=()=>wordGame(i); };
  intro();
}

/* ---------- parents ---------- */
/* ---------- Backup and restore (parent area): move all children's progress to a new phone, no account needed ---------- */
const BKP='NL1:';
async function bkPack(){ const json=JSON.stringify({app:'noors-learners',v:2,at:new Date().toISOString(),data:P});
  try{ if(window.CompressionStream){ const buf=await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); let b='',u=new Uint8Array(buf); for(let i=0;i<u.length;i+=8192) b+=String.fromCharCode.apply(null,u.subarray(i,i+8192)); return {json,code:BKP+'z'+btoa(b)} } }catch(e){}
  return {json,code:BKP+'p'+btoa(unescape(encodeURIComponent(json)))} }
async function bkUnpack(txt){ txt=(txt||'').trim(); let json=txt;
  if(txt.startsWith(BKP)){ const kind=txt[4], b=atob(txt.slice(5).replace(/\s+/g,''));
    if(kind==='z'){ const u=Uint8Array.from(b,c=>c.charCodeAt(0)); json=await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text() } else json=decodeURIComponent(escape(b)) }
  const o=JSON.parse(json), d=o&&o.app==='noors-learners'?o.data:o;
  if(!d||typeof d!=='object'||!d.profiles||!Array.isArray(d.order)||!d.order.length||!d.order.every(id=>d.profiles[id])) throw new Error('bad');
  return d }
function bkStamp(){ P.parent.lastBackup=new Date().toLocaleDateString(curLang()==='sv'?'sv-SE':curLang()==='ar'?'ar':'en-GB'); save() }
function wireBackup(){
  const msg=(m,ok)=>{ const e=$('#bkMsg'); if(e){ e.textContent=m; e.style.color=ok?'#16A34A':'#DC2626' } };
  const fname=()=>`noors-learners-backup-${today()}.json`;
  $('#bkFile').onclick=async()=>{ const {json}=await bkPack(); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([json],{type:'application/json'})); a.download=fname(); document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500); bkStamp(); msg('✓ '+t('bk_done'),1) };
  const sh=$('#bkShare'); if(sh) sh.onclick=async()=>{ const {json,code}=await bkPack(); try{ const f=new File([json],fname(),{type:'application/json'}); if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:"Noor's Learners"}); else await navigator.share({title:"Noor's Learners",text:code}); bkStamp(); msg('✓ '+t('bk_done'),1) }catch(e){} };
  $('#bkCode').onclick=async()=>{ const {code}=await bkPack(); const ta=$('#bkTxt'); ta.value=code; ta.select(); try{ await navigator.clipboard.writeText(code); msg('✓ '+t('bk_copied'),1) }catch(e){ try{document.execCommand('copy'); msg('✓ '+t('bk_copied'),1)}catch(_){ msg(t('bk_copyHand'),1) } } bkStamp() };
  $('#bkIn').onchange=async e=>{ const f=e.target.files[0]; if(f){ $('#bkTxt').value=await f.text(); $('#bkGo').click() } };
  $('#bkGo').onclick=async()=>{ let d; try{ d=await bkUnpack($('#bkTxt').value) }catch(e){ return msg('✗ '+t('bk_bad'),0) }
    const names=d.order.map(id=>(d.profiles[id].avatar||'')+' '+(d.profiles[id].name||'')).join(', ');
    const dl=document.createElement('div'); dl.className='dialog';
    dl.innerHTML=`<div class="panel" role="dialog" aria-modal="true"><h3>${esc(t('bk_confirm'))}</h3><p>${esc(names)}</p><div class="row" style="margin-top:14px"><button class="small" id="no">${esc(t('cancel'))}</button><button class="small" id="yes" style="background:#8FE3C8">♻️ ${esc(t('bk_yes'))}</button></div></div>`;
    document.body.appendChild(dl); dl.querySelector('#no').onclick=()=>dl.remove();
    dl.querySelector('#yes').onclick=async()=>{ try{ localStorage.setItem(KEY2+'.beforeRestore',JSON.stringify(P)) }catch(_){}
      const keepParent=P.parent; P=d; P.parent=Object.assign({},keepParent,d.parent||{}); P.usage=P.usage||{}; if(!P.profiles[P.cur]) P.cur=P.order[0];
      S=null; useProfile(P.cur); dl.remove(); await loadLang(S.lang); applyLang(); confetti(20); parents(); setTimeout(()=>{ const m=$('#bkMsg'); if(m){ m.textContent='✓ '+t('bk_ok'); m.style.color='#16A34A'; $('#bk').scrollIntoView({block:'center'}) } },50) }; };
}

function parents(){
  const lvls=['little','explorer','champion'];
  const kids=P.order.map(id=>P.profiles[id]).filter(Boolean), pp=P.parent;
  app.innerHTML=topBar(t('p_title'),'home')+`
  <div class="panel"><h3>${esc(t('p_children'))}</h3><div class="klist">${kids.map(k=>`<div class="krow${k.id===S.id?' cur':''}"><span class="av">${k.avatar}</span><b>${esc(k.name)}</b>
      <select class="chip" data-klv="${k.id}" aria-label="${esc(t('chooseLevel'))}">${['little','explorer','champion'].map(l=>`<option value="${l}"${k.level===l?' selected':''}>${esc(t('lv_'+l))}</option>`).join('')}</select>
      <select class="chip" data-klg="${k.id}" aria-label="${esc(t('chooseLang'))}">${Object.entries(LANGS).map(([c,v])=>`<option value="${c}"${k.lang===c?' selected':''}>${v.name}</option>`).join('')}</select>
      ${k.id===S.id?`<span class="badge b-mem">${esc(t('current'))}</span>`:`<button class="small" data-ksw="${k.id}">${esc(t('switchTo'))}</button>`}
      <small>${esc(t('usedToday').replace('{n}',(P.usage[k.id]&&P.usage[k.id].d===today()?P.usage[k.id].mins:0)))}</small>
      ${kids.length>1?`<button class="small" data-kdel="${k.id}">${esc(t('del'))}</button>`:''}</div>`).join('')}</div>
    <div class="row" style="justify-content:flex-start;margin-top:10px"><a class="small" href="#who-add" style="text-decoration:none;color:inherit">＋ ${esc(t('addChild'))}</a></div></div>
  <div class="panel" id="bk"><h3>💾 ${esc(t('bk_title'))}</h3><p>${esc(t('bk_d'))}</p>
    ${pp.lastBackup?`<p><small>${esc(t('bk_last'))}: ${esc(pp.lastBackup)}</small></p>`:''}
    <div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:8px"><button class="small" id="bkFile">⬇ ${esc(t('bk_file'))}</button>${navigator.share?`<button class="small" id="bkShare">📤 ${esc(t('bk_share'))}</button>`:''}<button class="small" id="bkCode">📋 ${esc(t('bk_code'))}</button></div>
    <h3 style="margin-top:14px">♻️ ${esc(t('bk_restore'))}</h3><p>${esc(t('bk_restore_d'))}</p>
    <div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:8px"><label class="small chip" style="cursor:pointer">📁 ${esc(t('bk_pick'))}<input type="file" id="bkIn" accept=".json,.txt,application/json,text/plain" hidden></label></div>
    <textarea id="bkTxt" rows="3" placeholder="${esc(t('bk_paste'))}" style="width:100%;margin-top:8px;border:3px solid var(--navy);border-radius:14px;padding:8px;font:inherit;font-size:14px"></textarea>
    <div class="row" style="justify-content:flex-start;margin-top:8px"><button class="small" id="bkGo">♻️ ${esc(t('bk_restore'))}</button><span id="bkMsg" style="font-weight:700"></span></div></div>
  <div class="panel"><h3>${esc(t('p_limit'))}</h3><div class="row" style="justify-content:flex-start">${[0,10,15,20,30,45].map(m=>`<button class="small" data-lim="${m}" aria-pressed="${(+pp.limit||0)===m}">${m?m+' '+esc(t('minutes')):esc(t('off'))}</button>`).join('')}</div></div>
  <div class="panel"><h3>${esc(t('p_music'))}</h3><div class="row" style="justify-content:flex-start"><button class="small" data-mus="1" aria-pressed="${pp.music!==false}">${esc(t('on'))}</button><button class="small" data-mus="0" aria-pressed="${pp.music===false}">${esc(t('off'))}</button></div></div>
  <div class="panel"><h3>${esc(t('p_focus'))}</h3><div class="row" style="justify-content:flex-start">${['auto','quran','islam','duas','words'].map(f=>`<button class="small" data-foc="${f}" aria-pressed="${(pp.focus||'auto')===f}">${esc(f==='auto'?t('auto'):t('w_'+f))}</button>`).join('')}</div></div>
  <div class="panel"><h3>${esc(t('p_videos'))}</h3><p>${esc(t('p_videos_d'))}</p><div class="vchecks">${WD.map((e,i)=>`<label class="vchk"><input type="checkbox" data-vid="${i}"${(pp.hidden||[]).includes(i)?'':' checked'}> ${e.n}. ${esc(epTitle(e))}</label>`).join('')}</div></div>
  <div class="panel"><p style="color:var(--navy);font-weight:600">${esc(t('p_intro'))}</p></div>
  <div class="panel"><h3>${esc(t('p_levels'))}</h3><p>${esc(t('p_levels_d'))}</p></div>
  <div class="panel"><h3>${esc(t('p_inside'))}</h3><p>${esc(t('p_inside_d'))}</p></div>
  <div class="panel"><h3>${S.avatar} ${esc(t('progressFor').replace('{n}',S.name||''))}</h3><div style="overflow-x:auto"><table><thead><tr><th>${esc(t('p_topic'))}</th>${lvls.map(l=>`<th>${esc(t('lv_'+l))}</th>`).join('')}</tr></thead><tbody>
    <tr><td>${esc(t('qaida'))} · ${esc(t('practice'))}</td>${lvls.map(l=>`<td>${starRow(getStars(l,'qaida1p'))}</td>`).join('')}</tr>
    <tr><td>${esc(t('qaida'))} · ${esc(t('shapes'))}</td>${lvls.map(l=>`<td>${starRow(getStars(l,'qshape'))}</td>`).join('')}</tr>
    <tr><td>${esc(t('qaida'))} · ${esc(t('readWords'))} (${(S.read||[]).length}/${(window.READER||[]).length})</td>${lvls.map(l=>`<td>${starRow(getStars(l,'qread'))}</td>`).join('')}</tr>
    ${EN.map((e,i)=>`<tr><td>${esc(Q(i).title)}</td>${lvls.map(l=>`<td>${starRow(getStars(l,'t'+i))}</td>`).join('')}</tr>`).join('')}
    ${WD.map((e,i)=>`<tr><td>${esc(t('wit'))} ${i+1} · ${esc(e[S.lang]||e.en)}</td>${lvls.map(l=>`<td>${starRow(getStars(l,'w'+i))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="row" style="margin-top:12px"><button class="small" id="reset">${esc(t('reset'))}</button></div></div>
  <div class="panel"><h3>${esc(t('p_hifz'))}</h3><div style="overflow-x:auto"><table><thead><tr><th>${esc(t('surahs'))}</th><th>${esc(t('st_listened'))}</th><th>${esc(t('st_repeated'))}</th><th>${esc(t('st_mem'))}</th></tr></thead><tbody>
    ${SUR.map(s=>{const h=S.hifz[s.n]||{};const k=(h.v||[]).filter(Boolean).length;return `<tr><td>${esc(s.en)} <span class="qar">${s.ar}</span></td><td>${h.listened?'✓':''}</td><td>${h.repeated?'✓':''}</td><td>${h.done?'✓ '+esc(h.done):k?k+' / '+s.v.length:''}</td></tr>`}).join('')}
    </tbody></table><table style="margin-top:10px"><thead><tr><th>${esc(t('duas'))}</th><th>${esc(t('daysSaid').replace('{n}','#'))}</th><th>${esc(t('st_mem'))}</th></tr></thead><tbody>
    ${DUA.map(d=>{const x=S.duas[d.id]||{};return `<tr><td>${d.icon} ${esc(d['t_'+S.lang]||d.t_en)}</td><td>${(x.days||[]).length||''}</td><td>${x.known?'✓':''}</td></tr>`}).join('')}</tbody></table></div></div>
  <div class="panel"><h3>${esc(t('p_review'))}</h3><p>${esc(t('p_review_d'))}</p></div>
  <div class="panel"><h3>${esc(t('p_credits'))}</h3><p>${esc(t('p_credits_d'))} <a href="https://github.com/razunatmohammed88-cyber/arabic-alphabet-audio">arabic-alphabet-audio</a> (MIT License).<br>Reading words (Little Reader): recorded in our own voice. Qur'an text: <a href="https://tanzil.net">Tanzil Quran Text</a> (Quran Simple), copied verbatim. Recitations: Sheikh Mahmoud Khalil al-Husary, Mishary Alafasy, Abdul Rahman Al-Sudais and Maher Al-Muaiqly, from QuranHub's <a href="https://github.com/QuranHub">quran-audio-hafs</a> collections (Unlicense, public domain). Mohamed Siddiq Al-Minshawi (murattal) and Saud Al-Shuraim: verse-by-verse EveryAyah-style recordings shared freely on GitHub (aziz1media/minshawi-new-murattal-64, Raf0707/q7h_shuraym). Sheikh Afif Mohammed Taj (Al-Kahf, Al-Mulk, Maryam, Ya-Sin verses 1–40 and Yusuf verses 1–57): full-surah recording shared freely on surahquran.com / archive.org; verse timings made by Noor's Learners. Long surahs' English: M. M. Pickthall (1930, public domain). Duas checked against <a href="https://sunnah.com">sunnah.com</a>.</p></div>
  <div class="panel"><h3>${esc(t('p_privacy'))}</h3><p>${esc(t('p_privacy_d'))}</p></div>
  <div class="panel"><h3>${esc(t('p_install'))}</h3><p>${esc(t('p_install_d'))}</p></div>`;
  wire();
  const again=()=>{ S.today.path=null; save(); parents(); };
  wireBackup();
  app.querySelectorAll('[data-klv]').forEach(x=>x.onchange=()=>{ const k=P.profiles[x.dataset.klv]; k.level=x.value; k.today.path=null; save(); parents(); });
  app.querySelectorAll('[data-klg]').forEach(x=>x.onchange=async()=>{ const k=P.profiles[x.dataset.klg]; k.lang=x.value; k.today.path=null; save(); if(k.id===S.id){ await loadLang(k.lang); applyLang(); } parents(); });
  app.querySelectorAll('[data-ksw]').forEach(x=>x.onclick=async()=>{ useProfile(x.dataset.ksw); await loadLang(S.lang); applyLang(); parents(); });
  app.querySelectorAll('[data-kdel]').forEach(x=>x.onclick=()=>{ const k=P.profiles[x.dataset.kdel]; const d=document.createElement('div'); d.className='dialog';
    d.innerHTML=`<div class="panel" role="dialog" aria-modal="true"><h3>${esc(t('delQ').replace('{n}',k.name))}</h3><div class="row" style="margin-top:14px"><button class="small" id="no">${esc(t('cancel'))}</button><button class="small" id="yes" style="background:#FF8A80">${esc(t('yes'))}</button></div></div>`;
    document.body.appendChild(d); d.querySelector('#no').onclick=()=>d.remove(); d.querySelector('#yes').onclick=()=>{ delete P.profiles[k.id]; P.order=P.order.filter(i=>i!==k.id); delete P.usage[k.id]; if(S.id===k.id){ S=null; useProfile(P.order[0]); } save(); d.remove(); parents(); }; d.querySelector('#no').focus(); });
  app.querySelectorAll('[data-lim]').forEach(x=>x.onclick=()=>{ P.parent.limit=+x.dataset.lim; save(); parents(); });
  app.querySelectorAll('[data-mus]').forEach(x=>x.onclick=()=>{ P.parent.music=x.dataset.mus==='1'; save(); parents(); });
  app.querySelectorAll('[data-foc]').forEach(x=>x.onclick=()=>{ P.parent.focus=x.dataset.foc; again(); });
  app.querySelectorAll('[data-vid]').forEach(x=>x.onchange=()=>{ const i=+x.dataset.vid; const h=new Set(P.parent.hidden||[]); x.checked?h.delete(i):h.add(i); P.parent.hidden=[...h]; S.today.path=null; save(); });
  $('#reset').onclick=()=>{ const d=document.createElement('div'); d.className='dialog'; d.innerHTML=`<div class="panel" role="dialog" aria-modal="true"><h3>${esc(t('resetQ'))}</h3><div class="row" style="margin-top:14px"><button class="small" id="no">${esc(t('cancel'))}</button><button class="small" id="yes" style="background:#FF8A80">${esc(t('yes'))}</button></div></div>`;
    document.body.appendChild(d); d.querySelector('#no').onclick=()=>d.remove(); d.querySelector('#yes').onclick=()=>{Object.assign(S,{stars:{},days:[],hifz:{},duas:{},read:[],today:{d:'',acts:[]},pathDays:0,adapt:{hi:0,lo:0}});save();d.remove();parents()}; d.querySelector('#no').focus(); };
}


/* ---------- parent gate, rest screen ---------- */
let gateOK=false;
function gate(next){
  if(gateOK) return next();
  const a=3+Math.floor(Math.random()*7), b=2+Math.floor(Math.random()*8), ans=a*b;
  const opts=shuffle([ans,ans+a,ans-b,ans+b+1].filter((v,i,arr)=>v>0&&arr.indexOf(v)===i)).slice(0,4); if(!opts.includes(ans)) opts[0]=ans;
  app.innerHTML=topBar(t('gateTitle'),S?'home':'who')+`<div class="qcard"><div style="font-size:48px">🔒</div><h2 style="margin:6px 0">${esc(t('gateTitle'))}</h2>
    <p class="qtext">${esc(t('gateQ').replace('{a}',a).replace('{b}',b))}</p><div class="row">${shuffle(opts).map(v=>`<button class="big" data-v="${v}">${v}</button>`).join('')}</div><p class="ferr" id="gerr"></p></div>`;
  wire();
  app.querySelectorAll('[data-v]').forEach(btn=>btn.onclick=()=>{ if(+btn.dataset.v===ans){ gateOK=true; next(); } else { $('#gerr').textContent=t('gateWrong'); setTimeout(()=>gate(next),900); } });
}
function usage(){ const u=S&&P.usage[S.id]; return u&&u.d===today()?u:{mins:0,extra:0} }
function overLimit(){ const L=+P.parent.limit||0; if(!L||!S) return false; const u=usage(); return u.mins>=L+(u.extra||0); }
function restPage(){
  stopVoice();
  app.innerHTML=`<div class="qcard endcard" style="margin-top:40px"><div class="noor">${mascot(false)}</div><h2>${esc(t('restTitle'))}</h2><p style="font-weight:600;color:var(--ink2)">${esc(t('restD'))}</p>
    <div class="row"><a class="small" href="#who" style="text-decoration:none;color:inherit">${S?S.avatar:''} ${esc(t('whoTitle'))}</a><button class="small" id="more">🔒 ${esc(t('moreTime'))}</button></div></div>`;
  $('#more').onclick=()=>gate(()=>{ const u=P.usage[S.id]&&P.usage[S.id].d===today()?P.usage[S.id]:(P.usage[S.id]={d:today(),mins:0,extra:0}); u.extra=(u.extra||0)+15; save(); location.hash='home'; route(); });
}

/* ---------- routing ---------- */
function route(){
  stopVoice(); clearInterval(timerId); qRun++; stopWatch(); stopRecite();
  if(pendingSet&&location.hash!=='#topic-'+(pendingSet.p+1)) pendingSet=null;
  const h=(location.hash||'#home').slice(1);
  document.body.classList.toggle('is-home',h==='who'||h==='who-add'||!S);
  let m;
  if(h==='parents') return gate(parents);
  if(h==='who') return whoPage();
  if(h==='who-add') return whoPage(true);
  if(!S) return whoPage();
  if(overLimit()&&h!=='rest') return restPage();
  if(h==='rest') restPage();
  else if(h==='world-quran') worldQuran();
  else if(h==='quizzes') topics();
  else if((m=h.match(/^topic-(\d+)$/))&&EN[+m[1]-1]) quizStart(+m[1]-1);
  else if((m=h.match(/^watch-(\d+)$/))&&EN[+m[1]-1]) watch(+m[1]-1);
  else if(h==='qaida') qaida('learn');
  else if(h==='qaida-practice') qaida('practice');
  else if(h==='qaida-read') qaida('read');
  else if(h==='qaida-shapes') qaida('shapes');
  else if((m=h.match(/^learn-(\d+)$/))&&EN[+m[1]-1]) learnTopic(+m[1]-1);
  else if(h==='words') wordsList();
  else if(h==='surahs') surahList();
  else if((m=h.match(/^surah-(\d+)(?:-(repeat|memo))?$/))&&SUR.find(x=>x.n===+m[1])) surahPage(+m[1],m[2]);
  else if(h==='duas') duaPage();
  else if(h==='stories') storiesList('story');
  else if(h==='sahaba') storiesList('sahabi');
  else if((m=h.match(/^(story|sahabi)-([a-z]+)(?:-(-?\d+))?$/))) storyPage(m[1],m[2],m[3]);
  else if(h==='manners') mannersList();
  else if(h==='videos') filmsList();
  else if((m=h.match(/^film-(story|sahabi)-([a-z]+)$/))) filmPage(m[1],m[2]);
  else if((m=h.match(/^manner-([a-z]+)$/))) mannerPage(m[1]);
  else if(h==='tasbih'||h.startsWith('tasbih-')) tasbihPage(h.split('-')[1]);
  else if((m=h.match(/^dua-([a-z]+)$/))) duaPage(m[1]);
  else if((m=h.match(/^ep-(\d+)$/))&&WD[+m[1]-1]&&!(P.parent.hidden||[]).includes(+m[1]-1)) episode(+m[1]-1);
  else if((m=h.match(/^ep-(\d+)-game$/))&&WD[+m[1]-1]&&!(P.parent.hidden||[]).includes(+m[1]-1)) wordGame(+m[1]-1);
  else home();
  window.scrollTo(0,0);
}
document.body.insertAdjacentHTML('afterbegin',`<div class="lanterns" aria-hidden="true">${lantern}${lantern}</div>${mosque}`);
addEventListener('hashchange',route);
addEventListener('pointerdown',unlock,{once:true});
(async()=>{ if(S&&S.lang!=='en') await loadLang(S.lang); if(S) applyLang(); route(); })();
/* daily time limit: count minutes while the page is visible */
setInterval(()=>{ if(!S||document.hidden) return; const h=(location.hash||'#home').slice(1); if(h==='parents'||h==='rest') return;
  const u=P.usage[S.id]&&P.usage[S.id].d===today()?P.usage[S.id]:(P.usage[S.id]={d:today(),mins:0,extra:0}); u.mins++; save(); if(overLimit()){ location.hash='rest'; route(); } },60000);

/* install as an app when the site is hosted on its own domain (the preview frame does not allow it) */
try{ if('serviceWorker' in navigator && location.protocol==='https:' && !/claude|anthropic/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(()=>{}); }catch(e){}
})();

function arify(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const n=[];while(w.nextNode())n.push(w.currentNode);n.forEach(x=>{if(x.nodeValue.trim())x.nodeValue=x.nodeValue.replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);});}

/* ---------- per-user training progress ---------- */
let PROG = {};
let LQ = null;
function progKey(){ try{ return 'kc_prog_' + ((ME && ME.id) || 'anon'); }catch(e){ return 'kc_prog_anon'; } }
function progGet(id){
  const t = TRACKS.find(x=>x.id===id); const max = t ? t.lessons.length : 0;
  return Math.max(0, Math.min(PROG[id]|0, max));
}
function doneCount(){ return TRACKS.reduce((a,t)=>a+progGet(t.id),0); }
async function loadProgress(){
  PROG = {};
  try{ const raw = localStorage.getItem(progKey()); if(raw) PROG = JSON.parse(raw) || {}; }catch(e){}
  try{
    if(typeof ME !== 'undefined' && ME && typeof sb !== 'undefined'){
      const r = await sb.from('kc_profiles').select('progress').eq('id', String(ME.id)).maybeSingle();
      if(!r.error && r.data && r.data.progress){
        const s = r.data.progress;
        Object.keys(s).forEach(function(k){ PROG[k] = Math.max(PROG[k]|0, s[k]|0); });
      } else if(r.error){ console.error('loadProgress', r.error); }
    }
  }catch(e){ console.error('loadProgress', e); }
  try{ renderTrain(); }catch(e){}
}
async function saveProgress(){
  try{ localStorage.setItem(progKey(), JSON.stringify(PROG)); }catch(e){}
  try{
    if(typeof ME !== 'undefined' && ME && typeof sb !== 'undefined'){
      const r = await sb.from('kc_profiles').update({ progress:PROG }).eq('id', String(ME.id));
      if(r.error) console.error('saveProgress', r.error);
    }
  }catch(e){ console.error('saveProgress', e); }
}
function resetProgress(){ PROG = {}; LQ = null; }

const ICONS = {
 shield:'<path d="M12 3l7 3v6c0 4.4-3 8-7 9-4-1-7-4.6-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
 shield2:'<path d="M12 3l7 3v6c0 4.4-3 8-7 9-4-1-7-4.6-7-9V6z"/><path d="M12 8v4M12 15v.5"/>',
 bowl:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 7c0-1.5 1.5-2 2-3M13 7c0-1.5 1.5-2 2-3"/>',
 drop:'<path d="M12 3s6 6.5 6 10.5A6 6 0 0 1 6 13.5C6 9.5 12 3 12 3z"/>',
 burger:'<path d="M4 10a8 8 0 0 1 16 0z"/><path d="M4 14h16M4 18h16"/>',
 chicken:'<circle cx="12" cy="12" r="7"/><path d="M9 9l6 6M15 9l-6 6"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M17.7 6.3l1.4-1.4M4.9 19.1l1.4-1.4"/>',
 temp:'<path d="M12 4a2 2 0 0 1 2 2v7a4 4 0 1 1-4 0V6a2 2 0 0 1 2-2z"/><path d="M12 9v6"/>',
 tray:'<rect x="3" y="7" width="18" height="12" rx="3"/><path d="M3 12h18M8 7V5h8v2"/>',
 chat:'<path d="M21 12a8 8 0 0 1-8 8H8l-5 2 2-5v-5a8 8 0 0 1 8-8h0a8 8 0 0 1 8 8z"/>'
};
function ic(k,color,size){return '<svg width="'+(size||20)+'" height="'+(size||20)+'" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[k]||ICONS.bowl)+'</svg>';}
const TOTAL = TRACKS.reduce((a,t)=>a+t.lessons.length,0);
function tone(t){ return t.c==='#D71920' ? {bg:'var(--red-soft)',fg:'var(--red-ink)'} : {bg:'var(--amber-soft)',fg:'var(--gold-ink)'}; }

function renderTrain(){
  const DONE = doneCount();
  const pct = Math.round(DONE/TOTAL*100);
  let cards = TRACKS.map(t=>{
    const d = progGet(t.id), l=t.lessons.length, pc=Math.round(d/l*100), tn=tone(t);
    const chip = d===l ? '<span class="chip c-store">مكتمل</span>'
      : d>0 ? '<span class="chip c-front">جاري</span>'
      : '<span class="chip">جديد</span>';
    return '<div class="trackcard" onclick="openTrack(\''+t.id+'\')">'
      +'<div class="tic" style="background:'+tn.bg+';color:'+tn.fg+'">'+ic(t.ic,'currentColor',21)+'</div>'
      +'<div class="grow"><div class="tn">'+t.name.split(':')[0]+'</div>'
      +'<div class="tm">'+l+' دروس • سؤالين بعد كل درس</div>'
      +'<div class="bar"><i style="width:'+pc+'%"></i></div></div>'
      +'<div style="text-align:center"><div class="pct">'+d+'/'+l+'</div>'+chip+'</div>'
      +'<div class="go2"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg></div>'
      +'</div>';
  }).join('');
  document.getElementById('trainHome').innerHTML =
   '<div class="topbar"><div class="grow"><div style="font-size:11px;color:var(--muted)">التدريب</div>'
   +'<div class="kufi" style="font-weight:700;font-size:18px">مسارات مجتمع كانساس</div></div>'
   +'<span class="chip c-store">'+DONE+' من '+TOTAL+'</span></div>'
   +'<div class="thero" style="margin:0 16px 12px">'
   +'<div class="l"><div style="font-size:11px;color:rgba(255,255,255,.78)">تقدمك في التدريب</div>'
   +'<div class="kufi" style="font-weight:700;font-size:26px;margin:6px 0 2px;color:#fff">'+DONE+'<span style="font-size:13px;color:rgba(255,255,255,.75)"> / '+TOTAL+' درس</span></div>'
   +'<div style="font-size:11px;color:rgba(255,255,255,.78)">١٠ مسارات • من ملف تدريب الشركة</div></div>'
   +'<svg width="80" height="80" viewBox="0 0 96 96" style="position:relative;z-index:2"><circle cx="48" cy="48" r="38" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="9"/>'
   +'<circle cx="48" cy="48" r="38" fill="none" stroke="#FF5A60" stroke-width="9" stroke-linecap="round" stroke-dasharray="238.7" stroke-dashoffset="'+(238.7*(1-pct/100)).toFixed(0)+'" transform="rotate(-90 48 48)"/>'
   +'<text x="48" y="53" text-anchor="middle" style="direction:ltr;unicode-bidi:isolate;font-family:\'IBM Plex Sans Arabic\',sans-serif;font-weight:700;font-size:17px;fill:#fff">'+pct+'٪</text></svg></div>'
   +'<div class="sec"><h2>المسارات العشرة</h2><a>'+TOTAL+' درس</a></div>'
   +'<div style="padding:0 16px 0">'+cards+'</div>'
   + kcFilesHTML();
  arify(document.getElementById('trainHome'));
}

function openTrack(id){ renderTrack(id); go('s-track'); try{ window.scrollTo(0,0); }catch(e){} }
function renderTrack(id){ window.__kctid=id;
  const t = TRACKS.find(x=>x.id===id), d=progGet(id), l=t.lessons.length, pc=Math.round(d/l*100), tn=tone(t);
  let rows = t.lessons.map((ls,i)=>{
    const ok = i<d, now = i===d;
    const cls = ok?'ok':(now?'now':'');
    const st = ok?'خلصته • السؤالين صح':(now?'افتح الدرس':'مقفول لحد ما تخلص اللي قبله');
    const click = (ok||now) ? 'openLesson(\''+id+'\','+i+')' : 'toast(\'خلّص الدرس اللي قبله الأول\')';
    return '<div class="lrow tap '+cls+'" onclick="'+click+'"><div class="ln">'+(ok?'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"><path d="M20 6 9 17l-5-5"/></svg>':(i+1))+'</div>'
      +'<div class="grow"><div class="lt">'+ls.t+'</div><div class="ls">'+st+'</div></div>'
      +'<div style="font-size:9.5px;color:var(--muted)">٢–٣ د</div></div>';
  }).join('');
  document.getElementById('trackPage').innerHTML =
   '<div class="topbar"><div class="iconbtn" onclick="renderTrain();go(\'s-train\')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg></div>'
   +'<div class="grow"><div style="font-size:11px;color:var(--muted)">مسار</div><div class="kufi" style="font-weight:700;font-size:16px">'+t.name.split(':')[0]+'</div></div>'
   +'<span class="chip" style="background:'+tn.bg+';color:'+tn.fg+'">'+d+'/'+l+'</span></div>'
   +'<div class="card" style="margin:0 16px 12px;padding:14px 15px;display:flex;align-items:center;gap:12px">'
   +'<div class="tic" style="width:46px;height:46px;border-radius:15px;background:'+tn.bg+';color:'+tn.fg+';display:flex;align-items:center;justify-content:center">'+ic(t.ic,'currentColor',22)+'</div>'
   +'<div class="grow"><div style="font-size:11px;color:var(--muted)">تقدمك في المسار</div>'
   +'<div class="bar" style="height:7px;border-radius:5px;margin-top:7px;overflow:hidden"><i style="display:block;height:100%;width:'+pc+'%;border-radius:5px;background:linear-gradient(90deg,#FFBF00,#D71920)"></i></div>'
   +'<div style="font-size:10px;color:var(--muted);margin-top:6px">خلصت '+d+' من '+l+' دروس</div></div>'
   +'<div class="kufi" style="font-weight:700;font-size:18px;color:var(--red-text)"><span class="ltrn">'+pc+'٪</span></div></div>'
   +'<div class="sec"><h2>الدروس</h2><a>سؤالين بعد كل درس</a></div>'
   +'<div class="card" style="margin:0 16px 12px;padding:4px 14px">'+rows+'</div>'
   +'<div class="card" style="margin:0 16px 12px;padding:14px;background:var(--achv-bg);border-color:rgba(228,0,43,.16)">'
   +'<div style="font-size:12.5px;font-weight:700;color:var(--ink)">اختبار المسار</div>'
   +'<div style="font-size:10.5px;color:var(--ink2);margin-top:3px;line-height:1.7">١٠ أسئلة • لازم تعدّي <span class="ltrn">٨٠٪</span> عشان المسار يتقفل ويتفتح اللي بعده</div></div>';
  arify(document.getElementById('trackPage'));
}

function openLesson(tid, idx){
  if(idx > progGet(tid)){ toast('خلّص الدرس اللي قبله الأول'); return; }
  LQ = {tid:tid, idx:idx, ans:{}};
  renderLesson(tid, idx);
  go('s-lesson');
  try{ window.scrollTo(0,0); }catch(e){}
}
function pickOpt(qi, oi){
  if(!LQ) return;
  if(LQ.ans[qi] !== undefined) return;
  LQ.ans[qi] = oi;
  const y = window.scrollY;
  renderLesson(LQ.tid, LQ.idx);
  try{ window.scrollTo(0,y); }catch(e){}
}
function retryLesson(){
  if(!LQ) return;
  LQ.ans = {};
  renderLesson(LQ.tid, LQ.idx);
  try{ window.scrollTo(0,0); }catch(e){}
}
function lessonPassed(){
  if(!LQ) return false;
  const t = TRACKS.find(x=>x.id===LQ.tid), ls = t.lessons[LQ.idx];
  return ls.q.every(function(q,qi){ return LQ.ans[qi] === q.a; });
}
var KC_LESSON_POINTS = 60;
async function kcAwardLesson(tid, idx){
  try{
    const r = await sb.rpc('kc_award_lesson', { p_lesson: tid + ':' + idx, p_points: KC_LESSON_POINTS });
    if (r.error) { console.error('kc_award_lesson', r.error); return null; }
    const d = r.data || {};
    if (!d.already && d.points) { await reloadMe(); return d; }
    return d;
  }catch(e){ console.error(e); return null; }
}
async function finishLesson(){
  if(!LQ || !lessonPassed()){ toast('لازم الإجابتين يبقوا صح الأول'); return; }
  const tid = LQ.tid, idx = LQ.idx, t = TRACKS.find(x=>x.id===tid);
  const wasNew = progGet(tid) <= idx;
  if(wasNew){ PROG[tid] = idx+1; saveProgress(); }
  const award = wasNew ? await kcAwardLesson(tid, idx) : null;
  if (award && !award.already && award.points) {
    toast('الدرس خلص! +' + arNum(award.points) + ' نقطة و +' + arNum(award.coins) + ' كوين');
  }
  renderTrain();
  if(idx+1 < t.lessons.length){
    if(!(award && !award.already && award.points)) toast('الدرس خلص — الدرس اللي بعده اتفتح');
    openLesson(tid, idx+1);
  } else {
    toast('خلصت المسار كله — برافو');
    openTrack(tid);
  }
}

function renderLesson(tid, idx){ window.__kctid=tid; window.__kctidx=idx;
  if(!LQ || LQ.tid!==tid || LQ.idx!==idx) LQ = {tid:tid, idx:idx, ans:{}};
  const t=TRACKS.find(x=>x.id===tid), ls=t.lessons[idx], tn=tone(t);
  const pts = ls.p.map(x=>'<div><span class="bd"></span><span>'+x+'</span></div>').join('');
  const total = ls.q.length; let answered = 0, correct = 0;
  const qs = ls.q.map((q,qi)=>{
    const ch = LQ.ans[qi], done = ch !== undefined;
    if(done){ answered++; if(ch===q.a) correct++; }
    const opts = q.o.map((o,oi)=>{
      let cls = 'opt', mark = '', click = ' onclick="pickOpt('+qi+','+oi+')"';
      if(done){
        click = ''; cls += ' locked';
        if(oi===q.a){ cls += ' right'; mark = '<span class="tick">✓</span>'; }
        else if(oi===ch){ cls += ' wrong'; mark = '<span class="tick">✗</span>'; }
        else cls += ' dim';
      }
      return '<div class="'+cls+'"'+click+'><span class="k">'+['أ','ب','ج'][oi]+'</span><span>'+o+'</span>'+mark+'</div>';
    }).join('');
    const st = done ? (ch===q.a ? '<span style="color:var(--ok-tx);font-weight:700">إجابة صح</span>' : '<span style="color:var(--bad-tx);font-weight:700">إجابة غلط</span>') : 'اختار إجابة';
    return '<div class="qblock"><div class="row" style="justify-content:space-between;margin-bottom:8px">'
      +'<span class="chip" style="background:'+tn.bg+';color:'+tn.fg+'">سؤال '+(qi+1)+' من '+total+'</span>'
      +'<span style="font-size:9.5px;color:var(--muted)">'+st+'</span></div>'
      +'<div class="qq">'+q.q+'</div>'+opts+'</div>';
  }).join('');
  const btnBase = 'width:100%;height:48px;border:none;border-radius:15px;font-family:\'IBM Plex Sans Arabic\',sans-serif;font-weight:700;font-size:13px;';
  let btn;
  if(answered===total && correct===total){
    const last = idx+1 >= t.lessons.length;
    btn = '<button style="'+btnBase+'background:linear-gradient(150deg,#D71920,#D71920);color:#fff;box-shadow:0 10px 22px rgba(228,0,43,.28)" onclick="finishLesson()">'+(last?'خلّص الدرس وخلّص المسار':'خلّص الدرس وافتح اللي بعده')+'</button>';
  } else if(answered===total){
    btn = '<button style="'+btnBase+'background:var(--card2);color:var(--ink);border:1.5px solid var(--line2)" onclick="retryLesson()">فيه إجابة غلط — جرّب الاختبار تاني</button>';
  } else {
    btn = '<button disabled style="'+btnBase+'background:var(--card2);color:var(--muted)">جاوب على الأسئلة الأول</button>';
  }
  document.getElementById('lessonPage').innerHTML =
   '<div class="topbar"><div class="iconbtn" onclick="openTrack(\''+tid+'\')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg></div>'
   +'<div class="grow"><div style="font-size:11px;color:var(--muted)">'+t.name.split(':')[0]+'</div><div class="kufi" style="font-weight:700;font-size:15px">درس '+(idx+1)+' من '+t.lessons.length+'</div></div>'
   +'<span class="chip c-store">٢–٣ د</span></div>'
   +'<div style="padding:0 16px"><div class="kufi" style="font-weight:700;font-size:17px;line-height:1.5;margin-bottom:10px">'+ls.t+'</div></div>'
   +'<div class="pts" style="margin:0 16px 12px">'+pts+'</div>'
   +'<div class="sec" style="margin-top:4px"><h2>اختبر نفسك</h2><a>صح '+correct+'/'+total+'</a></div>'
   +'<div style="padding:0 16px">'+qs+'</div>'
   +'<div style="padding:0 16px">'+btn+'</div>';
  arify(document.getElementById('lessonPage'));
}

var KC_LOGO='https://vjecpjyfntulfjnmjppr.supabase.co/storage/v1/object/public/kc-assets/kansas-logo.png';

const LEVELS=[
 {t:'مبتدئ',p:0,b:0,pk:''},
 {t:'شغّيل',p:60,b:5,pk:''},
 {t:'نشيط',p:140,b:10,pk:''},
 {t:'محترف',p:240,b:15,pk:''},
 {t:'نجم الفرع',p:360,b:20,pk:'شارة نجم الفرع'},
 {t:'شيفت ليدر',p:500,b:25,pk:''},
 {t:'مسؤول قسم',p:660,b:30,pk:''},
 {t:'كابتن كانساس',p:840,b:40,pk:'مضاعف كوينز ليوم'},
 {t:'ماستر كانساس',p:1040,b:50,pk:''},
 {t:'مايسترو كانساس',p:1260,b:60,pk:'شارة مايسترو'},
 {t:'سفير كانساس',p:1500,b:70,pk:''},
 {t:'بطل الفرع',p:1760,b:80,pk:'مكافأة ٥٠ كوين'},
 {t:'قائد كانساس',p:2040,b:90,pk:''},
 {t:'نجم كانساس',p:2340,b:100,pk:''},
 {t:'أسطورة كانساس',p:2700,b:150,pk:'هدية حقيقية من مستر طارق'}
];
/* ================= Kansas Community — real app ================= */
const SB_URL = 'https://vjecpjyfntulfjnmjppr.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZqZWNwanlmbnR1bGZqbm1qcHByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MjI4NTksImV4cCI6MjExMTM5ODg1OX0.cQyedidOIqSJOCjcA5aXdAfiE0dedbXR2VZU4jz65n4';
const EMAIL_DOMAIN = 'kansas-community.app';
const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
const BUCKET = 'kc-assets';
const STORY_MARK = '[[story]] ';
const LIVE_MARK = '🔴 ';

let ME = null;
let PROFS = {};
let POSTS = [];
let CMTS = {};
let LIKES = {};
let TASKS = [];
let NOTIFS = [];
let NOTIF_FILTER = 'all';
let ZFILTER = 'all';
let PENDING_USER = null;
let unread = 0;
let channel = null;
let RT_OK = false;
let COMPOSE = { media: null, feel: null };

const AVC = ['a1','a2','a3','a4','a5','a6'];
const avc = (k) => AVC[(k||0) % AVC.length];
const COINSVG = '<svg width="11" height="11" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFBF00"/><circle cx="12" cy="12" r="7" fill="#FFE08A"/><path d="M12 7.4l1.5 3 3.3.5-2.4 2.3.6 3.3L12 14.9l-3 1.6.6-3.3L7.2 10.9l3.3-.5z" fill="#7A5A00"/></svg>';
const EYE = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/></svg>';
const GLOBE = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.4 2.5 15.6 0 18M12 3c-2.5 2.4-2.5 15.6 0 18"/></svg>';
const HEART = '<path d="M12 21s-7-4.6-7-9.5A4.5 4.5 0 0 1 12 8a4.5 4.5 0 0 1 7 3.5C19 16.4 12 21 12 21z"/>';
const THUMB = '<path d="M7 21V10l5-8 1.2.7c.9.5 1.4 1.5 1.1 2.5L13 9h5.5a2.5 2.5 0 0 1 2.4 3.1l-1.6 7A3 3 0 0 1 16.4 21z"/>';
const CMTI = '<path d="M21 12a8 8 0 0 1-8 8H8l-5 2 2-5v-5a8 8 0 0 1 8-8h0a8 8 0 0 1 8 8z"/>';
const SHARE = '<path d="M4 12v7h16v-7M12 3v12M8 7l4-4 4 4"/>';
const CAMSVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>';

const ZM = { 'المطبخ':{c:'c-kitchen',d:'#D71920'}, 'المخزن':{c:'c-store',d:'#FFBF00'}, 'الواجهة':{c:'c-front',d:'#C99400'},
  'الصالة':{c:'c-hall',d:'#C99400'}, 'الحمامات':{c:'c-wc',d:'#7A5A00'}, 'الكاشير':{c:'c-cash',d:'#D71920'},
  'الدرايف ثرو':{c:'c-drive',d:'#C99400'}, 'الخارج':{c:'c-out',d:'#5C5A55'} };

/* ---------- prefs ---------- */
const PREF = Object.assign({ sound:true, vibe:true, push:false }, (function(){ try{ return JSON.parse(localStorage.getItem('kc_prefs') || '{}'); }catch(e){ return {}; } })());
function savePref(){ try{ localStorage.setItem('kc_prefs', JSON.stringify(PREF)); }catch(e){} }

/* ---------- sound / haptics ---------- */
let AC = null;
function beep(){
  if (!PREF.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(880, t);
    o.frequency.exponentialRampToValueAtTime(1320, t + 0.13);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g); g.connect(AC.destination);
    o.start(t); o.stop(t + 0.4);
  } catch (e) {}
}
function buzz(){ if (PREF.vibe && navigator.vibrate) { try { navigator.vibrate([28, 45, 28]); } catch (e) {} } }

/* ---------- tiny helpers ---------- */
function lvIndex(pts){ let i=0; LEVELS.forEach((l,k)=>{ if((pts||0) >= l.p) i=k; }); return i; }
function d2a(s){ return String(s == null ? '' : s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); }
function arNum(n){ return d2a(String(n == null ? 0 : n).replace(/\B(?=(\d{3})+(?!\d))/g,'٬')); }
function namesLabel(n){
  if (n <= 0) return 'مفيش أسماء';
  if (n === 1) return 'اسم واحد';
  if (n === 2) return 'اسمين';
  if (n <= 10) return arNum(n) + ' أسماء';
  return arNum(n) + ' اسم';
}
function initials(n){ return (n || '؟').trim().split(/\s+/).map(w => w[0]).slice(0,2).join(' '); }
function ago(iso){
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'دلوقتي';
  const m = Math.floor(s / 60); if (m < 60) return 'من ' + arNum(m) + ' دقيقة';
  const h = Math.floor(m / 60); if (h < 24) return 'من ' + arNum(h) + ' ساعة';
  const d = Math.floor(h / 24); if (d < 7) return 'من ' + arNum(d) + ' يوم';
  return new Date(iso).toLocaleDateString('ar-EG');
}
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function toast(m){ const el = document.getElementById('toast'); if (!el) return; el.textContent = m; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }
function avHTML(p, cls, style){
  p = p || {};
  const k = Object.keys(PROFS).indexOf(p.id);
  const inner = p.avatar_url ? '<img src="' + esc(p.avatar_url) + '" alt="" loading="lazy">' : esc(initials(p.name));
  return '<div class="av ' + (cls || '') + ' ' + avc(k) + '"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</div>';
}
function paintAvEl(el, p){
  if (!el || !p) return;
  if (p.avatar_url) el.innerHTML = '<img src="' + esc(p.avatar_url) + '" alt="">';
  else el.textContent = initials(p.name);
}
function closeOvl(){ const o = document.getElementById('ovl'); if (o) { o.classList.remove('on'); o.innerHTML = ''; } }

/* ---------- routing ---------- */
const SCREENS = ['s-boot','s-login','s-setpass','s-pending','s-feed','s-profile','s-user','s-tasks','s-levels','s-notif','s-msg','s-settings','s-ach','s-train','s-track','s-lesson'];
function go(id){
  try { kcNavGo(id); } catch (e) {}
  SCREENS.forEach(s => { const el = document.getElementById(s); if (el) el.classList.remove('on'); });
  const el = document.getElementById(id);
  if (el) el.classList.add('on');
  if (typeof scheduleNorm === 'function') scheduleNorm();
  if (id !== 's-boot') { var _b=document.getElementById('s-boot'); if(_b) _b.classList.remove('on'); }
  const tb = document.getElementById('tabbar');
  const noTab = ['s-boot','s-login','s-setpass','s-signup','s-pending'].includes(id);
  tb.style.display = noTab ? 'none' : 'flex';
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.go === id));
  closeOvl();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (id === 's-notif') { loadNotifs(); }
  if (id === 's-levels') { renderLevels(); }
  if (id === 's-ach') { renderAch(); }
  if (id === 's-settings') { syncSettings(); ensureThemeUI(); }
  if (id === 's-profile') { renderProfile(); }
  if (id === 's-user') { try { renderUser(); } catch (e) { console.error('user', e); } }
  if (id === 's-tasks') { renderTasks(); }
  if (id === 's-train') { renderTrain(); }
  if (id === 's-msg' && window.kcMsgShell) { try { window.kcMsgShell(); } catch (e) { console.error('msg shell', e); } }
}
document.addEventListener('click', e => {
  const t = e.target.closest('.tab');
  if (t && t.dataset.go) go(t.dataset.go);
});

/* ---------- auth ---------- */
function showErr(box, txt){ const b = document.getElementById(box); if (!b) return; document.getElementById(box + '-t').textContent = txt; b.classList.add('on'); }
function hideErr(box){ const b = document.getElementById(box); if (b) b.classList.remove('on'); }

async function boot(){
  showSplash();
  const lp = document.getElementById('lg-pass'), sp = document.getElementById('sp-pass2'), lu = document.getElementById('lg-user');
  if (lp) lp.addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  if (lu) lu.addEventListener('keydown', e => { if (e.key === 'Enter') { const x = document.getElementById('lg-pass'); if (x) x.focus(); } });
  if (sp) sp.addEventListener('keydown', e => { if (e.key === 'Enter') doSetPass(); });
  await new Promise(function(r){ setTimeout(r, 1400); });
  let session = null;
  try { const s = await sb.auth.getSession(); session = s.data && s.data.session; } catch (e) { console.error(e); }
  if (!session) { go('s-login'); return; }
  await afterAuth();
}

async function fetchProfile(uid){ return await sb.from('kc_profiles').select('*').eq('id', uid).maybeSingle(); }
async function ensureProfile(user){
  let r = await fetchProfile(user.id);
  if (r.error) return { error: r.error };
  if (r.data) return { data: r.data };
  const uname = String(user.email || '').split('@')[0].toLowerCase();
  if (!uname) return { data: null };
  const chk = await sb.rpc('kc_roster_check', { p_username: uname });
  if (chk.error) return { error: chk.error };
  if (!chk.data || !chk.data.exists) return { data: null };
  const cl = await sb.rpc('kc_claim', { p_username: uname, p_name: chk.data.name });
  if (cl.error) console.error('kc_claim', cl.error);
  r = await fetchProfile(user.id);
  if (r.error) return { error: r.error };
  return { data: r.data || null };
}
function mergeLegacyProgress(){
  try {
    const lp = ME && ME.progress;
    if (!lp || typeof lp !== 'object') return;
    let ch = false;
    Object.keys(lp).forEach(function(k){ const v = lp[k] | 0; if (v > (PROG[k] | 0)) { PROG[k] = v; ch = true; } });
    if (ch) { saveProgress(); }
  } catch (e) {}
}

async function afterAuth(){
  let user = null;
  try { const ur = await sb.auth.getUser(); user = ur.data && ur.data.user; } catch (e) { console.error(e); }
  if (!user) { go('s-login'); return; }
  let pr;
  try { pr = await ensureProfile(user); } catch (e) { pr = { error: e }; }
  if (pr.error) { console.error(pr.error); toast('مشكلة في الاتصال'); go('s-login'); return; }
  if (!pr.data) {
    try { await sb.auth.signOut(); } catch (e) {}
    showErr('loginerr', 'الحساب ده مش متسجل في القايمة. اطلب من مستر طارق.');
    go('s-login');
    return;
  }
  if (String(pr.data.status || 'active') === 'pending') {
    try { await sb.auth.signOut(); } catch (e) {}
    go('s-pending');
    return;
  }
  ME = pr.data;
  applyLogo(); normIcons();
  if (ME.theme) applyTheme(ME.theme);
  kcSkeletons();
  try { await loadAll(); } catch (e) { console.error('loadAll', e); kcLoadFail(); return; }
  await loadProgress();
  mergeLegacyProgress();
  paintMe();
  renderStories();
  renderFeed();
  renderTasks();
  renderProfile();
  renderTrain();
  go('s-feed');
  subscribe();
  if (window.kcMsgStart) { try { window.kcMsgStart(); } catch (e) { console.error('msg start', e); } }
}

async function doLogin(){
  hideErr('loginerr');
  const u = (document.getElementById('lg-user').value || '').trim().toLowerCase();
  const p = document.getElementById('lg-pass').value || '';
  if (!u) { showErr('loginerr', 'اكتب اسم المستخدم الأول'); return; }
  const btn = document.getElementById('lg-btn'); btn.disabled = true;
  try {
    const { data: r, error: re } = await sb.rpc('kc_roster_check', { p_username: u });
    if (re) throw re;
    if (!r || !r.exists) { showErr('loginerr', 'الاسم ده مش موجود. اطلب من مستر طارق.'); return; }
    if (!r.claimed) {
      PENDING_USER = r;
      if (!PENDING_USER.username) PENDING_USER.username = u;
      document.getElementById('sp-name').textContent = r.name;
      go('s-setpass');
      return;
    }
    if (!p) { showErr('loginerr', 'اكتب الباسورد'); return; }
    const { error } = await sb.auth.signInWithPassword({ email: u + '@' + EMAIL_DOMAIN, password: p });
    if (error) { showErr('loginerr', 'الباسورد غلط. جرّب تاني أو اطلب من مستر طارق.'); return; }
    await afterAuth();
  } catch (e) {
    showErr('loginerr', 'مش عارفين ندخلك دلوقتي. جرّب تاني.');
    console.error(e);
  } finally { btn.disabled = false; }
}

async function doSetPass(){
  hideErr('sperr');
  const p1 = document.getElementById('sp-pass').value || '';
  const p2 = document.getElementById('sp-pass2').value || '';
  if (!PENDING_USER) { go('s-login'); return; }
  if (p1.length < 6) { showErr('sperr', 'الباسورد لازم ٦ حروف أو أرقام على الأقل'); return; }
  if (p1 !== p2) { showErr('sperr', 'الباسوردين مش زي بعض'); return; }
  const email = PENDING_USER.username + '@' + EMAIL_DOMAIN;
  try {
    const su = await sb.auth.signUp({ email: email, password: p1 });
    if (su.error) {
      const msg = String(su.error.message || '').toLowerCase();
      if (msg.indexOf('already') > -1) {
        const si = await sb.auth.signInWithPassword({ email: email, password: p1 });
        if (si.error) { showErr('sperr', 'الأكونت ده اتعمل قبل كده بباسورد تاني — اطلب من مستر طارق يجدد الباسورد'); return; }
      } else { showErr('sperr', 'مش عارفين نعمل الأكونت دلوقتي'); return; }
    } else if (!su.data || !su.data.session) {
      const si2 = await sb.auth.signInWithPassword({ email: email, password: p1 });
      if (si2.error) { showErr('sperr', 'الأكونت اتعمل — جرّب تدخل من الشاشة الأولى'); return; }
    }
    const cl = await sb.rpc('kc_claim', { p_username: PENDING_USER.username, p_name: PENDING_USER.name });
    if (cl.error) console.error(cl.error);
    PENDING_USER = null;
    await afterAuth();
    if (ME) toast('أهلاً بيك! باسوردك اتحفظ');
  } catch (e) { console.error(e); showErr('sperr', 'حصلت مشكلة — جرّب تاني'); }
}

async function logout(){
  if (channel) { try { sb.removeChannel(channel); } catch (e) {} channel = null; }
  if (window.kcMsgStop) { try { window.kcMsgStop(); } catch (e) {} }
  if (typeof notifPoll !== 'undefined' && notifPoll) { clearInterval(notifPoll); notifPoll = null; }
  try { await sb.auth.signOut(); } catch (e) { console.error(e); }
  ME = null; POSTS = []; TASKS = []; NOTIFS = []; CMTS = {}; LIKES = {}; unread = 0; COMPOSE = { media: null, feel: null };
  resetProgress();
  go('s-login');
}

/* ---------- data ---------- */
async function loadAll(){
  const [p, po, c, l, t] = await Promise.all([
    sb.from('kc_profiles').select('*'),
    sb.from('kc_posts').select('*').order('created_at', { ascending: false }).limit(80),
    sb.from('kc_comments').select('*').order('created_at', { ascending: true }).limit(500),
    sb.from('kc_likes').select('*'),
    sb.from('kc_tasks').select('*').order('id')
  ]);
  const bad = [p, po, c, l, t].find(function(x){ return x && x.error; });
  if (bad) throw bad.error;
  PROFS = {}; (p.data || []).forEach(x => PROFS[x.id] = x);
  if (ME && !PROFS[ME.id]) PROFS[ME.id] = ME;
  POSTS = po.data || [];
  CMTS = {}; (c.data || []).forEach(x => { (CMTS[x.post_id] = CMTS[x.post_id] || []).push(x); });
  LIKES = {}; (l.data || []).forEach(x => { (LIKES[x.post_id] = LIKES[x.post_id] || []).push(x.user_id); });
  TASKS = t.data || [];
  await loadNotifs();
}

async function loadNotifs(){
  if (!ME) return;
  const { data } = await sb.from('kc_notifications').select('*').eq('user_id', ME.id).order('created_at', { ascending: false }).limit(50);
  NOTIFS = data || [];
  unread = NOTIFS.filter(n => !n.read).length;
  paintBadge();
  renderNotifs();
}

function paintBadge(){
  const b = document.getElementById('bell-badge');
  if (!b) return;
  if (unread > 0) { b.style.display = 'flex'; b.textContent = arNum(unread); }
  else b.style.display = 'none';
}

function paintMe(){
  if (!ME) return;
  PROFS[ME.id] = ME;
  paintAvEl(document.getElementById('tb-av'), ME);
  paintAvEl(document.getElementById('cp-av'), ME);
  const pf = document.getElementById('pf-av');
  if (pf) { paintAvEl(pf, ME); pf.insertAdjacentHTML('beforeend', '<span class="cam">' + CAMSVG + '</span>'); }
  const st = document.getElementById('st-user'); if (st) st.textContent = ME.username + (ME.zone ? ' · ' + ME.zone : '');
}

/* ---------- stories ---------- */
const DAY_MS = 86400000;
function isStory(p){ return !!p && typeof p.body === 'string' && p.body.indexOf(STORY_MARK) === 0; }
function isLive(p){ return !!p && typeof p.body === 'string' && p.body.indexOf(LIVE_MARK) === 0 && (Date.now() - new Date(p.created_at).getTime()) < 7200000; }
function storiesOf(uid){
  return POSTS.filter(p => p.author === uid && isStory(p) && (Date.now() - new Date(p.created_at).getTime()) < DAY_MS)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}
function liveOf(uid){ return POSTS.some(p => p.author === uid && isLive(p)) ? 1 : 0; }
function renderStories(){
  const box = document.getElementById('stories');
  if (!box || !ME) return;
  const grads = ['linear-gradient(140deg,#D71920,#B3141A)','linear-gradient(140deg,#C99400,#FFBF00)','linear-gradient(140deg,#D71920,#FFBF00)','linear-gradient(140deg,#7A5A00,#FFD966)'];
  const mine = storiesOf(ME.id).length;
  let h = '<div class="story" onclick="' + (mine ? 'openStory(\'' + ME.id + '\')' : 'addStory()') + '">' +
    '<div class="ring" style="' + (mine ? '' : 'background:var(--line2)') + '"><div class="inner" style="background:' + (ME.avatar_url ? 'var(--card2)' : grads[0]) + '">' +
    (ME.avatar_url ? '<img src="' + esc(ME.avatar_url) + '" alt="" style="width:100%;height:100%;object-fit:cover">' : esc(initials(ME.name))) + '</div></div>' +
    '<span onclick="event.stopPropagation();addStory()" style="position:absolute;top:44px;left:6px;width:20px;height:20px;border-radius:50%;background:var(--red);color:#fff;border:2px solid var(--bg);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;line-height:1">+</span>' +
    '<div class="nm">قصتك</div></div>';
  const others = Object.values(PROFS).filter(p => p.id !== ME.id).map(p => ({ p: p, n: storiesOf(p.id).length, live: liveOf(p.id) }))
    .sort((a, b) => (b.live - a.live) || (b.n - a.n) || String(a.p.name).localeCompare(String(b.p.name), 'ar'));
  h += others.map((o, i) => {
    const p = o.p, has = o.n > 0 || o.live > 0;
    return '<div class="story" onclick="openStory(\'' + p.id + '\')"><div class="ring" style="' + (has ? '' : 'background:var(--line2)') + '"><div class="inner" style="background:' + (p.avatar_url ? 'var(--card2)' : grads[i % 4]) + '">' +
      (p.avatar_url ? '<img src="' + esc(p.avatar_url) + '" alt="" style="width:100%;height:100%;object-fit:cover">' : esc(initials(p.name))) + '</div></div>' +
      (o.live ? '<span class="live">مباشر</span>' : '') +
      '<div class="nm">' + esc(p.name) + '</div></div>';
  }).join('');
  box.innerHTML = h;
}

/* ---------- post media (4:3 crop + lightbox) ---------- */
function kcMediaList(m){
  if (!m) return [];
  var out = [];
  if (Array.isArray(m)) { m.forEach(function (x) { if (typeof x === 'string' && x) out.push(x); else if (x && x.url) out.push(x.url); }); return out; }
  if (typeof m === 'object') { if (m.urls) return m.urls.slice(); if (m.url) return [m.url]; return []; }
  if (typeof m === 'string') {
    var t = m.trim();
    if (t.charAt(0) === '[' || t.charAt(0) === '{') { try { return kcMediaList(JSON.parse(t)); } catch (e) { } }
    if (t) out.push(t);
  }
  return out;
}
function kcPostMedia(p){
  var list = kcMediaList(p.media);
  if (!list.length) return '';
  window.__KCLB = window.__KCLB || {};
  var key = 'p' + p.id;
  window.__KCLB[key] = list;
  var open = 'openLb(\'' + key + '\',';
  if (list.length === 1) {
    return '<div class="pmedia one" onclick="' + open + '0)"><img src="' + esc(list[0]) + '" alt=""></div>';
  }
  var cls = list.length === 2 ? 'two' : (list.length === 3 ? 'three' : 'many');
  return '<div class="pmedia ' + cls + '">' + list.slice(0, 4).map(function (u, i) {
    return '<div class="cell' + (i === 3 && list.length > 4 ? ' more' : '') + '" onclick="' + open + i + ')"><img src="' + esc(u) + '" alt="">' +
      (i === 3 && list.length > 4 ? '<span class="cnt">+' + arNum(list.length - 3) + '</span>' : '') + '</div>';
  }).join('') + '</div>';
}

/* ---------- lightbox ---------- */
var LB = { key: null, list: [], i: 0, s: 1, x: 0, y: 0, d0: 0, s0: 1, px: 0, py: 0, dragging: false, startX: null };
function openLb(key, i){
  var list = (window.__KCLB || {})[key] || [];
  if (!list.length) return;
  LB.key = key; LB.list = list; LB.i = i || 0;
  document.getElementById('lbx').classList.add('on');
  document.body.style.overflow = 'hidden';
  lbBind();
  lbPaint();
}
function lbPaint(){
  var img = document.getElementById('lbx-img');
  LB.s = 1; LB.x = 0; LB.y = 0;
  img.style.transform = 'translate(0,0) scale(1)';
  img.src = LB.list[LB.i];
  document.getElementById('lbx-n').textContent = LB.list.length > 1 ? arNum(LB.i + 1) + ' من ' + arNum(LB.list.length) : '';
  document.getElementById('lbx-prev').style.display = LB.i > 0 ? 'flex' : 'none';
  document.getElementById('lbx-next').style.display = LB.i < LB.list.length - 1 ? 'flex' : 'none';
}
function lbMove(d){ var n = LB.i + d; if (n < 0 || n >= LB.list.length) return; LB.i = n; lbPaint(); }
function closeLb(){
  document.getElementById('lbx').classList.remove('on');
  document.body.style.overflow = '';
  LB.list = []; LB.key = null;
}
function lbApply(){ document.getElementById('lbx-img').style.transform = 'translate(' + LB.x + 'px,' + LB.y + 'px) scale(' + LB.s + ')'; }
function lbZoom(f){
  LB.s = Math.min(4, Math.max(1, LB.s * f));
  if (LB.s === 1) { LB.x = 0; LB.y = 0; }
  lbApply();
}
function lbBind(){
  var st = document.getElementById('lbx-stage');
  if (!st || st.__bound) return; st.__bound = 1;
  var pts = {};
  function dist(){
    var k = Object.keys(pts); if (k.length < 2) return 0;
    var a = pts[k[0]], b = pts[k[1]];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  st.addEventListener('touchstart', function (e) {
    pts = {};
    for (var i = 0; i < e.touches.length; i++) { var t = e.touches[i]; pts[t.identifier] = { x: t.clientX, y: t.clientY }; }
    LB.d0 = dist(); LB.s0 = LB.s;
    var t0 = e.touches[0]; LB.px = t0.clientX; LB.py = t0.clientY;
    LB.startX = t0.clientX; LB.dragging = e.touches.length === 1;
  }, { passive: true });
  st.addEventListener('touchmove', function (e) {
    if (e.touches.length === 2) {
      var d = dist(); if (LB.d0) { LB.s = Math.min(4, Math.max(1, LB.s0 * (d / LB.d0))); lbApply(); }
      e.preventDefault(); return;
    }
    if (e.touches.length === 1 && LB.dragging) {
      var t = e.touches[0];
      if (LB.s > 1) {
        LB.x += t.clientX - LB.px; LB.y += t.clientY - LB.py;
        LB.px = t.clientX; LB.py = t.clientY; lbApply(); e.preventDefault();
      }
    }
  }, { passive: false });
  st.addEventListener('touchend', function (e) {
    if (LB.s <= 1 && LB.startX != null && e.changedTouches && e.changedTouches[0]) {
      var dx = e.changedTouches[0].clientX - LB.startX;
      if (Math.abs(dx) > 55) lbMove(dx < 0 ? 1 : -1);
    }
    LB.dragging = false; LB.d0 = 0; LB.startX = null;
  }, { passive: true });
  st.addEventListener('wheel', function (e) { e.preventDefault(); lbZoom(e.deltaY < 0 ? 1.12 : 0.89); }, { passive: false });
  st.addEventListener('dblclick', function () { if (LB.s > 1) { LB.s = 1; LB.x = 0; LB.y = 0; lbApply(); } else lbZoom(2); });
}

/* ---------- feed ---------- */
function postHTML(p){
  const a = PROFS[p.author] || { name: 'عضو', zone: '' };
  const lk = LIKES[p.id] || [];
  const cm = CMTS[p.id] || [];
  const liked = lk.includes(ME.id);
  const k = Object.keys(PROFS).indexOf(p.author);
  return '<div class="card post" data-post="' + p.id + '">' +
    '<div class="head"><div class="av ' + avc(k) + '">' + esc(initials(a.name)) + '</div>' +
      '<div class="grow"><div class="nm">' + esc(a.name) + (p.kind === 'task_done' ? '<span class="lvl lvl-2">مهمة خلصت</span>' : '') + '</div>' +
      '<div class="meta">' + esc(a.zone || 'الفريق') + ' • ' + ago(p.created_at) + ' <span class="aud">' + GLOBE + '</span></div></div>' +
      (p.pinned ? '<span class="pinbadge">مثبّت</span>' : '') +
      (p.author === ME.id ? '<button class="pmore" onclick="event.stopPropagation();kcPostMenu(' + p.id + ')">•••</button>' : '') + '</div>' +
    '<div class="txt">' + esc(p.body) + '</div>' +
    kcPostMedia(p) +
    '<div class="rsum"><div class="ricons"><span class="ri" style="background:linear-gradient(150deg,#B3141A,#D71920)"><svg width="9" height="9" viewBox="0 0 24 24" fill="#fff">' + HEART + '</svg></span></div>' +
      '<div class="rcount">' + arNum(lk.length) + '</div><div class="grow"></div>' +
      '<div class="rcomments">' + arNum(cm.length) + ' تعليق</div></div>' +
    '<div class="foot">' +
      '<button class="act ' + (liked ? 'liked' : '') + '" onclick="toggleLike(' + p.id + ')"><svg width="15" height="15" viewBox="0 0 24 24" fill="' + (liked ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.9">' + THUMB + '</svg> ' + (liked ? 'أعجبني' : 'لايك') + '</button>' +
      '<button class="act" onclick="focusComment(' + p.id + ')"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">' + CMTI + '</svg> كومنت</button>' +
      '<div class="grow"></div>' +
      '<button class="act" onclick="toast(\'المشاركة جاية في التحديث الجاي\')"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">' + SHARE + '</svg> شير</button>' +
    '</div>' +
    (cm.length ? '<div class="cmts">' + cm.map(c => {
      const ca = PROFS[c.author] || { name: 'عضو' };
      const ck = Object.keys(PROFS).indexOf(c.author);
      return '<div class="crow"><div class="avt ' + avc(ck) + '">' + esc(initials(ca.name)) + '</div><div class="grow">' +
        '<div class="cbub"><div class="cn">' + esc(ca.name) + '</div><div class="cx">' + esc(c.body) + '</div></div>' +
        '<div class="cmeta"><b>أعجبني</b><span>رد</span><span>' + ago(c.created_at) + '</span></div></div></div>';
    }).join('') + '</div>' : '') +
    '<div class="cmt"><div class="av sm ' + avc(Object.keys(PROFS).indexOf(ME.id)) + '" style="width:28px;height:28px;border-radius:10px;font-size:9px">' + esc(initials(ME.name)) + '</div>' +
      '<input class="kin" id="cin-' + p.id + '" placeholder="اكتب تعليق…" style="flex:1;background:#F4F1EC;border-radius:12px;padding:9px 12px;font-size:11px" onkeydown="if(event.key===\'Enter\')sendComment(' + p.id + ')">' +
      '<button class="cbtn" onclick="sendComment(' + p.id + ')">إرسال</button></div>' +
  '</div>';
}

function renderFeed(){
  const box = document.getElementById('feedList');
  if (!POSTS.length) {
    box.innerHTML = '<div class="card" style="margin:0 16px"><div class="empty"><div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#B6B2AC" stroke-width="1.9" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h7"/></svg></div><div class="t">الحائط لسه فاضي</div><div class="s">اكتب أول بوست وقول للفريق إيه اللي حصل النهاردة</div></div></div>';
    return;
  }
  const list = POSTS.filter(p => !isStory(p)).sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || (new Date(b.created_at) - new Date(a.created_at)));
  box.innerHTML = list.map(postHTML).join('');
}

/* ---------- post actions (own posts only) ---------- */
function kcPostMenu(id){
  const p = POSTS.find(x => x.id === id); if (!p) return;
  const o = document.getElementById('ovl');
  o.innerHTML = '<div style="position:absolute;inset:0" onclick="closeOvl()"></div>' +
    '<div style="position:relative;width:100%;background:var(--bg,#F7F5F2);border-radius:22px 22px 0 0;padding:14px 0 20px">' +
    '<div class="shhd">البوست</div>' +
    '<div class="msgrow" onclick="kcPinPost(' + id + ',' + (p.pinned ? 'false' : 'true') + ')">' + (p.pinned ? 'شيل التثبيت' : 'ثبّت البوست فوق الحائط') + '</div>' +
    '<div class="msgrow" style="color:#D71920;font-weight:800" onclick="kcDelPost(' + id + ')">امسح البوست</div>' +
    '</div>';
  o.classList.add('on');
}
window.kcPostMenu = kcPostMenu;
async function kcPinPost(id, val){
  closeOvl();
  const r = await sb.from('kc_posts').update({ pinned: !!val }).eq('id', id);
  if (r.error) { toast('مش عارفين نثبّت — جرّب تاني'); return; }
  toast(val ? 'البوست اتثبّت فوق الحائط' : 'شيلنا التثبيت');
  await refreshPosts();
}
window.kcPinPost = kcPinPost;
async function kcDelPost(id){
  closeOvl();
  if (!confirm('متأكد إنك عايز تمسح البوست؟')) return;
  const r = await sb.from('kc_posts').delete().eq('id', id);
  if (r.error) { toast('مش عارفين نمسح — جرّب تاني'); return; }
  toast('البوست اتمسح');
  await refreshPosts();
}
window.kcDelPost = kcDelPost;

/* ---------- member profile (opened from search) ---------- */
async function openUser(uid){ if (!uid) return; window.__kcuid = uid; go('s-user'); }
window.openUser = openUser;
function kcDmUser(){
  const uid = window.__kcuid; if (!uid || !window.kcStartDm) return;
  if (ME && uid === ME.id) { toast('دي صفحتك أنت'); return; }
  go('s-msg');
  setTimeout(() => { try { window.kcStartDm(uid); } catch (e) {} }, 500);
}
window.kcDmUser = kcDmUser;
async function renderUser(){
  const uid = window.__kcuid; if (!uid) return;
  let p = PROFS[uid];
  try { const r = await sb.from('kc_profiles').select('*').eq('id', uid).maybeSingle(); if (r.data) { p = r.data; PROFS[p.id] = p; } } catch (e) {}
  if (!p) return;
  const li = lvIndex(p.points || 0), cur = LEVELS[li], nx = LEVELS[li + 1];
  document.getElementById('us-av').textContent = initials(p.name);
  document.getElementById('us-name').textContent = p.name;
  document.getElementById('us-chip').textContent = cur.t;
  document.getElementById('us-role').textContent = (p.zone || 'فريق كانساس') + ' • عضو في مجتمع كانساس';
  document.getElementById('us-tags').innerHTML =
    '<span class="chip c-kitchen"><i class="dot" style="background:#D71920"></i>' + esc(p.zone || 'الفرع') + '</span>' +
    '<span class="chip c-store"><i class="dot" style="background:#FFBF00"></i>' + esc(p.username || '') + '</span>';
  const rank = Object.values(PROFS).sort((a, b) => (b.points || 0) - (a.points || 0)).findIndex(x => x.id === p.id) + 1;
  document.getElementById('us-stats').innerHTML =
    '<div class="stat"><div class="v" style="color:var(--red)">' + arNum(p.points || 0) + '</div><div class="l">النقاط</div></div>' +
    '<div class="stat"><div class="v" style="color:#7A5A00;display:flex;align-items:center;justify-content:center;gap:4px">' + COINSVG + arNum(p.coins || 0) + '</div><div class="l">كوينز</div></div>' +
    '<div class="stat"><div class="v">' + ('#' + arNum(rank || 1)) + '</div><div class="l">الترتيب</div></div>';
  const pct = nx ? Math.min(100, Math.round((((p.points || 0) - cur.p) / (nx.p - cur.p)) * 100)) : 100;
  document.getElementById('us-level').innerHTML =
    '<div style="margin:12px 0 0;padding:12px 13px;border-radius:16px;background:#fff;border:1px solid var(--line)">' +
      '<div class="row" style="justify-content:space-between"><div style="font-size:12px;font-weight:800">المستوى: ' + cur.t + ' • ' + arNum(li + 1) + ' من ١٥</div>' +
      '<div style="font-size:10px;color:var(--muted)">' + (nx ? arNum(p.points) + ' من ' + arNum(nx.p) + ' نقطة' : arNum(p.points || 0) + ' نقطة') + '</div></div>' +
      '<div class="bar" style="margin-top:9px;height:7px"><i style="width:' + pct + '%;background:linear-gradient(90deg,#FFBF00,#C99400)"></i></div>' +
    '</div>';
  const mine = POSTS.filter(x => x.author === p.id && !isStory(x));
  document.getElementById('us-ph').textContent = 'بوستات ' + String(p.name || '').split(' ')[0];
  document.getElementById('us-pcount').textContent = arNum(mine.length) + ' بوست';
  document.getElementById('us-posts').innerHTML = mine.length ? mine.map(postHTML).join('') :
    '<div class="card" style="margin:0"><div class="empty"><div class="t">لسه مفيش بوستات</div></div></div>';
}
window.renderUser = renderUser;

async function publish(){
  const el = document.getElementById('cp-text');
  const body = (el.value || '').trim();
  if (body.length < 2) { toast('اكتب حاجة الأول'); return; }
  const ins = await sb.from('kc_posts').insert({ author: ME.id, body: body, kind: 'post' }).select();
  const error = ins.error;
  if (error) { console.error(error); toast('مش عارف ينشر — جرّب تاني'); return; }
  const newId = ins.data && ins.data[0] ? ins.data[0].id : null;
  el.value = ''; await refreshPosts(); await notifyMentions(body);
  kcToastUndo('اتنشر على الحائط', async function(){
    if (!newId) { toast('مش عارف يتراجع'); return; }
    const d = await sb.from('kc_posts').delete().eq('id', newId);
    if (d.error) { toast('مش عارف يتراجع'); return; }
    await refreshPosts(); toast('اتشال');
  });
  buzz();
}

async function notifyMentions(body){
  const tags = (body.match(/@([a-z0-9._]+)/gi) || []).map(t => t.slice(1).toLowerCase());
  if (!tags.length) return;
  const targets = Object.values(PROFS).filter(p => tags.includes((p.username || '').toLowerCase()) && p.id !== ME.id);
  for (const t of targets) {
    await sb.from('kc_notifications').insert({ user_id: t.id, actor: ME.id, kind: 'mention', body: ME.name + ' عملّك منشن في بوست', link: 'feed' });
  }
}

function openComposer(){ document.getElementById('cp-text').focus(); }
function openMention(){
  const names = Object.values(PROFS).filter(p => p.id !== ME.id).map(p => '@' + p.username).join('  ');
  toast('اكتب @ + اسم الزميل: ' + names.slice(0, 90));
  document.getElementById('cp-text').focus();
}
function focusComment(id){ const el = document.getElementById('cin-' + id); if (el) el.focus(); }

async function toggleLike(id){
  const has = (LIKES[id] || []).includes(ME.id);
  if (has) { await sb.from('kc_likes').delete().eq('post_id', id).eq('user_id', ME.id); }
  else {
    await sb.from('kc_likes').insert({ post_id: id, user_id: ME.id });
    const p = POSTS.find(x => x.id === id);
    if (p && p.author !== ME.id) await sb.from('kc_notifications').insert({ user_id: p.author, actor: ME.id, kind: 'like', body: ME.name + ' عمل لايك على بوستك', link: 'feed' });
  }
  await refreshPosts();
}

async function sendComment(id){
  const el = document.getElementById('cin-' + id);
  const body = (el.value || '').trim();
  if (body.length < 1) return;
  const { error } = await sb.from('kc_comments').insert({ post_id: id, author: ME.id, body: body });
  if (error) { console.error(error); toast('مش عارف يبعت التعليق'); return; }
  const p = POSTS.find(x => x.id === id);
  if (p && p.author !== ME.id) await sb.from('kc_notifications').insert({ user_id: p.author, actor: ME.id, kind: 'comment', body: ME.name + ' علّق على بوستك: ' + body.slice(0, 40), link: 'feed' });
  await notifyMentions(body);
  el.value = '';
  await refreshPosts();
}

async function refreshPosts(){
  const [po, c, l] = await Promise.all([
    sb.from('kc_posts').select('*').order('created_at', { ascending: false }).limit(60),
    sb.from('kc_comments').select('*').order('created_at', { ascending: true }).limit(400),
    sb.from('kc_likes').select('*')
  ]);
  POSTS = po.data || [];
  CMTS = {}; (c.data || []).forEach(x => { (CMTS[x.post_id] = CMTS[x.post_id] || []).push(x); });
  LIKES = {}; (l.data || []).forEach(x => { (LIKES[x.post_id] = LIKES[x.post_id] || []).push(x.user_id); });
  renderFeed();
  if (document.getElementById('s-profile').classList.contains('on')) renderProfile();
}

/* ---------- tasks ---------- */
function renderTasks(){
  const box = document.getElementById('taskList');
  if (!box) return;
  const zones = ['all'].concat(Object.keys(ZM));
  document.getElementById('tk-zones').innerHTML = zones.map(z =>
    '<span class="nchip ' + (ZFILTER === z ? 'on' : '') + '" onclick="ZFILTER=\'' + z + '\';renderTasks()">' + (z === 'all' ? 'الكل' : z) + '</span>').join('');
  const list = TASKS.filter(t => ZFILTER === 'all' || t.zone === ZFILTER);
  const open = TASKS.filter(t => !t.done_at).length;
  const taken = TASKS.filter(t => t.taken_by && !t.done_at).length;
  const done = TASKS.filter(t => t.done_at).length;
  document.getElementById('tk-count').textContent = arNum(open) + ' فاضلة';
  box.innerHTML = '<div class="card" style="margin:0 0 12px;padding:11px 13px"><div class="row" style="justify-content:space-between">' +
    '<div style="font-size:11px;font-weight:700;color:var(--muted)">فاضلة <b style="color:var(--ink)">' + arNum(open) + '</b></div>' +
    '<div style="font-size:11px;font-weight:700;color:var(--muted)">ماخوذة <b style="color:#C99400">' + arNum(taken) + '</b></div>' +
    '<div style="font-size:11px;font-weight:700;color:var(--muted)">خلصت <b style="color:#1E9E5A">' + arNum(done) + '</b></div></div></div>' +
    (list.length ? list.map(t => {
      const z = ZM[t.zone] || { c: '', d: '#5C5A55' };
      const takenBy = t.taken_by ? (PROFS[t.taken_by] || {}).name : null;
      const doneBy = t.done_by ? (PROFS[t.done_by] || {}).name : null;
      const mine = t.taken_by === ME.id;
      return '<div class="card" style="margin:0 0 10px;padding:12px 13px">' +
        '<div class="row" style="justify-content:space-between;align-items:flex-start">' +
          '<div class="grow"><div style="font-size:12.5px;font-weight:800;line-height:1.6">' + esc(t.title) + '</div>' +
          '<div style="font-size:10px;color:var(--muted);margin-top:4px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
            '<span class="chip ' + z.c + '" style="font-size:8.5px;margin:0">' + esc(t.zone) + '</span>' +
            '<span class="coin coin-sm">' + COINSVG + arNum(t.coins) + ' كوين</span>' +
            (t.critical ? '<span style="color:#D71920;font-weight:800">مهمة حرجة</span>' : '') +
            (doneBy ? '<span style="color:#1E9E5A;font-weight:800">خلصها ' + esc(doneBy) + '</span>' : (takenBy ? '<span style="color:#C99400;font-weight:800">ماخوذة بـ ' + esc(takenBy) + '</span>' : '')) +
          '</div></div>' +
          (t.done_at ? '<span class="chip" style="background:#E8F7EE;color:#1E9E5A;margin:0">خلصت ✓</span>'
            : (mine ? '<button class="take fin" onclick="finishTask(' + t.id + ')">خلصتها</button>'
              : (t.taken_by ? '<button class="take" style="background:#EDE9E3;color:#8A8480" disabled>ماخوذة</button>'
                : '<button class="take" onclick="takeTask(' + t.id + ')">أنا هعملها</button>'))) +
        '</div></div>';
    }).join('') : '<div class="empty"><div class="t">مفيش مهام في القسم ده</div><div class="s">جرّب قسم تاني — أو خد مهمة من «الكل»</div></div>');
}

async function takeTask(id){
  const { data, error } = await sb.rpc('kc_take_task', { p_task: id });
  if (error) { console.error(error); toast('مش عارف ياخد المهمة'); return; }
  if (data && data.ok === false) { toast(data.state === 'done' ? 'المهمة دي خلصت خلاص' : 'حد تاني خدها قبلك'); }
  else { toast('المهمة بقت عليك — خلصها واكتب خلصتها'); buzz(); }
  await refreshTasks();
}
async function finishTask(id){
  const t = TASKS.find(x => x.id === id);
  if (t && t.critical) {
    const url = prompt('المهمة دي حرجة — حط لينك صورة الإثبات (اختياري دلوقتي):', '');
    var photo = url && url.trim() ? url.trim() : null;
  } else { var photo = null; }
  const { data, error } = await sb.rpc('kc_finish_task', { p_task: id, p_photo: photo });
  if (error) { console.error(error); toast('مش عارف يسجل الخلاص'); return; }
  toast('تمام! +' + arNum(data.points) + ' نقطة و +' + arNum(data.coins) + ' كوين');
  beep(); buzz();
  await refreshTasks();
  await reloadMe();
  await refreshPosts();
}
async function refreshTasks(){
  const { data } = await sb.from('kc_tasks').select('*').order('id');
  TASKS = data || [];
  renderTasks();
}
async function reloadMe(){
  const { data } = await sb.from('kc_profiles').select('*').eq('id', ME.id).maybeSingle();
  if (!data) return;
  ME = data; PROFS[ME.id] = data;
  // trophy check
  if (ME.points >= 2700) {
    const left = ME.points - 2700;
    await sb.rpc('kc_mark_levels', { p_trophies: (ME.trophies || 0) + 1, p_legend: true, p_points: left });
    await sb.from('kc_posts').insert({ author: ME.id, body: 'وصلت «أسطورة كانساس» 🏆 — ' + arNum((ME.trophies || 0) + 1) + ' كأس في رصيدى، وببدأ من مستوى ١ تاني.', kind: 'trophy' });
    toast('مبروك! كسبت كأس أسطورة كانساس');
    const { data: d2 } = await sb.from('kc_profiles').select('*').eq('id', ME.id).maybeSingle();
    if (d2) { ME = d2; PROFS[ME.id] = d2; }
    await refreshPosts();
  }
  paintMe(); renderProfile();
}

/* ---------- profile ---------- */
function renderProfile(){
  if (!ME) return;
  const li = lvIndex(ME.points || 0);
  const cur = LEVELS[li], nx = LEVELS[li + 1];
  document.getElementById('pf-name').textContent = ME.name;
  document.getElementById('pf-chip').textContent = cur.t;
  document.getElementById('pf-role').textContent = (ME.role === 'owner' ? 'صاحب الفرع' : 'فريق كانساس') + ' • ' + (ME.zone || '') + ' • عضو في مجتمع كانساس';
  document.getElementById('pf-av').textContent = initials(ME.name);
  document.getElementById('pf-tags').innerHTML =
    '<span class="chip c-kitchen"><i class="dot" style="background:#D71920"></i>' + esc(ME.zone || 'الفرع') + '</span>' +
    '<span class="chip c-store"><i class="dot" style="background:#FFBF00"></i>' + esc(ME.username) + '</span>' +
    '<span class="chip" style="background:var(--green-soft);color:#7A5A00">' + (ME.role === 'owner' ? 'صاحب الفرع' : 'عضو') + '</span>';
  document.getElementById('pf-intro').innerHTML =
    '<div class="ih">نبذة</div>' +
    '<div class="ir"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D71920" stroke-width="1.9"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7"/></svg>بيشتغل في <b>كانساس — فرع زهراء المعادي</b></div>' +
    '<div class="ir"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C99400" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>القسم <b>' + esc(ME.zone || '—') + '</b></div>' +
    '<div class="ir"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7A5A00" stroke-width="1.9"><path d="M12 21s-6.5-5.4-6.5-10A6.5 6.5 0 0 1 18.5 11c0 4.6-6.5 10-6.5 10z"/><circle cx="12" cy="11" r="2.2"/></svg>المعادي، القاهرة</div>' +
    '<div class="ir"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8A8480" stroke-width="1.9"><path d="M8 3v4M16 3v4"/><rect x="3" y="6" width="18" height="15" rx="3"/></svg>عضو من <b>' + new Date(ME.created_at).toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' }) + '</b></div>';
  const rank = Object.values(PROFS).sort((a, b) => (b.points || 0) - (a.points || 0)).findIndex(p => p.id === ME.id) + 1;
  document.getElementById('pf-stats').innerHTML =
    '<div class="stat"><div class="v" style="color:var(--red)">' + arNum(ME.points || 0) + '</div><div class="l">النقاط</div></div>' +
    '<div class="stat"><div class="v" style="color:#7A5A00;display:flex;align-items:center;justify-content:center;gap:4px">' + COINSVG + arNum(ME.coins || 0) + '</div><div class="l">كوينز</div></div>' +
    '<div class="stat"><div class="v">' + ('#' + arNum(rank || 1)) + '</div><div class="l">الترتيب</div></div>';
  const pct = nx ? Math.min(100, Math.round(((ME.points - cur.p) / (nx.p - cur.p)) * 100)) : 100;
  document.getElementById('pf-level').innerHTML =
    '<div style="margin:12px 0 0;padding:12px 13px;border-radius:16px;background:#fff;border:1px solid var(--line);box-shadow:0 6px 18px rgba(0,0,0,.05)">' +
      '<div class="row" style="justify-content:space-between"><div class="row" style="gap:7px">' +
        '<div style="width:26px;height:26px;border-radius:9px;background:linear-gradient(150deg,#FFE08A,#C99400);display:flex;align-items:center;justify-content:center"><svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z"/></svg></div>' +
        '<div style="font-size:12px;font-weight:800">المستوى: ' + cur.t + ' • ' + arNum(li + 1) + ' من ١٥</div></div>' +
        '<div style="font-size:10px;color:var(--muted)">' + (nx ? arNum(ME.points) + ' من ' + arNum(nx.p) + ' نقطة' : arNum(ME.points) + ' نقطة') + '</div></div>' +
      '<div class="bar" style="margin-top:9px;height:7px"><i style="width:' + pct + '%;background:linear-gradient(90deg,#FFBF00,#C99400)"></i></div>' +
      '<div style="font-size:10px;color:var(--muted);margin-top:7px">' + (nx ? 'باقي ' + arNum(nx.p - ME.points) + ' نقطة وتبقى <b style="color:#A81218">' + nx.t + '</b>' : 'وصلت أعلى مستوى') + ' • <span style="color:#D71920;font-weight:800" onclick="go(\'s-levels\')">شوف السلم كامل (١٥ مستوى)</span></div>' +
    '</div>';
  const tc = document.getElementById('trophyCard');
  if ((ME.trophies || 0) > 0) {
    tc.style.display = 'block';
    tc.innerHTML = '<div style="margin:12px 0 0;padding:12px 13px;border-radius:16px;background:linear-gradient(135deg,#FFF9EC,#FFF1F2);border:1px solid rgba(201,148,0,.32)">' +
      '<div class="row" style="gap:10px"><div style="width:38px;height:38px;border-radius:12px;background:linear-gradient(150deg,#FFE08A,#C99400);display:flex;align-items:center;justify-content:center">' +
      '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4.5v2A2.5 2.5 0 0 0 7 9.5M17 5h2.5v2A2.5 2.5 0 0 1 17 9.5"/><path d="M12 14v3M9 20h6"/></svg></div>' +
      '<div class="grow"><div style="font-size:13px;font-weight:800">' + arNum(ME.trophies) + ' كأس في رصيدك</div><div style="font-size:9.5px;color:#7A5A00;margin-top:3px">كل مرة توصل «أسطورة كانساس» بتاخد كأس وتبدأ من مستوى ١ تاني</div></div>' +
      '<div class="row" style="gap:2px">' + Array.from({ length: Math.min(ME.trophies, 4) }, () => '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#C99400" stroke-width="2"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4.5v2A2.5 2.5 0 0 0 7 9.5M17 5h2.5v2A2.5 2.5 0 0 1 17 9.5"/><path d="M12 14v3M9 20h6"/></svg>').join('') + '</div></div></div>';
  } else { tc.style.display = 'none'; tc.innerHTML = ''; }
  document.getElementById('pf-hist').innerHTML =
    '<div style="margin:12px 0 0;padding:12px 13px;border-radius:16px;background:#fff;border:1px solid var(--line)">' +
      '<div class="row" style="justify-content:space-between"><div style="font-size:12px;font-weight:800">سجل الألقاب</div>' +
      '<span style="font-size:9.5px;color:var(--red);font-weight:800" onclick="go(\'s-levels\')">السلم كامل (١٥)</span></div>' +
      '<div class="row" style="gap:6px;margin-top:9px;flex-wrap:wrap">' +
      LEVELS.slice(0, li).map(l => '<span class="chip lvl-2" style="margin:0;font-size:10px;padding:4px 8px">' + l.t + ' ✓</span>').join('') +
      '<span class="chip" style="margin:0;font-size:10px;padding:4px 8px;background:#D71920;color:#fff">' + cur.t + ' • الحالي</span></div>' +
      '<div style="font-size:9.5px;color:var(--muted);margin-top:8px">أي لقب بتاخده بيفضل هنا للأبد.</div></div>';
  const mine = POSTS.filter(p => p.author === ME.id && !isStory(p));
  document.getElementById('pf-pcount').textContent = arNum(mine.length) + ' بوست';
  document.getElementById('pf-posts').innerHTML = mine.length ? mine.map(postHTML).join('') :
    '<div class="card" style="margin:0"><div class="empty"><div class="t">لسه مفيش بوستات</div><div class="s">أول بوست ليك هيبان هنا وفي الحائط</div></div></div>';
}

/* ---------- levels ---------- */
function renderLevels(){
  const li = lvIndex(ME ? (ME.points || 0) : 0);
  const body = document.getElementById('levelsBody');
  if (!body) return;
  body.innerHTML = '<div style="margin:14px 16px 0;padding:16px;border-radius:20px;background:linear-gradient(135deg,#D71920,#B3141A 60%,#8E0F14);color:#fff;box-shadow:0 14px 30px rgba(215,25,32,.25)">' +
      '<div style="font-size:11px;opacity:.85;font-weight:700">مستواك الحالي</div>' +
      '<div style="font-size:22px;font-weight:800;margin-top:4px;font-family:\'IBM Plex Sans Arabic\',sans-serif">' + LEVELS[li].t + '</div>' +
      '<div style="font-size:11px;opacity:.9;margin-top:6px">' + arNum(li + 1) + ' من ١٥ • ' + arNum(ME ? ME.points : 0) + ' نقطة' + (ME && ME.trophies ? ' • ' + arNum(ME.trophies) + ' كأس' : '') + '</div></div>' +
    '<div style="margin:14px 16px 0">' + LEVELS.map((l, i) => {
      const on = i <= li, cur = i === li;
      return '<div class="row" style="gap:10px;padding:11px 13px;border-radius:14px;margin-bottom:7px;background:' + (cur ? '#FFF6DE' : '#fff') + ';border:1px solid ' + (cur ? 'rgba(201,148,0,.45)' : 'var(--line)') + '">' +
        '<div style="width:30px;height:30px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;background:' + (on ? 'linear-gradient(150deg,#FFE08A,#C99400)' : '#F1EEE9') + ';color:' + (on ? '#fff' : '#9A948E') + '">' + arNum(i + 1) + '</div>' +
        '<div class="grow"><div style="font-size:12px;font-weight:800">' + l.t + (cur ? ' <span style="color:#C99400">• إنت هنا</span>' : '') + '</div>' +
        '<div style="font-size:9.5px;color:var(--muted);margin-top:2px">' + arNum(l.p) + ' نقطة' + (l.b ? ' • +' + arNum(l.b) + ' كوين' : '') + (l.pk ? ' • ' + l.pk : '') + '</div></div>' +
        (on ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C99400" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C0BBB4" stroke-width="2.2"><rect x="4" y="10" width="16" height="10" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/></svg>') +
      '</div>';
    }).join('') + '</div><div style="height:16px"></div>';
}

/* ---------- achievements ---------- */
function renderAch(){
  const box = document.getElementById('achBody');
  if (!box || !ME) return;
  const ranked = Object.values(PROFS).sort((a, b) => (b.points || 0) - (a.points || 0)).slice(0, 12);
  const li = lvIndex(ME.points || 0), cur = LEVELS[li], nx = LEVELS[li + 1];
  const pct = nx ? Math.min(100, Math.round(((ME.points - cur.p) / (nx.p - cur.p)) * 100)) : 100;
  const pr = ME.progress || {}, pts = ME.points || 0;
  const BADGES = [
    ['أول خطوة', 'أول بوست على الحيط', (pr.posts || 0) >= 1 || pts > 0],
    ['صوت مسموع', 'أول كومنت', (pr.comments || 0) >= 1],
    ['إيد بتساعد', 'أول مهمة خلصتها', (pr.tasks || 0) >= 1],
    ['متعلّم', 'خلصت ٥ دروس', (pr.lessons || 0) >= 5],
    ['١٠٠ نقطة', 'وصلت ١٠٠ نقطة', pts >= 100],
    ['٢٥٠ نقطة', 'وصلت ٢٥٠ نقطة', pts >= 250],
    ['٥٠٠ نقطة', 'وصلت ٥٠٠ نقطة', pts >= 500],
    ['أول كوين', 'جمعت أول كوين', (ME.coins || 0) >= 1],
    ['منتظم', '٥ أيام متواصلة', (pr.streak || 0) >= 5],
    ['نجم الفرع', 'وصلت ١٥٠٠ نقطة', pts >= 1500]
  ];
  const got = BADGES.filter(b => b[2]).length;
  box.innerHTML =
    '<div class="achhero">' +
      '<div class="row" style="justify-content:space-between;align-items:flex-start">' +
        '<div><div class="ah1">' + arNum(pts) + ' نقطة</div><div class="ah2">' + arNum(ME.coins || 0) + ' كوينز • ' + arNum(got) + ' من ' + arNum(BADGES.length) + ' بادج</div></div>' +
        '<div class="ah3">' + cur.t + '</div>' +
      '</div>' +
      '<div class="bar" style="margin-top:12px;height:8px;background:rgba(255,255,255,.28)"><i style="width:' + pct + '%;background:#FFBF00"></i></div>' +
      '<div class="ah4">' + (nx ? 'باقي ' + arNum(nx.p - pts) + ' نقطة على مستوى ' + nx.t : 'وصلت أعلى مستوى') + '</div>' +
    '</div>' +
    '<div class="achsec">البادجات</div>' +
    '<div class="bgrid">' + BADGES.map(function (b) {
      return '<div class="bcell' + (b[2] ? ' on' : '') + '"><div class="bic">' + (b[2] ? '★' : '☆') + '</div><div class="bn">' + b[0] + '</div><div class="bd">' + b[1] + '</div></div>';
    }).join('') + '</div>' +
    '<div class="achsec">ترتيب الفريق</div>' +
    '<div class="card" style="margin:0 12px 14px;padding:14px">' +
      '<div style="font-size:12.5px;font-weight:800;margin-bottom:10px">ترتيب الفريق</div>' +
      ranked.map((p, i) => '<div class="row" style="gap:9px;padding:7px 0;border-bottom:' + (i === ranked.length - 1 ? 'none' : '1px solid var(--line)') + '">' +
        '<div style="width:20px;font-size:11px;font-weight:800;color:' + (i < 3 ? '#C99400' : 'var(--muted)') + '">' + arNum(i + 1) + '</div>' +
        '<div class="av sm ' + avc(i) + '">' + esc(initials(p.name)) + '</div>' +
        '<div class="grow"><div class="nm2">' + esc(p.name) + (p.id === ME.id ? ' <span style="color:#D71920">(إنت)</span>' : '') + '</div><div class="un">' + LEVELS[lvIndex(p.points || 0)].t + ' • ' + esc(p.zone || '') + '</div></div>' +
        '<div style="font-size:11px;font-weight:800;color:#7A5A00">' + arNum(p.points || 0) + '</div></div>').join('') +
    '</div>';
}

/* ---------- notifications ---------- */
function setNotifFilter(f, el){
  NOTIF_FILTER = f;
  document.querySelectorAll('#nt-chips .nchip').forEach(c => c.classList.remove('on'));
  if (el) el.classList.add('on');
  renderNotifs();
}
function renderNotifs(){
  const box = document.getElementById('notifList');
  if (!box) return;
  document.getElementById('nt-new').textContent = arNum(unread) + ' جديد';
  const list = NOTIFS.filter(n => NOTIF_FILTER === 'all' || (NOTIF_FILTER === 'unread' ? !n.read : n.kind === NOTIF_FILTER));
  if (!list.length) {
    box.innerHTML = '<div class="empty"><div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#B6B2AC" stroke-width="1.9"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg></div><div class="t">مفيش إشعارات</div><div class="s">لما حد يعمل منشن أو لايك أو يخلّص مهمة هيوصلك هنا</div></div>';
    return;
  }
  box.innerHTML = '<div class="card" style="padding:4px 13px">' + list.map(n => {
    const a = n.actor ? PROFS[n.actor] : null;
    const k = a ? Object.keys(PROFS).indexOf(n.actor) : 0;
    return '<div class="nrow ' + (n.read ? '' : 'unread') + '" onclick="readNotif(' + n.id + ')">' +
      (a ? '<div class="av sm ' + avc(k) + '">' + esc(initials(a.name)) + '</div>'
         : '<div class="nic" style="background:#FFF3D6"><svg width="15" height="15" viewBox="0 0 24 24" fill="#C99400"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z"/></svg></div>') +
      '<div class="grow"><div class="nt">' + esc(n.body) + '</div><div class="ntime">' + ago(n.created_at) + '</div></div>' +
      (n.read ? '' : '<span class="udot"></span>') + '</div>';
  }).join('') + '</div>';
}
async function readNotif(id){
  const n = NOTIFS.find(x => x.id === id);
  if (!n || n.read) return;
  await sb.from('kc_notifications').update({ read: true }).eq('id', id);
  n.read = true; unread = Math.max(0, unread - 1);
  paintBadge(); renderNotifs();
}

/* ---------- realtime ---------- */
function subscribe(){
  if (channel) { try { sb.removeChannel(channel); } catch (e) {} }
  channel = sb.channel('kc-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'kc_posts' }, () => refreshPosts())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'kc_comments' }, () => refreshPosts())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'kc_likes' }, () => refreshPosts())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'kc_tasks' }, () => refreshTasks())
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'kc_notifications' }, payload => {
      const n = payload.new;
      if (!n || n.user_id !== ME.id) return;
      NOTIFS.unshift(n); unread++;
      paintBadge(); renderNotifs();
      beep(); buzz();
      toast(n.body);
    })
    .subscribe();
  startNotifPoll();
}

/* ---------- settings ---------- */
function syncSettings(){
  document.getElementById('sw-sound').classList.toggle('on', !!PREF.sound);
  document.getElementById('sw-vibe').classList.toggle('on', !!PREF.vibe);
  document.getElementById('sw-push').classList.toggle('on', !!PREF.push);
  const st = document.getElementById('st-user');
  if (st && ME) st.textContent = ME.name + ' · ' + ME.username;
  const ow = document.getElementById('set-owner');
  if (ow) ow.style.display = (ME && (ME.role === 'owner' || ME.username === 'tarek')) ? 'flex' : 'none';
}
async function togglePref(k, el){
  if (k === 'push') {
    if (!PREF.push) {
      if (!('Notification' in window)) { toast('المتصفح ده مش بيدعم إشعارات الموبايل'); return; }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { toast('الإذن مرفوض — تقدر تسمحه من إعدادات المتصفح'); return; }
    }
    PREF.push = !PREF.push;
    if (PREF.push) toast('الإشعارات على الموبايل اتفعلت');
  } else {
    PREF[k] = !PREF[k];
    if (k === 'sound' && PREF.sound) beep();
    if (k === 'vibe' && PREF.vibe) buzz();
  }
  savePref(); syncSettings();
}

/* ---------- boot ---------- */
renderTrain(); renderTrack('safety'); renderLesson('safety', 0);
boot();


let notifPoll=null;
function startNotifPoll(){ if(notifPoll) clearInterval(notifPoll); notifPoll=setInterval(async()=>{ if(!ME) return; const r=await sb.from("kc_notifications").select("*").eq("user_id",ME.id).order("created_at",{ascending:false}).limit(30); const d=r.data; if(!d) return; const known=new Set(NOTIFS.map(n=>n.id)); const fresh=d.filter(n=>!known.has(n.id)); NOTIFS=d; unread=NOTIFS.filter(n=>!n.read).length; paintBadge(); if(fresh.length){ renderNotifs(); beep(); buzz(); } },15000); }

window.addEventListener("load",function(){ setTimeout(function(){ try{ if(typeof ME!=="undefined" && ME){ startNotifPoll(); if(!channel) subscribe(); } }catch(e){} }, 1200); });

/* ===== splash logic ===== */
function showSplash(){
  applyLogo();
  var b=document.getElementById("s-boot"); if(!b) return;
  b.innerHTML="<div class=\"splash\"><div class=\"sp-wrap\"><div class=\"sp-halo\"></div><div class=\"sp-card\"><img src=\""+KC_LOGO+"\" alt=\"Kansas\"></div></div><div class=\"sp-t\">مجتمع كانساس</div><div class=\"sp-s\">أهلاً بيك في مجتمع فريق كانساس</div></div>";
  b.classList.add("on");
}
function hideSplash(){ var b=document.getElementById("s-boot"); if(b) b.classList.remove("on"); }

var KC_LOGO="https://vjecpjyfntulfjnmjppr.supabase.co/storage/v1/object/public/kc-assets/kansas-logo.png";
function applyLogo(){
  Array.prototype.forEach.call(document.querySelectorAll(".logo-txt"), function(el){
    var p=el.parentNode; if(!p||p.querySelector(".brand-logo")) return;
    var im=document.createElement("img"); im.className="brand-logo"; im.src=KC_LOGO; im.alt="Kansas";
    p.insertBefore(im, el);
  });
  Array.prototype.forEach.call(document.querySelectorAll(".pin .mark"), function(el){
    if(el.querySelector("img")) return;
    var im=document.createElement("img"); im.src=KC_LOGO; im.alt="Kansas"; el.appendChild(im);
  });
  if(!document.getElementById("kc-fav")){
    var l=document.createElement("link"); l.id="kc-fav"; l.rel="icon"; l.type="image/png"; l.href=KC_LOGO;
    document.head.appendChild(l);
    var a=document.createElement("link"); a.rel="apple-touch-icon"; a.href=KC_LOGO; document.head.appendChild(a);
  }
}

/* icon normalizer: one family look across the app */
function normIcons(){
  var pick=function(s){
    if(s.closest(".tab")) return 24;
    if(s.closest(".iconbtn,.ico,.tbtn,.searchpill,.back")) return 20;
    if(s.closest(".post,.card,.task,.lrow")) return 18;
    return 16;
  };
  Array.prototype.forEach.call(document.querySelectorAll("svg"), function(s){
    if(s.dataset.norm==="1") return;
    var w=pick(s);
    s.setAttribute("width",w); s.setAttribute("height",w);
    s.setAttribute("stroke-width","1.8");
    s.setAttribute("stroke-linecap","round");
    s.setAttribute("stroke-linejoin","round");
    if(!s.getAttribute("fill")||s.getAttribute("fill")==="currentColor") s.setAttribute("fill","none");
    s.dataset.norm="1";
  });
}
var _iconT=null;
function scheduleNorm(){ clearTimeout(_iconT); _iconT=setTimeout(normIcons,120); }

document.addEventListener('DOMContentLoaded',function(){normIcons();new MutationObserver(scheduleNorm).observe(document.body,{childList:true,subtree:true});});

(function(){
if (window.__kcmsg) return; window.__kcmsg = 1;
var KCLOGO='https://vjecpjyfntulfjnmjppr.supabase.co/storage/v1/object/public/kc-assets/kansas-logo.png';
function fixLogo(){ try{ var ims=document.querySelectorAll('img'); for(var i=0;i<ims.length;i++){ var s=ims[i].getAttribute('src')||''; if(!s || s==='undefined' || s==='null'){ ims[i].setAttribute('src',KCLOGO); } } }catch(e){} }
fixLogo(); setTimeout(fixLogo,800); setTimeout(fixLogo,2500);

var st=document.createElement('style'); st.id='kcmsgcss'; st.textContent="\n/* ===== KC messages ===== */\n#s-msg .msghd{display:flex;align-items:center;gap:10px;padding:16px 16px 10px}\n#s-msg .msgtit{font-weight:700;font-size:18px}\n.msgrow{display:flex;align-items:center;gap:11px;padding:11px 12px;margin:0 14px 9px;border-radius:16px;background:#fff;border:1px solid var(--line);box-shadow:0 4px 14px rgba(0,0,0,.04);cursor:pointer}\n.msgav{width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px;flex:0 0 auto}\n.msgnm{font-size:13px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.msgpv{font-size:11px;color:var(--muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.msgmeta{margin-inline-start:auto;display:flex;flex-direction:column;align-items:center;gap:4px;flex:0 0 auto}\n.msgun{min-width:19px;height:19px;border-radius:10px;background:#D71920;color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 5px}\n#msgChat{position:fixed;inset:0;z-index:90;background:var(--bg,#F7F5F2);display:none;flex-direction:column}\n#msgChat.on{display:flex}\n.chathd{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#fff;border-bottom:1px solid var(--line);flex:0 0 auto}\n.chatbody{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:7px}\n.bub{max-width:80%;padding:9px 12px;border-radius:15px;font-size:12.5px;line-height:1.65;word-break:break-word;color:#1B1F26}\n.bub.me{align-self:flex-end;background:linear-gradient(150deg,#D71920,#B3001F);color:#fff;border-end-start-radius:5px}\n.bub.you{align-self:flex-start;background:#fff;border:1px solid var(--line);border-end-end-radius:5px}\n.bub .who{font-size:10px;font-weight:800;color:#C99400;margin-bottom:3px}\n.bub .tm{font-size:9px;opacity:.62;margin-top:4px;text-align:end}\n.chatcmp{display:flex;gap:8px;padding:10px 12px 14px;background:#fff;border-top:1px solid var(--line);flex:0 0 auto}\n.chatcmp input{flex:1;border:1px solid var(--line);background:#F7F5F2;border-radius:14px;padding:11px 13px;font-size:12.5px;font-family:inherit;outline:none;color:#1B1F26}\n.chatcmp button{border:none;background:linear-gradient(150deg,#D71920,#B3001F);color:#fff;border-radius:14px;padding:0 18px;font-size:12.5px;font-weight:800;font-family:inherit;cursor:pointer}\n#msgNew{display:none}\n#msgNew.on{display:block;position:fixed;inset:0;z-index:95}\n.sheetbg{position:absolute;inset:0;background:rgba(10,8,6,.45)}\n.sheet{position:absolute;inset-inline:0;bottom:0;max-height:78%;overflow-y:auto;background:var(--bg,#F7F5F2);border-radius:22px 22px 0 0;padding:16px 0 22px}\n.shhd{font-size:15px;font-weight:800;padding:2px 18px 4px}\n.shsub{font-size:11px;color:var(--muted);padding:0 18px 12px}\n.pact{color:#1B1F26}\n[data-theme=\"future\"] .msgrow,[data-theme=\"future\"] .chathd,[data-theme=\"future\"] .chatcmp{background:#1B1F26;border-color:#2C323B;color:#EDEAE6}\n[data-theme=\"future\"] .bub.you{background:#222831;border-color:#333A45;color:#EDEAE6}\n[data-theme=\"future\"] .chatcmp input{background:#151A20;border-color:#2C323B;color:#EDEAE6}\n[data-theme=\"future\"] .sheet{background:#141920}\n[data-theme=\"future\"] .pact{background:#1B1F26;color:#EDEAE6;border-color:#2C323B}\n[data-theme=\"graphic\"] .pact{color:#1B1F26}\n"; document.head.appendChild(st);

var THREADS=[], MSGS=[], MEMBERS=[], CUR=null, READY=false, BADGE=null;
var GROUPS=[{k:'g:kitchen',n:'قسم المطبخ',c:'#FFBF00'},{k:'g:store',n:'قسم المخزن',c:'#C99400'},{k:'g:hall',n:'قسم الصالة',c:'#D71920'}];

function ar(n){ try{ return arNum(n); }catch(e){ return ''+n; } }
function es(s){ try{ return esc(s||''); }catch(e){ return (s||'').replace(/[<>&]/g,''); } }
function ini(n){ try{ return initials(n); }catch(e){ return (n||'?').slice(0,1); } }
function tm(ts){ var d=new Date(ts), h=d.getHours(), m=d.getMinutes(), ap=h<12?'ص':'م', hh=h%12; if(hh===0) hh=12; var mm=(m<10?'0'+m:''+m); return ar(hh)+':'+ar(mm)+' '+ap; }
function who(id){ try{ var p=PROFS[id]; return p?p.name:'عضو'; }catch(e){ return 'عضو'; } }
function myRead(tid){ for(var i=0;i<MEMBERS.length;i++){ var m=MEMBERS[i]; if(m.thread_id===tid && m.user_id===ME.id) return m.last_read; } return null; }
function msgsOf(tid){ return MSGS.filter(function(m){ return m.thread_id===tid; }); }
function unreadOf(tid){ var r=myRead(tid); var last=r?new Date(r).getTime():0; return msgsOf(tid).filter(function(m){ return m.sender!==ME.id && new Date(m.created_at).getTime()>last; }).length; }
function totalUnread(){ var s=0; THREADS.forEach(function(t){ s+=unreadOf(t.id); }); return s; }

function paintBadge(){
  if(!BADGE){ var btn=null, els=document.querySelectorAll('[onclick]');
    for(var i=0;i<els.length;i++){ var a=els[i].getAttribute('onclick')||''; if(a.indexOf('s-msg')>-1){ btn=els[i]; break; } }
    if(!btn) return;
    btn.style.position='relative';
    BADGE=document.createElement('span');
    BADGE.style.cssText='position:absolute;top:-5px;left:-5px;min-width:17px;height:17px;border-radius:9px;background:#D71920;color:#fff;font-size:10px;font-weight:800;display:none;align-items:center;justify-content:center;padding:0 4px;border:2px solid #fff';
    btn.appendChild(BADGE);
  }
  var n=totalUnread();
  if(n>0){ BADGE.style.display='flex'; BADGE.textContent=ar(n>9?9:n)+(n>9?'+':''); } else { BADGE.style.display='none'; }
}

async function load(){
  var r=await Promise.all([ sb.from('kc_threads').select('*'), sb.from('kc_thread_members').select('*'), sb.from('kc_messages').select('*').order('created_at',{ascending:true}).limit(600), sb.from('kc_profiles').select('*') ]);
  THREADS=r[0].data||[]; MEMBERS=r[1].data||[]; MSGS=r[2].data||[];
  if(r[3] && r[3].data){ r[3].data.forEach(function(p){ PROFS[p.id]=p; }); }
  var have={}; THREADS.forEach(function(t){ have[t.key]=t; });
  var missing=GROUPS.filter(function(g){ return !have[g.k]; });
  if(missing.length){
    await sb.from('kc_threads').insert(missing.map(function(g){ return {kind:'group',name:g.n,key:g.k}; }));
    var r2=await sb.from('kc_threads').select('*'); THREADS=r2.data||[];
  }
  var mine={}; MEMBERS.forEach(function(m){ if(m.user_id===ME.id) mine[m.thread_id]=1; });
  var add=THREADS.filter(function(t){ return t.kind==='group' && !mine[t.id]; }).map(function(t){ return {thread_id:t.id,user_id:ME.id,last_read:new Date().toISOString()}; });
  if(add.length){ await sb.from('kc_thread_members').upsert(add,{onConflict:'thread_id,user_id',ignoreDuplicates:true}); var r3=await sb.from('kc_thread_members').select('*'); MEMBERS=r3.data||[]; }
  READY=true;
  paintBadge(); if(document.getElementById('msgList')) renderList();
}

function threadName(t){
  if(t.kind==='group') return t.name||'جروب قسم';
  var other=null; MEMBERS.forEach(function(m){ if(m.thread_id===t.id && m.user_id!==ME.id) other=m.user_id; });
  if(!other && t.a && t.b) other=(t.a===ME.id?t.b:t.a);
  return other?who(other):'محادثة';
}
function threadColor(t){ if(t.kind==='group'){ for(var i=0;i<GROUPS.length;i++){ if(GROUPS[i].k===t.key) return GROUPS[i].c; } return '#C99400'; } return '#D71920'; }

function renderList(){
  var box=document.getElementById('msgList'); if(!box) return;
  var list=THREADS.slice().sort(function(x,y){
    var mx=msgsOf(x.id).slice(-1)[0], my=msgsOf(y.id).slice(-1)[0];
    var tx=mx?new Date(mx.created_at).getTime():0, ty=my?new Date(my.created_at).getTime():0;
    return ty-tx;
  });
  var h='';
  list.forEach(function(t){
    var last=msgsOf(t.id).slice(-1)[0], un=unreadOf(t.id), nm=threadName(t);
    h+='<div class="msgrow" data-t="'+t.id+'">'
      +'<div class="msgav" style="background:'+threadColor(t)+'">'+(t.kind==='group'?'#':es(ini(nm)))+'</div>'
      +'<div style="min-width:0;flex:1"><div class="msgnm">'+es(nm)+'</div>'
      +'<div class="msgpv">'+(last?es((last.sender===ME.id?'إنت: ':'')+last.body):'ابدأ الكلام')+'</div></div>'
      +'<div class="msgmeta">'+(last?'<div style="font-size:9.5px;color:var(--muted)">'+tm(last.created_at)+'</div>':'')
      +(un?'<div class="msgun">'+ar(un)+'</div>':'')+'</div></div>';
  });
  if(!list.length) h='<div class="empty"><div class="t">مفيش محادثات لسه</div><div class="s">اضغط «محادثة جديدة» وابدأ مع زميل</div></div>';
  box.innerHTML=h;
  var rows=box.querySelectorAll('.msgrow');
  for(var i=0;i<rows.length;i++){ rows[i].onclick=(function(id){ return function(){ open(id); }; })(rows[i].getAttribute('data-t')); }
}

async function open(tid){
  CUR=tid;
  var t=null; THREADS.forEach(function(x){ if(x.id===tid) t=x; }); if(!t) return;
  var box=document.getElementById('msgChat');
  box.className='on';
  document.getElementById('chatName').textContent=threadName(t);
  var av=document.getElementById('chatAv'); av.textContent=(t.kind==='group'?'#':es(ini(threadName(t)))); av.style.background=threadColor(t);
  paintChat(); 
  var now=new Date().toISOString();
  await sb.from('kc_thread_members').upsert([{thread_id:tid,user_id:ME.id,last_read:now}],{onConflict:'thread_id,user_id'});
  MEMBERS.forEach(function(m){ if(m.thread_id===tid && m.user_id===ME.id) m.last_read=now; });
  paintBadge(); renderList();
  setTimeout(function(){ var b=document.getElementById('chatBody'); if(b) b.scrollTop=b.scrollHeight; },80);
}
function paintChat(){
  var b=document.getElementById('chatBody'); if(!b||!CUR) return;
  var ms=msgsOf(CUR), h='';
  var prev=null;
  ms.forEach(function(m){
    var mine=m.sender===ME.id, sameSender=prev&&prev.sender===m.sender;
    h+='<div class="bub '+(mine?'me':'you')+'">'
      +((!mine && !sameSender)?'<div class="who">'+es(who(m.sender))+'</div>':'')
      +es(m.body)+'<div class="tm">'+tm(m.created_at)+'</div></div>';
    prev=m;
  });
  if(!ms.length) h='<div style="text-align:center;color:var(--muted);font-size:11.5px;padding:24px 10px">مفيش رسايل هنا — اكتب أول واحدة</div>';
  b.innerHTML=h; b.scrollTop=b.scrollHeight;
}
function closeChat(){ document.getElementById('msgChat').className=''; CUR=null; renderList(); }

async function send(){
  var el=document.getElementById('chatIn'); if(!el||!CUR) return;
  var body=(el.value||'').trim(); if(body.length<1) return;
  el.value='';
  var tmp={id:'tmp'+Date.now(),thread_id:CUR,sender:ME.id,body:body,created_at:new Date().toISOString()};
  MSGS.push(tmp); paintChat();
  var res=await sb.from('kc_messages').insert({thread_id:CUR,sender:ME.id,body:body}).select();
  if(res.error){ console.error(res.error); MSGS=MSGS.filter(function(m){ return m.id!==tmp.id; }); paintChat(); try{toast('الرسالة مبعتتش — جرّب تاني');}catch(e){} return; }
  if(res.data&&res.data[0]){ MSGS=MSGS.filter(function(m){ return m.id!==tmp.id; }); MSGS.push(res.data[0]); paintChat(); }
  if(document.getElementById('msgList')) renderList();
  try{ if(typeof beep==='function') beep(); }catch(e){}
}

function newSheet(){
  var box=document.getElementById('msgNew');
  var list=Object.keys(PROFS||{}).map(function(k){ return PROFS[k]; }).filter(function(p){ return p && p.id!==ME.id; });
  var h='<div class="sheetbg" onclick="document.getElementById(\'msgNew\').className=\'\'"></div><div class="sheet"><div class="shhd">محادثة جديدة</div>';
  h+='<div class="shsub">اختار زميل تبدأ معاه محادثة فردية</div>';
  list.forEach(function(p){ h+='<div class="msgrow" data-p="'+p.id+'" style="margin:0 0 8px"><div class="msgav" style="background:#D71920">'+es(ini(p.name))+'</div><div style="min-width:0;flex:1"><div class="msgnm">'+es(p.name)+'</div><div class="msgpv">'+es((p.zone||'')+' • '+(p.username||''))+'</div></div></div>'; });
  if(!list.length) h+='<div class="shsub">مفيش زمايل متسجلين لسه</div>';
  h+='</div>';
  box.innerHTML=h; box.className='on';
  var rows=box.querySelectorAll('[data-p]');
  for(var i=0;i<rows.length;i++){ rows[i].onclick=(function(id){ return function(){ startDm(id); }; })(rows[i].getAttribute('data-p')); }
}
async function startDm(uid){
  var pair=[ME.id,uid].sort().join(':'), key='dm:'+pair, found=null;
  THREADS.forEach(function(t){ if(t.key===key) found=t; });
  if(!found){
    var ins=await sb.from('kc_threads').insert({kind:'dm',key:key,a:ME.id,b:uid}).select();
    if(ins.error){ try{toast('مش عارف أفتح محادثة');}catch(e){} return; }
    found=ins.data[0]; THREADS.push(found);
    await sb.from('kc_thread_members').upsert([{thread_id:found.id,user_id:ME.id,last_read:new Date().toISOString()},{thread_id:found.id,user_id:uid,last_read:new Date().toISOString()}],{onConflict:'thread_id,user_id',ignoreDuplicates:true});
    var r=await sb.from('kc_thread_members').select('*'); MEMBERS=r.data||[];
  }
  document.getElementById('msgNew').className='';
  open(found.id);
}

function shell(){
  var s=document.getElementById('s-msg');
  if(!s) return;
  if(!document.getElementById('msgList')){
    s.innerHTML=''
      +'<div class="msghd"><div style="flex:1"><div style="font-size:11px;color:var(--muted)">مجتمع كانساس</div><div class="msgtit">الرسايل</div></div>'
      +'<div class="iconbtn" id="msgNewBtn" style="cursor:pointer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></div></div>'
      +'<div id="msgList"></div><div style="height:16px"></div>'
      +'<div id="msgChat"><div class="chathd"><div class="back" id="chatBack" style="cursor:pointer"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg></div>'
      +'<div class="msgav" id="chatAv" style="width:34px;height:34px;border-radius:11px;font-size:12px">#</div>'
      +'<div style="flex:1;min-width:0"><div class="msgnm" id="chatName">—</div><div style="font-size:10px;color:var(--muted)">مجتمع كانساس</div></div></div>'
      +'<div class="chatbody" id="chatBody"></div>'
      +'<div class="chatcmp"><input id="chatIn" placeholder="اكتب رسالة..." autocomplete="off"><button id="chatSend">ابعت</button></div></div>'
      +'<div id="msgNew"></div>';
    document.getElementById('msgNewBtn').onclick=newSheet;
    document.getElementById('chatBack').onclick=closeChat;
    document.getElementById('chatSend').onclick=send;
    document.getElementById('chatIn').addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); send(); } });
  }
  if(!READY){ document.getElementById('msgList').innerHTML='<div style="padding:20px;text-align:center;color:var(--muted);font-size:12px">بنجهّز الرسايل...</div>'; load(); }
  else { paintBadge(); renderList(); }
}

function hook(){
  var go_=window.go;
  window.go=function(id){ try{ if(id==='s-msg'){ shell(); } }catch(e){} return go_.apply(null,arguments); };
  window.kcStartDm=startDm;
  try{
    var ch=sb.channel('kcmsg');
    ch.on('postgres_changes',{event:'INSERT',schema:'public',table:'kc_messages'},function(p){
      var m=p.new; if(!m) return;
      var dup=false; MSGS.forEach(function(x){ if(x.id===m.id) dup=true; });
      if(dup) return;
      MSGS.push(m);
      var known=false; THREADS.forEach(function(t){ if(t.id===m.thread_id) known=true; });
      if(!known){ load(); return; }
      if(CUR===m.thread_id){ paintChat(); }
      paintBadge(); if(document.getElementById('msgList')) renderList();
      if(CUR!==m.thread_id && m.sender!==ME.id){ try{ if(typeof beep==='function') beep(); }catch(e){} }
    }).subscribe();
  }catch(e){ console.error('msg realtime',e); }
  setTimeout(function(){ if(ME){ paintBadge(); if(READY) renderList(); } },1500);
  setTimeout(function(){ if(ME && !READY) load(); },4000);
}
if(document.readyState==='complete'||document.readyState==='interactive') setTimeout(hook,600); else document.addEventListener('DOMContentLoaded',function(){ setTimeout(hook,600); });
})();

/* ===== kc merge layer: search, media, track test, text + dark fixes ===== */
(function(){
var ADD = "\n#toast,.toast{position:fixed!important;z-index:9000!important;bottom:92px!important;left:50%!important;transform:translateX(-50%)!important;max-width:88%!important}\n#s-tasks .nchips{display:flex!important;overflow-x:auto!important;flex-wrap:nowrap!important;white-space:nowrap;gap:8px;padding-bottom:4px}\n#s-tasks .nchips>*{flex:0 0 auto}\n.searchpill{white-space:nowrap!important;overflow:hidden!important}\n.searchpill input{min-width:0!important}\n#msgChat{overflow:hidden!important;box-sizing:border-box!important}\n.chatcmp{box-sizing:border-box!important;width:100%!important;flex-wrap:nowrap!important}\n.chatcmp input{flex:1 1 auto!important;min-width:0!important}\n.chatcmp button{flex:0 0 auto!important;white-space:nowrap!important}\n.sres.on{display:block}\n.sresrow{display:block;width:100%;text-align:start;background:var(--card,#fff);border:1px solid var(--line,#E3DED6);border-radius:14px;padding:10px 12px;margin:6px 12px;font-family:inherit;font-size:12px;color:var(--ink,#14161A);cursor:pointer}\n.sresrow b{display:block;font-size:10.5px;color:#D71920;margin-bottom:3px}\n.sresempty{font-size:12px;color:var(--muted,#5A6068);padding:8px 14px}\n[data-theme=\"future\"] .sresrow{background:#1B1F26;border-color:#2C323B;color:#EDEAE6}\n[data-theme=\"future\"] [style*=\"background:#fff\"],[data-theme=\"future\"] [style*=\"background: #fff\"],[data-theme=\"future\"] [style*=\"background:#F1EEE9\"],[data-theme=\"future\"] [style*=\"background:#F6F3EE\"]{background:#1B1F26!important;color:#EDEAE6!important;border-color:#2C323B!important}\n.kcq{position:fixed;inset:0;z-index:140;background:var(--bg,#F7F5F2);display:none;flex-direction:column}\n.kcq.on{display:flex}\n.kcq .qh{padding:14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line,#E3DED6);color:var(--ink,#14161A);font-weight:800;font-size:13px}\n.kcq .qb{flex:1;overflow:auto;padding:16px;color:var(--ink,#14161A)}\n.kcq .qo{display:block;width:100%;text-align:start;margin:8px 0;padding:12px;border-radius:14px;border:1px solid var(--line,#E3DED6);background:var(--card,#fff);color:var(--ink,#14161A);font-family:inherit;font-size:12.5px}\n.kcq .qo.ok{border-color:#2E9E5B;background:rgba(46,158,91,.14)}\n.kcq .qo.no{border-color:#D71920;background:rgba(215,25,32,.10)}\n[data-theme=\"future\"] .kcq{background:#12161C}\n[data-theme=\"future\"] .kcq .qb,[data-theme=\"future\"] .kcq .qh{color:#EDEAE6;border-color:#2C323B}\n[data-theme=\"future\"] .kcq .qo{background:#1B1F26;border-color:#2C323B;color:#EDEAE6}\n";
var st=document.createElement('style'); st.id='kcmergecss'; st.textContent=ADD; document.head.appendChild(st);
function ar(n){ try{ return arNum(n); }catch(e){ return ''+n; } }
function say(t){ try{ toast(t); }catch(e){} }
function esc(s){ return (s||'').replace(/[<>&]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[c];}); }

/* ---- media post ---- */
function postImage(file, note){
  (async function(){
    try{
      say('بنرفع الصورة...');
      var name='kc-'+Date.now()+'-'+Math.floor(Math.random()*9999)+'.jpg';
      var up=await sb.storage.from('kc-assets').upload(name, file, {contentType:file.type||'image/jpeg', upsert:true});
      if(up.error) throw up.error;
      var url=sb.storage.from('kc-assets').getPublicUrl(name).data.publicUrl;
      var sample=await sb.from('kc_posts').select('media').limit(1);
      var mv=(sample.data&&sample.data[0])?sample.data[0].media:null;
      var media = Array.isArray(mv) ? [url] : (mv && typeof mv==='object' && mv!==null ? {urls:[url]} : url);
      var ins=await sb.from('kc_posts').insert({author:ME.id, body:note||'', kind:'post', media:media});
      if(ins.error){ console.error('postImage', ins.error); say('مش عارف أنشر الصورة'); return; }
      say('الصورة اتنشرت');
      try{ await refreshPosts(); }catch(e){}
      try{ go('s-feed'); }catch(e){}
    }catch(e4){ console.error('upload', e4); say('الرفع فشل، جرب تاني'); }
  })();
}
window.composerTool=function(kind){
  if(kind==='media'){
    var f=document.getElementById('cp-file');
    if(f){ f.onchange=function(){ var file=f.files&&f.files[0]; f.value=''; if(file) postImage(file,''); }; f.click(); }
    return;
  }
  say('ده هيتضاف في تحديث جاي');
};
function pruneTools(){
  var feed=document.getElementById('s-feed'); if(!feed) return;
  Array.prototype.slice.call(feed.querySelectorAll('.tool')).forEach(function(t){
    var tx=(t.textContent||'').trim();
    if(/بث مباشر|شعور|نشاط/.test(tx)) t.remove();
  });
}

/* ---- search ---- */
function wireSearch(){
  var inp=document.getElementById('srch'), res=document.getElementById('srchRes');
  if(!inp||!res||inp.getAttribute('data-wired')==='1') return;
  inp.setAttribute('data-wired','1');
  var timer=null;
  inp.addEventListener('input', function(){ clearTimeout(timer); var q=inp.value.trim(); timer=setTimeout(function(){ run(q); },260); });
  inp.addEventListener('focus', function(){ if(inp.value.trim().length>1){ res.classList.add('on'); } });
  async function run(q){
    if(q.length<2){ res.innerHTML=''; res.classList.remove('on'); return; }
    var rows=[];
    try{
      var cards=document.querySelectorAll('#s-feed .card.post');
      Array.prototype.forEach.call(cards, function(c){
        var tx=(c.innerText||'').replace(/\s+/g,' ').trim();
        if(tx.indexOf(q)>-1) rows.push({k:'بوست', t:tx.slice(0,90), f:function(){ res.classList.remove('on'); c.scrollIntoView({block:'center'}); }});
      });
    }catch(e){}
    var safe=q.replace(/[,()%*]/g,' ').trim();
    if(safe.length>1){
      try{
        var mr=await sb.from('kc_profiles').select('id,name,username').or('username.ilike.%'+safe+'%,name.ilike.%'+safe+'%').limit(6);
        (mr.data||[]).forEach(function(m){ rows.push({k:'زميل', t:(m.name||m.username||''), f:function(){ res.classList.remove('on'); openUser(m.id); }}); });
      }catch(e2){}
      try{
        var tr=await sb.from('kc_tasks').select('*').ilike('title','%'+q+'%').limit(6);
        (tr.data||[]).forEach(function(t2){ rows.push({k:'مهمة', t:(t2.title||''), f:function(){ res.classList.remove('on'); go('s-tasks'); }}); });
      }catch(e3){}
    }
    res.innerHTML='';
    if(!rows.length){ res.innerHTML='<div class="sresempty">مفيش نتايج لـ «'+esc(q)+'»</div>'; res.classList.add('on'); return; }
    rows.slice(0,12).forEach(function(r){
      var b=document.createElement('button'); b.className='sresrow'; b.innerHTML='<b>'+r.k+'</b>'+esc(r.t);
      b.addEventListener('click', r.f); res.appendChild(b);
    });
    res.classList.add('on');
  }
}

/* ---- track test ---- */
function trackQuiz(tid){
  var t=null; for(var i=0;i<TRACKS.length;i++){ if(TRACKS[i].id===tid) t=TRACKS[i]; }
  if(!t) return;
  var qs=[];
  for(var l=0;l<t.lessons.length;l++){ var ls=t.lessons[l]; for(var k=0;k<ls.q.length;k++){ qs.push({q:ls.q[k], from:ls.title||('درس '+(l+1))}); } }
  qs=qs.slice(0,10);
  var o=document.getElementById('kcq');
  if(!o){
    o=document.createElement('div'); o.id='kcq'; o.className='kcq';
    o.innerHTML='<div class="qh"><span id="kcqttl"></span><button id="kcqx" style="margin-inline-start:auto;background:none;border:none;font-size:22px;color:inherit">×</button></div><div class="qb" id="kcqb"></div>';
    document.body.appendChild(o);
    o.querySelector('#kcqx').addEventListener('click', function(){ o.classList.remove('on'); });
  }
  o.querySelector('#kcqttl').textContent='اختبار '+(t.name||'المسار');
  var body=o.querySelector('#kcqb'), idx=0, right=0;
  function draw(){
    if(idx>=qs.length){
      var pct=Math.round(right/qs.length*100);
      body.innerHTML='<div style="font-size:13px;font-weight:800">نتيجتك '+ar(right)+' من '+ar(qs.length)+' ('+ar(pct)+'٪)</div>';
      var done=document.createElement('button'); done.className='qo';
      done.textContent = pct>=80 ? 'عدّيت الاختبار — ارجع للمسار' : 'تحتاج ٨٠٪ — ارجع للمسار';
      done.addEventListener('click', function(){
        if(pct>=80){ try{ PROG[tid]=t.lessons.length; if(typeof saveProgress==='function') saveProgress(); else if(typeof kcSaveProgress==='function') kcSaveProgress(tid,t.lessons.length); }catch(e){} }
        o.classList.remove('on');
        try{ renderTrack(tid); go('s-track'); }catch(e2){}
      });
      body.appendChild(done);
      return;
    }
    var q=qs[idx];
    body.innerHTML='<div style="font-size:11px;color:var(--muted);margin-bottom:12px">سؤال '+ar(idx+1)+' من '+ar(qs.length)+' • '+esc(q.from)+'</div><div style="font-size:13px;font-weight:800;margin-bottom:6px">'+esc(q.q.q||q.q.text||'')+'</div>';
    (q.q.o||q.q.opts||[]).forEach(function(txt,i){
      var b=document.createElement('button'); b.className='qo'; b.textContent=txt;
      b.addEventListener('click', function(){
        var ok=(i===q.q.a);
        b.classList.add(ok?'ok':'no');
        if(ok) right++;
        Array.prototype.slice.call(body.querySelectorAll('.qo')).forEach(function(x){ x.disabled=true; });
        setTimeout(function(){ idx++; draw(); }, 620);
      });
      body.appendChild(b);
    });
  }
  o.classList.add('on');
  draw();
}
document.addEventListener('click', function(ev){
  var c=ev.target && ev.target.closest ? ev.target.closest('#s-track .card') : null;
  if(!c) return;
  if((c.textContent||'').indexOf('اختبار المسار')<0) return;
  ev.preventDefault(); ev.stopPropagation();
  trackQuiz(window.__kctid || (TRACKS[0] && TRACKS[0].id));
}, true);

/* ---- text fixes ---- */
function fixText(){
  try{
    var t=document.getElementById('s-track');
    if(t){
      Array.prototype.slice.call(t.querySelectorAll('*')).forEach(function(e){
        if(e.children.length) return;
        var tx=(e.textContent||'').trim();
        if(/^[٠-٩0-9]+\s*٪$/.test(tx)){ e.style.direction='ltr'; e.style.unicodeBidi='isolate'; }
      });
      var tid2=window.__kctid||'';
      var t3=null; for(var ti=0;ti<TRACKS.length;ti++){ if(TRACKS[ti].id===tid2) t3=TRACKS[ti]; }
      if(t3){
        var nq=0; for(var li=0;li<t3.lessons.length;li++){ nq+=t3.lessons[li].q.length; }
        if(nq>10) nq=10;
        var cds=t.querySelectorAll('.card');
        for(var ci=0;ci<cds.length;ci++){
          if((cds[ci].textContent||'').indexOf('اختبار المسار')<0) continue;
          var w2=document.createTreeWalker(cds[ci], NodeFilter.SHOW_TEXT, null, false), n2;
          while((n2=w2.nextNode())){
            if(/[٠-٩0-9]+\s*أسئلة/.test(n2.nodeValue||'')){ n2.nodeValue=(n2.nodeValue||'').replace(/[٠-٩0-9]+\s*أسئلة/, ar(nq)+' أسئلة'); break; }
          }
        }
      }
    }
    var walker=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), n;
    while((n=walker.nextNode())){
      var v=n.nodeValue||'';
      if(/أسماء/.test(v) && /[٠-٩0-9]/.test(v)){
        var m=v.match(/([٠-٩0-9]+)\s*أسماء/);
        if(m){
          var num=m[1].replace(/[٠-٩]/g,function(d){ return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
          var rep = num==='1' ? 'اسم واحد' : (num==='2' ? 'اسمين' : m[0]);
          n.nodeValue = v.replace(m[0], rep);
        }
      }
    }
  }catch(e){}
}

/* ---- dark safety net ---- */
function lum(c){
  var m=/rgba?\(([^)]+)\)/.exec(c||''); if(!m) return -1;
  var p=m[1].split(',').map(function(x){ return parseFloat(x); });
  if(p.length>3 && p[3]===0) return -1;
  var f=function(v){ v=v/255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4); };
  return 0.2126*f(p[0])+0.7152*f(p[1])+0.0722*f(p[2]);
}
function darkFix(){
  try{
    if((document.documentElement.getAttribute('data-theme')||'')!=='future') return;
    var scr=document.querySelector('.screen.on'); if(!scr) return;
    var all=scr.querySelectorAll('*');
    for(var i=0;i<all.length;i++){
      var e=all[i], tg=e.tagName;
      if(tg==='IMG'||tg==='SVG'||tg==='PATH'||tg==='CIRCLE'||tg==='RECT'||tg==='LINE'||tg==='POLYLINE') continue;
      if((e.textContent||'').trim().length===0 && e.children.length===0) continue;
      var cs=getComputedStyle(e);
      if(cs.backgroundImage && cs.backgroundImage!=='none') continue;
      var bgL=lum(cs.backgroundColor);
      if(bgL>0.55){
        e.style.setProperty('background','#1B1F26','important');
        if(lum(cs.color)>0.45) e.style.setProperty('color','#EDEAE6','important');
        continue;
      }
      var effBg=bgL, pn=e.parentNode, hop=0;
      while(effBg<0 && pn && hop<5){ try{ effBg=lum(getComputedStyle(pn).backgroundColor); }catch(e2){} pn=pn.parentNode; hop++; }
      if(effBg>0.55){ e.style.setProperty('background','#1B1F26','important'); e.style.setProperty('color','#EDEAE6','important'); continue; }
      if(effBg>=0 && effBg<0.35 && lum(cs.color)<0.35){ e.style.setProperty('color','#E6E9EE','important'); }
    }
  }catch(e1){}
}
setInterval(function(){ try{ pruneTools(); wireSearch(); fixText(); darkFix(); }catch(e){} }, 900);
setTimeout(function(){ try{ pruneTools(); wireSearch(); fixText(); }catch(e){} }, 900);
window.kcTrackQuiz=trackQuiz;
})();

(function(){
var BUILD = '2026-12-10n';
function show(){
  if(document.getElementById('kcbanner')) return;
  var b=document.createElement('div');
  b.id='kcbanner';
  b.style.cssText='position:fixed;inset-inline:0;top:0;z-index:300;display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 14px;background:linear-gradient(100deg,#D71920,#B3001F);color:#fff;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25)';
  b.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg><span>فيه تحديث جديد — اضغط للتحديث</span>';
  b.onclick=function(){ location.href = location.pathname + '?u=' + Date.now(); };
  document.body.appendChild(b);
}
async function check(){
  try{
    var r = await fetch('v.txt?t=' + Date.now(), {cache:'no-store'});
    if(!r.ok) return;
    var tx = await r.text();
    var v = tx.trim();
    if(v && v !== BUILD) show();
  }catch(e){}
}
setTimeout(check, 2500);
setInterval(check, 120000);
document.addEventListener('visibilitychange', function(){ if(!document.hidden) check(); });
})();


/* ===== kc_av: avatar + cover upload ===== */
(function(){
  var AV_MAX = 512, CV_MAX = 1400;
  function say2(t){ try{ toast(t); }catch(e){} }
  function downscale(file, max, cb){
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function(){
      var w = img.width, h = img.height, s = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
      var x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(function(b){ cb(b || null); }, 'image/jpeg', 0.9);
    };
    img.onerror = function(){ URL.revokeObjectURL(url); cb(null); };
    img.src = url;
  }
  function upload(file, prefix, max, cb){
    if (!file) { cb(null); return; }
    if (!/^image\//.test(file.type || '')) { say2('الملف لازم يكون صورة'); cb(null); return; }
    say2('بنرفع الصورة...');
    downscale(file, max, function(blob){
      if (!blob) { say2('الصورة مش مقروءة، جرب صورة تانية'); cb(null); return; }
      var name = prefix + '-' + ((ME && ME.username) || 'u') + '-' + Date.now() + '.jpg';
      sb.storage.from('kc-assets').upload(name, blob, { contentType: 'image/jpeg', upsert: true }).then(function(up){
        if (up.error) { console.error('kc_av upload', up.error); say2('الرفع فشل، جرب تاني'); cb(null); return; }
        cb(sb.storage.from('kc-assets').getPublicUrl(name).data.publicUrl);
      });
    });
  }
  function save(field, url){
    var patch = {}; patch[field] = url;
    return sb.from('kc_profiles').update(patch).eq('id', ME.id).then(function(r){
      if (r.error) { console.error('kc_av save', r.error); say2('مش عارف أحفظ، جرب تاني'); return false; }
      ME[field] = url; try { PROFS[ME.id] = ME; } catch(e){}
      return true;
    });
  }
  function repaint(){
    try { paintMe(); } catch(e){}
    try { renderProfile(); } catch(e){}
    try { refreshPosts(); } catch(e){}
    try { renderStories(); } catch(e){}
    try { if (typeof renderMsgs === 'function') renderMsgs(); } catch(e){}
    try { if (typeof renderNotifs === 'function') renderNotifs(); } catch(e){}
  }

  /* ---- avatar ---- */
  function doAvatar(file){
    if (!file) return;
    upload(file, 'av', AV_MAX, function(url){
      if (!url) return;
      save('avatar_url', url).then(function(ok){
        if (!ok) return;
        say2('صورتك اتحدثت');
        repaint();
      });
    });
  }
  function doCover(file){
    if (!file) return;
    upload(file, 'cv', CV_MAX, function(url){
      if (!url) return;
      save('cover_url', url).then(function(ok){
        if (!ok) return;
        say2('الغلاف اتغير');
        repaint();
      });
    });
  }
  window.pickAvatar = function(){
    var f = document.getElementById('pf-file');
    if (!f) return;
    f.onchange = function(){ var file = f.files && f.files[0]; f.value = ''; doAvatar(file); };
    f.click();
  };
  window.clearAvatar = function(){
    if (!ME) return;
    if (!confirm('متأكد إنك عايز تمسح صورة البروفايل؟')) return;
    save('avatar_url', null).then(function(ok){
      if (!ok) return;
      say2('الصورة اتمسحت');
      repaint();
    });
  };

  /* ---- cover ---- */
  window.pickCover = function(){
    var f = document.getElementById('cv-file');
    if (!f) return;
    f.click();
  };
  function ensureCoverUI(){
    var cv = document.querySelector('#s-profile .cover');
    if (!cv) return;
    if (!document.getElementById('cv-file')){
      var inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'cv-file'; inp.style.display = 'none';
      inp.onchange = function(){
        var file = inp.files && inp.files[0]; inp.value = '';
        doCover(file);
      };
      document.body.appendChild(inp);
    }
    var layer = document.getElementById('cv-img');
    if (!layer){
      layer = document.createElement('div');
      layer.id = 'cv-img';
      cv.insertBefore(layer, cv.firstChild);
    }
    var btn = document.getElementById('cv-btn');
    if (!btn){
      btn = document.createElement('div');
      btn.id = 'cv-btn';
      btn.className = 'cvbtn';
      btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3.2"/><circle cx="8.4" cy="10" r="1.5"/><path d="M4 17.5l5-4.6 4 3.6 3-2.6 4 3.6"/></svg><span>غيّر الغلاف</span>';
      btn.onclick = function(){ window.pickCover(); };
      cv.appendChild(btn);
    }
    if (ME && ME.cover_url){
      layer.style.backgroundImage = 'url("' + ME.cover_url + '")';
      layer.classList.add('on');
      cv.classList.add('hascv');
    } else {
      layer.style.backgroundImage = '';
      layer.classList.remove('on');
      cv.classList.remove('hascv');
    }
  }
  function ensureAvatarUI(){
    var pa = document.querySelector('#s-profile .pactions');
    if (!pa) return;
    var old = document.getElementById('av-clear');
    if (ME && ME.avatar_url){
      if (!old){
        var b = document.createElement('div');
        b.id = 'av-clear'; b.className = 'pact sm'; b.title = 'امسح الصورة';
        b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6M6 6l1 14h10l1-14"/></svg>';
        b.onclick = function(){ window.clearAvatar(); };
        pa.appendChild(b);
      }
    } else if (old) { old.remove(); }
  }

  var _rp = window.renderProfile;
  if (typeof _rp === 'function'){
    window.renderProfile = function(){
      _rp.apply(this, arguments);
      try { ensureCoverUI(); ensureAvatarUI(); } catch(e){ console.error('kc_av ui', e); }
      try {
        var pfEl = document.getElementById('pf-av');
        if (pfEl && ME) {
          paintAvEl(pfEl, ME);
          if (!pfEl.querySelector('.cam')) pfEl.insertAdjacentHTML('beforeend', '<span class="cam">' + (typeof CAMSVG !== 'undefined' ? CAMSVG : '') + '</span>');
        }
      } catch(e){ console.error('kc_av av', e); }
    };
  }

  var css = '\n#s-profile .cover{height:138px}\n#s-profile .cover #cv-img{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity .2s ease}\n#s-profile .cover #cv-img.on{opacity:1}\n#s-profile .cover .cvbtn{position:absolute;bottom:10px;left:14px;display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.42);color:#fff;font-family:inherit;font-size:10.5px;font-weight:700;padding:6px 10px;border-radius:11px;backdrop-filter:blur(6px);cursor:pointer;z-index:3}\n#s-profile .cover.hascv:after{display:none}\n#s-profile .cover .back{z-index:4}\n';
  var st = document.createElement('style'); st.id = 'kcavcss'; st.textContent = css; document.head.appendChild(st);

  try { if (typeof renderProfile === 'function') renderProfile(); } catch(e){}
  window.__kcav = { ready: true, avatar: doAvatar, cover: doCover, clearAvatar: window.clearAvatar };
})();


/* ===== v2: signup, members, pause guard, multi-image composer ===== */
(function(){
  function q(id){ var e=document.getElementById(id); return e ? e.value : ''; }
  function suErr(t){
    var b=document.getElementById('su-err'), x=document.getElementById('su-err-t');
    var f=document.getElementById('su-code');
    if(!b) return;
    if(!t){ b.classList.remove('on'); if(f) f.classList.remove('err'); return; }
    if(x) x.textContent = t; b.classList.add('on'); if(f && /كود/.test(t)) f.classList.add('err');
  }
  window.kcSec = null;
  window.kcPickSec = function(el){
    window.kcSec = (el.textContent||'').trim();
    Array.prototype.slice.call(document.querySelectorAll('#su-secs .secchip')).forEach(function(c){ c.classList.remove('on'); });
    el.classList.add('on');
  };
  window.openSignup = function(){ suErr(''); go('s-signup'); };
  window.doSignup = async function(){
    var nm = q('su-name').trim(), ph = q('su-phone').trim(), cd = q('su-code').trim(),
        pin = q('su-pin').trim(), zone = window.kcSec || '';
    if(nm.length < 3){ suErr('اكتب اسمك بالكامل'); return; }
    if(!/^01[0-9]{9}$/.test(ph)){ suErr('رقم الموبايل لازم ١١ رقم ويبدأ بـ 01'); return; }
    if(!/^[0-9]{6}$/.test(cd)){ suErr('كود الفرع ٦ أرقام'); return; }
    if(!zone){ suErr('اختار قسمك'); return; }
    if(!/^[0-9]{4}$/.test(pin)){ suErr('كود الدخول ٤ أرقام'); return; }
    suErr('');
    var btn = document.getElementById('su-btn'); if(btn) btn.disabled = true;
    try{
      var chk = await sb.rpc('kc_branch_check', { p_code: cd });
      if(chk.error) throw chk.error;
      if(!chk.data){ suErr('الكود غلط، خده من مدير الفرع'); return; }
      var email = ph + '@' + EMAIL_DOMAIN, pw = pin + 'kc26';
      var su = await sb.auth.signUp({ email: email, password: pw });
      if(su.error){
        var si = await sb.auth.signInWithPassword({ email: email, password: pw });
        if(si.error){ suErr('الرقم ده متسجل قبل كده — ادخل من شاشة الدخول بكودك'); return; }
      } else if(!su.data || !su.data.session){
        var si2 = await sb.auth.signInWithPassword({ email: email, password: pw });
        if(si2.error){ suErr('الحساب اتعمل — ادخل من شاشة الدخول'); return; }
      }
      var reg = await sb.rpc('kc_register', { p_name: nm, p_phone: ph, p_zone: zone, p_code: cd });
      if(reg.error || !reg.data || !reg.data.ok){
        var code = reg.data && reg.data.error;
        suErr(code === 'dup_phone' ? 'الرقم ده مستخدم بالفعل' : 'مش عارفين نعمل الحساب — جرّب تاني');
        return;
      }
      await afterAuth();
      toast('أهلاً بيك في مجتمع كانساس');
    }catch(e){ console.error('signup', e); suErr('مشكلة في الاتصال — جرّب تاني'); }
    finally{ if(btn) btn.disabled = false; }
  };
  async function renderMembers(){
    var box = document.getElementById('memList'); if(!box) return;
    box.innerHTML = '<div class="memrow"><div class="memg"><div class="memname">بنحمّل…</div></div></div>';
    var br = await sb.from('kc_branches').select('code,name').limit(1);
    var code = (br.data && br.data[0] && br.data[0].code) || '';
    window.KC_CODE = code;
    var cb = document.getElementById('memCode');
    if(cb) cb.innerHTML = '<div class="codelab">كود الفرع</div><div class="codesub">شاركه مع فريقك عشان يسجلوا</div>' +
      '<div class="coderow"><div><div class="codek">كود فرع زهراء المعادي</div><div class="codev">' + code + '</div></div>' +
      '<button class="copybtn" onclick="kcCopyCode()">نسخ</button></div>';
    var r = await sb.from('kc_profiles').select('*').order('created_at');
    var rows = (r.data || []).filter(function(p){ return (p.status || 'active') !== 'deleted'; });
    var cnt = document.getElementById('memCount'); if(cnt) cnt.textContent = arNum(rows.length) + ' عضو';
    box.innerHTML = rows.map(function(p){
      var st = p.status || 'active';
      return '<div class="memrow"><div class="mav">' + esc(initials(p.name)) + '</div>' +
        '<div class="memg"><div class="memname">' + esc(p.name) + '</div>' +
        '<div class="memsub">انضم ' + ago(p.created_at) + '</div>' +
        (p.zone ? '<span class="memtag">' + esc(p.zone) + '</span>' : '') +
        (st === 'paused' ? '<span class="memtag paused">موقوف</span>' : (st === 'pending' ? '<span class="memtag paused">مستني موافقة</span>' : '')) + '</div>' +
        '<div class="memact">' + (st === 'pending'
          ? '<button class="smbtn" onclick="kcMemberSet(\'' + p.id + '\',\'active\')">موافقة</button>'
          : (st === 'paused'
            ? '<button class="smbtn" onclick="kcMemberSet(\'' + p.id + '\',\'active\')">تشغيل</button>'
            : '<button class="smbtn" onclick="kcMemberSet(\'' + p.id + '\',\'paused\')">إيقاف</button>')) +
        '<button class="smbtn d" onclick="kcMemberDel(\'' + p.id + '\')">حذف</button></div></div>';
    }).join('');
  }
  window.openMembers = function(){ renderMembers(); go('s-members'); };
  window.kcCopyCode = function(){
    var c = window.KC_CODE || '';
    if(!c){ toast('الكود مش محمّل — جرّب تاني'); return; }
    try{ navigator.clipboard.writeText(c); toast('اتنسخ: ' + c); }catch(e){ toast(c); }
  };
  window.kcPendingRetry = function(){ go('s-login'); };
  window.kcMemberSet = async function(id, st){
    var r = await sb.rpc('kc_member_set', { p_id: id, p_status: st });
    if(r.error || !r.data || !r.data.ok){ toast('مش عارفين نعدّل — جرّب تاني'); return; }
    toast(st === 'paused' ? 'الحساب اتوقف' : 'الحساب رجع يشتغل');
    renderMembers();
  };
  window.kcMemberDel = async function(id){
    if(!confirm('متأكد إنك عايز تحذف العضو ده؟')) return;
    var r = await sb.rpc('kc_member_set', { p_id: id, p_status: 'deleted' });
    if(r.error || !r.data || !r.data.ok){ toast('مش عارفين نحذف — جرّب تاني'); return; }
    toast('العضو اتحذف');
    renderMembers();
  };
  function blocked(){
    if(ME && ME.status === 'paused'){ toast('حسابك موقوف مؤقتًا — كلم مدير الفرع'); return true; }
    return false;
  }
  var pub0 = window.publish;
  window.publish = async function(){
    if(blocked()) return;
    var media = window.KCMEDIA || [];
    if(!media.length) return pub0.apply(this, arguments);
    var el = document.getElementById('cp-text');
    var body = ((el && el.value) || '').trim();
    try{
      toast('بنرفع ' + arNum(media.length) + ' صور…');
      var urls = [];
      for(var i = 0; i < media.length; i++){
        var f = media[i];
        var name = 'kc-' + Date.now() + '-' + i + '-' + Math.floor(Math.random() * 9999) + '.jpg';
        var up = await sb.storage.from('kc-assets').upload(name, f, { contentType: f.type || 'image/jpeg', upsert: true });
        if(up.error) throw up.error;
        urls.push(sb.storage.from('kc-assets').getPublicUrl(name).data.publicUrl);
      }
      var mediaVal = urls.length === 1 ? urls[0] : urls;
      var ins = await sb.from('kc_posts').insert({ author: ME.id, body: body, kind: 'post', media: mediaVal });
      if(ins.error) throw ins.error;
      window.KCMEDIA = []; if(el) el.value = '';
      window.kcPaintMedia();
      await refreshPosts();
      go('s-feed');
      toast('اتنشر على الحائط');
    }catch(e){ console.error('multi publish', e); toast('الرفع فشل — جرّب تاني'); }
  };
  var like0 = window.toggleLike, cmt0 = window.sendComment;
  if(like0) window.toggleLike = function(){ if(blocked()) return; return like0.apply(this, arguments); };
  if(cmt0) window.sendComment = function(){ if(blocked()) return; return cmt0.apply(this, arguments); };
  window.kcPaintMedia = function(){
    var box = document.getElementById('cp-extra'); if(!box) return;
    var arr = window.KCMEDIA || [];
    var hint = document.getElementById('cp-hint');
    if(!arr.length){ box.style.display = 'none'; box.innerHTML = ''; if(hint) hint.textContent = ''; return; }
    box.style.display = 'block';
    box.innerHTML = '<div class="mstrip">' + arr.map(function(f, i){
      return '<div class="mcell"><img src="' + URL.createObjectURL(f) + '">' +
        '<button class="mdel" onclick="kcMediaDel(' + i + ')">✕</button></div>';
    }).join('') + (arr.length < 6 ? '<button class="madd" onclick="kcMediaPick()">+</button>' : '') + '</div>';
    if(hint) hint.textContent = arNum(arr.length) + ' صور مختارة • أقصى ٦';
  };
  window.kcMediaDel = function(i){ window.KCMEDIA.splice(i, 1); window.kcPaintMedia(); };
  window.kcMediaPick = function(){ var f = document.getElementById('cp-file'); if(f) f.click(); };
  window.composerTool = function(kind){
    if(kind === 'media'){ window.kcMediaPick(); return; }
    toast('ده هيتضاف في تحديث جاي');
  };
  function wireFile(){
    var f = document.getElementById('cp-file');
    if(!f || f.getAttribute('data-multi') === '1') return;
    f.setAttribute('data-multi', '1'); f.multiple = true;
    f.onchange = function(){
      var files = Array.prototype.slice.call(f.files || []);
      window.KCMEDIA = window.KCMEDIA || [];
      files.forEach(function(x){ if(window.KCMEDIA.length < 6) window.KCMEDIA.push(x); });
      f.value = '';
      window.kcPaintMedia();
    };
  }
  function hook(){
    wireFile();
    if(ME && String(ME.username || '').toLowerCase() === 'tarek'){
      var pr = document.getElementById('s-profile');
      if(pr && !document.getElementById('pf-members')){
        var host = pr.querySelector('.pfacts') || pr;
        var b = document.createElement('button');
        b.id = 'pf-members'; b.className = 'v2admin'; b.textContent = 'الأعضاء';
        b.onclick = function(){ window.openMembers(); };
        host.appendChild(b);
      }
    }
  }
  setTimeout(hook, 1500); setTimeout(hook, 4000);
  document.addEventListener('click', function(){ setTimeout(hook, 400); }, true);
})();

/* ================= original manual files (PDF) ================= */
var KCF = { id: null, page: 1, pdf: null, scale: 1, z: 1, zx: 0, zy: 0, loading: false, ready: {} };

function kcNorm(s){
  if (!s) return '';
  try { s = s.normalize('NFKC'); } catch (e) {}
  return s.replace(/[\u200e\u200f\u061c\u202a-\u202c]/g, '')
          .replace(/[\u064b-\u0652\u0640]/g, '')
          .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
          .replace(/ا/g, '').replace(/\s+/g, ' ').trim();
}
function kcFileById(id){
  var L = window.KC_FILES || [];
  for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
  return null;
}
function kcFilesHTML(){
  var L = window.KC_FILES || [];
  if (!L.length) return '';
  var cards = L.map(function (f) {
    return '<div class="fcard">' +
      '<div class="fic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D71920" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg></div>' +
      '<div class="grow"><div class="fnm">' + f.title + '</div><div class="fmeta">' + f.sub + '</div>' +
      '<div class="fmeta2">' + arNum(f.pages) + ' صفحة • ' + f.size + '</div></div>' +
      '<div class="fbtns"><button class="fopen" onclick="openFileViewer(\'' + f.id + '\',1)">افتح</button>' +
      '<button class="fdl" onclick="kcFileDownload(\'' + f.id + '\')">نزّل</button></div></div>';
  }).join('');
  return '<div class="sec" id="files-sec"><h2>الملفات الأصلية</h2><a>' + arNum(L.length) + ' ملف</a></div>' +
    '<div class="fwrap">' +
      '<div class="fsearch"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A8480" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>' +
      '<input id="fsearch-in" placeholder="دوّر على كلمة في المانيوال… مثال: شورتينج" oninput="kcFileSearchInput(this.value)" onkeydown="if(event.key===\'Enter\')kcFileSearchInput(this.value)"></div>' +
      '<div id="fsearch-res"></div>' +
      '<div class="fnote">الملفات دي هي المانيوال الأصلية اللي الدروس اتبنت عليها — تفتحها وتقرا فيها في أي وقت.</div>' +
      cards +
    '</div>';
}
function kcTexts(f){
  if (!f) return [];
  if (f.text && f.text.length) return f.text;
  if (f.id === 'manual') return (window.KC_PT_A || []).concat(window.KC_PT_B || []);
  return [];
}
function kcFileSearchInput(q){
  var box = document.getElementById('fsearch-res');
  if (!box) return;
  q = (q || '').trim();
  if (kcNorm(q).length < 2) { box.innerHTML = ''; return; }
  var out = [], nq = kcNorm(q);
  (window.KC_FILES || []).forEach(function (f) {
    if (!f.search) return;
    kcTexts(f).forEach(function (txt, i) {
      var nt = kcNorm(txt);
      if (!nt) return;
      var at = nt.indexOf(nq);
      if (at < 0) return;
      var raw = (txt || '').replace(/[\u25a1\u25a0\ufffd]/g, ' ').replace(/\s+/g, ' ').trim();
      var ratio = raw.length ? Math.min(1, at / Math.max(1, nt.length)) : 0;
      var st = Math.max(0, Math.floor(ratio * raw.length) - 30);
      var snip = raw.slice(st, st + 110);
      out.push({ f: f, page: i + 1, snip: snip });
    });
  });
  if (!out.length) {
    box.innerHTML = '<div class="fno">مفيش نتيجة لـ«' + q + '» — جرّب كلمة أقصر.</div>';
    return;
  }
  var shown = out.slice(0, 30);
  box.innerHTML = '<div class="fres-h">' + arNum(out.length) + ' نتيجة</div>' + shown.map(function (r) {
    return '<div class="fres" onclick="openFileViewer(\'' + r.f.id + '\',' + r.page + ',\'' + String(q).replace(/'/g, '') + '\')">' +
      '<div class="frp">ص ' + arNum(r.page) + '</div>' +
      '<div class="grow"><div class="frt">' + r.f.title + '</div><div class="frs">' + esc(r.snip) + '…</div></div></div>';
  }).join('');
}
function kcLoadPdfJs(cb){
  if (window.pdfjsLib) return cb();
  var s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  s.onload = function () {
    try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; } catch (e) {}
    cb();
  };
  s.onerror = function () { var l = document.getElementById('pv-load'); if (l) l.textContent = 'مش قادر يحمّل العارض — جرّب تاني'; };
  document.head.appendChild(s);
}
async function kcSignedUrl(f, secs){
  try {
    var r = await sb.storage.from('kc-files').createSignedUrl(f.path, secs || 600);
    if (r.error) return null;
    return r.data && r.data.signedUrl;
  } catch (e) { return null; }
}
async function kcFileDownload(id){
  var f = kcFileById(id);
  if (!f) return;
  var u = await kcSignedUrl(f, 120);
  if (!u) { toast('مش قادر يجيب الملف — جرّب تاني'); return; }
  var a = document.createElement('a');
  a.href = u; a.download = f.path; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  toast('بيتحمّل…');
}
function openFileViewer(id, page, q){
  var f = kcFileById(id);
  if (!f) return;
  page = parseInt(page, 10); if (!page || page < 1) page = 1;
  var el = document.getElementById('pdfv');
  el.classList.add('on');
  document.body.style.overflow = 'hidden';
  document.getElementById('pv-title').textContent = f.title;
  var oldq = document.getElementById('pv-qbar'); if (oldq) oldq.remove();
  if (q) {
    var bar = document.createElement('div'); bar.id = 'pv-qbar'; bar.className = 'pv-qbar';
    bar.innerHTML = '<span>نتيجة البحث عن</span> <mark></mark>';
    bar.querySelector('mark').textContent = q;
    el.appendChild(bar);
  }
  var dl = document.getElementById('pv-dl'); dl.href = '#'; dl.onclick = function (ev) { ev.preventDefault(); kcFileDownload(id); };
  document.getElementById('pv-num').textContent = '… من ' + arNum(f.pages);
  document.getElementById('pv-load').style.display = 'flex';
  document.getElementById('pv-load').textContent = 'جاري تحميل الملف…';
  KCF.id = id; KCF.page = page || 1; KCF.z = 1; KCF.zx = 0; KCF.zy = 0;
  kcViewerBind();
  kcLoadPdfJs(function () {
    if (KCF.pdf && KCF.curId === id) { kcViewerRender(); return; }
    var loadEl = document.getElementById('pv-load');
    kcSignedUrl(f, 600).then(function (signed) {
    if (!signed) { if (loadEl) loadEl.textContent = 'مش قادر يجيب الملف — جرّب تاني'; return; }
    window.pdfjsLib.getDocument({ url: signed, onProgress: function (pr) {
      if (pr && pr.total) { var pc = Math.round(pr.loaded / pr.total * 100); if (loadEl) loadEl.textContent = 'جاري تحميل الملف… ' + arNum(pc) + '٪'; }
    } }).promise.then(function (doc) {
      KCF.pdf = doc; KCF.curId = id; KCF.ready[id] = true;
      kcViewerRender();
    }).catch(function (e) {
      document.getElementById('pv-load').textContent = 'مش قادر يفتح الملف — جرّب تاني';
    });
    });
  });
}
function closeFileViewer(){
  var qb = document.getElementById('pv-qbar'); if (qb) qb.remove();
  document.getElementById('pdfv').classList.remove('on');
  document.body.style.overflow = '';
}
function pvGo(d){
  var qb = document.getElementById('pv-qbar'); if (qb) qb.remove();
  var f = kcFileById(KCF.id);
  if (!f) return;
  var n = KCF.page + d;
  if (n < 1 || n > f.pages) return;
  KCF.page = n; KCF.z = 1; KCF.zx = 0; KCF.zy = 0;
  kcViewerRender();
}
function kcViewerRender(){
  var f = kcFileById(KCF.id);
  if (!f || !KCF.pdf) return;
  document.getElementById('pv-num').textContent = 'ص ' + arNum(KCF.page) + ' من ' + arNum(f.pages);
  KCF.pdf.getPage(KCF.page).then(function (p) {
    var stage = document.getElementById('pv-stage');
    var cv = document.getElementById('pv-canvas');
    var avail = Math.max(200, stage.clientWidth - 20);
    var vp1 = p.getViewport({ scale: 1 });
    var scale = (avail / vp1.width) * (window.devicePixelRatio > 1 ? Math.min(2, window.devicePixelRatio) : 1);
    var vp = p.getViewport({ scale: scale });
    cv.width = vp.width; cv.height = vp.height;
    cv.style.width = (vp.width / (window.devicePixelRatio > 1 ? Math.min(2, window.devicePixelRatio) : 1)) + 'px';
    cv.style.height = 'auto';
    var ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    p.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
      document.getElementById('pv-load').style.display = 'none';
      cv.style.transform = 'translate(0,0) scale(1)';
    });
  });
}
function kcViewerBind(){
  var stage = document.getElementById('pv-stage');
  if (!stage || stage.__b) return; stage.__b = 1;
  var sx = null, sy = null, d0 = 0, z0 = 1, pts = {};
  function dist(){
    var k = Object.keys(pts); if (k.length < 2) return 0;
    return Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y);
  }
  stage.addEventListener('touchstart', function (e) {
    pts = {};
    for (var i = 0; i < e.touches.length; i++) { var t = e.touches[i]; pts[t.identifier] = { x: t.clientX, y: t.clientY }; }
    d0 = dist(); z0 = KCF.z;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener('touchmove', function (e) {
    if (e.touches.length === 2) {
      var d = dist();
      if (d0) { KCF.z = Math.min(4, Math.max(1, z0 * (d / d0))); pvApply(); }
      e.preventDefault();
    }
  }, { passive: false });
  stage.addEventListener('touchend', function (e) {
    if (KCF.z <= 1.02 && sx != null && e.changedTouches && e.changedTouches[0]) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 55) pvGo(dx < 0 ? 1 : -1);
    }
    sx = null; d0 = 0;
  }, { passive: true });
  stage.addEventListener('wheel', function (e) { e.preventDefault(); KCF.z = Math.min(4, Math.max(1, KCF.z * (e.deltaY < 0 ? 1.12 : 0.89))); pvApply(); }, { passive: false });
  stage.addEventListener('dblclick', function () { KCF.z = KCF.z > 1 ? 1 : 2; pvApply(); });
}
function pvApply(){
  var cv = document.getElementById('pv-canvas');
  if (cv) cv.style.transform = 'scale(' + KCF.z + ')';
}

/* ===== v4: first-run onboarding (3 steps) ===== */
(function(){
  function KEY(){ try{ return 'kc_onb_v1_' + ((typeof ME!=='undefined' && ME && ME.id) ? ME.id : 'anon'); }catch(e){ return 'kc_onb_v1_anon'; } }
  function seen(){ try{ return localStorage.getItem(KEY())==='1'; }catch(e){ return true; } }
  function mark(){ try{ localStorage.setItem(KEY(),'1'); }catch(e){} }
  function migrate(){ try{ if(localStorage.getItem('kc_onb_v1')==='1' && typeof ME!=='undefined' && ME){ localStorage.setItem(KEY(),'1'); } }catch(e){} }
  var STEPS=[
    {n:'١', t:'أهلاً بيك في مجتمع كانساس', d:'مساحة الفريق كلها في مكان واحد: بوستات وصور، مهام، تدريب، ونقاط.'},
    {n:'٢', t:'المهام والتدريب', d:'قول «أنا هعملها» على أي مهمة عشان تاخدها. وتاب التدريب فيه الدروس والملفات الأصلية.'},
    {n:'٣', t:'النقاط والكوينز', d:'كل ١٠ نقاط = كوين. النقاط بتيجي من الدروس والمهام اللي بتخلصها.'}
  ];
  var idx=0, wrap=null;
  function paint(){
    var s=STEPS[idx];
    var dots=''; for(var i=0;i<STEPS.length;i++){ dots+='<i class="'+(i===idx?'on':'')+'"></i>'; }
    wrap.innerHTML='<div class="onc">'
      +'<div class="badge">'+s.n+'</div>'
      +'<h3>'+s.t+'</h3><p>'+s.d+'</p>'
      +'<div class="dots">'+dots+'</div>'
      +'<button id="kcOnbNext">'+(idx===STEPS.length-1?'تمام':'التالي')+'</button>'
      +'<button class="ghost" id="kcOnbSkip">تخطي</button></div>';
    document.getElementById('kcOnbNext').onclick=function(){
      if(idx===STEPS.length-1){ close(); } else { idx++; paint(); }
    };
    document.getElementById('kcOnbSkip').onclick=close;
  }
  function open(){
    if(wrap||seen()) return;
    wrap=document.createElement('div'); wrap.id='kcOnb'; document.body.appendChild(wrap); paint();
  }
  function close(){ mark(); if(wrap&&wrap.parentNode){ wrap.parentNode.removeChild(wrap); } wrap=null; }
  var tries=0;
  var iv=setInterval(function(){
    tries++;
    if(tries>90||seen()){ clearInterval(iv); return; }
    var f=document.getElementById('s-feed');
    if(ME && f && f.classList.contains('on')){ clearInterval(iv); migrate(); open(); }
  },700);
  window.kcOnboardOpen=open;
  window.kcOnboardReset=function(){ try{ localStorage.removeItem(KEY()); }catch(e){} };
})();

/* ===== v4.1: theme helpers (referenced by boot + settings, definitions were missing) ===== */
function applyTheme(t){
  try{
    var v = String(t || '');
    if (!v || v === 'default') { document.documentElement.removeAttribute('data-theme'); }
    else { document.documentElement.setAttribute('data-theme', v); }
    try { localStorage.setItem('kc_theme', v); } catch(e){}
  }catch(e){}
}
function ensureThemeUI(){
  try{
    var el = document.getElementById('theme-sel');
    if (el) { el.value = document.documentElement.getAttribute('data-theme') || 'default'; }
  }catch(e){}
}

/* ===== v5: skeletons, retry state, undo snackbar ===== */
function kcSkelPost(){
  return '<div class="card kcsk" style="margin:0 16px 12px">'
    + '<div class="sk-h"><div class="sk-av"></div><div style="flex:1"><div class="sk-l w40"></div><div class="sk-l w25 sm"></div></div></div>'
    + '<div class="sk-l w90"></div><div class="sk-l w75"></div><div class="sk-img"></div>'
    + '</div>';
}
function kcSkeletons(){
  try {
    var f = document.getElementById('feedList');
    if (f && !f.dataset.painted) { f.innerHTML = kcSkelPost()+kcSkelPost()+kcSkelPost(); }
    var t = document.getElementById('taskList');
    if (t) {
      var rows='';
      for (var i=0;i<4;i++) { rows += '<div class="card kcsk" style="margin:0 0 10px"><div class="sk-l w60"></div><div class="sk-l w90"></div><div class="sk-btn"></div></div>'; }
      t.innerHTML = rows;
    }
  } catch(e){}
}
function kcLoadFail(){
  try {
    var f = document.getElementById('feedList');
    if (f) { f.innerHTML = '<div class="card" style="margin:0 16px"><div class="empty">'
      + '<div class="t">مش عارفين نجيب البيانات</div>'
      + '<div class="s">النت فصل أو السيرفر مش بيرد. جرّب تاني.</div>'
      + '<button class="btnretry" onclick="kcRetry()">جرّب تاني</button></div></div>'; }
    var t = document.getElementById('taskList');
    if (t) { t.innerHTML = '<div class="card"><div class="empty"><div class="t">مش عارفين نجيب المهام</div>'
      + '<div class="s">جرّب تاني بعد لحظة.</div><button class="btnretry" onclick="kcRetry()">جرّب تاني</button></div></div>'; }
  } catch(e){}
}
async function kcRetry(){
  kcSkeletons();
  try { await afterAuth(); } catch (e) { console.error(e); kcLoadFail(); }
}
function kcToastUndo(msg, undoFn){
  var el = document.getElementById('kcUndo');
  if (!el) { el = document.createElement('div'); el.id='kcUndo'; document.body.appendChild(el); }
  el.innerHTML = '<span class="m"></span><button type="button">تراجع</button>';
  el.querySelector('.m').textContent = msg;
  el.classList.add('on');
  clearTimeout(el._t);
  el._t = setTimeout(function(){ el.classList.remove('on'); }, 5000);
  el.querySelector('button').onclick = async function(){
    el.classList.remove('on'); clearTimeout(el._t);
    try { await undoFn(); } catch(e){ console.error(e); toast('مش عارف يتراجع'); }
  };
}

/* ===== v6: router (history + back) + gestures ===== */
var KC_TABS = ['s-feed','s-tasks','s-ach','s-profile'];
var kcStack = [], kcBacking = false, kcCur = 's-boot', kcScroll = {};
function kcNavGo(id){
  if (!id || id === kcCur) { return; }
  var from = kcCur;
  var noHist = ['s-boot','s-login','s-setpass','s-signup'];
  if (!kcBacking && from && noHist.indexOf(from) < 0 && noHist.indexOf(id) < 0) {
    kcScroll[from] = window.scrollY || 0;
    kcStack.push(from);
    try { history.pushState({ kc: id }, '', '#' + id); } catch (e) {}
  }
  var back = kcBacking; kcBacking = false;
  kcCur = id;
  kcSlide(id, back ? 1 : -1);
  var y = kcScroll[id] || 0;
  requestAnimationFrame(function(){ window.scrollTo(0, y); });
}
function kcSlide(id, dir){
  var el = document.getElementById(id);
  if (!el) return;
  var w = Math.round(Math.min(window.innerWidth, 430) * 0.18);
  el.style.transform = 'translateX(' + (dir < 0 ? w : -w) + 'px)';
  el.style.opacity = '.7';
  requestAnimationFrame(function(){
    el.classList.add('anim');
    el.style.transform = 'translateX(0)';
    el.style.opacity = '1';
    setTimeout(function(){ el.classList.remove('anim'); el.style.transform = ''; el.style.opacity = ''; }, 250);
  });
}
function kcBack(){
  if (!kcStack.length) {
    if (kcCur !== 's-feed') { kcBacking = true; go('s-feed'); }
    return;
  }
  var to = kcStack.pop();
  var from = kcCur;
  kcBacking = true;
  go(to);
  var fe = document.getElementById(from);
  if (fe) {
    fe.classList.add('anim');
    fe.style.transform = 'translateX(22%)';
    fe.style.opacity = '.55';
    setTimeout(function(){ fe.classList.remove('anim'); fe.style.transform = ''; fe.style.opacity = ''; }, 250);
  }
  try { if (history.state && history.state.kc) history.replaceState({ kc: to }, '', '#' + to); } catch (e) {}
}
window.kcBack = kcBack;
window.addEventListener('popstate', function(){ if (kcStack.length) kcBack(); });

(function(){
  var g = { on:false, x0:0, y0:0, dx:0, locked:null, el:null, t0:0 };
  function cur(){ return kcCur; }
  function innerScroll(e){
    var n = e.target;
    while (n && n !== document.body) {
      var st = getComputedStyle(n);
      if (/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight + 2) return n;
      n = n.parentElement;
    }
    return null;
  }
  function start(e){
    if (e.touches && e.touches.length > 1) return;
    var t = e.touches ? e.touches[0] : e;
    var sc = document.querySelector('.screen.on');
    if (!sc) return;
    g.on = true; g.locked = null; g.dx = 0;
    g.x0 = t.clientX; g.y0 = t.clientY; g.t0 = Date.now(); g.el = sc;
    g.scroller = innerScroll(e);
  }
  function move(e){
    if (!g.on) return;
    var t = e.touches ? e.touches[0] : e;
    var dx = t.clientX - g.x0, dy = t.clientY - g.y0;
    if (!g.locked) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { g.locked = Math.abs(dx) > Math.abs(dy) * 1.25 ? 'x' : 'y'; }
      else return;
    }
    if (g.locked !== 'x') return;
    if (g.scroller && g.scroller.scrollTop > 2 && dx > 0) { g.locked = 'y'; return; }
    g.dx = dx;
    if (g.el) { g.el.style.transition = 'none'; g.el.style.transform = 'translateX(' + (dx * 0.35) + 'px)'; }
    if (e.cancelable && Math.abs(dx) > 12) e.preventDefault();
  }
  function end(){
    if (!g.on) return;
    g.on = false;
    var dx = g.dx, dt = Date.now() - g.t0, v = Math.abs(dx) / Math.max(dt, 1);
    if (g.el) { g.el.style.transition = 'transform 200ms cubic-bezier(.22,.61,.36,1)'; g.el.style.transform = ''; }
    if (g.locked !== 'x') return;
    var enough = Math.abs(dx) > 70 || v > 0.45;
    if (!enough) return;
    var idx = KC_TABS.indexOf(cur());
    var dir = dx > 0 ? 1 : -1;
    if (idx >= 0) {
      var target = KC_TABS[idx - dir];
      if (target) { go(target); return; }
      if (dir > 0 && kcStack.length) { kcBack(); }
      return;
    }
    if (dx > 0 && kcStack.length) { kcBack(); }
  }
  document.addEventListener('touchstart', start, { passive: true });
  document.addEventListener('touchmove', move, { passive: false });
  document.addEventListener('touchend', end, { passive: true });
  document.addEventListener('touchcancel', end, { passive: true });
})();

/* ===== v9.1: stories (publish + viewer) ===== */
(function(){
  var DAY = 86400000;
  function P(){ try { return POSTS || []; } catch(e){ return []; } }
  function mineStories(uid){
    return P().filter(function(p){ return p.author === uid && isStory(p) && (Date.now() - new Date(p.created_at).getTime()) < DAY; })
      .sort(function(a,b){ return new Date(a.created_at) - new Date(b.created_at); });
  }
  function clean(t){ return String(t||'').replace(STORY_MARK,''); }
  function say(t){ try { toast(t); } catch(e){} }
  var XSVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var CAM = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D71920" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.2"/><path d="M8.5 6l1.2-2h4.6L15.5 6"/></svg>';
  var PEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C99400" stroke-width="1.9" stroke-linecap="round"><path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20z"/></svg>';

  function downscale(file, max, cb){
    var img=new Image(), url=URL.createObjectURL(file);
    img.onload=function(){
      var w=img.width,h=img.height,s=Math.min(1,max/Math.max(w,h));
      var c=document.createElement('canvas'); c.width=Math.round(w*s); c.height=Math.round(h*s);
      var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);
      c.toBlob(function(b){ cb(b||null); },'image/jpeg',0.88);
    };
    img.onerror=function(){ URL.revokeObjectURL(url); cb(null); };
    img.src=url;
  }

  window.addStory = function(){
    var o=document.getElementById('ovl');
    o.innerHTML = '<div style="position:absolute;inset:0" onclick="closeOvl()"></div>'
      + '<div style="position:relative;width:100%;background:var(--bg,#F7F5F2);border-radius:22px 22px 0 0;padding:14px 0 18px">'
      + '<div class="shhd">أضف للستوري</div>'
      + '<div class="shsub">الستوري بتظهر للفريق ٢٤ ساعة وبعدها بتختفي لوحدها</div>'
      + '<label class="msgrow" for="storyFile" style="cursor:pointer">' + CAM + '<span style="margin-inline-start:9px">صورة من الموبايل</span></label>'
      + '<input id="storyFile" type="file" accept="image/*" style="display:none">'
      + '<div class="msgrow" onclick="storyText()">' + PEN + '<span style="margin-inline-start:9px">نص سريع</span></div>'
      + '</div>';
    o.classList.add('on');
    var inp=document.getElementById('storyFile');
    if(inp) inp.addEventListener('change', function(e){ publishPhoto(e.target.files && e.target.files[0]); });
  };

  async function publishPhoto(file){
    if(!file) return;
    closeOvl();
    say('بنرفع الستوري…');
    downscale(file, 1280, async function(blob){
      if(!blob){ say('الصورة مش واضحة — جرّب تانية'); return; }
      try{
        var name='kc-story-'+Date.now()+'-'+Math.floor(Math.random()*9999)+'.jpg';
        var up=await sb.storage.from(BUCKET).upload(name, blob, { contentType:'image/jpeg', upsert:true });
        if(up.error) throw up.error;
        var url=sb.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
        var ins=await sb.from('kc_posts').insert({ author: ME.id, body: STORY_MARK, kind:'post', media: url });
        if(ins.error) throw ins.error;
        await refreshPosts();
        say('الستوري اتنشرت');
        window.openStory(ME.id);
      }catch(e){ console.error('story', e); say('مش عارفين ننشر الستوري — جرّب تاني'); }
    });
  }

  window.storyText = async function(){
    var t = prompt('اكتب الستوري بتاعتك');
    if(t===null) return;
    t = String(t).trim();
    if(!t) return;
    closeOvl();
    var ins = await sb.from('kc_posts').insert({ author: ME.id, body: STORY_MARK + t, kind:'post' });
    if(ins.error){ say('مش عارفين ننشر الستوري — جرّب تاني'); return; }
    await refreshPosts();
    say('الستوري اتنشرت');
    window.openStory(ME.id);
  };

  var T=null, IDX=0, LIST=[], UID=null;
  function stopTimer(){ if(T){ clearTimeout(T); T=null; } }
  function kill(){ stopTimer(); var v=document.getElementById('kcstory'); if(v) v.remove(); }
  window.openStory = function(uid){
    LIST = mineStories(uid); UID = uid; IDX = 0;
    if(!LIST.length){ say('مفيش ستوري هنا'); return; }
    draw();
  };
  function draw(){
    var p = LIST[IDX]; if(!p) return kill();
    var av = (typeof PROFS!=='undefined' && PROFS[UID]) ? PROFS[UID] : (ME || {});
    var old = document.getElementById('kcstory'); if(old) old.remove();
    var bars = LIST.map(function(_,i){ return '<i style="flex:1;height:3px;border-radius:2px;background:rgba(255,255,255,'+(i<=IDX?'.95':'.32')+')"></i>'; }).join('');
    var txt = clean(p.body);
    var m = kcMediaList(p.media);
    var media = m.length ? '<img src="'+esc(m[0])+'" style="max-width:100%;max-height:72vh;border-radius:18px;object-fit:contain">' : '';
    var el=document.createElement('div');
    el.id='kcstory';
    el.style.cssText='position:fixed;inset:0;z-index:220;background:#0B0B0C;display:flex;flex-direction:column;padding:12px 14px 18px';
    el.innerHTML = '<div style="display:flex;gap:4px;margin-bottom:10px">'+bars+'</div>'
      + '<div style="display:flex;align-items:center;gap:9px;margin-bottom:8px">'
      + '<div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(150deg,#D71920,#E8A600);color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800">'+esc(initials(av.name||'عضو'))+'</div>'
      + '<div style="flex:1;color:#fff;font-size:12.5px;font-weight:800">'+esc(av.name||'عضو')+'<div style="font-size:10px;color:#B9B4AE;font-weight:600">'+ago(p.created_at)+'</div></div>'
      + '<div id="kcstoryX" style="padding:4px 6px;cursor:pointer">'+XSVG+'</div></div>'
      + '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center">'
      + media + (txt ? '<div style="color:#fff;font-size:15px;font-weight:700;line-height:1.8;max-width:86%">'+esc(txt)+'</div>' : '') + '</div>'
      + '<div style="color:#8F8A85;font-size:10.5px;text-align:center">اضغط يمين أو شمال للتنقل</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e){
      if(e.target && e.target.closest && e.target.closest('#kcstoryX')){ kill(); return; }
      var x = e.clientX, w = window.innerWidth;
      if(x < w*0.35) prev(); else next();
    });
    T = setTimeout(next, 5000);
  }
  function next(){ stopTimer(); if(IDX+1>=LIST.length) return kill(); IDX++; draw(); }
  function prev(){ stopTimer(); if(IDX>0) IDX--; draw(); }
})();

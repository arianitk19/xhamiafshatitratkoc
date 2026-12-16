/* prayer-studio.js — Kohët e namazit (v3.6)
 *  - Shiriti "Tani": namazi aktiv, sa mbetet (me sekonda) dhe progresi i hapësirës kohore.
 *    Sabahu mbaron me lindjen e diellit; nga lindja deri te dreka: "Paradite".
 *  - Lista e hapësirave: "11:37 – 13:57", "pas 1 orë 37 min" / "para 5 orë",
 *    ndryshimi nga dita e djeshme (+1 min).
 *  - Të dhënat e natës: gjatësia e ditës/natës, gjysma e natës, e treta e fundit e natës.
 *  - Shiriti i ditës (timeline) në faqen kryesore.
 * Modul i pavarur: XR_Studio. */
(function(global){
'use strict';
const $=function(s,r){return(r||document).querySelector(s)};
function U(){return global.XR_UI}
function P(){return global.XR_Prayer}
function pad(n){return String(n).padStart(2,'0')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function mins(t){if(!t||!/^\d{1,2}:\d{2}/.test(t))return null;const a=t.split(':');return(+a[0])*60+(+a[1])}
function hm(m){m=((Math.round(m)%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)}
function dur(m){m=Math.max(0,Math.round(m));const h=Math.floor(m/60),r=m%60;return h?(h+' orë'+(r?' '+r+' min':'')):(r+' min')}
function durShort(m){m=Math.max(0,Math.round(m));const h=Math.floor(m/60),r=m%60;return h?(h+'h '+pad(r)+'m'):(r+' min')}
const WD=['e Diel','e Hënë','e Martë','e Mërkurë','e Enjte','e Premte','e Shtunë'];
const MO=['Janar','Shkurt','Mars','Prill','Maj','Qershor','Korrik','Gusht','Shtator','Tetor','Nëntor','Dhjetor'];

/* Hapësirat kohore: nga hyrja e një kohe deri te tjetra */
const SEG=[
  {k:'Fajr',to:'Sunrise'},
  {k:'Sunrise',to:'Dhuhr',muted:true},
  {k:'Dhuhr',to:'Asr'},
  {k:'Asr',to:'Maghrib'},
  {k:'Maghrib',to:'Isha'},
  {k:'Isha',to:'FajrNext'}
];
const S={rec:null,date:null,isToday:true,next:null,prev:null,timer:null,last:''};

function windows(rec,nextRec){
  const t={};P().ORDER.forEach(function(k){t[k]=mins(rec.times[k])});
  const fn=nextRec?mins(nextRec.times.Fajr):null;
  t.FajrNext=fn!=null?fn+1440:(t.Fajr!=null?t.Fajr+1440:null);
  return SEG.map(function(s){
    const a=t[s.k],b=t[s.to];
    return{k:s.k,a:a,b:b,len:(a!=null&&b!=null)?b-a:null,muted:!!s.muted};
  });
}
function nightInfo(rec,nextRec){
  const sr=mins(rec.times.Sunrise),mg=mins(rec.times.Maghrib);
  const fn=nextRec?mins(nextRec.times.Fajr):mins(rec.times.Fajr);
  if(sr==null||mg==null||fn==null)return null;
  const night=(fn+1440)-mg;
  return{day:mg-sr,night:night,mid:mg+night/2,last:mg+night*2/3};
}

/* ===================== LISTA E HAPËSIRAVE ===================== */
function rel(m){
  if(m<1)return 'tani';
  return 'pas '+dur(m);
}
function ago(m){return m<1?'sapo':'para '+dur(m)}
function rowsHTML(rec,nextRec,prevRec,isToday){
  const W=windows(rec,nextRec);
  const now=new Date();const nm=now.getHours()*60+now.getMinutes()+now.getSeconds()/60;
  const st=U().state;const L=P().PRAYER_LABELS;
  return W.map(function(w){
    const k=w.k;const t=rec.times[k]||'--:--';
    let cls='',prog=0,meta='';
    let nmAdj=nm;
    // pas mesnatës Jacia e djeshme është ende aktive
    let wb=w.b;
    // pas mesnatës: Jacia e mbrëmjes së kaluar zgjat deri te sabahu i SOTËM
    if(isToday&&k==='Isha'&&w.a!=null&&nm<mins(rec.times.Fajr)){nmAdj=nm+1440;wb=mins(rec.times.Fajr)+1440}
    if(isToday&&w.a!=null&&wb!=null){
      if(nmAdj>=w.a&&nmAdj<wb){cls='is-current';prog=(nmAdj-w.a)/(wb-w.a);meta='mbetet '+dur(Math.floor(wb-nmAdj))}
      else if(nm<w.a){cls=st.nextPrayerKey===k?'is-next':'is-future';meta=rel(w.a-nm)}
      else{cls='is-past';meta=ago(nm-w.a)}
    }
    const range=(w.a!=null&&w.b!=null)?(hm(w.a)+' – '+hm(w.b)):'';
    // ndryshimi nga dje
    let delta='';
    if(prevRec&&prevRec.times&&prevRec.times[k]){
      const d=mins(t)-mins(prevRec.times[k]);
      if(d)delta='<span class="ps-delta '+(d>0?'is-up':'is-down')+'" title="Krahasuar me ditën e djeshme">'+(d>0?'+':'−')+Math.abs(d)+' min</span>';
    }
    const sub=k==='Sunrise'?'Nuk falet namaz':(k==='Fajr'&&rec.times.Imsak?'Imsaku '+rec.times.Imsak:'');
    return '<div class="ps-row '+cls+(w.muted?' is-muted':'')+'" data-k="'+k+'" style="--p:'+(prog*100).toFixed(2)+'%">'+
      '<span class="ps-dot" aria-hidden="true"></span>'+
      '<div class="ps-main">'+
        '<div class="ps-line1"><b class="ps-name">'+L[k]+'</b></div>'+
        '<div class="ps-line2"><span class="ps-range">'+range+'</span>'+(sub?'<span class="ps-sub">'+sub+'</span>':'')+'</div>'+
      '</div>'+
      '<div class="ps-right"><span class="ps-time tabular-nums">'+t+'</span><span class="ps-meta">'+(meta?meta:'')+(delta?(meta?' · ':'')+delta:'')+'</span></div>'+
      (cls==='is-current'?'<span class="ps-bar" aria-hidden="true"><i></i></span>':'')+
    '</div>';
  }).join('');
}

/* ===================== SHIRITI "TANI" ===================== */
function dayStrip(rec,nextRec,date){
  const host=$('#nowStrip');if(!host)return;
  const n=nightInfo(rec,nextRec);
  host.setAttribute('data-mode','day');
  host.innerHTML='<div class="ns-l"><span class="ns-kicker">'+WD[date.getDay()]+'</span><b class="ns-name">'+date.getDate()+' '+MO[date.getMonth()]+'</b></div>'+
    '<div class="ns-r"><span class="ns-kicker">Gjatësia e ditës</span><b class="ns-cd tabular-nums">'+(n?durShort(n.day):'—')+'</b></div>';
}
function liveStrip(){
  const st=U().state;const host=$('#nowStrip');if(!host||!S.isToday||!st.today||!st.nextPrayerDate)return;
  const L=P().PRAYER_LABELS;
  const cur=st.currentPrayerKey;const nx=st.nextPrayerKey;let nd=st.nextPrayerDate;
  const now=Date.now();
  const sr=P().parseTimeToDate(new Date(),st.today.times.Sunrise);
  const dh=P().parseTimeToDate(new Date(),st.today.times.Dhuhr);
  let name=cur?L[cur]:'—',sub,start=st.currentPrayerDate?st.currentPrayerDate.getTime():null;
  if(cur==='Fajr'&&sr&&now<sr.getTime()){nd=sr;sub='Sabahu mbaron me lindjen · '+st.today.times.Sunrise}
  else if(sr&&dh&&now>=sr.getTime()&&now<dh.getTime()){name='Paradite';start=sr.getTime();sub='deri '+L.Dhuhr+' · '+st.today.times.Dhuhr}
  else sub='deri '+(nx?L[nx]:'')+' · '+pad(nd.getHours())+':'+pad(nd.getMinutes());
  const rem=nd.getTime()-now;
  const prog=start?Math.max(0,Math.min(1,(now-start)/(nd.getTime()-start))):0;
  if(host.getAttribute('data-mode')!=='live'){
    host.setAttribute('data-mode','live');
    host.innerHTML='<div class="ns-l"><span class="ns-kicker">Tani</span><b class="ns-name"></b></div>'+
      '<div class="ns-r"><span class="ns-kicker">Mbetet</span><b class="ns-cd tabular-nums"></b></div>'+
      '<p class="ns-sub"></p><span class="ns-bar" aria-hidden="true"><i></i></span>';
  }
  host.querySelector('.ns-name').textContent=name;
  host.querySelector('.ns-cd').textContent=P().formatCountdown(rem);
  host.querySelector('.ns-sub').textContent=sub;
  host.querySelector('.ns-bar i').style.width=(prog*100).toFixed(2)+'%';
}

/* ===================== TË DHËNAT E NATËS ===================== */
function insightsHTML(rec,nextRec){
  const n=nightInfo(rec,nextRec);if(!n)return'';
  const item=function(lbl,val,hint){return '<div class="ins-item"'+(hint?' title="'+esc(hint)+'"':'')+'><span>'+lbl+'</span><b class="tabular-nums">'+val+'</b></div>'};
  return item('Gjatësia e ditës',durShort(n.day),'Nga lindja deri te akshami')+
    item('Gjatësia e natës',durShort(n.night),'Nga akshami deri te sabahu i nesërm')+
    item('Gjysma e natës',hm(n.mid),'Mesi i kohës mes akshamit dhe sabahut')+
    item('E treta e fundit',hm(n.last),'Fillimi i të tretës së fundit të natës, koha e tehexhudit');
}

/* ===================== SHIRITI I DITËS (Kreu) ===================== */
function timelineHTML(rec,nextRec){
  const W=windows(rec,nextRec);
  const now=new Date();const nm=now.getHours()*60+now.getMinutes();
  // nga ora 04:00 deri 23:59 për lexueshmëri
  const T0=Math.max(0,Math.min(mins(rec.times.Fajr)||300,300)-30),T1=1440;
  const x=function(m){return Math.max(0,Math.min(100,(m-T0)/(T1-T0)*100))};
  let segs='';
  W.forEach(function(w){
    if(w.a==null||w.b==null)return;
    const a=x(w.a),b=x(Math.min(w.b,T1));
    segs+='<i class="tl-seg'+(w.muted?' is-muted':'')+'" style="left:'+a.toFixed(2)+'%;width:'+Math.max(.6,b-a-.5).toFixed(2)+'%"></i>';
  });
  const nx=x(nm);
  return '<div class="tl-track">'+segs+'<b class="tl-now" style="left:'+nx.toFixed(2)+'%"></b></div>'+
    '<div class="tl-labels"><span style="left:0">'+pad(Math.floor(T0/60))+':'+pad(T0%60)+'</span><span style="left:'+x(720).toFixed(2)+'%;transform:translateX(-50%)">12:00</span><span style="right:0">24:00</span></div>';
}

/* ===================== RENDER ===================== */
async function load(date){
  const d=new Date(date);d.setHours(0,0,0,0);
  const n=new Date(d);n.setDate(d.getDate()+1);
  const p=new Date(d);p.setDate(d.getDate()-1);
  const r=await Promise.all([
    P().getForDate(n,{silent:true}).catch(function(){return null}),
    P().getForDate(p,{silent:true}).catch(function(){return null})
  ]);
  return{next:r[0],prev:r[1]};
}
async function render(){
  const st=U()&&U().state;if(!st)return;
  const rec=st.viewRec||st.today;if(!rec)return;
  const date=st.viewDate?new Date(st.viewDate):new Date();
  const isToday=!st.viewRec;
  S.rec=rec;S.isToday=isToday;S.date=date;
  const key=rec.date+'|'+isToday;
  if(S.last!==key){
    S.last=key;
    const x=await load(date);S.next=x.next;S.prev=x.prev;
  }
  if(isToday){const ns=$('#nowStrip');if(ns&&ns.getAttribute('data-mode')!=='live')ns.removeAttribute('data-mode');liveStrip()}
  else dayStrip(rec,S.next,date);
  const list=$('#prayerList');if(list)list.innerHTML=rowsHTML(rec,S.next,S.prev,isToday);
  const ins=$('#dayInsights');if(ins)ins.innerHTML=insightsHTML(rec,S.next);
  const studio=$('#prayerStudio');if(studio)studio.classList.toggle('is-other-day',!isToday);
}
async function renderTimeline(){
  const st=U()&&U().state;if(!st||!st.today)return;
  const host=$('#dayTimeline');if(!host)return;
  if(!S.todayNext||S.todayNextFor!==st.today.date){
    const n=new Date();n.setHours(0,0,0,0);n.setDate(n.getDate()+1);
    try{S.todayNext=await P().getForDate(n,{silent:true})}catch(e){S.todayNext=null}
    S.todayNextFor=st.today.date;
  }
  host.innerHTML=timelineHTML(st.today,S.todayNext);
}
function boot(){
  document.addEventListener('prayer:day-shown',function(){render()});
  document.addEventListener('prayer:refreshed',function(){S.last='';render();renderTimeline()});
  document.addEventListener('tab:changed',function(e){if(e.detail.tab==='namazi')render();if(e.detail.tab==='xhamia')renderTimeline()});
  // çdo sekondë: qendra; çdo 30 sekonda: unaza dhe lista
  let n=0;
  S.timer=setInterval(function(){
    const st=U()&&U().state;if(!st)return;
    if(st.activeTab==='namazi'&&S.isToday&&document.visibilityState==='visible'){
      liveStrip();
      if(++n%30===0)render();
    }
    if(st.activeTab==='xhamia'&&n%30===0)renderTimeline();
  },1000);
  const tryFirst=function(){const st=U()&&U().state;if(st&&st.today){render();renderTimeline()}else setTimeout(tryFirst,300)};
  tryFirst();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0)});else setTimeout(boot,0);
global.XR_Studio={render:render,renderTimeline:renderTimeline,windows:windows,nightInfo:nightInfo};
})(window);

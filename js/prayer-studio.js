/* prayer-studio.js — Studio e kohëve të namazit (v3.5)
 *  - Unaza 24-orëshe (si "Solar" i Apple Watch): çdo namaz ka hapësirën e vet kohore me ngjyrë,
 *    dielli/hëna tregon kohën e tanishme, në qendër namazi aktiv dhe sa mbetet.
 *  - Lista e hapësirave: "11:37 – 13:57", progresi i namazit aktual, "pas 1 orë", "kaloi",
 *    ndryshimi nga dita e djeshme (+1 min).
 *  - Të dhëna të natës: gjatësia e ditës/natës, gjysma e natës, e treta e fundit e natës.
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
  {k:'Fajr',to:'Sunrise',c1:'#6F7FC0',c2:'#E2A878'},
  {k:'Sunrise',to:'Dhuhr',c1:'#5b6175',c2:'#5b6175',muted:true},
  {k:'Dhuhr',to:'Asr',c1:'#F1D58E',c2:'#E6C277'},
  {k:'Asr',to:'Maghrib',c1:'#E3A867',c2:'#D3814E'},
  {k:'Maghrib',to:'Isha',c1:'#C06C74',c2:'#8C5A9E'},
  {k:'Isha',to:'FajrNext',c1:'#4E5BA8',c2:'#33407F'}
];
const COLOR={Fajr:'#8C9BD6',Sunrise:'#7d8396',Dhuhr:'#EBCB80',Asr:'#E19A5E',Maghrib:'#C46F7E',Isha:'#6D79C6'};
const S={rec:null,date:null,isToday:true,next:null,prev:null,timer:null,last:''};

function windows(rec,nextRec){
  const t={};P().ORDER.forEach(function(k){t[k]=mins(rec.times[k])});
  const fn=nextRec?mins(nextRec.times.Fajr):null;
  t.FajrNext=fn!=null?fn+1440:(t.Fajr!=null?t.Fajr+1440:null);
  return SEG.map(function(s){
    const a=t[s.k],b=t[s.to];
    return{k:s.k,a:a,b:b,len:(a!=null&&b!=null)?b-a:null,c1:s.c1,c2:s.c2,muted:!!s.muted};
  });
}
function nightInfo(rec,nextRec){
  const sr=mins(rec.times.Sunrise),mg=mins(rec.times.Maghrib);
  const fn=nextRec?mins(nextRec.times.Fajr):mins(rec.times.Fajr);
  if(sr==null||mg==null||fn==null)return null;
  const night=(fn+1440)-mg;
  return{day:mg-sr,night:night,mid:mg+night/2,last:mg+night*2/3};
}

/* ===================== UNAZA 24-ORËSHE ===================== */
const C=180,R=146,RW=20; // qendra, rrezja, trashësia
function ang(m){return((m/1440)*360+180)%360} // mesnata poshtë, mesdita lart
function pt(m,r){const a=(ang(m)-90)*Math.PI/180;return{x:C+r*Math.cos(a),y:C+r*Math.sin(a)}}
function arcPath(m1,m2,r){
  const span=m2-m1;if(span<=0)return'';
  const p1=pt(m1,r),p2=pt(m2,r);const large=span>720?1:0;
  return 'M'+p1.x.toFixed(2)+' '+p1.y.toFixed(2)+' A'+r+' '+r+' 0 '+large+' 1 '+p2.x.toFixed(2)+' '+p2.y.toFixed(2);
}
function dialSVG(rec,nextRec,isToday){
  const W=windows(rec,nextRec);
  const now=new Date();const nm=now.getHours()*60+now.getMinutes()+now.getSeconds()/60;
  let defs='',segs='',ticks='',hours='';
  // shenjat e orëve
  for(let h=0;h<24;h++){
    const m=h*60;const major=h%6===0;
    const a=pt(m,R+RW/2+5),b=pt(m,R+RW/2+(major?12:8));
    ticks+='<line x1="'+a.x.toFixed(1)+'" y1="'+a.y.toFixed(1)+'" x2="'+b.x.toFixed(1)+'" y2="'+b.y.toFixed(1)+'" class="dd-tick'+(major?' is-major':'')+'"/>';
    if(major){const q=pt(m,R-RW/2-15);hours+='<text x="'+q.x.toFixed(1)+'" y="'+(q.y+4).toFixed(1)+'" class="dd-hour">'+pad(h)+'</text>'}
  }
  W.forEach(function(w,i){
    if(w.a==null||w.b==null)return;
    const gap=w.len>40?2.2:1.2;
    const id='ddg'+i;
    const p1=pt(w.a,R),p2=pt(w.b,R);
    defs+='<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+p1.x.toFixed(1)+'" y1="'+p1.y.toFixed(1)+'" x2="'+p2.x.toFixed(1)+'" y2="'+p2.y.toFixed(1)+'"><stop offset="0" stop-color="'+w.c1+'"/><stop offset="1" stop-color="'+w.c2+'"/></linearGradient>';
    const a=w.a+gap,b=w.b-gap;
    if(b>1440){ // Jacia kalon mesnatën
      segs+='<path d="'+arcPath(a,1440,R)+'" stroke="url(#'+id+')" class="dd-seg'+(w.muted?' is-muted':'')+'" data-k="'+w.k+'"/>';
      segs+='<path d="'+arcPath(0,b-1440,R)+'" stroke="'+w.c2+'" class="dd-seg'+(w.muted?' is-muted':'')+'" data-k="'+w.k+'"/>';
    }else segs+='<path d="'+arcPath(a,b,R)+'" stroke="url(#'+id+')" class="dd-seg'+(w.muted?' is-muted':'')+'" data-k="'+w.k+'"/>';
    // shenja e hyrjes
    const s1=pt(w.a,R-RW/2-1),s2=pt(w.a,R+RW/2+1);
    segs+='<line x1="'+s1.x.toFixed(1)+'" y1="'+s1.y.toFixed(1)+'" x2="'+s2.x.toFixed(1)+'" y2="'+s2.y.toFixed(1)+'" class="dd-start"/>';
  });
  // horizonti: lindja – perëndimi
  const sr=mins(rec.times.Sunrise),mg=mins(rec.times.Maghrib);
  let horizon='';
  if(sr!=null&&mg!=null){
    const h1=pt(sr,R-RW/2-30),h2=pt(mg,R-RW/2-30);
    horizon='<path d="'+arcPath(sr,mg,R-RW/2-30)+'" class="dd-daylight"/>'+
      '<circle cx="'+h1.x.toFixed(1)+'" cy="'+h1.y.toFixed(1)+'" r="2.4" class="dd-hz"/><circle cx="'+h2.x.toFixed(1)+'" cy="'+h2.y.toFixed(1)+'" r="2.4" class="dd-hz"/>';
  }
  // akrepi i kohës
  let hand='';
  if(isToday){
    const isDay=sr!=null&&mg!=null&&nm>=sr&&nm<mg;
    const p=pt(nm,R);const pi=pt(nm,R-RW/2-22);
    hand='<line x1="'+pi.x.toFixed(1)+'" y1="'+pi.y.toFixed(1)+'" x2="'+p.x.toFixed(1)+'" y2="'+p.y.toFixed(1)+'" class="dd-hand"/>'+
      '<circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="17" class="dd-glow '+(isDay?'is-sun':'is-moon')+'"/>'+
      '<circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="9" class="dd-now '+(isDay?'is-sun':'is-moon')+'"/>';
  }
  return '<svg viewBox="0 0 360 360" class="dd-svg" role="img" aria-label="Unaza e kohëve të namazit për 24 orë">'+
    '<defs>'+defs+'<radialGradient id="ddCore" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="rgba(255,255,255,.07)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient></defs>'+
    '<circle cx="'+C+'" cy="'+C+'" r="'+(R-RW/2-6)+'" class="dd-core"/>'+
    '<circle cx="'+C+'" cy="'+C+'" r="'+R+'" class="dd-track"/>'+
    ticks+hours+horizon+segs+hand+
  '</svg>';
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
  const ikPrefs=(st.prefs&&st.prefs.ikamet)||{};
  return W.map(function(w){
    const k=w.k;const t=rec.times[k]||'--:--';
    let status='',cls='',prog=0,meta='';
    let nmAdj=nm;
    // pas mesnatës Jacia e djeshme është ende aktive
    let wb=w.b;
    // pas mesnatës: Jacia e mbrëmjes së kaluar zgjat deri te sabahu i SOTËM
    if(isToday&&k==='Isha'&&w.a!=null&&nm<mins(rec.times.Fajr)){nmAdj=nm+1440;wb=mins(rec.times.Fajr)+1440}
    if(isToday&&w.a!=null&&wb!=null){
      if(nmAdj>=w.a&&nmAdj<wb){cls='is-current';prog=(nmAdj-w.a)/(wb-w.a);status='<span class="ps-chip is-now">Tani</span>';meta='mbetet '+dur(Math.floor(wb-nmAdj))}
      else if(nm<w.a){cls=st.nextPrayerKey===k?'is-next':'is-future';meta=rel(w.a-nm);if(cls==='is-next')status='<span class="ps-chip">Në radhë</span>'}
      else{cls='is-past';meta=ago(nm-w.a)}
    }
    const range=(w.a!=null&&w.b!=null)?(hm(w.a)+' – '+hm(w.b)):'';
    // ndryshimi nga dje
    let delta='';
    if(prevRec&&prevRec.times&&prevRec.times[k]){
      const d=mins(t)-mins(prevRec.times[k]);
      if(d)delta='<span class="ps-delta '+(d>0?'is-up':'is-down')+'" title="Krahasuar me ditën e djeshme">'+(d>0?'+':'−')+Math.abs(d)+' min</span>';
    }
    let ik='';
    if(k!=='Sunrise'&&ikPrefs[k]){const v=mins(t);if(v!=null)ik='<span class="ps-ik">Ikameti '+hm(v+(+ikPrefs[k]))+'</span>'}
    const sub=k==='Sunrise'?'Nuk falet namaz':(k==='Fajr'&&rec.times.Imsak?'Imsaku '+rec.times.Imsak:'');
    return '<div class="ps-row '+cls+(w.muted?' is-muted':'')+'" data-k="'+k+'" style="--c:'+COLOR[k]+';--p:'+(prog*100).toFixed(2)+'%">'+
      '<span class="ps-dot" aria-hidden="true"></span>'+
      '<div class="ps-main">'+
        '<div class="ps-line1"><b class="ps-name">'+L[k]+'</b>'+status+'</div>'+
        '<div class="ps-line2"><span class="ps-range">'+range+'</span>'+(sub?'<span class="ps-sub">'+sub+'</span>':'')+ik+'</div>'+
      '</div>'+
      '<div class="ps-right"><span class="ps-time tabular-nums">'+t+'</span><span class="ps-meta">'+(meta?meta:'')+(delta?(meta?' · ':'')+delta:'')+'</span></div>'+
      (cls==='is-current'?'<span class="ps-bar" aria-hidden="true"><i></i></span>':'')+
    '</div>';
  }).join('');
}

/* ===================== QENDRA E UNAZËS ===================== */
function centerHTML(rec,nextRec,isToday,date){
  if(!isToday){
    const n=nightInfo(rec,nextRec);
    return '<span class="dc-kicker">'+WD[date.getDay()]+'</span>'+
      '<b class="dc-name">'+date.getDate()+' '+MO[date.getMonth()]+'</b>'+
      '<span class="dc-sub">'+(n?'Dita '+durShort(n.day):'')+'</span>';
  }
  return '';
}
function liveCenter(){
  const st=U().state;const host=$('#dialCenter');if(!host||!S.isToday||!st.today||!st.nextPrayerDate)return;
  const L=P().PRAYER_LABELS;
  const cur=st.currentPrayerKey;let nx=st.nextPrayerKey;let nd=st.nextPrayerDate;
  let sub;
  // Koha e sabahut mbaron me lindjen e diellit: numëro deri atëherë
  const sr=P().parseTimeToDate(new Date(),st.today.times.Sunrise);
  if(cur==='Fajr'&&sr&&Date.now()<sr.getTime()){nd=sr;sub='mbaron sabahu · Lindja '+st.today.times.Sunrise}
  else sub='deri '+(nx?L[nx]:'')+' · '+pad(nd.getHours())+':'+pad(nd.getMinutes());
  const rem=nd.getTime()-Date.now();
  // Nga lindja deri te dreka nuk ka namaz farz: "Paradite"
  const dh=P().parseTimeToDate(new Date(),st.today.times.Dhuhr);
  const forenoon=sr&&dh&&Date.now()>=sr.getTime()&&Date.now()<dh.getTime();
  const kick=forenoon?'Tani · Paradite':(cur?'Tani · '+L[cur]:'Koha e tanishme');
  if(host.getAttribute('data-mode')!=='live'){
    host.setAttribute('data-mode','live');
    host.innerHTML='<span class="dc-kicker"></span><b class="dc-cd tabular-nums"></b><span class="dc-sub"></span>';
  }
  host.querySelector('.dc-kicker').textContent=kick;
  host.querySelector('.dc-cd').textContent=P().formatCountdown(rem);
  host.querySelector('.dc-sub').textContent=sub;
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
    segs+='<i class="tl-seg'+(w.muted?' is-muted':'')+'" style="left:'+a.toFixed(2)+'%;width:'+Math.max(.6,b-a-.5).toFixed(2)+'%;--c1:'+w.c1+';--c2:'+w.c2+'"></i>';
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
  const svgHost=$('#dayDialSvg');if(svgHost)svgHost.innerHTML=dialSVG(rec,S.next,isToday);
  const center=$('#dialCenter');
  if(center){
    if(isToday){center.removeAttribute('data-mode');liveCenter()}
    else{center.setAttribute('data-mode','day');center.innerHTML=centerHTML(rec,S.next,false,date)}
  }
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
      liveCenter();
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

/* prayer-plus.js — Shtesat e faqes "Namazi":
 *  - Harku i diellit (rruga e diellit nga lindja në perëndim, me kohët e namazit)
 *  - Kalendari mujor i namazit (me printim / PDF)
 *  - Ndarja e kohëve të ditës (WhatsApp, Viber, etj.)
 * Modul i pavarur: XR_PrayerPlus. */
(function(global){
'use strict';
const $=function(s,r){return(r||document).querySelector(s)};
function pad(n){return String(n).padStart(2,'0')}
const MO=['Janar','Shkurt','Mars','Prill','Maj','Qershor','Korrik','Gusht','Shtator','Tetor','Nëntor','Dhjetor'];
const WD=['e Diel','e Hënë','e Martë','e Mërkurë','e Enjte','e Premte','e Shtunë'];
const WDS=['Die','Hën','Mar','Mër','Enj','Pre','Sht'];
const PP={month:null,year:null,arcRec:null};
function U(){return global.XR_UI}
function P(){return global.XR_Prayer}
function toast(m,k,d){try{U().toast(m,k,d)}catch(e){}}

/* ================= HARKU I DIELLIT ================= */
function minOf(rec,k){return P().hhmmToMin(rec&&rec.times&&rec.times[k])}
function renderArc(rec,isToday){
  const host=$('#sunArc');if(!host||!rec)return;
  PP.arcRec=rec;PP.arcToday=isToday;
  const sr=minOf(rec,'Sunrise'),mg=minOf(rec,'Maghrib');
  if(sr==null||mg==null){host.innerHTML='';return}
  const W=320,H=150,cx=W/2,baseY=128,rx=138,ry=104;
  const pt=function(m){const t=Math.max(0,Math.min(1,(m-sr)/(mg-sr)));const a=Math.PI*(1-t);return{x:cx+rx*Math.cos(a),y:baseY-ry*Math.sin(a),t:t}};
  const marks=['Dhuhr','Asr'].map(function(k){const m=minOf(rec,k);if(m==null)return'';const p=pt(m);return '<g class="arc-mark"><circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="4"/><text x="'+p.x.toFixed(1)+'" y="'+(p.y-12).toFixed(1)+'">'+P().PRAYER_LABELS[k]+' '+rec.times[k]+'</text></g>'}).join('');
  const now=new Date();const nm=now.getHours()*60+now.getMinutes();
  const day=isToday&&nm>=sr&&nm<=mg;
  const sp=pt(isToday?nm:(sr+mg)/2);
  const len=mg-sr;
  const path='M'+(cx-rx)+' '+baseY+' A'+rx+' '+ry+' 0 0 1 '+(cx+rx)+' '+baseY;
  host.innerHTML=
    '<svg viewBox="0 0 '+W+' '+H+'" class="arc-svg" aria-label="Rruga e diellit">'+
      '<defs><linearGradient id="arcG" x1="0" x2="1"><stop offset="0" stop-color="#f6c177"/><stop offset=".5" stop-color="#ffe7a8"/><stop offset="1" stop-color="#f08a5d"/></linearGradient>'+
      '<radialGradient id="sunG"><stop offset="0" stop-color="#fff6d8"/><stop offset=".55" stop-color="#ffd27a"/><stop offset="1" stop-color="rgba(255,190,90,0)"/></radialGradient></defs>'+
      '<path d="'+path+'" class="arc-track"/>'+
      (isToday?'<path d="'+path+'" class="arc-done" pathLength="100" style="stroke-dasharray:'+(day?(sp.t*100).toFixed(1):(nm>mg?100:0))+' 100"/>':'')+
      '<line x1="10" y1="'+baseY+'" x2="'+(W-10)+'" y2="'+baseY+'" class="arc-horizon"/>'+
      marks+
      (isToday?(day?'<circle cx="'+sp.x.toFixed(1)+'" cy="'+sp.y.toFixed(1)+'" r="16" fill="url(#sunG)" class="arc-sun-glow"/><circle cx="'+sp.x.toFixed(1)+'" cy="'+sp.y.toFixed(1)+'" r="6.5" class="arc-sun"/>':'<g class="arc-moon" transform="translate('+cx+' 70)"><path d="M6 -9a10 10 0 1 0 6 16 8 8 0 0 1 -6 -16z"/></g>'):'')+
      '<text x="14" y="'+(baseY+17)+'" class="arc-end">Lindja '+rec.times.Sunrise+'</text>'+
      '<text x="'+(W-14)+'" y="'+(baseY+17)+'" class="arc-end" text-anchor="end">Akshami '+rec.times.Maghrib+'</text>'+
    '</svg>'+
    '<div class="arc-meta"><span>Gjatësia e ditës <b>'+Math.floor(len/60)+'h '+pad(len%60)+'m</b></span>'+(isToday?'<span>'+(day?'Dielli është lart':'Tani është natë')+'</span>':'<span>'+WD[new Date(rec.date+'T00:00:00').getDay()]+'</span>')+'</div>';
}

/* ================= KALENDARI MUJOR ================= */
async function renderMonth(){
  const host=$('#monthTable');if(!host)return;
  const now=new Date();
  if(PP.year==null){PP.year=now.getFullYear();PP.month=now.getMonth()}
  const lbl=$('#monthLabel');if(lbl)lbl.textContent=MO[PP.month]+' '+PP.year;
  host.innerHTML='<div class="month-loading"><span class="spinner"></span> Po ngarkohet…</div>';
  let rows=[];
  try{rows=await P().getMonth(PP.year,PP.month)}catch(e){host.innerHTML='<p class="text-xs text-ink-dim">Kohët nuk u ngarkuan.</p>';return}
  const today=P().ymd(now);
  const ik=(U().state.prefs||{}).ikamet||{};
  const L={Fajr:'Sabah',Sunrise:'Lindja',Dhuhr:'Dreka',Asr:'Ikindi',Maghrib:'Aksham',Isha:'Jacia'};
  const head=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
  host.innerHTML='<div class="month-table-wrap"><table class="month-table"><thead><tr><th>Data</th>'+head.map(function(k){return '<th>'+L[k]+'</th>'}).join('')+'</tr></thead><tbody>'+
    rows.map(function(r){
      const d=new Date(r.date+'T00:00:00');
      const fri=d.getDay()===5;
      return '<tr class="'+(r.date===today?'is-today':'')+(fri?' is-fri':'')+'"'+(r.date===today?' id="monthToday"':'')+'><td><b>'+d.getDate()+'</b> <span>'+WDS[d.getDay()]+'</span><small>'+(r.hijri?r.hijri.day:'')+'</small></td>'+head.map(function(k){return '<td>'+(r.times[k]||'—')+'</td>'}).join('')+'</tr>';
    }).join('')+'</tbody></table></div>';
  const src=$('#monthSrc');if(src){const s=P().SOURCES[P().getSource()];src.textContent='Burimi: '+(s?s.label:'BIK')+' · Ratkoc'+(ik.enabled?' · ikameti shfaqet në listën ditore':'')}
  const t=$('#monthToday');
  if(t&&t.parentElement){const wrap=host.querySelector('.month-table-wrap');if(wrap)wrap.scrollTop=Math.max(0,t.offsetTop-wrap.clientHeight/2)}
}
function shiftMonth(n){PP.month+=n;if(PP.month<0){PP.month=11;PP.year--}if(PP.month>11){PP.month=0;PP.year++}renderMonth()}
function printMonth(){
  document.documentElement.classList.add('print-month');
  setTimeout(function(){
    try{global.print()}catch(e){}
    setTimeout(function(){document.documentElement.classList.remove('print-month')},500);
  },60);
}

/* ================= NDARJA ================= */
async function shareDay(){
  const st=U().state;const rec=st.viewRec||st.today;if(!rec)return;
  const d=st.viewDate||new Date();
  const L=P().PRAYER_LABELS;
  const lines=['🕌 Xhamia e Fshatit Ratkoc','📅 '+WD[d.getDay()]+', '+d.getDate()+' '+MO[d.getMonth()]+' '+d.getFullYear()+(rec.hijriSq?' · '+rec.hijriSq:''),''];
  P().ORDER.forEach(function(k){lines.push(L[k]+': '+rec.times[k])});
  lines.push('','Burimi: '+((P().SOURCES[rec.source]||{}).label||'BIK'));
  const url=(function(){try{const u=new URL(global.location.href);u.search='?tab=namazi';return u.toString()}catch(e){return''}})();
  const text=lines.join('\n');
  try{
    if(navigator.share){await navigator.share({title:'Kohët e namazit · Ratkoc',text:text,url:url});return}
  }catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+(url?'\n'+url:''));toast('Kohët u kopjuan — ngjiti ku të duash.','success')}
  catch(e){toast('Ndarja nuk u mbështet në këtë pajisje.','error')}
}

function boot(){
  const a=$('#btnMonthPrev');if(a)a.addEventListener('click',function(){shiftMonth(-1)});
  const b=$('#btnMonthNext');if(b)b.addEventListener('click',function(){shiftMonth(1)});
  const pr=$('#btnMonthPrint');if(pr)pr.addEventListener('click',printMonth);
  const sh=$('#btnShareDay');if(sh)sh.addEventListener('click',shareDay);
  const tg=$('#btnMonthToggle');
  if(tg)tg.addEventListener('click',function(){
    const box=$('#monthBox');const open=box.style.display==='none';
    box.style.display=open?'':'none';tg.classList.toggle('is-open',open);
    tg.querySelector('span').textContent=open?'Mbyll kalendarin mujor':'Kalendari mujor i namazit';
    if(open)renderMonth();
  });
  document.addEventListener('prayer:day-shown',function(e){renderArc(e.detail.rec,!U().state.viewDate)});
  document.addEventListener('prayer:refreshed',function(){if(!U().state.viewDate)renderArc(U().state.today,true)});
  document.addEventListener('tab:changed',function(e){if(e.detail.tab==='namazi'){const st=U().state;renderArc(st.viewRec||st.today,!st.viewDate)}});
  document.addEventListener('prayer:source-changed',function(){const box=$('#monthBox');if(box&&box.style.display!=='none')setTimeout(renderMonth,300)});
  setInterval(function(){if(PP.arcToday&&U().state.activeTab==='namazi')renderArc(U().state.today,true)},60000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
global.XR_PrayerPlus={renderArc:renderArc,renderMonth:renderMonth,shareDay:shareDay};
})(window);

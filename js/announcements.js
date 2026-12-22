/* announcements.js — Njoftimet e xhamisë + karta e namazit të xhumasë.
 * Njoftimet lexohen nga data/njoftime.json (imami/administratori e ndryshon atë skedar në GitHub). */
(function(global){
'use strict';
const $=function(s,r){return(r||document).querySelector(s)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
const WD=['e Diel','e Hënë','e Martë','e Mërkurë','e Enjte','e Premte','e Shtunë'];
const MO=['Janar','Shkurt','Mars','Prill','Maj','Qershor','Korrik','Gusht','Shtator','Tetor','Nëntor','Dhjetor'];
const TYPES={info:'Njoftim',aktivitet:'Aktivitet',mesim:'Mësim',xhenaze:'Xhenaze',ramazan:'Ramazan',bajram:'Bajram'};
const N={items:[],past:[],raw:null,loaded:null};
/* Njoftimet e palexuara: shenjë (badge) në ikonën e aplikacionit (iPhone iOS 16.4+, Android, desktop) */
const SEEN_KEY='xr.news.seen';
function nid(n){return String(n.data||'')+'|'+String(n.titulli||'')}
function seenSet(){try{return new Set(JSON.parse(localStorage.getItem(SEEN_KEY)||'[]'))}catch(e){return new Set()}}
function unseen(){const s=seenSet();return N.items.filter(function(n){return !s.has(nid(n))})}
function syncBadge(){
  const c=unseen().length;
  const tb=document.getElementById('ibNewsBadge');if(tb){tb.hidden=!c;tb.textContent=c>9?'9+':String(c)}
  try{if('setAppBadge' in navigator){if(c>0)navigator.setAppBadge(c).catch(function(){});else navigator.clearAppBadge().catch(function(){})}}catch(e){}
}
function markSeen(){
  try{const s=seenSet();N.items.forEach(function(n){s.add(nid(n))});localStorage.setItem(SEEN_KEY,JSON.stringify(Array.from(s).slice(-200)))}catch(e){}
  syncBadge();
}
let _seenT=null;
function scheduleSeen(){
  clearTimeout(_seenT);
  const st=global.XR_UI&&global.XR_UI.state;
  if(!N.items.length||document.visibilityState!=='visible'||!st||st.activeTab!=='xhamia')return;
  _seenT=setTimeout(markSeen,4000);
}

function parseYmd(s){const p=String(s||'').split('-').map(Number);if(p.length<3||!p[0])return null;return new Date(p[0],p[1]-1,p[2])}
function fmt(d){return d?d.getDate()+' '+MO[d.getMonth()]+' '+d.getFullYear():''}

async function load(){
  try{
    const r=await fetch('data/njoftime.json',{cache:'no-cache'});
    if(!r.ok)throw 0;
    const j=await r.json();
    try{await global.XR_Storage.setMeta('njoftime',j)}catch(e){}
    return j;
  }catch(e){
    try{return await global.XR_Storage.getMeta('njoftime')}catch(_){return null}
  }
}
function valid(n){return n&&typeof n==='object'&&String(n.titulli||'').trim()}
function past(list){
  const today=new Date();today.setHours(0,0,0,0);
  return(list||[]).filter(valid).filter(function(n){const d=parseYmd(n.deri);return d&&d<today}).sort(function(a,b){return(parseYmd(b.data)||0)-(parseYmd(a.data)||0)}).slice(0,20);
}
function active(list){
  const today=new Date();today.setHours(0,0,0,0);
  return(list||[]).filter(valid).filter(function(n){const d=parseYmd(n.deri);return!d||d>=today}).sort(function(a,b){
    if(!!b.ngjitur!==!!a.ngjitur)return b.ngjitur?1:-1;
    return(parseYmd(b.data)||0)-(parseYmd(a.data)||0);
  });
}
function render(){
  const host=$('#homeNews');if(!host)return;
  if(!N.items.length){host.innerHTML='';host.style.display='none';return}
  host.style.display='';
  const shown=N.items.slice(0,2);
  host.innerHTML='<div class="glass-card p-5 news-card"><div class="flex items-center justify-between"><p class="eyebrow">Njoftimet e xhamisë</p><span class="news-count">'+N.items.length+'</span></div>'+
    '<div class="news-list mt-3">'+shown.map(function(n){
      const d=parseYmd(n.data);
      const isNew=!seenSet().has(nid(n));
      return '<article class="news-item'+(n.ngjitur?' is-pinned':'')+(isNew?' is-new':'')+'"><div class="news-meta"><span class="news-type t-'+esc(n.lloji||'info')+'">'+esc(TYPES[n.lloji]||'Njoftim')+'</span><span>'+fmt(d)+'</span></div><p class="news-title">'+esc(n.titulli)+'</p>'+(n.teksti?'<p class="news-text">'+esc(n.teksti)+'</p>':'')+'</article>';
    }).join('')+'</div>'+
    '<button type="button" class="link-btn mt-3" id="newsMore">'+(N.items.length>2?'Shiko të gjitha ('+N.items.length+')':'Hap njoftimet e xhamisë')+'</button></div>';
  const m=$('#newsMore');if(m)m.addEventListener('click',function(){try{global.XR_Ibadet.open('njoftimet')}catch(e){}});
}

/* ---------- Xhumaja ---------- */
async function renderJumuah(){
  const host=$('#homeJumuah');if(!host||!global.XR_Prayer)return;
  try{
    const now=new Date();
    let d=new Date(now);d.setHours(0,0,0,0);
    const add=(5-d.getDay()+7)%7;
    d.setDate(d.getDate()+add);
    let rec=await global.XR_Prayer.getForDate(d,{silent:true});
    let t=global.XR_Prayer.parseTimeToDate(d,rec.times.Dhuhr);
    if(add===0&&t&&now>new Date(t.getTime()+45*60000)){d.setDate(d.getDate()+7);rec=await global.XR_Prayer.getForDate(d,{silent:true});t=global.XR_Prayer.parseTimeToDate(d,rec.times.Dhuhr)}
    const days=Math.round((d-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);
    const when=days===0?'Sot':days===1?'Nesër':'Pas '+days+' ditësh';
    host.innerHTML='<div class="glass-card jumuah-card"><div class="jm-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21v-7a7 7 0 0 1 14 0v7"/><path d="M12 7V3"/><path d="M10.5 4.5 12 3l1.5 1.5"/><path d="M9.5 21v-3.5a2.5 2.5 0 0 1 5 0V21"/></svg></div>'+
      '<div class="jm-main"><p class="eyebrow">Namazi i xhumasë</p><p class="jm-title">'+when+' · '+WD[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]+'</p><p class="jm-sub">Hytbeja dhe namazi në kohën e drekës</p></div>'+
      '<div class="jm-time">'+(rec.times.Dhuhr||'--:--')+'</div></div>';
  }catch(e){console.warn('jumuah',e)}
}

async function boot(){
  const j=await load();
  N.raw=j;N.items=active(j&&j.njoftime);N.past=past(j&&j.njoftime);
  document.dispatchEvent(new CustomEvent('news:updated',{detail:{count:N.items.length}}));
  render();
  syncBadge();scheduleSeen();
  if(!N._wired){N._wired=true;document.addEventListener('tab:changed',scheduleSeen);document.addEventListener('visibilitychange',scheduleSeen)}
  renderJumuah();
  document.addEventListener('prayer:source-changed',renderJumuah);
  setInterval(renderJumuah,30*60000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(bootOnce,300)});else setTimeout(bootOnce,300);
function bootOnce(){if(!N.loaded)N.loaded=boot();return N.loaded}
async function data(){
  await bootOnce();
  // rifresko në sfond që njoftimi i ri të shfaqet pa rihapur app-in
  load().then(function(j){if(!j)return;N.raw=j;N.items=active(j.njoftime);N.past=past(j.njoftime);render();syncBadge()}).catch(function(){});
  return{active:N.items.slice(),past:N.past.slice()};
}
global.XR_News={reload:boot,renderJumuah:renderJumuah,data:data,seenSet:seenSet,id:nid,markSeen:markSeen,syncBadge:syncBadge,
  typeLabel:function(t){return TYPES[t]||'Njoftim'},fmtDate:function(s){return fmt(parseYmd(s))}};
})(window);

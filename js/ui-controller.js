/* ui-controller.js — Xhamia Ratkoc UI */
(function(global){
'use strict';
const $=function(s,r){return(r||document).querySelector(s)};
const $$=function(s,r){return Array.from((r||document).querySelectorAll(s))};

const state={
  activeTab:'xhamia',prefs:null,today:null,
  nextPrayerDate:null,nextPrayerKey:null,
  currentPrayerKey:null,currentPrayerDate:null,
  timers:{clock:null,refresh:null},
  deferredInstallPrompt:null,
  gallery:{images:[],currentIndex:0,touchStartX:0,touchEndX:0},
  viewDate:null,viewRec:null   // dita qe shikohet ne faqen e namazit (null = sot)
};

/* ====== GALLERY: edit this array to add your real photos.
 * Each entry can be:
 *   { src: 'https://...', title: '...' }  -- external URL
 *   { src: 'assets/gallery/foto-1.jpg', title: '...' }  -- local file
 *   { src: '', title: '...' }  -- placeholder (shows nice gradient placeholder)
 */
const GALLERY_ITEMS = [
  { src:'assets/bg/xhamia-front.jpg', thumb:'assets/gallery/thumbs/xhamia-front.webp', title:'Xhamia e Ratkocit në perëndim të diellit', tag:'Dron' },
  { src:'assets/gallery/xhamia-hyrja.jpg', thumb:'assets/gallery/thumbs/xhamia-hyrja.webp', title:'Hyrja kryesore dhe minarja', tag:'Jashtë' },
  { src:'assets/gallery/xhamia-brendesia.jpg', thumb:'assets/gallery/thumbs/xhamia-brendesia.webp', title:'Salla e faljes', tag:'Brenda' },
  { src:'assets/gallery/xhamia-llambadari.jpg', thumb:'assets/gallery/thumbs/xhamia-llambadari.webp', title:'Llambadari para mihrabit', tag:'Brenda' },
  { src:'assets/bg/xhamia-aerial.jpg', thumb:'assets/gallery/thumbs/xhamia-aerial.webp', title:'Ratkoci nga lart', tag:'Dron' },
  { src:'assets/gallery/xhamiaa1.jpg', thumb:'assets/gallery/thumbs/xhamiaa1.webp', title:'Xhamia natën', tag:'Jashtë' },
  { src:'assets/gallery/xhamiajasht2.jpg', thumb:'assets/gallery/thumbs/xhamiajasht2.webp', title:'Pamje e jashtme', tag:'Jashtë' },
  { src:'assets/gallery/xhamiabrenda1.jpg', thumb:'assets/gallery/thumbs/xhamiabrenda1.webp', title:'Brenda xhamisë', tag:'Brenda' },
  { src:'assets/gallery/xhamiabrenda5.jpg', thumb:'assets/gallery/thumbs/xhamiabrenda5.webp', title:'Brenda xhamisë', tag:'Brenda' },
  { src:'assets/gallery/xhamiabrenda3.jpg', thumb:'assets/gallery/thumbs/xhamiabrenda3.webp', title:'Brenda xhamisë', tag:'Brenda' },
  { src:'assets/gallery/xhamiajasht1.jpg', thumb:'assets/gallery/thumbs/xhamiajasht1.webp', title:'Minarja', tag:'Jashtë' }
];

function tinyHaptic(){if(!state.prefs||state.prefs.hapticEnabled===false)return;try{if(global.XR_Apple)global.XR_Apple.haptic(8);else if(navigator.vibrate)navigator.vibrate(8)}catch(e){}}
function pulseHaptic(){if(!state.prefs||state.prefs.hapticEnabled===false)return;try{if(global.XR_Apple)global.XR_Apple.haptic([14,20,14]);else if(navigator.vibrate)navigator.vibrate([14,20,14])}catch(e){}}

function toast(msg,kind,dur){
  kind=kind||'info';dur=dur||2600;
  const host=$('#toastHost');if(!host)return;
  const el=document.createElement('div');
  el.className='toast '+kind;
  const ic=kind==='success'?'✓':kind==='error'?'!':'·';
  el.innerHTML='<span style="opacity:.7">'+ic+'</span><span>'+esc(msg)+'</span>';
  host.appendChild(el);
  setTimeout(function(){el.style.transition='opacity .3s ease,transform .3s ease';el.style.opacity='0';el.style.transform='translateY(10px)';setTimeout(function(){el.remove()},350)},dur);
}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}

function setTab(tab,opts){
  opts=opts||{};
  if(!tab)return;
  if(state.activeTab===tab&&!opts.force)return;
  if(state.activeTab==='kurani'&&tab!=='kurani'&&global.XR_QuranUI&&global.XR_QuranUI.onLeave)global.XR_QuranUI.onLeave();
  if(state.activeTab==='ibadeti'&&tab!=='ibadeti'&&global.XR_Ibadet&&global.XR_Ibadet.onLeave)global.XR_Ibadet.onLeave();
  const prevTab=state.activeTab;
  state.activeTab=tab;
  document.documentElement.setAttribute('data-tab',tab);
  const NAVMAP={galeria:'meshume',rreth:'meshume',cilesimet:'meshume'};
  const navTab=NAVMAP[tab]||tab;
  $$('#bottomNav .nav-btn').forEach(function(b,i){const on=b.getAttribute('data-tab')===navTab;b.classList.toggle('is-active',on);b.setAttribute('aria-selected',on?'true':'false');if(on){const sh=$('#bottomNav .nav-shell');if(sh)sh.style.setProperty('--i',i)}});
  const navHasTab=$$('#bottomNav .nav-btn').some(function(b){return b.getAttribute('data-tab')===tab});
  const gl=$('#bottomNav .nav-glider');if(gl)gl.style.opacity=navHasTab?'1':'0';
  $$('.tab-panel').forEach(function(p){p.style.display=p.getAttribute('data-tab')===tab?'':'none'});
  const panel=$('#tab-'+tab);
  if(panel){panel.style.animation='none';void panel.offsetWidth;panel.style.animation=''}
  tinyHaptic();
  try{const u=new URL(global.location.href);u.searchParams.set('tab',tab);if(tab!=='ibadeti')u.searchParams.delete('v');history.replaceState(null,'',u.toString())}catch(e){}
  if(prevTab&&prevTab!==tab&&!opts.keepScroll){try{global.scrollTo({top:0,behavior:'instant'})}catch(e){global.scrollTo(0,0)}}
  if(tab==='galeria')ensureGalleryRendered();
  if(tab==='namazi')refreshPrayerView();
  if(tab==='xhamia')refreshHomeView();
  if(tab==='kurani'&&global.XR_QuranUI)global.XR_QuranUI.onEnter();
  if(tab==='ibadeti'&&global.XR_Ibadet)global.XR_Ibadet.onEnter();
  document.dispatchEvent(new CustomEvent('tab:changed',{detail:{tab:tab}}));
}
function wireNav(){
  $$('#bottomNav .nav-btn').forEach(function(btn){btn.addEventListener('click',function(){setTab(btn.getAttribute('data-tab'))})});
  $$('[data-goto]').forEach(function(btn){btn.addEventListener('click',function(){
    setTab(btn.getAttribute('data-goto'));
    const f=btn.getAttribute('data-focus');
    if(f==='notif'){const c=$('#notifCard');if(c)setTimeout(function(){c.scrollIntoView({behavior:'smooth',block:'start'});c.classList.add('is-flash');setTimeout(function(){c.classList.remove('is-flash')},1600)},120)}
  })});
}

const WD=['e Diel','e Hënë','e Martë','e Mërkurë','e Enjte','e Premte','e Shtunë'];
const MO=['Janar','Shkurt','Mars','Prill','Maj','Qershor','Korrik','Gusht','Shtator','Tetor','Nëntor','Dhjetor'];
function pad(n){return String(n).padStart(2,'0')}

function renderClock(){
  const now=new Date();
  const c=$('#clock');if(c)c.innerHTML=pad(now.getHours())+':'+pad(now.getMinutes())+'<span class="clock-sec">:'+pad(now.getSeconds())+'</span>';
  const dg=$('#dateGregorian');if(dg)dg.textContent=WD[now.getDay()]+' · '+now.getDate()+' '+MO[now.getMonth()]+' '+now.getFullYear();
  if(state.today&&state.today.hijriSq){
    const dh=$('#dateHijri');if(dh)dh.textContent=state.today.hijriSq;
    const ph=$('#prayerHijriLabel');if(ph&&!state.viewDate)ph.textContent=state.today.hijriSq;
  }
  const sc=$('#sideClock');if(sc)sc.innerHTML=pad(now.getHours())+':'+pad(now.getMinutes())+'<span class="clock-sec">:'+pad(now.getSeconds())+'</span>';
  const sd=$('#sideDate');if(sd)sd.textContent=WD[now.getDay()]+' · '+now.getDate()+' '+MO[now.getMonth()]+' '+now.getFullYear()+(state.today&&state.today.hijriSq?'  ·  '+state.today.hijriSq:'');
  if(!state.viewDate){const pd=$('#prayerDateLabel');if(pd)pd.textContent=WD[now.getDay()]+' · '+now.getDate()+' '+MO[now.getMonth()]+' '+now.getFullYear()}
  updateCountdowns(now);
}
function updateCountdowns(now){
  if(!state.nextPrayerDate)return;
  const rem=state.nextPrayerDate.getTime()-now.getTime();
  const fmt=global.XR_Prayer.formatCountdown(rem);
  const c1=$('#nextPrayerCountdown');if(c1)c1.textContent=humanIn(rem);
  const c2=$('#currentPrayerCountdown');if(c2)c2.textContent=fmt;
  if(state.currentPrayerDate&&state.nextPrayerDate&&state.currentPrayerDate<state.nextPrayerDate){
    const tot=state.nextPrayerDate-state.currentPrayerDate;
    const dn=Math.max(0,Math.min(tot,now-state.currentPrayerDate));
    const pct=Math.round((dn/tot)*100);
    const bar=$('#nextPrayerProgress');if(bar)bar.style.width=pct+'%';
    const ring=$('#nextRing');if(ring)ring.style.strokeDasharray=((dn/tot)*100).toFixed(2)+' 100';
  }
  const cdBig=$('#nextCountdownBig');if(cdBig)cdBig.textContent=fmt;
  const sn=$('#sideNext');if(sn&&state.nextPrayerKey)sn.textContent=global.XR_Prayer.PRAYER_LABELS[state.nextPrayerKey]+' '+pad(state.nextPrayerDate.getHours())+':'+pad(state.nextPrayerDate.getMinutes());
  const sncd=$('#sideNextCd');if(sncd)sncd.textContent='pas '+fmt;
  if(rem<=0)scheduleSoon(800);
}

/* "pas 2 orë e 5 min" — teksti njerëzor pranë numëruesit */
function humanIn(ms){
  if(!isFinite(ms)||ms<=0)return 'Tani hyn koha';
  const m=Math.ceil(ms/60000);
  if(m<1)return 'pas pak sekondash';
  if(m<60)return 'pas '+m+' minut'+(m===1?'e':'ash');
  const h=Math.floor(m/60),r=m%60;
  return 'pas '+h+' or'+(h===1?'ë':'ësh')+(r?' e '+r+' min':'');
}
const PI={
  Fajr:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.5"/><path d="M12 4V2M12 22v-2M4 12H2M22 12h-2M5.5 5.5 4 4M20 20l-1.5-1.5M5.5 18.5 4 20M20 4l-1.5 1.5"/></svg>',
  Sunrise:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 18h18"/><path d="M5 14a7 7 0 0114 0"/><path d="M12 4v3M5 7l2 2M19 7l-2 2"/></svg>',
  Dhuhr:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2"/></svg>',
  Asr:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M3 17h2M19 17h2"/></svg>',
  Maghrib:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 18h18"/><path d="M5 14a7 7 0 0114 0"/><path d="M12 4v3"/></svg>',
  Isha:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>'
};

/* Ikameti: minuta pas ezanit (nese eshte aktivizuar ne cilesime) */
function ikametFor(k,timeStr){
  return null; // v3.6: ikameti nuk shfaqet më

  const ik=state.prefs&&state.prefs.ikamet;
  if(!ik||!ik.enabled||ik[k]==null||ik[k]==='')return null;
  const m=global.XR_Prayer.hhmmToMin(timeStr);if(m==null)return null;
  return global.XR_Prayer.minToHHMM(m+parseInt(ik[k],10));
}
function isPast(k,rec){
  if(!rec||rec.date!==global.XR_Prayer.ymd(new Date()))return false;
  const d0=new Date();d0.setHours(0,0,0,0);
  const t=global.XR_Prayer.parseTimeToDate(d0,rec.times[k]);
  return t&&t<new Date()&&state.currentPrayerKey!==k;
}
function renderQuickPrayerList(){
  const host=$('#quickPrayerList');if(!host||!state.today)return;
  const L=global.XR_Prayer.PRAYER_LABELS;
  host.innerHTML=global.XR_Prayer.ORDER.map(function(k){
    const t=state.today.times[k]||'--:--';
    const cur=state.currentPrayerKey===k;
    const nx=state.nextPrayerKey===k&&!(state.nextPrayerDate&&state.nextPrayerDate.getDate()!==new Date().getDate());
    const ik=ikametFor(k,t);
    const cls=cur?'is-current':(nx?'is-next':(isPast(k,state.today)?'is-past':''));
    return '<div class="quick-prayer-item '+cls+'" data-k="'+k+'"><div class="qp-name"><span class="qp-ic">'+(PI[k]||'')+'</span>'+L[k]+'</div><div class="qp-time">'+t+'</div>'+'</div>';
  }).join('');
}
function renderFullPrayerList(){
  // v3.5: studio e re e kohëve (prayer-studio.js) e vizaton listën dhe unazën
  if(global.XR_Studio){global.XR_Studio.render();return}
  const host=$('#prayerList');if(!host)return;
  const rec=state.viewRec||state.today;if(!rec)return;
  const isToday=!state.viewRec;
  const L=global.XR_Prayer.PRAYER_LABELS;
  host.innerHTML=global.XR_Prayer.ORDER.map(function(k){
    const t=rec.times[k]||'--:--';
    const cur=isToday&&state.currentPrayerKey===k;
    const nx=isToday&&state.nextPrayerKey===k;
    const past=isToday&&isPast(k,rec);
    const tag=cur?'is-current':(nx?'is-next':(past?'is-past':''));
    const ik=ikametFor(k,t);
    const sub=k==='Sunrise'?'Nuk falet namaz':(k==='Fajr'&&rec.times.Imsak?'Imsaku '+rec.times.Imsak:'');
    return '<div class="prayer-row '+tag+'"><div class="p-name"><div class="p-icon">'+(PI[k]||'')+'</div><div class="p-txt"><span>'+L[k]+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</div></div><div class="p-right">'+(cur?'<span class="p-chip">Tani</span>':(nx?'<span class="p-chip is-next">Në radhë</span>':''))+'<div class="p-times"><div class="p-time">'+t+'</div>'+(ik?'<div class="p-ik">Ikameti '+ik+'</div>':'')+'</div></div></div>';
  }).join('');
}
function updateNextPrayerHero(){
  if(!state.today)return;
  const nm=$('#nextPrayerName');const nt=$('#nextPrayerTime');
  if(state.nextPrayerKey&&nm)nm.textContent=global.XR_Prayer.PRAYER_LABELS[state.nextPrayerKey];
  if(state.nextPrayerKey&&nt&&state.nextPrayerDate)nt.textContent=pad(state.nextPrayerDate.getHours())+':'+pad(state.nextPrayerDate.getMinutes());
  const cn=$('#currentPrayerName');
  if(cn)cn.textContent=state.currentPrayerKey?global.XR_Prayer.PRAYER_LABELS[state.currentPrayerKey]:'—';
  const ik=$('#nextPrayerIkamet');
  if(ik){
    const v=state.nextPrayerKey&&state.nextPrayerDate?ikametFor(state.nextPrayerKey,pad(state.nextPrayerDate.getHours())+':'+pad(state.nextPrayerDate.getMinutes())):null;
    ik.textContent=v?'Ikameti '+v:'';ik.style.display=v?'':'none';
  }
  const ic=$('#nextPrayerIcon');if(ic&&state.nextPrayerKey)ic.innerHTML=PI[state.nextPrayerKey]||'';
}

/* ====== Navigimi ditë pas dite në faqen e namazit ====== */
async function showDay(offsetOrDate){
  let d;
  if(offsetOrDate instanceof Date)d=new Date(offsetOrDate);
  else{d=new Date(state.viewDate||new Date());d.setDate(d.getDate()+(offsetOrDate||0))}
  d.setHours(0,0,0,0);
  const t0=new Date();t0.setHours(0,0,0,0);
  if(d.getTime()===t0.getTime()){state.viewDate=null;state.viewRec=null}
  else{
    state.viewDate=d;
    try{state.viewRec=await global.XR_Prayer.getForDate(d,{silent:true})}catch(e){state.viewRec=null;state.viewDate=null}
  }
  const shown=state.viewDate||new Date();
  const pd=$('#prayerDateLabel');if(pd)pd.textContent=WD[shown.getDay()]+' · '+shown.getDate()+' '+MO[shown.getMonth()]+' '+shown.getFullYear();
  const ph=$('#prayerHijriLabel');if(ph){const rec=state.viewRec||state.today;if(rec)ph.textContent=rec.hijriSq}
  const card=$('#currentPrayerCard');if(card)card.style.display=state.viewDate?'none':'';
  const tb=$('#btnDayToday');if(tb)tb.classList.toggle('is-hidden',!state.viewDate);
  const rel=$('#dayRelLabel');
  if(rel){const n=Math.round((shown-t0)/86400000);rel.textContent=n===0?'Sot':n===1?'Nesër':n===-1?'Dje':(n>0?'Pas '+n+' ditësh':(-n)+' ditë më parë')}
  renderFullPrayerList();
  document.dispatchEvent(new CustomEvent('prayer:day-shown',{detail:{date:shown,rec:state.viewRec||state.today}}));
}
async function refreshPrayerData(){
  try{
    global.XR_Prayer.setSource(state.prefs.prayerSource);
    const today=await global.XR_Prayer.getToday();
    state.today=today;
    const now=new Date();
    const cn=global.XR_Prayer.currentAndNext(today,now);
    state.currentPrayerKey=cn.current?cn.current.key:null;
    state.currentPrayerDate=cn.current&&cn.current.date?cn.current.date:null;
    // Pas mesnatës "Jacia" aktive është ajo e mbrëmjes së djeshme — përndryshe unaza mbetej bosh.
    if(cn.current&&cn.current.previousDay&&state.currentPrayerDate){const y=new Date(state.currentPrayerDate);y.setDate(y.getDate()-1);state.currentPrayerDate=y}
    state.nextPrayerKey=cn.next?cn.next.key:null;
    state.nextPrayerDate=cn.next&&cn.next.date?cn.next.date:null;
    if(cn.next&&cn.next.tomorrow){
      const np=await global.XR_Prayer.nextPrayer(now);
      if(np&&np.date){state.nextPrayerKey=np.key;state.nextPrayerDate=np.date}
    }
    const ls=$('#lastSyncLabel');
    if(ls){
      if(today.verified)ls.textContent='Burimi: Takvimi zyrtar i BIK';
      else if(state.prefs.lastSync){const d=new Date(state.prefs.lastSync);ls.textContent='Sinkronizimi: '+pad(d.getHours())+':'+pad(d.getMinutes())+' · '+MO[d.getMonth()]+' '+d.getDate()}
      else ls.textContent=today.computed?'Llogaritje lokale (parametrat e BIK)':'Sinkronizimi: tani';
    }
    const badge=$('#prayerSourceBadge');
    if(badge){
      badge.textContent=(global.XR_Prayer.SOURCES[state.prefs.prayerSource]||{}).label||'BIK';
      if(today.verified)badge.classList.add('is-verified');else badge.classList.remove('is-verified');
    }
  }catch(e){console.warn('refreshPrayerData',e)}
}
function refreshHomeView(){renderQuickPrayerList();updateNextPrayerHero();document.dispatchEvent(new CustomEvent('prayer:refreshed'))}
function refreshPrayerView(){renderFullPrayerList();updateNextPrayerHero()}

let _soon=null;
function scheduleSoon(d){clearTimeout(_soon);_soon=setTimeout(async function(){await refreshPrayerData();refreshHomeView();refreshPrayerView()},d||1500)}

function renderSettings(){
  if(!state.prefs)return;
  const sc=function(id,v){const e=$(id);if(e)e.checked=!!v};
  sc('#setNotifEnabled',state.prefs.notificationsEnabled);
  const no=Object.assign({},global.XR_Storage.DEFAULTS.notif,state.prefs.notif||{});
  $$('#notifPrayers [data-np]').forEach(function(b){b.classList.toggle('is-on',!!(no.prayers&&no.prayers[b.getAttribute('data-np')]))});
  $$('#notifBefore [data-b]').forEach(function(b){b.classList.toggle('is-active',parseInt(b.getAttribute('data-b'),10)===no.before)});
  sc('#setNotifNews',no.news!==false);
  const nOpts=$('#notifOptions');if(nOpts)nOpts.classList.toggle('is-off',!state.prefs.notificationsEnabled);
  const pushOn=!!(state.prefs.push&&state.prefs.push.active);
  const nb=$('#notifBadge');
  if(nb){nb.textContent=state.prefs.notificationsEnabled?(pushOn?'Aktive':'Aktive · lokale'):'Joaktive';nb.classList.toggle('is-verified',!!state.prefs.notificationsEnabled)}
  const nsl=$('#notifStatusLine');
  if(nsl)nsl.textContent=state.prefs.notificationsEnabled?(pushOn?'Vijnë edhe kur aplikacioni është i mbyllur':'Vijnë kur aplikacioni është i hapur'):'Njoftim kur hyn koha e namazit';
  const ms=$('#moreNotifStatus');if(ms)ms.textContent=state.prefs.notificationsEnabled?(pushOn?'Aktive · edhe me app të mbyllur':'Aktive'):'Joaktive — prek për t’i aktivizuar';
  try{const N=global.XR_Notifications;const ih=$('#iosHint');if(ih&&N&&N.isIOS()&&!N.isStandalone())ih.style.display=''}catch(e){}
  sc('#setAdhanEnabled',state.prefs.adhanEnabled);
  sc('#setHapticEnabled',state.prefs.hapticEnabled);
  $$('button.src-btn').forEach(function(b){b.classList.toggle('is-active',b.getAttribute('data-source')===state.prefs.prayerSource)});
  $$('button.theme-btn').forEach(function(b){b.classList.toggle('is-active',b.getAttribute('data-theme')===state.prefs.theme)});
  applyTheme(state.prefs.theme);
  $$('button.bg-btn').forEach(function(b){b.classList.toggle('is-active',b.getAttribute('data-bg')===(state.prefs.background||'classic'))});
  sc('#setBgMotion',state.prefs.bgMotion!==false);
  const ik=state.prefs.ikamet||{};
  sc('#setIkametEnabled',ik.enabled);
  $$('[data-ik]').forEach(function(inp){const k=inp.getAttribute('data-ik');if(document.activeElement!==inp)inp.value=ik[k]!=null?ik[k]:''});
  const ikb=$('#ikametFields');if(ikb)ikb.classList.toggle('is-off',!ik.enabled);
  const onl=navigator.onLine;
  const dot=$('#onlineDot');if(dot){dot.classList.toggle('online',onl);dot.classList.toggle('offline',!onl)}
  const oi=$('#offlineIndicator');
  if(oi){oi.textContent=onl?'Online':'Pa internet';oi.style.background=onl?'rgba(52,211,153,.12)':'rgba(245,158,11,.12)';oi.style.color=onl?'#86efac':'#fbbf24';oi.style.borderColor=onl?'rgba(52,211,153,.3)':'rgba(245,158,11,.3)'}
  const ol=$('#offlineLabel');if(ol)ol.textContent=onl?'Statusi: i lidhur':'Statusi: pa internet (po përdoren të dhënat e ruajtura)';
}
let _schemeMQ=null;
function resolveTheme(t){
  if(t!=='auto')return t||'dark';
  try{return global.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}catch(e){return'dark'}
}
function applyTheme(pref){
  const h=document.documentElement;
  const t=resolveTheme(pref);
  h.classList.remove('theme-dark','theme-soft','theme-light');
  h.classList.add('theme-'+t);
  h.classList.toggle('theme-auto',pref==='auto');
  try{localStorage.setItem('xr.theme',pref||'light')}catch(e){}
  if(!_schemeMQ){try{_schemeMQ=global.matchMedia('(prefers-color-scheme: light)');_schemeMQ.addEventListener('change',function(){if(state.prefs&&state.prefs.theme==='auto')applyTheme('auto')})}catch(e){}}
  const m=document.querySelector('meta[name="theme-color"]');
  if(m)m.setAttribute('content',t==='light'?'#F4EEDD':(t==='soft'?'#1D4A3E':'#183F35'));
}

function wireSettings(){
  const n=$('#setNotifEnabled');
  if(n)n.addEventListener('change',async function(ev){
    const N=global.XR_Notifications;
    if(ev.target.checked){
      ev.target.disabled=true;
      const r=await N.enable();
      ev.target.disabled=false;
      if(r==='ios-install'){ev.target.checked=false;const h=$('#iosHint');if(h)h.style.display='';toast('Në iPhone: instalo app-in në ekranin kryesor, pastaj aktivizo njoftimet.','info',4200)}
      else if(r==='granted')toast('Njoftimet u aktivizuan — do të vijnë edhe kur app-i është i mbyllur.','success',3200);
      else if(r==='granted-local')toast('Njoftimet u aktivizuan (kur app-i është i hapur).','success',3000);
      else{ev.target.checked=false;toast(r==='denied'?'Lejet për njoftime janë bllokuar te shfletuesi.':'Njoftimet nuk mbështeten në këtë pajisje.','error',3600)}
    }else{await N.disable();toast('Njoftimet u çaktivizuan.','info')}
    state.prefs=await global.XR_Storage.getPrefs();renderSettings();
  });
  $$('#notifPrayers [data-np]').forEach(function(b){
    b.addEventListener('click',async function(){
      tinyHaptic();
      const k=b.getAttribute('data-np');const cur=(state.prefs.notif&&state.prefs.notif.prayers)||{};
      const patch={};patch[k]=!cur[k];
      await global.XR_Notifications.setOptions({prayers:patch});
      state.prefs=await global.XR_Storage.getPrefs();renderSettings();
    });
  });
  $$('#notifBefore [data-b]').forEach(function(b){
    b.addEventListener('click',async function(){
      tinyHaptic();
      await global.XR_Notifications.setOptions({before:parseInt(b.getAttribute('data-b'),10)});
      state.prefs=await global.XR_Storage.getPrefs();renderSettings();
    });
  });
  const nn=$('#setNotifNews');
  if(nn)nn.addEventListener('change',async function(ev){
    tinyHaptic();
    await global.XR_Notifications.setOptions({news:ev.target.checked});
    state.prefs=await global.XR_Storage.getPrefs();renderSettings();
    toast(ev.target.checked?'Do të njoftohesh për njoftimet e reja të xhamisë.':'Njoftimet e xhamisë u çaktivizuan.','info');
  });
  const a=$('#setAdhanEnabled');
  if(a)a.addEventListener('change',async function(ev){
    await global.XR_Storage.setPrefs({adhanEnabled:ev.target.checked});
    state.prefs=await global.XR_Storage.getPrefs();
    toast(ev.target.checked?'Ezani u aktivizua.':'Ezani u çaktivizua.','info');
    if(ev.target.checked){try{global.XR_Notifications.playAdhan();setTimeout(function(){global.XR_Notifications.stopAdhan()},800)}catch(e){}}
  });
  const h=$('#setHapticEnabled');
  if(h)h.addEventListener('change',async function(ev){
    await global.XR_Storage.setPrefs({hapticEnabled:ev.target.checked});
    state.prefs=await global.XR_Storage.getPrefs();
    if(ev.target.checked)pulseHaptic();
  });
  $$('button.src-btn').forEach(function(btn){
    btn.addEventListener('click',async function(){
      const src=btn.getAttribute('data-source');
      await global.XR_Storage.setPrefs({prayerSource:src});
      state.prefs=await global.XR_Storage.getPrefs();
      global.XR_Prayer.setSource(src);
      document.dispatchEvent(new CustomEvent('prayer:source-changed'));
      renderSettings();
      await refreshPrayerData();refreshHomeView();refreshPrayerView();
      toast('Burimi: '+((global.XR_Prayer.SOURCES[src]||{}).label||src),'success');
    });
  });
  $$('button.theme-btn').forEach(function(btn){
    btn.addEventListener('click',async function(){
      await global.XR_Storage.setPrefs({theme:btn.getAttribute('data-theme')});
      state.prefs=await global.XR_Storage.getPrefs();renderSettings();
    });
  });
  $$('button.bg-btn').forEach(function(btn){
    btn.addEventListener('click',async function(){
      await global.XR_Storage.setPrefs({background:btn.getAttribute('data-bg')});
      state.prefs=await global.XR_Storage.getPrefs();renderSettings();tinyHaptic();
      if(global.XR_Scene)global.XR_Scene.apply();
    });
  });
  const bm=$('#setBgMotion');
  if(bm)bm.addEventListener('change',async function(ev){
    await global.XR_Storage.setPrefs({bgMotion:ev.target.checked});
    state.prefs=await global.XR_Storage.getPrefs();
    if(global.XR_Scene)global.XR_Scene.apply();
  });
  const ike=$('#setIkametEnabled');
  if(ike)ike.addEventListener('change',async function(ev){
    await global.XR_Storage.setPrefs({ikamet:{enabled:ev.target.checked}});
    state.prefs=await global.XR_Storage.getPrefs();renderSettings();
    refreshHomeView();refreshPrayerView();
    toast(ev.target.checked?'Ikameti do të shfaqet pranë kohëve.':'Ikameti u fsheh.','info');
  });
  let _ikT=null;
  $$('[data-ik]').forEach(function(inp){
    inp.addEventListener('input',function(){
      clearTimeout(_ikT);
      _ikT=setTimeout(async function(){
        const patch={};
        $$('[data-ik]').forEach(function(i){const v=parseInt(i.value,10);patch[i.getAttribute('data-ik')]=isFinite(v)?Math.max(0,Math.min(120,v)):null});
        await global.XR_Storage.setPrefs({ikamet:patch});
        state.prefs=await global.XR_Storage.getPrefs();
        refreshHomeView();refreshPrayerView();
      },450);
    });
  });
  const dp=$('#btnDayPrev');if(dp)dp.addEventListener('click',function(){tinyHaptic();showDay(-1)});
  const dn=$('#btnDayNext');if(dn)dn.addEventListener('click',function(){tinyHaptic();showDay(1)});
  const dt=$('#btnDayToday');if(dt)dt.addEventListener('click',function(){tinyHaptic();showDay(new Date())});
  const gs=$('#btnGoSettings');if(gs)gs.addEventListener('click',function(){setTab('cilesimet')});
  const rf=$('#btnRefreshPrayer');
  if(rf)rf.addEventListener('click',async function(){
    tinyHaptic();toast('Po rifreskoj…','info',1500);
    await refreshPrayerData();refreshHomeView();refreshPrayerView();renderSettings();
    toast('U rifreskuan.','success');
  });
  const tn=$('#btnTestNotif');
  if(tn)tn.addEventListener('click',async function(){
    tinyHaptic();
    const N=global.XR_Notifications;
    if(N.getPermission()!=='granted'){
      if(N.isIOS()&&!N.isStandalone()){const h=$('#iosHint');if(h)h.style.display='';toast('Në iPhone: instalo app-in në ekranin kryesor së pari.','info',3600);return}
      const r=await N.requestPermission();
      if(r!=='granted'){toast('Lejet për njoftime janë bllokuar.','error');return}
    }
    tn.disabled=true;const old=tn.textContent;tn.textContent='Po dërgohet…';
    const res=await N.testNotification();
    tn.disabled=false;tn.textContent=old;
    if(res==='push')toast('Njoftimi u dërgua nga serveri.','success');
    else if(res==='local')toast('Njoftimi provë u shfaq.','success');
    else toast('Njoftimi nuk u shfaq.','error');
  });
  const cc=$('#btnClearCache');
  if(cc)cc.addEventListener('click',async function(){
    if(!confirm('Të pastrohen të dhënat e ruajtura të aplikacionit?'))return;
    tinyHaptic();await global.XR_Storage.clearAll();
    if('caches' in window){try{const ks=await caches.keys();for(const k of ks)await caches.delete(k)}catch(e){}}
    toast('U pastrua. Po ringarkoj…','success',1200);
    setTimeout(function(){location.reload()},1200);
  });
  const qn=$('#btnNotifQuick');
  if(qn)qn.addEventListener('click',function(){setTab('cilesimet')});
}

/* ====== GALLERY ====== */
let _galRendered=false;
function ensureGalleryRendered(){
  if(_galRendered)return;_galRendered=true;
  state.gallery.images=GALLERY_ITEMS;
  const grid=$('#galleryGrid');const cnt=$('#galleryCount');
  if(cnt)cnt.textContent=GALLERY_ITEMS.length+' fotografi';
  if(!grid)return;
  grid.innerHTML=GALLERY_ITEMS.map(function(it,i){
    const hasSrc=!!it.src;
    return '<button class="gallery-item'+(i===0?' is-feature':'')+'" data-index="'+i+'" aria-label="'+esc(it.title)+'" style="--d:'+(i*45)+'ms">'+
      (hasSrc?'<img loading="lazy" decoding="async" data-src="'+esc(i===0?it.src:(it.thumb||it.src))+'" alt="'+esc(it.title)+'" />':'<div class="gi-placeholder"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-9 9"/></svg></div>')+
      '<div class="gi-overlay">'+(it.tag?'<span class="gi-tag">'+esc(it.tag)+'</span>':'')+'<span>'+esc(it.title)+'</span></div></button>';
  }).join('');
  const imgs=$$('.gallery-item img',grid);
  if('IntersectionObserver' in window && imgs.length){
    const io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){const im=e.target;im.src=im.dataset.src;im.onload=function(){im.classList.add('loaded')};im.onerror=function(){im.style.display='none';const parent=im.parentElement;if(parent&&!parent.querySelector('.gi-placeholder')){const ph=document.createElement('div');ph.className='gi-placeholder';ph.innerHTML='<svg viewBox=\'0 0 24 24\' width=\'28\' height=\'28\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'1.5\'><rect x=\'3\' y=\'5\' width=\'18\' height=\'14\' rx=\'2\'/><circle cx=\'9\' cy=\'11\' r=\'2\'/><path d=\'m21 17-5-5-9 9\'/></svg>';parent.insertBefore(ph,im)}};io.unobserve(im)}})},{rootMargin:'120px'});
    imgs.forEach(function(i){io.observe(i)});
  }else{
    imgs.forEach(function(i){i.src=i.dataset.src;i.onload=function(){i.classList.add('loaded')}});
  }
  $$('.gallery-item',grid).forEach(function(btn){btn.addEventListener('click',function(){const idx=parseInt(btn.dataset.index,10);if(GALLERY_ITEMS[idx].src)openViewer(idx);else toast('Foto e papërcaktuar.','info')})});
}
function openViewer(idx){state.gallery.currentIndex=idx;const v=$('#galleryViewer');if(!v)return;v.style.display='';document.body.style.overflow='hidden';renderViewer();pulseHaptic()}
function closeViewer(){const v=$('#galleryViewer');if(!v)return;v.style.display='none';document.body.style.overflow=''}
function renderViewer(){
  const im=$('#viewerImage');const cap=$('#viewerCaption');
  const it=state.gallery.images[state.gallery.currentIndex];
  if(im&&it){im.style.opacity=0;im.src=it.src||'';im.onload=function(){im.style.transition='opacity .3s ease';im.style.opacity=1}}
  if(cap&&it)cap.textContent=(state.gallery.currentIndex+1)+' / '+state.gallery.images.length+' · '+it.title;
}
function nextImg(){let i=state.gallery.currentIndex;for(let k=0;k<state.gallery.images.length;k++){i=(i+1)%state.gallery.images.length;if(state.gallery.images[i].src){state.gallery.currentIndex=i;renderViewer();tinyHaptic();return}}}
function prevImg(){let i=state.gallery.currentIndex;for(let k=0;k<state.gallery.images.length;k++){i=(i-1+state.gallery.images.length)%state.gallery.images.length;if(state.gallery.images[i].src){state.gallery.currentIndex=i;renderViewer();tinyHaptic();return}}}

function wireGalleryViewer(){
  const c=$('#btnCloseViewer');if(c)c.addEventListener('click',closeViewer);
  const n=$('#btnNextImg');if(n)n.addEventListener('click',nextImg);
  const p=$('#btnPrevImg');if(p)p.addEventListener('click',prevImg);
  const v=$('#galleryViewer');
  if(v){
    v.addEventListener('click',function(ev){if(ev.target===v)closeViewer()});
    v.addEventListener('touchstart',function(ev){state.gallery.touchStartX=ev.changedTouches[0].screenX},{passive:true});
    v.addEventListener('touchend',function(ev){state.gallery.touchEndX=ev.changedTouches[0].screenX;const dx=state.gallery.touchEndX-state.gallery.touchStartX;if(Math.abs(dx)>50)(dx<0?nextImg():prevImg())},{passive:true});
  }
  document.addEventListener('keydown',function(ev){const view=$('#galleryViewer');if(!view||view.style.display==='none')return;if(ev.key==='Escape')closeViewer();else if(ev.key==='ArrowRight')nextImg();else if(ev.key==='ArrowLeft')prevImg()});
}

function wireInstall(){
  global.addEventListener('beforeinstallprompt',function(e){e.preventDefault();state.deferredInstallPrompt=e;if(state.prefs&&state.prefs.installDismissed)return;const b=$('#installBanner');if(b)b.style.display=''});
  const btn=$('#btnInstall');
  if(btn)btn.addEventListener('click',async function(){if(!state.deferredInstallPrompt)return;tinyHaptic();state.deferredInstallPrompt.prompt();const ch=await state.deferredInstallPrompt.userChoice;state.deferredInstallPrompt=null;const b=$('#installBanner');if(b)b.style.display='none';if(ch&&ch.outcome==='accepted')toast('Aplikacioni u instalua.','success')});
  const d=$('#btnDismissInstall');
  if(d)d.addEventListener('click',async function(){const b=$('#installBanner');if(b)b.style.display='none';await global.XR_Storage.setPrefs({installDismissed:true})});
  global.addEventListener('appinstalled',function(){toast('Aplikacioni u shtua në ekranin tuaj.','success');const mi=$('#btnMoreInstall');if(mi)mi.style.display='none'});
  const mi=$('#btnMoreInstall');
  if(mi){
    try{if(global.matchMedia('(display-mode: standalone)').matches||navigator.standalone)mi.style.display='none'}catch(e){}
    mi.addEventListener('click',async function(){
      tinyHaptic();
      if(state.deferredInstallPrompt){state.deferredInstallPrompt.prompt();const ch=await state.deferredInstallPrompt.userChoice;state.deferredInstallPrompt=null;if(ch&&ch.outcome==='accepted')toast('Aplikacioni u instalua.','success');return}
      const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
      toast(ios?'Në Safari: shtyp Share (katrori me shigjetë) → "Add to Home Screen".':'Hape menunë e shfletuesit (⋮) → "Instalo aplikacionin" / "Add to Home screen".','info',5000);
    });
  }
  const ms=$('#btnMoreShare');
  if(ms)ms.addEventListener('click',async function(){
    tinyHaptic();
    const url=location.origin+location.pathname.replace(/index\.html$/,'');
    const data={title:'Xhamia e Fshatit Ratkoc',text:'Kohët e namazit, Kurani, kibla dhe njoftime për namaz — aplikacioni i Xhamisë së Ratkocit.',url:url};
    try{if(navigator.share){await navigator.share(data);return}}catch(e){if(e&&e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(url);toast('Lidhja u kopjua.','success')}catch(e){toast(url,'info',4000)}
  });
  const mm=$('#btnMoreMap');
  if(mm)mm.addEventListener('click',function(){global.open('https://maps.app.goo.gl/pfiu2LZWQPod842F9','_blank','noopener')});
  const gc=$('#moreGalleryCount');if(gc)gc.textContent=GALLERY_ITEMS.length+' fotografi të xhamisë';
}

function wireConnectivity(){
  global.addEventListener('online',function(){renderSettings();toast('Lidhja me internet u rikthye.','success');scheduleSoon(300)});
  global.addEventListener('offline',function(){renderSettings();toast('Pa internet — po përdor të dhënat e ruajtura.','info')});
}
function wireImamVideo(){
  const host=$('#imamRecitim');if(!host)return;
  function load(){
    if(host.querySelector('iframe'))return;
    const id=host.getAttribute('data-yt'),start=host.getAttribute('data-start')||0;
    host.classList.remove('yt-facade');
    host.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?start='+start+'&autoplay=1&rel=0" title="Recitim - Hoxhe Daim Abazi" frameborder="0" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe>';
  }
  host.addEventListener('click',load);
  host.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();load()}});
}
function applyInitialRoute(){
  try{
    const u=new URL(global.location.href);
    const t=u.searchParams.get('tab');
    if(t&&['xhamia','namazi','kurani','ibadeti','meshume','rreth','galeria','cilesimet'].indexOf(t)>=0)setTab(t,{force:true});
    else setTab('xhamia',{force:true});
  }catch(e){setTab('xhamia',{force:true})}
}

async function boot(){
  try{state.prefs=await global.XR_Storage.getPrefs()}catch(e){state.prefs=global.XR_Storage.DEFAULTS}
  // v3.7: pamja parazgjedhur është kremi (e gjelbra mbetet opsion) — kalim i njëhershëm për të gjithë
  if(!state.prefs.themeV37){state.prefs.theme='light';state.prefs.themeV37=true;try{global.XR_Storage.setPrefs({theme:'light',themeV37:true}).catch(function(){})}catch(e){}}
  try{applyTheme(state.prefs.theme)}catch(e){}
  try{wireNav();wireSettings();wireGalleryViewer();wireInstall();wireConnectivity();wireImamVideo()}catch(e){console.warn('wire',e)}
  // Ora dhe navigimi nisin MENJEHERE — pavaresisht nga rrjeti ose te dhenat e namazit.
  try{renderClock();state.timers.clock=setInterval(renderClock,1000)}catch(e){}
  // Modulet (Kurani, Ibadeti) nisen PARA rrugës fillestare — ndryshe ?tab=kurani dështonte.
  if(global.XR_QuranUI){try{await global.XR_QuranUI.boot()}catch(e){console.warn('Quran UI boot',e)}}
  if(global.XR_Ibadet){try{await global.XR_Ibadet.boot()}catch(e){console.warn('Ibadet boot',e)}}
  try{renderSettings();applyInitialRoute()}catch(e){}
  // Pjeset qe varen nga rrjeti — te izoluara, qe te mos bllokojne app-in.
  try{if(global.XR_Prayer){global.XR_Prayer.setSource(state.prefs.prayerSource);global.XR_Prayer.preloadBIKData().catch(function(){})}}catch(e){}

  try{await refreshPrayerData();refreshHomeView();refreshPrayerView();renderSettings()}catch(e){console.warn('prayer',e)}
  state.timers.refresh=setInterval(async function(){try{await refreshPrayerData();refreshHomeView();refreshPrayerView()}catch(e){}},60000);
  if(global.XR_Ibadet){try{global.XR_Ibadet.renderHomeWidget()}catch(e){}}
}

global.XR_UI={boot:boot,setTab:setTab,toast:toast,renderClock:renderClock,refreshPrayerData:refreshPrayerData,refreshHomeView:refreshHomeView,refreshPrayerView:refreshPrayerView,showDay:showDay,state:state,GALLERY_ITEMS:GALLERY_ITEMS,PI:PI,MO:MO,WD:WD};
})(window);

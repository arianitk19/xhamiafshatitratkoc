/* ibadet.js — Moduli "Ibadeti": Kibla, Tesbih, Dhikri & Duatë, Kalendari islam
 * (me festat, muajin hixhri dhe imsakinë e Ramazanit) dhe Njoftimet e xhamisë.
 * Modul i pavarur: XR_Ibadet. Nuk prek logjikën ekzistuese. */
(function(global){
'use strict';
const $=function(s,r){return(r||document).querySelector(s)};
const $$=function(s,r){return Array.from((r||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function pad(n){return String(n).padStart(2,'0')}
function P(){return global.XR_Prayer}
function S(){return global.XR_Storage}
function toast(m,k,d){try{global.XR_UI.toast(m,k,d)}catch(e){}}
function hap(p){try{const st=global.XR_UI&&global.XR_UI.state;if(st&&st.prefs&&st.prefs.hapticEnabled===false)return;if(global.XR_Apple){global.XR_Apple.haptic(p||8);return}if(navigator.vibrate)navigator.vibrate(p||8)}catch(e){}}

const WD=['e Diel','e Hënë','e Martë','e Mërkurë','e Enjte','e Premte','e Shtunë'];
const WD_SHORT=['Hën','Mar','Mër','Enj','Pre','Sht','Die'];
const MO=['Janar','Shkurt','Mars','Prill','Maj','Qershor','Korrik','Gusht','Shtator','Tetor','Nëntor','Dhjetor'];
const HM=['Muharrem','Safer','Rebiul-Evvel','Rebiul-Ahir','Xhumadel-Ula','Xhumadel-Ahire','Rexheb','Shaban','Ramazan','Sheval','Dhul-Kade','Dhul-Hixhe'];
function fmtDate(d){return WD[d.getDay()]+', '+d.getDate()+' '+MO[d.getMonth()]+' '+d.getFullYear()}
function fmtShort(d){return d.getDate()+' '+MO[d.getMonth()]}
function dayStart(d){const x=new Date(d);x.setHours(0,0,0,0);return x}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function daysBetween(a,b){return Math.round((dayStart(b)-dayStart(a))/86400000)}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function parseYmd(s){const p=String(s).split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
function hijri(d){return P().gregorianToHijri(d)}

const IC={
  qibla:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 5.3-5.3 2.2 2.2-5.3z"/><circle cx="12" cy="12" r=".6" fill="currentColor"/></svg>',
  tesbih:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="1.6"/><circle cx="17.3" cy="6.7" r="1.6"/><circle cx="19.5" cy="12" r="1.6"/><circle cx="17.3" cy="17.3" r="1.6"/><circle cx="6.7" cy="6.7" r="1.6"/><circle cx="4.5" cy="12" r="1.6"/><circle cx="6.7" cy="17.3" r="1.6"/><path d="M12 19v3"/><circle cx="12" cy="19" r="1.6"/></svg>',
  adhkar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21c-1.7-1.3-3-3.5-3-6.5V9.5a1.5 1.5 0 0 1 3 0V13"/><path d="M17 21c1.7-1.3 3-3.5 3-6.5V9.5a1.5 1.5 0 0 0-3 0V13"/><path d="M7 13V6a1.5 1.5 0 0 1 3 0v6M17 13V6a1.5 1.5 0 0 0-3 0v6"/><path d="M10 7.5V4a1.5 1.5 0 0 1 3 0v3.5"/></svg>',
  calendar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M15.5 13.2a2.6 2.6 0 1 0 0 4.6 3.2 3.2 0 1 1 0-4.6z"/></svg>',
  news:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5v3a1.5 1.5 0 0 0 1.5 1.5H7l6 4V5L7 9H4.5A1.5 1.5 0 0 0 3 10.5z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/><path d="M7 15l1.2 4.5"/></svg>',
  pin:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.8V4h6v6.8l3 3.2H6z"/></svg>',
  place:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  clock:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  sunrise:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18h18"/><path d="M6 14a6 6 0 0 1 12 0"/><path d="M12 4v3M4.9 7.9l1.4 1.4M19.1 7.9l-1.4 1.4"/></svg>',
  sunset:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18h18"/><path d="M6 14a6 6 0 0 1 12 0"/><path d="M12 9V4m-2 3 2 2 2-2"/></svg>',
  prayer:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21h16"/><path d="M6 21v-6a6 6 0 0 1 12 0v6"/><path d="M12 3c1.4 1.5 2.5 2.3 2.5 3.7 0 1.2-1.1 2.1-2.5 2.1S9.5 7.9 9.5 6.7C9.5 5.3 10.6 4.5 12 3z"/></svg>',
  hands:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21c-1.7-1.3-3-3.5-3-6.5V9.5a1.5 1.5 0 0 1 3 0V13"/><path d="M17 21c1.7-1.3 3-3.5 3-6.5V9.5a1.5 1.5 0 0 0-3 0V13"/><path d="M7 13V6a1.5 1.5 0 0 1 3 0v6M17 13V6a1.5 1.5 0 0 0-3 0v6"/></svg>',
  back:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  chev:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  reset:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  undo:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  check:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>',
  star:'<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2.5 14.7 9l7 .6-5.3 4.6 1.6 6.8L12 17.4 6 21l1.6-6.8L2.3 9.6l7-.6z"/></svg>'
};

const TOOLS=[
  {id:'qibla',title:'Kibla',sub:'Busulla drejt Qabes',ic:'qibla'},
  {id:'tesbih',title:'Tesbihu',sub:'Numërues digjital',ic:'tesbih'},
  {id:'adhkar',title:'Dhikri & Duatë',sub:'Mëngjes, mbrëmje, pas namazit',ic:'adhkar'},
  {id:'kalendari',title:'Kalendari islam',sub:'Festat, muaji hixhri, imsakia',ic:'calendar'},
  {id:'njoftimet',title:'Njoftimet e xhamisë',sub:'Aktivitete, mësime, xhenaze',ic:'news'}
];

const I={booted:false,view:'hub',prefs:null,qibla:{},tes:{},adh:{cat:'mengjes'},cal:{offset:0},events:null,official:null};

/* =====================================================================
   NGJARJET ISLAME
   ===================================================================== */
const EVENTS=[
  {key:'islamic_new_year',m:1,d:1,name:'Viti i Ri Hixhri',desc:'Fillimi i vitit të ri sipas kalendarit hixhri'},
  {key:'ashura',m:1,d:10,name:'Dita e Ashures',desc:'Dita e 10 e Muharremit — ditë agjërimi vullnetar'},
  {key:'mawlid',m:3,d:12,night:true,name:'Nata e Mevludit',desc:'Përkujtimi i lindjes së Pejgamberit ﷺ'},
  {key:'laylat_al_miraj',m:7,d:27,night:true,name:'Nata e Miraxhit',desc:'Nata e Israsë dhe Miraxhit'},
  {key:'laylat_al_baraat',m:8,d:15,night:true,name:'Nata e Beratit',desc:'Nata e mesit të Shabanit'},
  {key:'ramadan_start',m:9,d:1,name:'Fillimi i Ramazanit',desc:'Dita e parë e agjërimit',big:true},
  {key:'laylat_al_qadr',m:9,d:27,night:true,name:'Nata e Kadrit',desc:'Nata më e vlefshme se një mijë muaj',big:true},
  {key:'eid_al_fitr',m:10,d:1,name:'Fitër Bajrami',desc:'Bajrami i Ramazanit',big:true},
  {key:'arafat',m:12,d:9,name:'Dita e Arafatit',desc:'Ditë agjërimi vullnetar për ata që nuk janë në haxh'},
  {key:'eid_al_adha',m:12,d:10,name:'Kurban Bajrami',desc:'Bajrami i Kurbanit',big:true}
];

async function loadOfficial(){
  if(I.official)return I.official;
  try{I.official=await P().getOfficialEvents()}catch(e){I.official={}}
  return I.official||{};
}
/* Kthen listën e ngjarjeve nga (sot - back) deri (sot + fwd ditë), me datat zyrtare
 * të BIK kur ekzistojnë, ndryshe me llogaritje (± 1 ditë). */
async function computeEvents(back,fwd){
  const off=await loadOfficial();
  const today=dayStart(new Date());
  const out=[];
  let prev=hijri(addDays(today,-back-1));
  for(let i=-back;i<=fwd;i++){
    const d=addDays(today,i);
    const h=hijri(d);
    EVENTS.forEach(function(ev){
      // për netët: data gregoriane është mbrëmja që i paraprin ditës hixhri
      const tgtDay=ev.night?ev.d-1:ev.d;
      if(h.month===ev.m&&h.day===tgtDay){
        out.push({ev:ev,date:d,hy:h.year,official:false});
      }
    });
    prev=h;
  }
  // zëvendëso me datat zyrtare
  out.forEach(function(o){
    Object.keys(off).forEach(function(k){
      if(k.indexOf(o.ev.key)!==0)return;
      const od=parseYmd(off[k]);
      if(Math.abs(daysBetween(o.date,od))<=3){o.date=od;o.official=true}
    });
  });
  out.sort(function(a,b){return a.date-b.date});
  return out;
}
async function upcomingEvents(n){
  const all=await computeEvents(0,420);
  const today=dayStart(new Date());
  return all.filter(function(e){return e.date>=today}).slice(0,n||20);
}
async function ramadanInfo(){
  // Gjen Ramazanin aktual ose të ardhshëm: {start, end(eid), inRamadan, dayNum}
  const all=await computeEvents(40,420);
  const today=dayStart(new Date());
  let start=null,eid=null;
  for(const e of all){
    if(e.ev.key==='ramadan_start'){
      const eidE=all.find(function(x){return x.ev.key==='eid_al_fitr'&&x.date>e.date});
      const end=eidE?eidE.date:addDays(e.date,30);
      if(end>today){start=e;eid=eidE;break}
    }
  }
  if(!start)return null;
  const end=eid?eid.date:addDays(start.date,30);
  const inR=today>=start.date&&today<end;
  return{start:start.date,end:end,official:start.official,inRamadan:inR,dayNum:inR?daysBetween(start.date,today)+1:0,days:daysBetween(start.date,end)};
}

/* =====================================================================
   KIBLA
   ===================================================================== */
const KAABA={lat:21.422487,lng:39.826206};
function qiblaBearing(lat,lng){
  const r=Math.PI/180;
  const p1=lat*r,p2=KAABA.lat*r,dl=(KAABA.lng-lng)*r;
  const y=Math.sin(dl)*Math.cos(p2);
  const x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
  return(Math.atan2(y,x)/r+360)%360;
}
function distanceKm(lat,lng){
  const r=Math.PI/180,R=6371;
  const dp=(KAABA.lat-lat)*r,dl=(KAABA.lng-lng)*r;
  const a=Math.sin(dp/2)**2+Math.cos(lat*r)*Math.cos(KAABA.lat*r)*Math.sin(dl/2)**2;
  return 2*R*Math.asin(Math.sqrt(a));
}
function fmtNum(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function compassDir(b){const n=['veri','verilindje','lindje','juglindje','jug','jugperëndim','perëndim','veriperëndim'];return n[Math.round(b/45)%8]}
function buildDial(){
  let ticks='';
  for(let i=0;i<72;i++){
    const a=i*5,major=i%6===0;
    ticks+='<line x1="150" y1="'+(major?22:26)+'" x2="150" y2="32" transform="rotate('+a+' 150 150)" class="'+(major?'tk-major':'tk')+'"/>';
  }
  const pos=function(a,r){const t=a*Math.PI/180;return{x:(150+r*Math.sin(t)).toFixed(1),y:(150-r*Math.cos(t)).toFixed(1)}};
  const labels=[['V',0],['L',90],['J',180],['P',270]].map(function(l){const p=pos(l[1],100);
    return '<text x="'+p.x+'" y="'+p.y+'" dy="5.5" class="dial-lbl'+(l[0]==='V'?' is-n':'')+'">'+l[0]+'</text>';
  }).join('');
  const deg=[30,60,120,150,210,240,300,330].map(function(a){const p=pos(a,101);return '<text x="'+p.x+'" y="'+p.y+'" dy="3" class="dial-deg">'+a+'</text>'}).join('');
  return '<svg viewBox="0 0 300 300" class="qibla-svg">'+
    '<defs><radialGradient id="qg" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="rgba(191,164,111,.20)"/><stop offset="100%" stop-color="rgba(191,164,111,0)"/></radialGradient></defs>'+
    '<circle cx="150" cy="150" r="140" class="dial-outer"/>'+
    '<g id="qDialRot" class="dial-rot">'+ticks+labels+deg+
      '<g id="qNeedle" class="q-needle"><line x1="150" y1="150" x2="150" y2="62" class="q-line"/>'+
      '<g class="q-kaaba"><rect x="137" y="40" width="26" height="26" rx="4"/><rect x="137" y="46" width="26" height="4" class="q-band"/></g></g>'+
    '</g>'+
    '<circle cx="150" cy="150" r="96" fill="url(#qg)"/>'+
    '<polygon points="150,8 143,22 157,22" class="q-top"/>'+
    '<circle cx="150" cy="150" r="5" class="q-center"/>'+
  '</svg>';
}
function renderQibla(host){
  const prefs=I.prefs||{};
  const loc=(prefs.location)||{lat:42.40,lng:20.65,name:'Ratkoc'};
  const b=qiblaBearing(loc.lat,loc.lng);
  const km=distanceKm(loc.lat,loc.lng);
  I.qibla.bearing=b;
  host.innerHTML=
    '<div class="glass-card p-5 qibla-card">'+
      '<div class="qibla-head"><div><p class="eyebrow">Drejtimi i kibles</p><p class="qibla-deg"><span id="qBearing">'+Math.round(b)+'</span>°</p><p class="text-xs text-ink-dim">nga veriu · '+compassDir(b)+'</p></div>'+
      '<div class="text-right"><p class="eyebrow">Distanca</p><p class="qibla-km">'+fmtNum(km)+' km</p><p class="text-xs text-ink-dim">deri në Mekë</p></div></div>'+
      '<div class="qibla-dial-wrap" id="qWrap">'+buildDial()+'<div class="qibla-glow" id="qGlow"></div></div>'+
      '<button id="qStart" class="primary-btn qibla-btn" type="button">Aktivizo busullën</button>'+
      '<p id="qStatus" class="qibla-status" aria-live="polite"></p>'+
      '<p class="text-xs text-ink-dim mt-3 leading-relaxed">Mbaje telefonin rrafsh, larg metaleve dhe magneteve. Kur ikona e Qabes të jetë lart te shenja e artë, je kthyer drejt kibles.</p>'+
    '</div>';
  setDial(0);
  $('#qStart',host).addEventListener('click',startCompass);
}
function setDial(heading){
  const rot=$('#qDialRot');if(!rot)return;
  rot.style.transform='rotate('+(-heading)+'deg)';
  const nd=$('#qNeedle');if(nd)nd.setAttribute('transform','rotate('+I.qibla.bearing+' 150 150)');
  const diff=Math.abs(((I.qibla.bearing-heading+540)%360)-180);
  const on=I.qibla.live&&diff<5;
  const w=$('#qWrap');if(w)w.classList.toggle('is-aligned',!!on);
  const st=$('#qStatus');
  if(st&&I.qibla.live){st.textContent=on?'Je drejt kibles':('Rrotullohu '+Math.round(diff)+'° '+(((I.qibla.bearing-heading+360)%360)<180?'djathtas':'majtas'))}
  if(on&&!I.qibla.wasOn){hap([30,40,30])}
  I.qibla.wasOn=on;
}
function onOrient(e){
  let h=null;
  if(typeof e.webkitCompassHeading==='number')h=e.webkitCompassHeading;
  else if(e.absolute&&typeof e.alpha==='number')h=360-e.alpha;
  else if(typeof e.alpha==='number'&&I.qibla.allowRelative)h=360-e.alpha;
  if(h==null)return;
  try{const so=(screen.orientation&&screen.orientation.angle)||global.orientation||0;h=(h+so+360)%360}catch(_){}
  // zbutje
  const prev=I.qibla.h==null?h:I.qibla.h;
  let d=((h-prev+540)%360)-180;
  I.qibla.h=(prev+d*0.25+360)%360;
  I.qibla.live=true;
  setDial(I.qibla.h);
}
async function startCompass(){
  const btn=$('#qStart');
  try{
    if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
      const r=await DeviceOrientationEvent.requestPermission();
      if(r!=='granted'){toast('Leja për busullën u refuzua.','error');return}
    }
  }catch(e){}
  if(!('DeviceOrientationEvent' in global)){noSensor();return}
  stopCompass();
  I.qibla.h=null;I.qibla.live=false;
  I.qibla.handler=onOrient;
  if('ondeviceorientationabsolute' in global)global.addEventListener('deviceorientationabsolute',onOrient,true);
  global.addEventListener('deviceorientation',onOrient,true);
  if(btn){btn.textContent='Busulla aktive';btn.disabled=true;btn.classList.add('is-live')}
  const st=$('#qStatus');if(st)st.textContent='Po kalibroj… lëvize telefonin në formë 8-shi.';
  setTimeout(function(){if(!I.qibla.live)noSensor()},3500);
}
function stopCompass(){
  global.removeEventListener('deviceorientationabsolute',onOrient,true);
  global.removeEventListener('deviceorientation',onOrient,true);
}
function noSensor(){
  const st=$('#qStatus');
  if(st)st.textContent='Kjo pajisje nuk ka busullë. Kibla është '+Math.round(I.qibla.bearing)+'° nga veriu ('+compassDir(I.qibla.bearing)+').';
  const btn=$('#qStart');if(btn){btn.textContent='Provo përsëri';btn.disabled=false;btn.classList.remove('is-live')}
}

/* =====================================================================
   TESBIHU
   ===================================================================== */
function tesState(){return Object.assign({dhikr:0,count:0,target:33,total:0,today:0,day:null,rounds:0,auto:true},I.prefs.tesbih||{})}
let _tesSave=null;
function saveTes(){clearTimeout(_tesSave);_tesSave=setTimeout(function(){S().setPrefs({tesbih:I.tes})},600)}
function renderTesbih(host){
  I.tes=tesState();
  const today=ymd(new Date());
  if(I.tes.day!==today){I.tes.day=today;I.tes.today=0}
  const list=global.XR_Adhkar.TESBIH;
  host.innerHTML=
    '<div class="tes-chips" id="tesChips">'+list.map(function(t,i){return '<button class="qfilter'+(i===I.tes.dhikr?' is-active':'')+'" data-i="'+i+'" type="button">'+esc(t.tr)+'</button>'}).join('')+'</div>'+
    '<div class="glass-card tes-card mt-3">'+
      '<p id="tesAr" class="tes-ar font-arabic"></p>'+
      '<p id="tesTr" class="tes-tr"></p>'+
      '<p id="tesSq" class="tes-sq"></p>'+
      '<button id="tesBtn" class="tes-btn" type="button" aria-label="Numëro">'+
        '<svg viewBox="0 0 220 220" class="tes-ring"><circle cx="110" cy="110" r="100" class="tr-bg"/><circle id="tesArc" cx="110" cy="110" r="100" class="tr-fg" pathLength="100"/></svg>'+
        '<span class="tes-count"><b id="tesCount">0</b><small id="tesTarget">/ 33</small></span>'+
        '<span class="tes-hint">Prek për të numëruar</span>'+
      '</button>'+
      '<div class="tes-ctrls">'+
        '<button class="icon-btn" id="tesUndo" type="button" aria-label="Zbrit një">'+IC.undo+'</button>'+
        '<div class="tes-targets" id="tesTargets">'+[33,99,100,0].map(function(t){return '<button type="button" data-t="'+t+'" class="tes-t'+(I.tes.target===t?' is-active':'')+'">'+(t===0?'∞':t)+'</button>'}).join('')+'</div>'+
        '<button class="icon-btn" id="tesReset" type="button" aria-label="Rifillo">'+IC.reset+'</button>'+
      '</div>'+
      '<label class="toggle-row mt-4"><div><p class="text-sm font-semibold">Tesbihatet pas namazit</p><p class="text-xs text-ink-dim">Pas 33 kalon vetë: Subhanall-llah → Elhamdu lil-lah → Allahu ekber</p></div><input type="checkbox" id="tesAuto" class="toggle"'+(I.tes.auto?' checked':'')+' /></label>'+
    '</div>'+
    '<div class="stat-row mt-3">'+
      '<div class="qstat"><span class="qstat-v" id="tesToday">0</span><span class="qstat-l">Sot</span></div>'+
      '<div class="qstat"><span class="qstat-v" id="tesRounds">0</span><span class="qstat-l">Rrethe</span></div>'+
      '<div class="qstat"><span class="qstat-v" id="tesTotal">0</span><span class="qstat-l">Gjithsej</span></div>'+
    '</div>';
  updateTes();
  $('#tesBtn',host).addEventListener('pointerdown',function(e){e.preventDefault();tesTap()});
  $('#tesUndo',host).addEventListener('click',function(){if(I.tes.count>0){I.tes.count--;I.tes.today=Math.max(0,I.tes.today-1);I.tes.total=Math.max(0,I.tes.total-1);updateTes();saveTes();hap(6)}});
  $('#tesReset',host).addEventListener('click',function(){I.tes.count=0;updateTes();saveTes();hap([10,30,10]);toast('Numëruesi u rifillua.','info',1400)});
  $('#tesTargets',host).addEventListener('click',function(e){const b=e.target.closest('[data-t]');if(!b)return;I.tes.target=parseInt(b.dataset.t,10);$$('.tes-t',host).forEach(function(x){x.classList.toggle('is-active',x===b)});updateTes();saveTes();hap(8)});
  $('#tesChips',host).addEventListener('click',function(e){const b=e.target.closest('[data-i]');if(!b)return;setDhikr(parseInt(b.dataset.i,10));hap(8)});
  $('#tesAuto',host).addEventListener('change',function(e){I.tes.auto=e.target.checked;saveTes()});
}
function setDhikr(i){
  const list=global.XR_Adhkar.TESBIH;
  I.tes.dhikr=i;I.tes.count=0;
  if(I.tes.target!==0)I.tes.target=list[i].target;
  $$('#tesChips .qfilter').forEach(function(x){x.classList.toggle('is-active',parseInt(x.dataset.i,10)===i)});
  $$('#tesTargets .tes-t').forEach(function(x){x.classList.toggle('is-active',parseInt(x.dataset.t,10)===I.tes.target)});
  const c=$('#tesChips [data-i="'+i+'"]');if(c&&c.scrollIntoView)c.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
  updateTes();saveTes();
}
function tesTap(){
  I.tes.count++;I.tes.today++;I.tes.total++;
  const btn=$('#tesBtn');if(btn){btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop')}
  if(I.tes.target>0&&I.tes.count>=I.tes.target){
    I.tes.rounds++;hap([40,50,40]);
    const done=global.XR_Adhkar.TESBIH[I.tes.dhikr];
    if(I.tes.auto&&I.tes.dhikr<2){toast(done.tr,'success',1200);setTimeout(function(){setDhikr(I.tes.dhikr+1)},350)}
    else{toast('Mashallah! '+I.tes.target+' × '+done.tr,'success',1600);I.tes.count=0}
  }else hap(10);
  updateTes();saveTes();
}
function updateTes(){
  const t=global.XR_Adhkar.TESBIH[I.tes.dhikr]||global.XR_Adhkar.TESBIH[0];
  const set=function(id,v){const e=$('#'+id);if(e)e.textContent=v};
  set('tesAr',t.ar);set('tesTr',t.tr);set('tesSq',t.sq);
  set('tesCount',I.tes.count);set('tesTarget',I.tes.target>0?'/ '+I.tes.target:'∞');
  set('tesToday',fmtNum(I.tes.today));set('tesRounds',fmtNum(I.tes.rounds));set('tesTotal',fmtNum(I.tes.total));
  const arc=$('#tesArc');
  if(arc){const pct=I.tes.target>0?Math.min(100,I.tes.count/I.tes.target*100):(I.tes.count%100);arc.style.strokeDasharray=pct+' 100'}
}

/* =====================================================================
   DHIKRI & DUATË
   ===================================================================== */
function adhState(){
  const st=Object.assign({day:null,done:{}},I.prefs.adhkar||{});
  const today=ymd(new Date());
  if(st.day!==today){st.day=today;st.done={}}
  return st;
}
function defaultCat(){const h=new Date().getHours();if(h>=3&&h<12)return'mengjes';if(h>=14&&h<21)return'mbremje';if(h>=21||h<3)return'gjumi';return'pasnamazit'}
function renderAdhkar(host){
  I.adh.state=adhState();
  if(!I.adh.catSet){I.adh.cat=defaultCat();I.adh.catSet=true}
  const cats=global.XR_Adhkar.CATEGORIES;
  host.innerHTML='<div class="tes-chips" id="adhCats">'+cats.map(function(c){return '<button type="button" class="qfilter'+(c.id===I.adh.cat?' is-active':'')+'" data-c="'+c.id+'">'+esc(c.title)+'</button>'}).join('')+'</div><div id="adhBody" class="mt-3"></div>';
  $('#adhCats',host).addEventListener('click',function(e){const b=e.target.closest('[data-c]');if(!b)return;I.adh.cat=b.dataset.c;$$('#adhCats .qfilter').forEach(function(x){x.classList.toggle('is-active',x===b)});renderAdhCat();hap(8)});
  renderAdhCat();
}
function renderAdhCat(){
  const body=$('#adhBody');if(!body)return;
  const cat=global.XR_Adhkar.CATEGORIES.find(function(c){return c.id===I.adh.cat})||global.XR_Adhkar.CATEGORIES[0];
  const done=I.adh.state.done;
  const total=cat.items.length,comp=cat.items.filter(function(it){return(done[it.id]||0)>=it.n}).length;
  body.innerHTML=
    '<div class="glass-card p-4 adh-head"><div class="adh-head-ic">'+IC[cat.icon]+'</div><div style="flex:1;min-width:0"><p class="font-display font-extrabold text-base text-sand">'+esc(cat.title)+'</p><p class="text-xs text-ink-dim">'+esc(cat.sub)+'</p>'+
    '<div class="adh-prog"><span id="adhProg" style="width:'+Math.round(comp/total*100)+'%"></span></div></div><div class="adh-frac"><b id="adhComp">'+comp+'</b>/'+total+'</div></div>'+
    '<div class="adh-list">'+cat.items.map(function(it){
      const c=Math.min(done[it.id]||0,it.n),fin=c>=it.n;
      return '<article class="adh-item'+(fin?' is-done':'')+'" data-id="'+it.id+'">'+
        '<div class="adh-top"><p class="adh-title">'+esc(it.title)+'</p><span class="adh-src">'+esc(it.src)+'</span></div>'+
        '<p class="adh-ar font-arabic" dir="rtl" lang="ar">'+esc(it.ar)+'</p>'+
        '<p class="adh-tr">'+esc(it.tr)+'</p>'+
        '<p class="adh-sq">'+esc(it.sq)+'</p>'+
        '<button type="button" class="adh-count" data-id="'+it.id+'"><span class="adh-count-ring" style="--p:'+(c/it.n*100)+'"></span><span class="adh-count-txt">'+(fin?IC.check+' U krye':('<b>'+c+'</b> / '+it.n+(it.n>1?' herë':'')))+'</span></button>'+
      '</article>';
    }).join('')+'</div>'+
    '<button type="button" id="adhResetCat" class="link-btn mt-3" style="display:block;margin:1rem auto 0">Rifillo këtë kategori</button>';
  body.querySelectorAll('.adh-count').forEach(function(b){b.addEventListener('click',function(){adhTap(b.dataset.id,cat)})});
  $('#adhResetCat').addEventListener('click',function(){cat.items.forEach(function(it){delete I.adh.state.done[it.id]});S().setPrefs({adhkar:I.adh.state});renderAdhCat()});
}
function adhTap(id,cat){
  const it=cat.items.find(function(x){return x.id===id});if(!it)return;
  const d=I.adh.state.done;
  if((d[id]||0)>=it.n)return;
  d[id]=(d[id]||0)+1;
  const fin=d[id]>=it.n;
  hap(fin?[30,40,30]:8);
  S().setPrefs({adhkar:I.adh.state});
  const art=$('.adh-item[data-id="'+id+'"]');
  if(art){
    const btn=$('.adh-count',art);
    btn.querySelector('.adh-count-ring').style.setProperty('--p',d[id]/it.n*100);
    btn.querySelector('.adh-count-txt').innerHTML=fin?IC.check+' U krye':('<b>'+d[id]+'</b> / '+it.n+(it.n>1?' herë':''));
    if(fin){
      art.classList.add('is-done');
      const comp=cat.items.filter(function(x){return(d[x.id]||0)>=x.n}).length;
      const pe=$('#adhProg');if(pe)pe.style.width=Math.round(comp/cat.items.length*100)+'%';
      const ce=$('#adhComp');if(ce)ce.textContent=comp;
      if(comp===cat.items.length)toast('Allahu e pranoftë! E përfundove: '+cat.title,'success',2600);
      const next=art.nextElementSibling;
      if(next&&!next.classList.contains('is-done'))setTimeout(function(){next.scrollIntoView({behavior:'smooth',block:'center'})},380);
    }
  }
}

/* =====================================================================
   KALENDARI ISLAM
   ===================================================================== */
function hijriMonthDays(offsetMonths){
  // gjen ditën e parë të muajit hixhri aktual (+offset muaj)
  let d=dayStart(new Date());
  let h=hijri(d);
  let guard=0;
  while(h.day!==1&&guard<35){d=addDays(d,-1);h=hijri(d);guard++}
  let steps=offsetMonths;
  while(steps>0){d=addDays(d,29);h=hijri(d);while(h.day!==1){d=addDays(d,1);h=hijri(d)}steps--}
  while(steps<0){d=addDays(d,-1);h=hijri(d);while(h.day!==1){d=addDays(d,-1);h=hijri(d)}steps++}
  const first=d,m=h.month,y=h.year,days=[];
  let cur=first;
  while(true){const hh=hijri(cur);if(hh.month!==m)break;days.push({g:cur,h:hh});cur=addDays(cur,1)}
  return{first:first,month:m,year:y,days:days};
}
async function renderCalendar(host){
  host.innerHTML='<div id="calRamadan"></div><div class="glass-card p-5 mt-3" id="calMonthCard"></div><div class="glass-card p-5 mt-3"><p class="eyebrow">Ngjarjet e ardhshme</p><div id="calEvents" class="cal-events mt-3"><span class="spinner"></span></div><p class="text-xs text-ink-dim mt-3">Datat me <span class="cal-off">BIK</span> janë nga takvimi zyrtar i Bashkësisë Islame të Kosovës; të tjerat janë llogaritje (± 1 ditë) derisa BIK t’i shpallë.</p></div>';
  renderHijriMonth();
  const evs=await upcomingEvents(14);
  const today=dayStart(new Date());
  const ce=$('#calEvents');
  if(ce)ce.innerHTML=evs.map(function(e){
    const n=daysBetween(today,e.date);
    const when=n===0?(e.ev.night?'Sonte':'Sot'):n===1?(e.ev.night?'Nesër në mbrëmje':'Nesër'):'pas '+n+' ditësh';
    return '<div class="cal-ev'+(e.ev.big?' is-big':'')+'"><div class="cal-ev-date"><b>'+e.date.getDate()+'</b><span>'+MO[e.date.getMonth()].slice(0,3)+'</span></div>'+
      '<div class="cal-ev-main"><p class="cal-ev-name">'+esc(e.ev.name)+(e.official?' <span class="cal-off">BIK</span>':'')+'</p><p class="cal-ev-sub">'+WD[e.date.getDay()]+' · '+esc(e.ev.desc)+'</p></div>'+
      '<div class="cal-ev-when'+(n<=1?' is-soon':'')+'">'+when+'</div></div>';
  }).join('');
  await renderRamadanBlock();
}
function renderHijriMonth(){
  const card=$('#calMonthCard');if(!card)return;
  const M=hijriMonthDays(I.cal.offset);
  const today=ymd(new Date());
  const lead=(M.first.getDay()+6)%7; // e hënë = 0
  const evDays={};
  EVENTS.forEach(function(ev){if(ev.m===M.month)evDays[ev.d]=ev});
  const g0=M.days[0].g,g1=M.days[M.days.length-1].g;
  const gLabel=MO[g0.getMonth()]+(g0.getMonth()!==g1.getMonth()?' – '+MO[g1.getMonth()]:'')+' '+g1.getFullYear();
  let cells='';
  for(let i=0;i<lead;i++)cells+='<span class="hc-cell is-empty"></span>';
  M.days.forEach(function(x){
    const ev=evDays[x.h.day];
    const isT=ymd(x.g)===today,isFri=x.g.getDay()===5;
    cells+='<span class="hc-cell'+(isT?' is-today':'')+(ev?' has-ev':'')+(isFri?' is-fri':'')+'" title="'+(ev?esc(ev.name):'')+'"><b>'+x.h.day+'</b><small>'+x.g.getDate()+'</small>'+(ev?'<i></i>':'')+'</span>';
  });
  card.innerHTML=
    '<div class="flex items-center justify-between"><button class="icon-btn" id="hcPrev" type="button" aria-label="Muaji para">'+IC.back+'</button>'+
    '<div class="text-center"><p class="font-display font-extrabold text-xl text-sand">'+HM[M.month-1]+' '+M.year+'</p><p class="text-xs text-ink-dim mt-1">'+gLabel+'</p></div>'+
    '<button class="icon-btn" id="hcNext" type="button" aria-label="Muaji pas" style="transform:scaleX(-1)">'+IC.back+'</button></div>'+
    '<div class="hc-grid hc-head mt-4">'+WD_SHORT.map(function(w){return '<span>'+w+'</span>'}).join('')+'</div>'+
    '<div class="hc-grid mt-2">'+cells+'</div>'+
    (Object.keys(evDays).length?'<div class="hc-legend mt-3">'+Object.keys(evDays).map(function(d){return '<span><i></i>'+d+' '+HM[M.month-1]+' — '+esc(evDays[d].name)+'</span>'}).join('')+'</div>':'')+
    (I.cal.offset!==0?'<button class="link-btn mt-3" id="hcToday" type="button">Kthehu te muaji aktual</button>':'');
  $('#hcPrev').addEventListener('click',function(){I.cal.offset--;renderHijriMonth();hap(6)});
  $('#hcNext').addEventListener('click',function(){I.cal.offset++;renderHijriMonth();hap(6)});
  const t=$('#hcToday');if(t)t.addEventListener('click',function(){I.cal.offset=0;renderHijriMonth()});
}
async function renderRamadanBlock(){
  const host=$('#calRamadan');if(!host)return;
  const R=await ramadanInfo();
  if(!R){host.innerHTML='';return}
  const today=dayStart(new Date());
  const n=daysBetween(today,R.start);
  host.innerHTML=
    '<div class="glass-card ramadan-card p-5"><div class="ramadan-moon">'+IC.moon+'</div>'+
    '<p class="eyebrow">Ramazani '+(hijri(R.start).year)+'</p>'+
    (R.inRamadan?'<p class="font-display font-extrabold text-2xl mt-1">Dita '+R.dayNum+' e Ramazanit</p>':'<p class="font-display font-extrabold text-2xl mt-1">'+(n===1?'Nesër':'Pas '+n+' ditësh')+'</p>')+
    '<p class="text-xs text-ink-dim mt-1">Fillon '+fmtDate(R.start)+(R.official?' · BIK':' · llogaritje')+'</p>'+
    '<button id="btnImsakia" class="secondary-btn mt-4" type="button" style="width:100%">Imsakia e Ramazanit</button><div id="imsakia" class="mt-3" style="display:none"></div></div>';
  $('#btnImsakia').addEventListener('click',async function(){
    const box=$('#imsakia');
    if(box.style.display!=='none'){box.style.display='none';this.textContent='Imsakia e Ramazanit';return}
    this.textContent='Mbyll imsakinë';
    box.style.display='';box.innerHTML='<span class="spinner"></span>';
    const rows=[];
    for(let i=0;i<R.days;i++){
      const d=addDays(R.start,i);
      const rec=await P().getForDate(d,{silent:true});
      rows.push({d:d,i:i+1,imsak:rec.times.Imsak||rec.times.Fajr,iftar:rec.times.Maghrib,today:ymd(d)===ymd(today)});
    }
    box.innerHTML='<div class="month-table-wrap"><table class="month-table imsak-table"><thead><tr><th>Dita</th><th>Data</th><th>Syfyri</th><th>Iftari</th></tr></thead><tbody>'+
      rows.map(function(r){return '<tr class="'+(r.today?'is-today':'')+(r.i===27?' is-kadr':'')+'"><td>'+r.i+'</td><td>'+WD[r.d.getDay()].replace('e ','').slice(0,3)+' '+fmtShort(r.d)+'</td><td>'+r.imsak+'</td><td>'+r.iftar+'</td></tr>'}).join('')+
      '</tbody></table></div><p class="text-xs text-ink-dim mt-2">Syfyri = imsaku sipas takvimit të BIK. Iftari = koha e akshamit.</p>';
  });
}

/* Widget-i në faqen kryesore: Ramazani (nëse jemi në të) ose ngjarja e ardhshme */
async function renderHomeWidget(){
  const host=$('#homeEvent');if(!host)return;
  try{
    const R=await ramadanInfo();
    const st=global.XR_UI&&global.XR_UI.state;
    if(R&&R.inRamadan&&st&&st.today){
      const t=st.today.times;
      const now=new Date();
      const iftar=P().parseTimeToDate(dayStart(now),t.Maghrib);
      const sy=P().parseTimeToDate(dayStart(now),t.Imsak||t.Fajr);
      const toIftar=iftar&&now<iftar&&(!sy||now>sy);
      host.innerHTML='<button class="glass-card home-event is-ramadan" data-goto-ib="kalendari" type="button"><div class="he-ic">'+IC.moon+'</div><div class="he-main"><p class="eyebrow">Ramazan · Dita '+R.dayNum+'</p><p class="he-title">'+(toIftar?'Iftari në '+t.Maghrib:'Syfyri në '+(t.Imsak||t.Fajr))+'</p><p class="he-sub" id="heCount" data-target="'+(toIftar?iftar.getTime():'')+'">Syfyri '+(t.Imsak||t.Fajr)+' · Iftari '+t.Maghrib+'</p></div><span class="he-arrow">'+IC.chev+'</span></button>';
    }else{
      const evs=await upcomingEvents(2);
      if(!evs.length){host.innerHTML='';return}
      const e=evs[0],n=daysBetween(new Date(),e.date);
      host.innerHTML='<button class="glass-card home-event" data-goto-ib="kalendari" type="button"><div class="he-days"><b>'+(n===0?'Sot':n)+'</b><span>'+(n===0?'':'ditë')+'</span></div><div class="he-main"><p class="eyebrow">'+(n===0?'Sot':'Ngjarja e ardhshme')+'</p><p class="he-title">'+esc(e.ev.name)+'</p><p class="he-sub">'+fmtDate(e.date)+(evs[1]?' · pastaj '+esc(evs[1].ev.name):'')+'</p></div><span class="he-arrow">'+IC.chev+'</span></button>';
    }
    $$('[data-goto-ib]',host).forEach(function(b){b.addEventListener('click',function(){open(b.getAttribute('data-goto-ib'))})});
  }catch(e){console.warn('home widget',e)}
}

/* =====================================================================
   NJOFTIMET E XHAMISË
   ===================================================================== */
const NEWS_TYPES=[['all','Të gjitha'],['info','Njoftim'],['aktivitet','Aktivitet'],['mesim','Mësim'],['xhenaze','Xhenaze'],['ramazan','Ramazan'],['bajram','Bajram']];
function newsCard(n,isNew){
  const N=global.XR_News;
  return '<article class="nw-card'+(n.ngjitur?' is-pinned':'')+(isNew?' is-new':'')+' t-'+esc(n.lloji||'info')+'">'+
    '<div class="nw-meta"><span class="nw-type">'+esc(N.typeLabel(n.lloji))+'</span>'+(n.ngjitur?'<span class="nw-pin">'+IC.pin+'I rëndësishëm</span>':'')+'<span class="nw-date">'+esc(N.fmtDate(n.data))+'</span></div>'+
    '<h3 class="nw-title">'+(isNew?'<i class="nw-dot" aria-label="I ri"></i>':'')+esc(n.titulli)+'</h3>'+
    (n.teksti?'<p class="nw-text">'+esc(n.teksti)+'</p>':'')+
    (n.ora||n.vendi?'<p class="nw-when">'+(n.ora?IC.clock:IC.place)+'<span>'+esc([n.ora?'Ora '+n.ora:'',n.vendi||''].filter(Boolean).join(' · '))+'</span></p>':'')+
  '</article>';
}
async function renderNews(host){
  const N=global.XR_News;
  if(!N){host.innerHTML='<div class="glass-card p-5"><p class="text-sm">Njoftimet nuk u ngarkuan.</p></div>';return}
  host.innerHTML='<div class="glass-card p-5"><p class="text-sm" style="color:var(--ink-dim)">Duke ngarkuar…</p></div>';
  const d=await N.data();
  const seen=N.seenSet();
  const filt=I.newsFilter||'all';
  const present={};d.active.concat(d.past).forEach(function(n){present[n.lloji||'info']=1});
  const chips=NEWS_TYPES.filter(function(t){return t[0]==='all'||present[t[0]]});
  const act=d.active.filter(function(n){return filt==='all'||(n.lloji||'info')===filt});
  const past=d.past.filter(function(n){return filt==='all'||(n.lloji||'info')===filt});
  const p=I.prefs||{};const no=Object.assign({},S().DEFAULTS.notif,p.notif||{});
  const pushOn=!!(p.notificationsEnabled&&no.news!==false);
  let h='';
  if(chips.length>2)h+='<div class="nw-chips" role="tablist">'+chips.map(function(t){return '<button type="button" class="nw-chip'+(t[0]===filt?' is-on':'')+'" data-nf="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>';
  if(act.length)h+='<div class="nw-list">'+act.map(function(n){return newsCard(n,!seen.has(N.id(n)))}).join('')+'</div>';
  else h+='<div class="glass-card nw-empty"><span class="nw-empty-ic">'+IC.news+'</span><p class="nw-empty-t">'+(filt==='all'?'Nuk ka njoftime aktive':'Nuk ka njoftime në këtë kategori')+'</p><p class="nw-empty-s">Këtu publikohen aktivitetet, mësimet, xhenazet dhe lajmet e Xhamisë së Fshatit Ratkoc.</p></div>';
  if(past.length)h+='<details class="nw-past"><summary>Njoftimet e kaluara <span>'+past.length+'</span></summary><div class="nw-list mt-3">'+past.map(function(n){return newsCard(n,false)}).join('')+'</div></details>';
  h+='<button type="button" class="glass-card nw-alert'+(pushOn?' is-on':'')+'" id="nwAlert"><span class="nw-alert-ic">'+IC.news+'</span><span class="nw-alert-m"><b>'+(pushOn?'Njoftimet në telefon janë aktive':'Merr njoftim në telefon')+'</b><small>'+(pushOn?'Do të të vijë njoftim sa herë që xhamia publikon një njoftim të ri.':'Aktivizo njoftimet që të mësosh menjëherë për çdo njoftim të ri të xhamisë.')+'</small></span><span class="nw-alert-chev">'+IC.chev+'</span></button>';
  host.innerHTML=h;
  $$('[data-nf]',host).forEach(function(b){b.addEventListener('click',function(){I.newsFilter=b.getAttribute('data-nf');hap(6);renderNews(host)})});
  const al=$('#nwAlert',host);if(al)al.addEventListener('click',function(){try{global.XR_UI.setTab('cilesimet')}catch(e){}});
  N.markSeen();
}

/* =====================================================================
   NAVIGIMI I MODULIT
   ===================================================================== */
const VIEWS={qibla:{t:'Kibla',r:renderQibla},tesbih:{t:'Tesbihu',r:renderTesbih},adhkar:{t:'Dhikri & Duatë',r:renderAdhkar},kalendari:{t:'Kalendari islam',r:renderCalendar},njoftimet:{t:'Njoftimet e xhamisë',r:renderNews}};
function renderHub(){
  const hub=$('#ibHubGrid');if(!hub||hub.dataset.ready)return;
  hub.dataset.ready='1';
  hub.innerHTML=TOOLS.map(function(t,i){return '<button class="ib-tile'+(i===0?' is-wide':'')+'" data-ib="'+t.id+'" type="button" style="--d:'+(i*60)+'ms"><span class="ib-tile-ic">'+IC[t.ic]+'</span>'+(t.id==='njoftimet'?'<span class="ib-tile-badge" id="ibNewsBadge" hidden></span>':'')+'<span class="ib-tile-t">'+t.title+'</span><span class="ib-tile-s">'+t.sub+'</span></button>'}).join('');
  $$('[data-ib]',hub).forEach(function(b){b.addEventListener('click',function(){open(b.dataset.ib)})});
  try{global.XR_News&&global.XR_News.syncBadge()}catch(e){}
}
async function open(view){
  if(!VIEWS[view])return;
  if(global.XR_UI&&global.XR_UI.state.activeTab!=='ibadeti'){I.pendingView=view;global.XR_UI.setTab('ibadeti');return}
  I.prefs=await S().getPrefs();
  I.view=view;
  $('#ibHub').style.display='none';
  const v=$('#ibView');v.style.display='';
  $('#ibViewTitle').textContent=VIEWS[view].t;
  const body=$('#ibViewBody');
  body.innerHTML='';
  VIEWS[view].r(body);
  v.style.animation='none';void v.offsetWidth;v.style.animation='';
  try{global.scrollTo({top:0,behavior:'instant'})}catch(e){global.scrollTo(0,0)}
  try{const u=new URL(global.location.href);u.searchParams.set('tab','ibadeti');u.searchParams.set('v',view);history.replaceState(null,'',u.toString())}catch(e){}
  hap(8);
}
function closeView(){
  stopCompass();
  I.view='hub';
  $('#ibView').style.display='none';
  $('#ibHub').style.display='';
  try{const u=new URL(global.location.href);u.searchParams.delete('v');history.replaceState(null,'',u.toString())}catch(e){}
}
function onEnter(){
  renderHub();
  if(I.pendingView){const v=I.pendingView;I.pendingView=null;open(v);return}
  if(I.view==='hub'){
    try{const v=new URL(global.location.href).searchParams.get('v');if(v&&VIEWS[v]){open(v);return}}catch(e){}
  }
}
function onLeave(){stopCompass()}
function onKey(e){
  if(I.view!=='tesbih'||!global.XR_UI||global.XR_UI.state.activeTab!=='ibadeti')return;
  if(e.target&&/input|select|textarea/i.test(e.target.tagName))return;
  if(e.code==='Space'||e.key==='Enter'){e.preventDefault();tesTap()}
}
async function boot(){
  if(I.booted)return;I.booted=true;
  I.prefs=await S().getPrefs();
  const b=$('#ibBack');if(b)b.addEventListener('click',function(){closeView();hap(8)});
  document.addEventListener('keydown',onKey);
  $$('[data-open-ib]').forEach(function(el){el.addEventListener('click',function(){open(el.getAttribute('data-open-ib'))})});
  renderHomeWidget();
  setInterval(renderHomeWidget,10*60000);
  document.addEventListener('prayer:source-changed',function(){renderHomeWidget()});
}

global.XR_Ibadet={boot:boot,open:open,onEnter:onEnter,onLeave:onLeave,renderHomeWidget:renderHomeWidget,upcomingEvents:upcomingEvents,ramadanInfo:ramadanInfo,qiblaBearing:qiblaBearing,IC:IC};
})(window);

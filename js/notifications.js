/* notifications.js — Njoftimet për kohët e namazit (v3.2)
 *
 * Dy shtresa që punojnë bashkë:
 *  1) PUSH NGA SERVERI (kryesorja): telefoni regjistrohet te /api/push dhe serveri
 *     (/api/cron, çdo minutë) dërgon njoftimin në kohë — edhe kur aplikacioni është
 *     i mbyllur. Në iPhone kërkon që app-i të jetë i instaluar në ekranin kryesor.
 *  2) LOKALE (rezervë): kur app-i është i hapur, njoftimet planifikohen edhe në pajisje.
 *     Të dyja përdorin të njëjtin "tag", ndaj nuk dalin dyfish.
 */
(function(global){
'use strict';
const _rt={timers:new Map(),ctx:null,initialized:false,pushCfg:null};
const KINDS_LABEL={pre:'para',onTime:'në kohë'};
const ALL=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
const GEN={Fajr:'sabahut',Sunrise:'lindjes së diellit',Dhuhr:'drekës',Asr:'ikindisë',Maghrib:'akshamit',Isha:'jacisë'};

function getPermission(){if(!('Notification' in global))return'unsupported';return Notification.permission}
async function requestPermission(){
  if(!('Notification' in global))return'unsupported';
  if(Notification.permission==='granted')return'granted';
  if(Notification.permission==='denied')return'denied';
  try{return await Notification.requestPermission()}catch(e){return'denied'}
}
function vibrate(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function isStandalone(){try{return global.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}}
function pushSupported(){return 'serviceWorker' in navigator&&'PushManager' in global&&'Notification' in global}

async function opts(){
  const p=await global.XR_Storage.getPrefs();
  const o=Object.assign({},global.XR_Storage.DEFAULTS.notif,p.notif||{});
  o.before=0; // v3.8: vetëm njoftimi kur hyn koha (kujtesa para kohës u hoq)
  return o;
}

/* Ezani: sekuencë e qetë tonesh me Web Audio */
/* Tone-only Adhan: dignified Web Audio sequence */
function playAdhan(){
  try{
    const C=global.AudioContext||global.webkitAudioContext;
    if(!C)return false;
    const ctx=_rt.ctx||new C();
    _rt.ctx=ctx;
    if(ctx.state==='suspended')ctx.resume();
    const now=ctx.currentTime;
    // Three-phase tone pattern — calm and prayerful
    const notes=[
      {f:392.00,t:0.0,d:1.2},
      {f:523.25,t:1.3,d:1.0},
      {f:587.33,t:2.4,d:1.0},
      {f:523.25,t:3.5,d:1.0},
      {f:392.00,t:4.6,d:1.8}
    ];
    const master=ctx.createGain();
    master.gain.value=0.0001;
    master.connect(ctx.destination);
    master.gain.exponentialRampToValueAtTime(0.22,now+0.05);
    master.gain.exponentialRampToValueAtTime(0.0001,now+7);
    notes.forEach(function(n){
      const osc=ctx.createOscillator();
      const g=ctx.createGain();
      osc.type='sine';
      osc.frequency.value=n.f;
      g.gain.value=0.0001;
      g.gain.exponentialRampToValueAtTime(0.5,now+n.t+0.05);
      g.gain.exponentialRampToValueAtTime(0.0001,now+n.t+n.d);
      osc.connect(g).connect(master);
      osc.start(now+n.t);
      osc.stop(now+n.t+n.d+0.05);
    });
    return true;
  }catch(e){return false}
}
function stopAdhan(){try{if(_rt.ctx){_rt.ctx.close();_rt.ctx=null}}catch(e){}}

async function _showNotification(title,body,tag,data){
  const p={body:body,icon:'assets/icons/icon-192.png',badge:'assets/icons/badge-96.png',tag:tag,data:Object.assign({url:'./index.html?tab=namazi'},data||{}),vibrate:[120,60,120],renotify:false,requireInteraction:false,lang:'sq'};
  if('serviceWorker' in navigator){
    try{const reg=await navigator.serviceWorker.getRegistration();if(reg){await reg.showNotification(title,p);return true}}catch(e){}
  }
  try{
    if('Notification' in global && Notification.permission==='granted'){
      const n=new Notification(title,p);
      n.onclick=function(){try{global.focus();n.close()}catch(e){}};
      return true;
    }
  }catch(e){}
  return false;
}

function _msg(k,kind,before,time,friday){
  const fri=friday&&k==='Dhuhr';
  const L=fri?'Xhumaja':((global.XR_Prayer&&global.XR_Prayer.PRAYER_LABELS[k])||k);
  const g=fri?'xhumasë':(GEN[k]||L.toLowerCase());
  if(k==='Sunrise'){
    if(kind==='pre')return{title:'Lindja e diellit pas '+before+' min',body:'Koha e sabahut përfundon në '+time+'.'};
    return{title:'Lindi dielli · '+time,body:'Koha e namazit të sabahut ka përfunduar.'};
  }
  if(kind==='pre')return{title:L+' · pas '+before+' minutash',body:'Koha e '+g+' hyn në '+time+'.'};
  return{title:'Hyri koha e '+g+' · '+time,body:'Allahu Ekber! Eja në namaz.'};
}

/* ---------------- Planifikimi lokal (kur app-i është i hapur) ---------------- */
function _clearTimers(){for(const id of _rt.timers.keys())clearTimeout(_rt.timers.get(id));_rt.timers.clear()}
async function scheduleForDay(date,o,prefs){
  if(!global.XR_Prayer)return;
  const rec=await global.XR_Prayer.getForDate(date,{silent:true});
  const dayKey=global.XR_Prayer.ymd(date);
  const d0=new Date(date);d0.setHours(0,0,0,0);
  ALL.forEach(function(k){
    if(!o.prayers||!o.prayers[k])return;
    const t=global.XR_Prayer.parseTimeToDate(d0,rec.times[k]);if(!t)return;
    const evs=[];
    if(o.atTime!==false)evs.push({kind:'onTime',at:t.getTime()});
    if(o.before>0)evs.push({kind:'pre',at:t.getTime()-o.before*60000});
    evs.forEach(function(ev){
      const delay=ev.at-Date.now();
      if(delay<0||delay>86460000)return;
      const id=dayKey+':'+k+':'+ev.kind;
      const tid=setTimeout(async function(){
        try{
          // Kur push-i nga serveri është aktiv, ai e shfaq njoftimin; këtu vetëm ezani/vibrimi.
          const pushOn=!!(prefs.push&&prefs.push.active);
          if(!pushOn){const m=_msg(k,ev.kind,o.before,rec.times[k],d0.getDay()===5);await _showNotification(m.title,m.body,id,{prayer:k,kind:ev.kind})}
          if(ev.kind==='onTime'){
            vibrate([180,80,180,80,180]);
            if(prefs.adhanEnabled&&k!=='Sunrise'&&document.visibilityState==='visible')playAdhan();
          }
          document.dispatchEvent(new CustomEvent('prayer:fired',{detail:{prayer:k,kind:ev.kind}}));
        }catch(e){}
      },delay);
      _rt.timers.set(id,tid);
    });
  });
}
async function rebuildSchedule(){
  _clearTimers();
  const prefs=await global.XR_Storage.getPrefs();
  if(!prefs.notificationsEnabled)return;
  const o=await opts();
  await scheduleForDay(new Date(),o,prefs);
  const tom=new Date();tom.setDate(tom.getDate()+1);
  await scheduleForDay(tom,o,prefs);
}

/* ---------------- Push nga serveri ---------------- */
function b64ToU8(b64){const pad='='.repeat((4-b64.length%4)%4);const s=atob((b64+pad).replace(/-/g,'+').replace(/_/g,'/'));const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
async function pushConfig(){
  if(_rt.pushCfg)return _rt.pushCfg;
  try{const r=await fetch('api/push',{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();_rt.pushCfg=j}catch(e){_rt.pushCfg={configured:false}}
  return _rt.pushCfg;
}
async function _reg(){if(!('serviceWorker' in navigator))return null;try{return await navigator.serviceWorker.ready}catch(e){return null}}
async function subscribePush(){
  if(!pushSupported())return{ok:false,reason:'unsupported'};
  const cfg=await pushConfig();
  if(!cfg.configured||!cfg.publicKey)return{ok:false,reason:'server'};
  const reg=await _reg();if(!reg)return{ok:false,reason:'sw'};
  try{
    let sub=await reg.pushManager.getSubscription();
    const key=b64ToU8(cfg.publicKey);
    if(sub&&sub.options&&sub.options.applicationServerKey){
      const cur=new Uint8Array(sub.options.applicationServerKey);
      if(cur.length!==key.length||cur.some(function(v,i){return v!==key[i]})){await sub.unsubscribe();sub=null}
    }
    if(!sub)sub=await Promise.race([
      reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key}),
      new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'))},12000)})
    ]);
    const o=await opts();
    const r=await fetch('api/push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'subscribe',subscription:sub.toJSON(),prefs:o})});
    if(!r.ok)throw new Error('HTTP '+r.status);
    await global.XR_Storage.setPrefs({push:{active:true,endpoint:sub.endpoint,at:Date.now()}});
    return{ok:true};
  }catch(e){
    await global.XR_Storage.setPrefs({push:{active:false}});
    return{ok:false,reason:'error',error:String(e&&e.message||e)};
  }
}
async function unsubscribePush(){
  try{
    const reg=await _reg();const sub=reg&&await reg.pushManager.getSubscription();
    if(sub){
      fetch('api/push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'unsubscribe',endpoint:sub.endpoint})}).catch(function(){});
      await sub.unsubscribe();
    }
  }catch(e){}
  await global.XR_Storage.setPrefs({push:{active:false}});
}
let _syncT=null;
function syncPushSoon(){clearTimeout(_syncT);_syncT=setTimeout(async function(){const p=await global.XR_Storage.getPrefs();if(p.notificationsEnabled&&p.push&&p.push.active)subscribePush()},700)}

/* ---------------- API publike ---------------- */
async function enable(){
  if(isIOS()&&!isStandalone())return'ios-install';
  const p=await requestPermission();
  if(p!=='granted')return p;
  await global.XR_Storage.setPrefs({notificationsEnabled:true});
  await rebuildSchedule();
  const r=await subscribePush();
  return r.ok?'granted':'granted-local';
}
async function disable(){
  await global.XR_Storage.setPrefs({notificationsEnabled:false});
  _clearTimers();
  await unsubscribePush();
}
async function setOptions(patch){
  const cur=await opts();
  const nxt=Object.assign({},cur,patch);
  if(patch.prayers)nxt.prayers=Object.assign({},cur.prayers,patch.prayers);
  await global.XR_Storage.setPrefs({notif:nxt});
  await rebuildSchedule();
  syncPushSoon();
  return nxt;
}
async function status(){
  const p=await global.XR_Storage.getPrefs();
  return{enabled:!!p.notificationsEnabled,permission:getPermission(),push:!!(p.push&&p.push.active),ios:isIOS(),standalone:isStandalone(),supported:pushSupported()};
}
async function testNotification(){
  const p=await global.XR_Storage.getPrefs();
  if(p.push&&p.push.active){
    try{
      const reg=await _reg();const sub=reg&&await reg.pushManager.getSubscription();
      if(sub){
        const r=await fetch('api/push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'test',subscription:sub.toJSON()})});
        if(r.ok)return'push';
      }
    }catch(e){}
  }
  const ok=await _showNotification('Xhamia e Ratkocit','Njoftimet funksionojnë. Do të njoftoheni për kohët e namazit.','test-'+Date.now(),{});
  vibrate([60,40,60]);
  return ok?'local':false;
}
function disableAll(){_clearTimers()}

async function init(){
  if(_rt.initialized)return;
  _rt.initialized=true;
  let _lastVis=0;
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&Date.now()-_lastVis>20000){_lastVis=Date.now();rebuildSchedule()}});
  let _rb=null;
  const RELEVANT=['notificationsEnabled','adhanEnabled','prayerSource','location','notif'];
  document.addEventListener('prefs:keys',function(ev){
    const ks=(ev.detail&&ev.detail.keys)||[];
    if(!ks.some(function(k){return RELEVANT.indexOf(k)>=0}))return;
    clearTimeout(_rb);_rb=setTimeout(function(){rebuildSchedule()},400);
  });
  document.addEventListener('prayer:source-changed',function(){rebuildSchedule()});
  global.addEventListener('online',function(){rebuildSchedule()});
  await rebuildSchedule();
  // Rifresko abonimin push një herë në ditë (serveri e mban të freskët listën)
  try{
    const p=await global.XR_Storage.getPrefs();
    if(p.notificationsEnabled&&getPermission()==='granted'&&(!p.push||!p.push.active||Date.now()-(p.push.at||0)>86400000))setTimeout(subscribePush,3000);
  }catch(e){}
}

global.XR_Notifications={getPermission:getPermission,requestPermission:requestPermission,enable:enable,disable:disable,setOptions:setOptions,status:status,rebuildSchedule:rebuildSchedule,disableAll:disableAll,testNotification:testNotification,playAdhan:playAdhan,stopAdhan:stopAdhan,vibrate:vibrate,init:init,subscribePush:subscribePush,isIOS:isIOS,isStandalone:isStandalone,pushConfig:pushConfig};
})(window);

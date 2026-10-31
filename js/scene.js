/* scene.js — Sfondi i gjallë me foton e xhamisë.
 * - Fotoja e xhamisë nga përpara si sfond i plotë (ose pamja nga lart / dinamike ditë-natë / klasik).
 * - Ngjyrimi ndryshon sipas kohës së ditës (agim, ditë, ikindi, perëndim, natë) bazuar në kohët e namazit.
 * - Paralaks i butë gjatë lëvizjes dhe "Ken Burns" shumë i lehtë (respekton "reduced motion").
 * Modul i pavarur: XR_Scene. */
(function(global){
'use strict';
const PHOTOS={
  front:{webp:'assets/bg/xhamia-front.webp',jpg:'assets/bg/xhamia-front.jpg',pos:'50% 32%'},
  aerial:{webp:'assets/bg/xhamia-aerial.webp',jpg:'assets/bg/xhamia-aerial.jpg',pos:'50% 30%'},
  night:{webp:'assets/bg/xhamia-night.webp',jpg:'assets/bg/xhamia-night.jpg',pos:'45% 40%'}
};
const SC={el:null,a:null,b:null,cur:null,period:null,raf:0,lastY:-1,motion:true,mode:'front'};
const webpOK=(function(){try{const c=document.createElement('canvas');return c.toDataURL&&c.toDataURL('image/webp').indexOf('data:image/webp')===0}catch(e){return false}})();

function reduced(){try{return global.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function prefs(){const st=global.XR_UI&&global.XR_UI.state;return(st&&st.prefs)||SC.p||{}}

/* Periudha e ditës nga kohët e sotme */
function periodNow(){
  const st=global.XR_UI&&global.XR_UI.state;
  const rec=st&&st.today;
  const now=new Date();
  const h=now.getHours()+now.getMinutes()/60;
  if(!rec||!global.XR_Prayer){
    if(h<5)return'night';if(h<7)return'dawn';if(h<11)return'morning';if(h<15)return'day';if(h<17.5)return'golden';if(h<19)return'sunset';return'night';
  }
  const d0=new Date();d0.setHours(0,0,0,0);
  const T=function(k){const t=global.XR_Prayer.parseTimeToDate(d0,rec.times[k]);return t?t.getTime():null};
  const n=now.getTime(),f=T('Imsak')||T('Fajr'),sr=T('Sunrise'),dh=T('Dhuhr'),as=T('Asr'),mg=T('Maghrib'),is=T('Isha');
  if(f&&n<f)return'night';
  if(sr&&n<sr)return'dawn';
  if(dh&&n<dh-90*60000)return'morning';
  if(as&&n<as)return'day';
  if(mg&&n<mg-50*60000)return'golden';
  if(is&&n<is)return'sunset';
  return'night';
}

function setPhoto(key,instant){
  const ph=PHOTOS[key]||PHOTOS.front;
  const url=webpOK?ph.webp:ph.jpg;
  if(SC.cur===url)return;
  SC.cur=url;
  const next=SC.a.classList.contains('is-on')?SC.b:SC.a;
  const prev=next===SC.a?SC.b:SC.a;
  const img=new Image();
  img.decoding='async';
  img.onload=function(){
    next.style.backgroundImage='url("'+url+'")';
    next.style.backgroundPosition=ph.pos;
    requestAnimationFrame(function(){
      next.classList.add('is-on');prev.classList.remove('is-on');
      document.documentElement.classList.add('bg-ready');
    });
  };
  img.onerror=function(){if(url!==ph.jpg){SC.cur=null;next.style.backgroundImage='url("'+ph.jpg+'")';next.classList.add('is-on');prev.classList.remove('is-on')}};
  img.src=url;
  if(instant){next.style.transition='none';setTimeout(function(){next.style.transition=''},50)}
}

function apply(){
  if(!SC.el)return;
  const p=prefs();
  SC.mode=p.background||'front';
  SC.motion=p.bgMotion!==false&&!reduced();
  const html=document.documentElement;
  html.classList.toggle('bg-classic',SC.mode==='classic');
  html.classList.toggle('bg-motion',SC.motion);
  const period=periodNow();
  if(period!==SC.period){
    ['night','dawn','morning','day','golden','sunset'].forEach(function(x){html.classList.remove('tod-'+x)});
    html.classList.add('tod-'+period);
    SC.period=period;
    document.dispatchEvent(new CustomEvent('scene:period',{detail:{period:period}}));
  }
  html.classList.toggle('bg-dynamic-night',SC.mode==='dynamic'&&period==='night');
  if(SC.mode==='classic')return;
  let key=SC.mode;
  if(SC.mode==='dynamic')key=(period==='night')?'night':'front';
  setPhoto(key);
}

function onScroll(){
  if(SC.raf)return;
  SC.raf=requestAnimationFrame(function(){
    SC.raf=0;
    const y=global.scrollY||0;
    if(y===SC.lastY)return;
    SC.lastY=y;
    const vh=global.innerHeight||800;
    const k=Math.min(1,y/(vh*0.9));
    const root=document.documentElement.style;
    root.setProperty('--scroll-k',k.toFixed(3));
    if(SC.motion)root.setProperty('--bg-shift',(-y*0.06).toFixed(1)+'px');
    const hdr=document.getElementById('appHeader');
    if(hdr)hdr.classList.toggle('is-scrolled',y>12);
  });
}

function buildStars(){
  const host=SC.el.querySelector('.bg-stars');if(!host||host.childElementCount)return;
  let html='';
  // yje deterministike (pa Math.random qe te mos "kercejne" ne cdo hapje)
  let seed=7;const rnd=function(){seed=(seed*9301+49297)%233280;return seed/233280};
  for(let i=0;i<46;i++){
    const x=(rnd()*100).toFixed(2),y=(rnd()*42).toFixed(2),s=(rnd()*1.6+0.6).toFixed(2),d=(rnd()*6).toFixed(2);
    html+='<i style="left:'+x+'%;top:'+y+'%;width:'+s+'px;height:'+s+'px;animation-delay:-'+d+'s"></i>';
  }
  host.innerHTML=html;
}

async function boot(){
  try{SC.p=await global.XR_Storage.getPrefs()}catch(e){SC.p={}}
  SC.el=document.getElementById('bgScene');
  if(!SC.el)return;
  SC.a=SC.el.querySelector('.bg-photo.a');SC.b=SC.el.querySelector('.bg-photo.b');
  buildStars();
  apply();
  global.addEventListener('scroll',onScroll,{passive:true});
  onScroll();
  document.addEventListener('prayer:refreshed',apply);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')apply()});
  setInterval(apply,60000);
  try{global.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',apply)}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
global.XR_Scene={apply:apply,periodNow:periodNow};
})(window);

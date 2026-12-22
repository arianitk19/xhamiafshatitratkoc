/* app.js — Bootstrap */
(function(global){
'use strict';
const APP_VERSION='3.9.0';
/* Hyrja: lë animacionin e logos të përfundojë (min. ~1.6 s), pastaj dalje e butë */
const SPLASH_MIN=2400; // hyrja zgjat të paktën 2 sekonda
let _splashDone=false;
function hideSplash(){
  if(_splashDone)return;
  const wait=Math.max(0,SPLASH_MIN-(global.performance&&performance.now?performance.now():SPLASH_MIN));
  if(wait>0){setTimeout(hideSplash,wait);return}
  _splashDone=true;
  const s=document.getElementById('splash');const a=document.getElementById('app');
  if(a){a.style.display='';a.classList.add('app-enter');setTimeout(function(){a.classList.remove('app-enter')},1000)}
  if(s)s.classList.add('hide');
  setTimeout(function(){if(s)s.remove()},1000);
}
function setVersion(){const e=document.getElementById('appVersion');if(e)e.textContent=APP_VERSION}
function handleSWMessages(){
  if(!('serviceWorker' in navigator))return;
  navigator.serviceWorker.addEventListener('message',function(ev){
    const d=ev.data||{};
    if(d.type==='PRAYER_FIRED'){if(global.XR_UI)global.XR_UI.refreshPrayerData()}
    else if(d.type==='PUSH_RESUBSCRIBE'){if(global.XR_Notifications)global.XR_Notifications.subscribePush()}
  });
}
async function start(){
  setVersion();
  try{await global.XR_UI.boot()}catch(e){console.error('UI boot failed',e)}
  requestAnimationFrame(function(){requestAnimationFrame(hideSplash)});
  try{await global.XR_Notifications.init()}catch(e){console.warn('Notif init failed',e)}
  handleSWMessages();
  try{await global.XR_Storage.purgeOldPrayers(14)}catch(e){}
  try{await global.XR_Storage.purgeFiredNotifications()}catch(e){}
  global.addEventListener('unhandledrejection',function(ev){console.warn('unhandled',ev.reason)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
else start();
setTimeout(function(){if(!_splashDone)hideSplash()},6000);
})(window);

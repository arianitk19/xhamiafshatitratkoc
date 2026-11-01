/* sw-register.js — Regjistrimi i Service Worker (puna pa internet).
 * Service worker-i është "network-first" për kodin, prandaj përditësimet shfaqen menjëherë. */
(function(global){
'use strict';
if(!('serviceWorker' in navigator)){console.info('SW not supported');return}
if(location.protocol==='file:')return;
function notifyUpdate(){if(global.XR_UI&&global.XR_UI.toast)global.XR_UI.toast('U instalua versioni i ri i aplikacionit.','success',3000)}
async function register(){
  const hadController=!!navigator.serviceWorker.controller;
  try{
    const reg=await navigator.serviceWorker.register('service-worker.js',{scope:'./',updateViaCache:'none'});
    reg.addEventListener('updatefound',function(){
      const nw=reg.installing;if(!nw)return;
      nw.addEventListener('statechange',function(){if(nw.state==='activated'&&hadController)notifyUpdate()});
    });
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){try{reg.update()}catch(e){}}});
    try{if('sync' in reg)await reg.sync.register('xr-prayer-refresh')}catch(e){}
    try{if('periodicSync' in reg)await reg.periodicSync.register('xr-prayer-periodic',{minInterval:12*60*60*1000})}catch(e){}
  }catch(e){console.warn('SW registration failed',e)}
}
if(document.readyState==='complete')register();
else global.addEventListener('load',register);
})(window);

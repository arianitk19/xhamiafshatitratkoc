/* apple-plus.js — Veçoritë në stilin e Apple (v3.3)
 *  - Pill-i i gjallë (si "Dynamic Island"): namazi i radhës + numërimi mbrapsht kur lëviz poshtë
 *  - Haptika në iPhone (iOS 18+) përmes çelësit "switch" të sistemit; vibrim në Android
 *  - "Shto në Kalendar": kohët e namazit, xhumaja dhe festat si skedar .ics (Apple/Google Calendar)
 *  - "Ndaj si foto": kartë e bukur me kohët e ditës për WhatsApp, Viber, Instagram
 *  - Rrëshqit majtas/djathtas te faqja e namazit për ditën tjetër/para
 *  - Ekrani mbetet ndezur gjatë leximit të Kuranit, tesbihut dhe kiblës (Screen Wake Lock)
 *  - Fleta e veprimeve (action sheet) në stilin iOS
 * Modul i pavarur: XR_Apple. */
(function(global){
'use strict';
const $=function(s,r){return(r||document).querySelector(s)};
const $$=function(s,r){return Array.from((r||document).querySelectorAll(s))};
function U(){return global.XR_UI}
function P(){return global.XR_Prayer}
function pad(n){return String(n).padStart(2,'0')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function toast(m,k,d){try{U().toast(m,k,d)}catch(e){}}
const MO=['Janar','Shkurt','Mars','Prill','Maj','Qershor','Korrik','Gusht','Shtator','Tetor','Nëntor','Dhjetor'];
const WD=['e Diel','e Hënë','e Martë','e Mërkurë','e Enjte','e Premte','e Shtunë'];
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function reduced(){try{return global.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}

/* ===================== HAPTIKA ===================== */
let _hapLabel=null;
function hapticsOn(){const st=U()&&U().state;return !(st&&st.prefs&&st.prefs.hapticEnabled===false)}
function iosTick(){
  // iOS 18+: klikimi i etiketës së një <input switch> jep një "tik" haptik të sistemit.
  try{
    if(!_hapLabel){
      _hapLabel=document.createElement('label');
      _hapLabel.setAttribute('aria-hidden','true');
      _hapLabel.style.cssText='position:fixed;left:-200px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;
      _hapLabel.appendChild(i);document.body.appendChild(_hapLabel);
    }
    _hapLabel.click();
  }catch(e){}
}
function haptic(pattern){
  if(!hapticsOn())return;
  try{
    if(navigator.vibrate&&!isIOS){navigator.vibrate(pattern||8);return}
    if(isIOS){iosTick();if(Array.isArray(pattern)&&pattern.length>2)setTimeout(iosTick,90)}
  }catch(e){}
}

/* ===================== FLETA E VEPRIMEVE (iOS) ===================== */
function sheet(opts){
  closeSheet(true);
  const wrap=document.createElement('div');
  wrap.className='xr-sheet';wrap.id='xrSheet';
  wrap.setAttribute('role','dialog');wrap.setAttribute('aria-modal','true');
  wrap.innerHTML='<div class="xs-backdrop"></div><div class="xs-panel" role="document">'+
    '<div class="xs-grab" aria-hidden="true"></div>'+
    (opts.title?'<p class="xs-title">'+esc(opts.title)+'</p>':'')+
    (opts.sub?'<p class="xs-sub">'+esc(opts.sub)+'</p>':'')+
    '<div class="xs-group">'+opts.actions.map(function(a,i){
      return '<button type="button" class="xs-btn" data-i="'+i+'">'+(a.icon?'<span class="xs-ic">'+a.icon+'</span>':'')+'<span class="xs-txt"><b>'+esc(a.label)+'</b>'+(a.sub?'<small>'+esc(a.sub)+'</small>':'')+'</span></button>';
    }).join('')+'</div>'+
    '<button type="button" class="xs-cancel">Anulo</button></div>';
  document.body.appendChild(wrap);
  document.documentElement.classList.add('sheet-open');
  requestAnimationFrame(function(){requestAnimationFrame(function(){wrap.classList.add('is-in')})});
  wrap.querySelector('.xs-backdrop').addEventListener('click',function(){closeSheet()});
  wrap.querySelector('.xs-cancel').addEventListener('click',function(){haptic();closeSheet()});
  $$('.xs-btn',wrap).forEach(function(b){b.addEventListener('click',function(){
    haptic();const a=opts.actions[parseInt(b.getAttribute('data-i'),10)];closeSheet();
    if(a&&a.run)setTimeout(function(){a.run()},180);
  })});
  // rrëshqit poshtë për ta mbyllur
  const panel=wrap.querySelector('.xs-panel');let y0=null,dy=0;
  panel.addEventListener('touchstart',function(e){y0=e.touches[0].clientY;dy=0;panel.style.transition='none'},{passive:true});
  panel.addEventListener('touchmove',function(e){if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);panel.style.transform='translateY('+dy+'px)'},{passive:true});
  panel.addEventListener('touchend',function(){panel.style.transition='';if(dy>90)closeSheet();else panel.style.transform='';y0=null});
  const onKey=function(e){if(e.key==='Escape'){closeSheet();document.removeEventListener('keydown',onKey)}};
  document.addEventListener('keydown',onKey);
  const first=wrap.querySelector('.xs-btn');if(first)try{first.focus({preventScroll:true})}catch(e){}
  haptic();
}
function closeSheet(instant){
  const w=$('#xrSheet');if(!w)return;
  w.id='';w.classList.remove('is-in');
  document.documentElement.classList.remove('sheet-open');
  setTimeout(function(){w.remove()},instant?0:380);
}

/* ===================== PILL-I I GJALLË ===================== */
const LP={el:null,shown:false};
function buildPill(){
  const el=document.createElement('button');
  el.type='button';el.id='livePill';el.className='live-pill';
  el.setAttribute('aria-label','Namazi i radhës');
  el.innerHTML='<span class="lp-ic" aria-hidden="true"></span><span class="lp-name">—</span><span class="lp-time tabular-nums">--:--</span><span class="lp-sep" aria-hidden="true"></span><span class="lp-cd tabular-nums">--:--</span>';
  el.addEventListener('click',function(){
    haptic();
    const st=U().state;
    if(st.activeTab!=='xhamia')U().setTab('xhamia');
    try{global.scrollTo({top:0,behavior:reduced()?'auto':'smooth'})}catch(e){global.scrollTo(0,0)}
  });
  document.body.appendChild(el);LP.el=el;
}
function pillAllowed(){
  const st=U()&&U().state;if(!st||!st.nextPrayerDate)return false;
  if(st.activeTab==='kurani'){const r=$('#quranReaderView');if(r&&r.style.display!=='none')return false}
  if(document.documentElement.classList.contains('sheet-open'))return false;
  const v=$('#galleryViewer');if(v&&v.style.display!=='none')return false;
  const qf=$('#quranFullPlayer');if(qf&&qf.style.display!=='none')return false;
  return true;
}
function updatePill(){
  if(!LP.el)return;
  const st=U().state;
  const y=global.scrollY||0;
  const threshold=st.activeTab==='xhamia'?380:140;
  const want=pillAllowed()&&y>threshold;
  if(want!==LP.shown){LP.shown=want;LP.el.classList.toggle('is-on',want);document.documentElement.classList.toggle('pill-on',want)}
  if(!want||!st.nextPrayerKey)return;
  const L=P().PRAYER_LABELS;const d=st.nextPrayerDate;
  const ic=U().PI&&U().PI[st.nextPrayerKey];
  const icEl=LP.el.querySelector('.lp-ic');if(icEl&&icEl.getAttribute('data-k')!==st.nextPrayerKey){icEl.innerHTML=ic||'';icEl.setAttribute('data-k',st.nextPrayerKey)}
  LP.el.querySelector('.lp-name').textContent=L[st.nextPrayerKey]||'';
  LP.el.querySelector('.lp-time').textContent=pad(d.getHours())+':'+pad(d.getMinutes());
  LP.el.querySelector('.lp-cd').textContent=P().formatCountdown(d.getTime()-Date.now());
  const soon=d.getTime()-Date.now()<15*60000;
  LP.el.classList.toggle('is-soon',soon);
}

/* ===================== KALENDARI (.ics) ===================== */
function icsStamp(d){return d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+'T'+pad(d.getUTCHours())+pad(d.getUTCMinutes())+'00Z'}
function icsDate(d){return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())}
function icsText(s){return String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;')}
function fold(line){
  // RFC 5545: rreshtat mbi 75 bajt palosen
  const out=[];let cur='';let bytes=0;
  for(const ch of line){const b=unescape(encodeURIComponent(ch)).length;if(bytes+b>73){out.push(cur);cur=' '+ch;bytes=1+b}else{cur+=ch;bytes+=b}}
  out.push(cur);return out.join('\r\n');
}
function buildICS(name,events){
  const now=icsStamp(new Date());
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Xhamia e Fshatit Ratkoc//Kohet e namazit//SQ','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+icsText(name),'X-WR-TIMEZONE:Europe/Belgrade'];
  events.forEach(function(e){
    L.push('BEGIN:VEVENT');
    L.push('UID:'+e.uid+'@xhamia-ratkoc');
    L.push('DTSTAMP:'+now);
    if(e.allDay){
      const n=new Date(e.start);n.setDate(n.getDate()+1);
      L.push('DTSTART;VALUE=DATE:'+icsDate(e.start));L.push('DTEND;VALUE=DATE:'+icsDate(n));
    }else{
      L.push('DTSTART:'+icsStamp(e.start));L.push('DTEND:'+icsStamp(new Date(e.start.getTime()+(e.dur||15)*60000)));
    }
    L.push(fold('SUMMARY:'+icsText(e.title)));
    if(e.desc)L.push(fold('DESCRIPTION:'+icsText(e.desc)));
    L.push(fold('LOCATION:'+icsText('Xhamia e Fshatit Ratkoc, Rahovec, Kosovë')));
    L.push('TRANSP:TRANSPARENT');
    if(e.alarm!=null){
      L.push('BEGIN:VALARM','ACTION:DISPLAY',fold('DESCRIPTION:'+icsText(e.title)),'TRIGGER:'+(e.alarm>0?'-PT'+e.alarm+'M':'PT0M'),'END:VALARM');
    }
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n')+'\r\n';
}
function deliverICS(filename,text){
  const blob=new Blob([text],{type:'text/calendar;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.rel='noopener';
  // iPhone/iPad: skedari hapet te pamja e Safarit dhe "Shto të gjitha" e fut në Kalendar.
  if(isIOS)a.target='_blank';else a.download=filename;
  document.body.appendChild(a);a.click();
  setTimeout(function(){a.remove()},500);
  setTimeout(function(){URL.revokeObjectURL(url)},60000);
  return Promise.resolve(true);
}
const CAL_LBL={Fajr:'Sabahu',Dhuhr:'Dreka',Asr:'Ikindia',Maghrib:'Akshami',Isha:'Jacia'};
async function calMonth(year,month){
  toast('Po përgatitet kalendari…','info',1400);
  const rows=await P().getMonth(year,month);
  const ev=[];
  rows.forEach(function(r){
    const d0=new Date(r.date+'T00:00:00');
    Object.keys(CAL_LBL).forEach(function(k){
      const t=P().parseTimeToDate(d0,r.times[k]);if(!t)return;
      const fri=k==='Dhuhr'&&d0.getDay()===5;
      ev.push({uid:r.date+'-'+k,start:t,dur:fri?60:15,title:(fri?'Xhumaja':CAL_LBL[k])+' · '+r.times[k],desc:'Koha e '+(fri?'namazit të xhumasë':CAL_LBL[k].toLowerCase())+' sipas '+((P().SOURCES[r.source]||{}).label||'BIK')+' për Ratkocin.',alarm:0});
    });
  });
  await deliverICS('kohet-e-namazit-'+MO[month].toLowerCase()+'-'+year+'.ics',buildICS('Kohët e namazit · Ratkoc',ev));
  toast(isIOS?'Shtyp “Shto të gjitha” në Kalendar.':'Hape skedarin për ta shtuar në kalendar.','success',4200);
}
async function calJumuah(){
  const ev=[];const d=new Date();d.setHours(0,0,0,0);
  d.setDate(d.getDate()+((5-d.getDay()+7)%7));
  for(let i=0;i<13;i++){
    const day=new Date(d);day.setDate(d.getDate()+i*7);
    const r=await P().getForDate(day,{silent:true});
    const t=P().parseTimeToDate(day,r.times.Dhuhr);if(!t)continue;
    ev.push({uid:P().ymd(day)+'-xhuma',start:t,dur:60,title:'Namazi i xhumasë · '+r.times.Dhuhr,desc:'Hytbeja dhe namazi i xhumasë në Xhaminë e Fshatit Ratkoc.',alarm:30});
  }
  await deliverICS('xhumaja-ratkoc.ics',buildICS('Xhumaja · Ratkoc',ev));
  toast('13 xhuma u përgatitën, me kujtesë 30 min para.','success',4000);
}
async function calHolidays(){
  if(!global.XR_Ibadet||!global.XR_Ibadet.upcomingEvents){toast('Festat nuk u ngarkuan.','error');return}
  const list=await global.XR_Ibadet.upcomingEvents(20);
  const ev=list.map(function(e){
    return{uid:P().ymd(e.date)+'-'+e.ev.key,start:e.date,allDay:true,title:e.ev.name+(e.ev.night?' (mbrëmja)':''),desc:e.ev.desc+(e.official?' · Data zyrtare e BIK.':' · Data e llogaritur (±1 ditë).'),alarm:null};
  });
  await deliverICS('festat-islame.ics',buildICS('Festat islame · Ratkoc',ev));
  toast(ev.length+' festa dhe netë të shenjta u përgatitën.','success',3600);
}
const IC={
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  mosque:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21v-7a7 7 0 0 1 14 0v7"/><path d="M12 7V3"/><path d="M9.5 21v-3.5a2.5 2.5 0 0 1 5 0V21"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  photo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="10" r="1.8"/><path d="m20 16-4.5-4.5L7 20"/></svg>',
  text:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
};
function openCalendarSheet(){
  const st=U().state;const base=st.viewDate||new Date();
  const y=base.getFullYear(),m=base.getMonth();
  sheet({
    title:'Shto në Kalendar',
    sub:'Kohët shfaqen te Kalendari i telefonit (Apple ose Google) me kujtesë, edhe pa internet.',
    actions:[
      {label:'Kohët e namazit · '+MO[m]+' '+y,sub:'5 namazet e çdo dite, njoftim në kohë',icon:IC.cal,run:function(){calMonth(y,m).catch(function(){toast('Kalendari nuk u krijua.','error')})}},
      {label:'Namazi i xhumasë',sub:'3 muajt e ardhshëm · kujtesë 30 min para',icon:IC.mosque,run:function(){calJumuah().catch(function(){toast('Kalendari nuk u krijua.','error')})}},
      {label:'Festat dhe netët e shenjta',sub:'Ramazani, Bajramet, Kadri, Miraxhi…',icon:IC.star,run:function(){calHolidays().catch(function(){toast('Kalendari nuk u krijua.','error')})}}
    ]
  });
}

/* ===================== NDAJ SI FOTO ===================== */
function loadImg(src){return new Promise(function(res){const i=new Image();i.onload=function(){res(i)};i.onerror=function(){res(null)};i.src=src})}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
async function renderShareCard(rec,date){
  const W=1080,H=1350;
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const ctx=c.getContext('2d');
  try{await Promise.all(["700 64px 'Cormorant Garamond'","italic 700 64px 'Cormorant Garamond'","800 40px 'Plus Jakarta Sans'","600 30px Inter","500 30px Inter"].map(function(f){return document.fonts.load(f)}))}catch(e){}
  ctx.fillStyle='#0B1020';ctx.fillRect(0,0,W,H);
  const img=await loadImg('assets/bg/xhamia-front.jpg');
  if(img){
    const s=Math.max(W/img.width,(H*0.62)/img.height);
    const iw=img.width*s,ih=img.height*s;
    ctx.drawImage(img,(W-iw)/2,-ih*0.06,iw,ih);
  }
  let g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'rgba(7,10,22,.55)');g.addColorStop(.22,'rgba(7,10,22,.15)');g.addColorStop(.42,'rgba(11,16,32,.75)');g.addColorStop(.56,'#0B1020');g.addColorStop(1,'#0B1020');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // titulli
  ctx.textAlign='center';ctx.fillStyle='rgba(233,237,247,.85)';
  ctx.font="600 24px Inter";
  if('letterSpacing' in ctx)ctx.letterSpacing='9px';
  ctx.fillText('KOHËT E NAMAZIT',W/2,92);
  if('letterSpacing' in ctx)ctx.letterSpacing='0px';
  ctx.fillStyle='#fff';ctx.font="700 78px 'Cormorant Garamond', Georgia, serif";
  ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=24;
  ctx.fillText('Xhamia e Fshatit',W/2,440);
  ctx.fillStyle='#E6CF96';ctx.font="italic 700 92px 'Cormorant Garamond', Georgia, serif";
  ctx.fillText('Ratkoc',W/2,528);
  ctx.shadowBlur=0;
  ctx.fillStyle='rgba(233,237,247,.9)';ctx.font="500 32px Inter, sans-serif";
  ctx.fillText(WD[date.getDay()].replace(/^e /,'').replace(/^./,function(x){return x.toUpperCase()})+', '+date.getDate()+' '+MO[date.getMonth()]+' '+date.getFullYear(),W/2,600);
  if(rec.hijriSq){ctx.fillStyle='#BFA46F';ctx.font="600 28px Inter, sans-serif";ctx.fillText(rec.hijriSq,W/2,646)}
  // lista
  const keys=P().ORDER;const L=P().PRAYER_LABELS;
  const x0=90,w=W-180,top=682,rowH=86,gap=12;
  const isToday=P().ymd(date)===P().ymd(new Date());
  const st=U().state;
  keys.forEach(function(k,i){
    const y=top+i*(rowH+gap);
    const cur=isToday&&st.nextPrayerKey===k&&st.nextPrayerDate&&st.nextPrayerDate.getDate()===date.getDate();
    rr(ctx,x0,y,w,rowH,26);
    if(cur){const gg=ctx.createLinearGradient(x0,0,x0+w,0);gg.addColorStop(0,'rgba(31,59,44,.95)');gg.addColorStop(1,'rgba(14,20,48,.95)');ctx.fillStyle=gg}
    else ctx.fillStyle=k==='Sunrise'?'rgba(255,255,255,.035)':'rgba(255,255,255,.06)';
    ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle=cur?'rgba(214,199,161,.7)':'rgba(255,255,255,.08)';ctx.stroke();
    ctx.textAlign='left';ctx.fillStyle=k==='Sunrise'?'rgba(233,237,247,.6)':'#E9EDF7';
    ctx.font="600 36px Inter, sans-serif";ctx.fillText(L[k],x0+40,y+rowH/2+13);
    const nw=ctx.measureText(L[k]).width;
    if(k==='Sunrise'){ctx.fillStyle='rgba(233,237,247,.42)';ctx.font="500 24px Inter, sans-serif";ctx.fillText('· nuk falet namaz',x0+40+nw+16,y+rowH/2+10)}
    ctx.textAlign='right';ctx.fillStyle=cur?'#E6CF96':(k==='Sunrise'?'rgba(233,237,247,.6)':'#fff');
    ctx.font="800 46px 'Plus Jakarta Sans', Inter, sans-serif";ctx.fillText(rec.times[k]||'--:--',x0+w-40,y+rowH/2+16);
  });
  ctx.textAlign='center';ctx.fillStyle='rgba(233,237,247,.5)';ctx.font="500 24px Inter, sans-serif";
  ctx.fillText('Burimi: '+((P().SOURCES[rec.source]||{}).label||'BIK')+' · Ratkoc, Rahovec, Kosovë',W/2,H-34);
  return new Promise(function(res){c.toBlob(function(b){res(b)},'image/jpeg',0.9)});
}
async function shareImage(){
  const st=U().state;const rec=st.viewRec||st.today;if(!rec){toast('Kohët ende po ngarkohen.','info');return}
  const date=st.viewDate||new Date();
  let blob;
  try{blob=await renderShareCard(rec,date)}catch(e){toast('Fotoja nuk u krijua.','error');return}
  if(!blob){toast('Fotoja nuk u krijua.','error');return}
  const name='kohet-e-namazit-'+P().ymd(date)+'.jpg';
  const file=new File([blob],name,{type:'image/jpeg'});
  try{
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Kohët e namazit · Ratkoc'});return}
  }catch(e){if(e&&e.name==='AbortError')return}
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(url);a.remove()},2000);
  toast('Fotoja u ruajt.','success');
}
function openShareSheet(){
  sheet({title:'Ndaj kohët e ditës',actions:[
    {label:'Si foto',sub:'Kartë e bukur për WhatsApp, Viber, Instagram',icon:IC.photo,run:shareImage},
    {label:'Si tekst',sub:'Lista e kohëve, e gatshme për mesazh',icon:IC.text,run:function(){if(global.XR_PrayerPlus)global.XR_PrayerPlus.shareDay()}}
  ]});
}

/* ===================== RRËSHQITJA E DITËVE ===================== */
function wireSwipeDays(){
  const host=$('#tab-namazi .glass-card');if(!host)return;
  let x0=0,y0=0,t0=0,track=false;
  host.addEventListener('touchstart',function(e){if(e.touches.length!==1)return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();track=true},{passive:true});
  host.addEventListener('touchend',function(e){
    if(!track)return;track=false;
    const t=e.changedTouches[0];const dx=t.clientX-x0,dy=t.clientY-y0;
    if(Math.abs(dx)<60||Math.abs(dy)>Math.abs(dx)*0.6||Date.now()-t0>700)return;
    if(e.target&&e.target.closest&&e.target.closest('input,select,.month-table-wrap'))return;
    const dir=dx<0?1:-1;
    haptic();
    const list=$('#prayerList');
    if(list&&!reduced()){list.classList.remove('slide-l','slide-r');void list.offsetWidth;list.classList.add(dir>0?'slide-l':'slide-r')}
    U().showDay(dir);
  },{passive:true});
}

/* ===================== EKRANI I NDEZUR ===================== */
const WL={sentinel:null,want:false};
function wantAwake(){
  const st=U()&&U().state;if(!st)return false;
  if(st.activeTab==='kurani'){const r=$('#quranReaderView');return !!(r&&r.style.display!=='none')}
  if(st.activeTab==='ibadeti'){const v=$('#ibView');if(!v||v.style.display==='none')return false;const t=($('#ibViewTitle')||{}).textContent||'';return /Tesbih|Kibla|Dhikri/i.test(t)}
  return false;
}
async function syncWake(){
  if(!('wakeLock' in navigator))return;
  const want=wantAwake()&&document.visibilityState==='visible';
  WL.want=want;
  try{
    if(want&&!WL.sentinel){WL.sentinel=await navigator.wakeLock.request('screen');WL.sentinel.addEventListener('release',function(){WL.sentinel=null})}
    else if(!want&&WL.sentinel){await WL.sentinel.release();WL.sentinel=null}
  }catch(e){WL.sentinel=null}
}

/* ===================== NAVIGIMI SI NË iOS ===================== */
/* Faqet e brendshme hyjnë nga e djathta ("push") dhe kthehen nga e majta ("pop"),
 * dhe mund të mbyllen duke rrëshqitur nga skaji i majtë i ekranit — si në iPhone. */
const NAV={last:'xhamia'};
const SUB={rreth:'meshume',galeria:'meshume',cilesimet:'meshume'};
function animate(el,cls){
  if(!el||reduced())return;
  el.classList.remove('ios-push','ios-pop');void el.offsetWidth;el.classList.add(cls);
  setTimeout(function(){el.classList.remove(cls)},460);
}
function onTabNav(e){
  const tab=e.detail&&e.detail.tab;const prev=NAV.last;NAV.last=tab;
  const panel=document.getElementById('tab-'+tab);
  if(SUB[tab]&&prev===SUB[tab])animate(panel,'ios-push');
  else if(SUB[prev]&&tab===SUB[prev])animate(panel,'ios-pop');
}
function visibleBack(){
  const st=U()&&U().state;if(!st)return null;
  if(SUB[st.activeTab])return $('#tab-'+st.activeTab+' .sub-back');
  if(st.activeTab==='ibadeti'){const v=$('#ibView');if(v&&v.style.display!=='none')return $('#ibBack')}
  if(st.activeTab==='kurani'){const r=$('#quranReaderView');if(r&&r.style.display!=='none')return $('#btnReaderBack')}
  return null;
}
function wireEdgeSwipe(){
  let x0=0,y0=0,t0=0,on=false;
  document.addEventListener('touchstart',function(e){
    if(e.touches.length!==1)return;const t=e.touches[0];
    on=t.clientX<28&&!!visibleBack()&&!document.documentElement.classList.contains('sheet-open');
    x0=t.clientX;y0=t.clientY;t0=Date.now();
  },{passive:true});
  document.addEventListener('touchend',function(e){
    if(!on)return;on=false;
    const t=e.changedTouches[0];const dx=t.clientX-x0,dy=Math.abs(t.clientY-y0);
    if(dx>70&&dy<dx*0.6&&Date.now()-t0<800){const b=visibleBack();if(b){haptic();b.click()}}
  },{passive:true});
}
function watchPushViews(){
  // Lexuesi i Kuranit dhe mjetet e Ibadetit hyjnë si faqe e re
  [['quranReaderView'],['ibView']].forEach(function(x){
    const el=document.getElementById(x[0]);if(!el)return;
    let was=el.style.display!=='none';
    new MutationObserver(function(){const now=el.style.display!=='none';if(now&&!was)animate(el,'ios-push');was=now}).observe(el,{attributes:true,attributeFilter:['style']});
  });
}

/* ===================== BOOT ===================== */
function addButtons(){
  // Butoni "Ndaj" i ditës hap fletën me dy mundësi (foto / tekst)
  const old=$('#btnShareDay');
  if(old){const nb=old.cloneNode(true);nb.innerHTML=nb.innerHTML.replace('Ndaj kohët e ditës','Ndaj');old.parentNode.replaceChild(nb,old);nb.addEventListener('click',function(){haptic();openShareSheet()})}
  const row=$('#dayActions');
  const cal=$('#btnAddCalendar');if(cal)cal.addEventListener('click',function(){haptic();openCalendarSheet()});
  const mc=$('#btnMonthCalendar');if(mc)mc.addEventListener('click',function(){haptic();openCalendarSheet()});
  const mm=$('#btnMoreCalendar');if(mm)mm.addEventListener('click',function(){haptic();openCalendarSheet()});
  void row;
}
function boot(){
  buildPill();
  addButtons();
  wireSwipeDays();
  wireEdgeSwipe();
  watchPushViews();
  document.addEventListener('tab:changed',onTabNav);
  try{NAV.last=U().state.activeTab}catch(e){}
  let raf=0;
  global.addEventListener('scroll',function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;updatePill()})},{passive:true});
  setInterval(updatePill,1000);
  document.addEventListener('tab:changed',function(){setTimeout(function(){updatePill();syncWake()},60)});
  document.addEventListener('visibilitychange',syncWake);
  // ndiq hapjen e lexuesit të Kuranit / mjeteve të ibadetit
  const mo=new MutationObserver(function(){updatePill();syncWake()});
  ['quranReaderView','ibView','galleryViewer','quranFullPlayer'].forEach(function(id){const el=document.getElementById(id);if(el)mo.observe(el,{attributes:true,attributeFilter:['style']})});
  const t=$('#ibViewTitle');if(t)mo.observe(t,{childList:true,characterData:true,subtree:true});
  // xhumaja në kreu: prek për ta shtuar në kalendar
  document.addEventListener('click',function(e){const j=e.target.closest&&e.target.closest('.jumuah-card');if(j){haptic();calSheetJumuah()}});
}
function calSheetJumuah(){
  sheet({title:'Namazi i xhumasë',sub:'Shto xhumatë në kalendarin e telefonit, me kujtesë 30 minuta para hytbes.',actions:[
    {label:'Shto 13 xhumatë e ardhshme',sub:'Rreth 3 muaj',icon:IC.mosque,run:function(){calJumuah().catch(function(){toast('Kalendari nuk u krijua.','error')})}},
    {label:'Të gjitha kohët e këtij muaji',sub:'5 namazet e çdo dite',icon:IC.cal,run:function(){const d=new Date();calMonth(d.getFullYear(),d.getMonth()).catch(function(){toast('Kalendari nuk u krijua.','error')})}}
  ]});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0)});else setTimeout(boot,0);
global.XR_Apple={haptic:haptic,sheet:sheet,closeSheet:closeSheet,openCalendarSheet:openCalendarSheet,openShareSheet:openShareSheet,shareImage:shareImage,renderShareCard:renderShareCard,buildICS:buildICS,isIOS:isIOS};
})(window);

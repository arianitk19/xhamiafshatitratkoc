/* api/_lib.js — Funksione të përbashkëta për njoftimet push (nuk është endpoint).
 * Kërkon variablat e mjedisit në Vercel:
 *   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (p.sh. mailto:email@domain.com)
 *   CRON_SECRET (fjalëkalim për /api/cron)
 *   KV_REST_API_URL + KV_REST_API_TOKEN   (krijohen vetë nga Vercel → Storage → Upstash Redis)
 *   ose UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 */
'use strict';
const crypto = require('crypto');

const TZ = 'Europe/Belgrade';
const BIK_URL = 'https://raw.githubusercontent.com/drilonjaha/kohet-e-namazit-kosove-json/main/kosovo-prayer-times.min.json';
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const LABELS = { Fajr:'Sabahu', Sunrise:'Lindja', Dhuhr:'Dreka', Asr:'Ikindia', Maghrib:'Akshami', Isha:'Jacia' };
const GEN = { Fajr:'sabahut', Sunrise:'lindjes së diellit', Dhuhr:'drekës', Asr:'ikindisë', Maghrib:'akshamit', Isha:'jacisë' };
const ORDER = ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
const SUBS_KEY = 'xr:subs';

/* ---------- Redis (Upstash REST) ---------- */
function redisCfg(){
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}
async function redis(cmd){
  const c = redisCfg();
  if (!c) throw new Error('Redis nuk është konfiguruar');
  const r = await fetch(c.url, { method:'POST', headers:{ Authorization:'Bearer ' + c.token, 'Content-Type':'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

/* ---------- Web Push ---------- */
let _wp = null;
function webpush(){
  if (_wp) return _wp;
  const wp = require('web-push');
  wp.setVapidDetails(process.env.VAPID_SUBJECT || 'https://xhamiafshatitratkoc.vercel.app', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  _wp = wp; return wp;
}
function pushConfigured(){ return !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && redisCfg()); }
function subId(endpoint){ return crypto.createHash('sha256').update(String(endpoint)).digest('hex').slice(0, 32); }

/* ---------- Koha lokale (Kosovë) ---------- */
function localNow(d){
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(d || new Date());
  const o = {}; parts.forEach(p => { o[p.type] = p.value; });
  const wd = new Date(Date.UTC(+o.year, +o.month - 1, +o.day)).getUTCDay();
  return { wd, y:+o.year, m:+o.month, d:+o.day, H:+o.hour, M:+o.minute, ymd: o.year + '-' + o.month + '-' + o.day, min: (+o.hour) * 60 + (+o.minute) };
}

/* ---------- Kohët e namazit (njëjtë si në aplikacion) ---------- */
let _bik = null, _bikAt = 0;
async function bikData(){
  if (_bik && Date.now() - _bikAt < 12 * 3600 * 1000) return _bik;
  const r = await fetch(BIK_URL);
  if (!r.ok) throw new Error('BIK JSON ' + r.status);
  _bik = await r.json(); _bikAt = Date.now();
  return _bik;
}
function toMin(v){ const m = String(v || '').match(/^(\d{1,2})[:.](\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : null; }
function hhmm(min){ const n = ((min % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); }
async function timesFor(m, d){
  const data = await bikData();
  const arr = data.prayer_times[MONTHS[m - 1]] || [];
  const e = arr.find(x => x.day === d);
  if (!e) return null;
  const t = { Sunrise: toMin(e.sunrise), Dhuhr: toMin(e.dhuhr), Asr: toMin(e.asr), Maghrib: toMin(e.maghrib), Isha: toMin(e.isha) };
  t.Fajr = t.Sunrise - 40; // rregulli i xhamisë: Sabahu = Lindja − 40 min (si në aplikacion)
  return t;
}

/* ---------- Teksti i njoftimeve ---------- */
function message(k, kind, before, time, friday){
  // E premte: dreka është namazi i xhumasë
  const L = (friday && k === 'Dhuhr') ? 'Xhumaja' : LABELS[k], g = (friday && k === 'Dhuhr') ? 'xhumasë' : GEN[k];
  if (k === 'Sunrise'){
    if (kind === 'pre') return { title:'Lindja e diellit pas ' + before + ' min', body:'Koha e sabahut përfundon në ' + time + '.' };
    return { title:'Lindi dielli · ' + time, body:'Koha e namazit të sabahut ka përfunduar.' };
  }
  if (kind === 'pre') return { title: L + ' · pas ' + before + ' minutash', body:'Koha e ' + g + ' hyn në ' + time + '.' };
  return { title:'Hyri koha e ' + g + ' · ' + time, body:'Allahu Ekber! Eja në namaz.' };
}

function readJson(req){
  return new Promise(resolve => {
    if (req.body && typeof req.body === 'object') return resolve(req.body);
    if (typeof req.body === 'string'){ try { return resolve(JSON.parse(req.body)); } catch(e){ return resolve({}); } }
    let b = ''; req.on('data', c => { b += c; }); req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch(e){ resolve({}); } });
  });
}
function send(res, code, obj){ res.statusCode = code; res.setHeader('Content-Type','application/json; charset=utf-8'); res.setHeader('Cache-Control','no-store'); res.end(JSON.stringify(obj)); }

module.exports = { redis, redisCfg, webpush, pushConfigured, subId, localNow, timesFor, message, hhmm, readJson, send, ORDER, LABELS, SUBS_KEY };

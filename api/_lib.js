/* api/_lib.js — Funksione të përbashkëta për njoftimet push (nuk është endpoint).
 * Kërkon variablat e mjedisit në Vercel:
 *   (opsionale) VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY — nëse mungojnë, serveri i krijon vetë
 *     herën e parë dhe i ruan në Redis (xr:vapid), kështu që mjafton vetëm lidhja e Upstash.
 *   (opsionale) CRON_SECRET — nëse vendoset, /api/cron kërkon ?key=…
 *   KV_REST_API_URL + KV_REST_API_TOKEN   (krijohen vetë nga Vercel → Storage → Upstash Redis)
 *   ose UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 */
'use strict';
const crypto = require('crypto');

const TZ = 'Europe/Belgrade';
/* Takvimi zyrtar i BIK ruhet në projekt (data/bik-YYYY.json), njëjtë si në aplikacion */
const BIK = { 2026: require('../data/bik-2026.json') };
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const LABELS = { Fajr:'Sabahu', Sunrise:'Lindja', Dhuhr:'Dreka', Asr:'Ikindia', Maghrib:'Akshami', Isha:'Jacia' };
const GEN = { Fajr:'sabahut', Sunrise:'lindjes së diellit', Dhuhr:'drekës', Asr:'ikindisë', Maghrib:'akshamit', Isha:'jacisë' };
const ORDER = ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];
const SUBS_KEY = 'xr:subs';
/* Njoftimet e xhamisë (data/njoftime.json) — çdo ndryshim në GitHub sjell një deploy të ri */
let NEWS = { njoftime: [] };
try { NEWS = require('../data/njoftime.json'); } catch (e) {}
const NEWS_TYPES = { info:'Njoftim', aktivitet:'Aktivitet', mesim:'Mësim', xhenaze:'Xhenaze', ramazan:'Ramazan', bajram:'Bajram' };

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
const VAPID_KEY = 'xr:vapid';
let _wp = null, _keys = null;
/* Çelësat VAPID: nga Environment Variables, ose të krijuar një herë dhe të ruajtur në Redis */
async function vapidKeys(){
  if (_keys) return _keys;
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY){
    _keys = { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY };
    return _keys;
  }
  let raw = await redis(['GET', VAPID_KEY]);
  if (!raw){
    const k = require('web-push').generateVAPIDKeys();
    await redis(['SET', VAPID_KEY, JSON.stringify(k), 'NX']);   // vetëm i pari fiton, edhe nëse dy thirrje vijnë njëherësh
    raw = await redis(['GET', VAPID_KEY]);
  }
  _keys = JSON.parse(raw);
  return _keys;
}
async function webpush(){
  if (_wp) return _wp;
  const k = await vapidKeys();
  const wp = require('web-push');
  wp.setVapidDetails(process.env.VAPID_SUBJECT || 'https://xhamiafshatitratkoc.vercel.app', k.publicKey, k.privateKey);
  _wp = wp; return wp;
}
function pushConfigured(){ return !!redisCfg(); }
function subId(endpoint){ return crypto.createHash('sha256').update(String(endpoint)).digest('hex').slice(0, 32); }

/* ---------- Koha lokale (Kosovë) ---------- */
function localNow(d){
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(d || new Date());
  const o = {}; parts.forEach(p => { o[p.type] = p.value; });
  const wd = new Date(Date.UTC(+o.year, +o.month - 1, +o.day)).getUTCDay();
  return { wd, y:+o.year, m:+o.month, d:+o.day, H:+o.hour, M:+o.minute, ymd: o.year + '-' + o.month + '-' + o.day, min: (+o.hour) * 60 + (+o.minute) };
}

/* ---------- Kohët e namazit (njëjtë si në aplikacion) ---------- */
function bikYearFor(y){
  const ys = Object.keys(BIK).map(Number);
  if (ys.includes(y)) return y;
  const older = ys.filter(x => x < y);
  return older.length ? Math.max(...older) : Math.min(...ys);
}
/* Ndryshimi i orës (CET/CEST) për një datë, në minuta */
function tzOffsetMin(y, m0, d){
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(new Date(Date.UTC(y, m0, d, 12)));
  const o = {}; parts.forEach(p => { o[p.type] = p.value; });
  return (+o.hour) * 60 + (+o.minute) - 720;
}
function toMin(v){ const m = String(v || '').match(/^(\d{1,2})[:.](\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : null; }
function hhmm(min){ const n = ((min % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); }
async function timesFor(m, d, y){
  y = y || new Date().getFullYear();
  const dy = bikYearFor(y);
  const data = BIK[dy];
  const arr = data.prayer_times[MONTHS[m - 1]] || [];
  let e = arr.find(x => x.day === d);
  if (!e && m === 2 && d === 29) e = arr.find(x => x.day === 28);
  if (!e) return null;
  // Vit pa takvim të vetin: e njëjta ditë, me korrigjimin e orës verore
  const delta = dy === y ? 0 : tzOffsetMin(y, m - 1, d) - tzOffsetMin(dy, m - 1, e.day);
  const t = { Sunrise: toMin(e.sunrise) + delta, Dhuhr: toMin(e.dhuhr) + delta, Asr: toMin(e.asr) + delta, Maghrib: toMin(e.maghrib) + delta, Isha: toMin(e.isha) + delta };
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

/* ---------- Njoftimet e xhamisë ---------- */
function ymdNum(s){ const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? +(m[1] + m[2] + m[3]) : null; }
/* Njoftimet që duhen dërguar tani: aktive dhe të publikuara këto 3 ditët e fundit */
function freshNews(now, list){
  const today = +now.ymd.replace(/-/g, '');
  const t = new Date(Date.UTC(now.y, now.m - 1, now.d - 3));
  const from = t.getUTCFullYear() * 10000 + (t.getUTCMonth() + 1) * 100 + t.getUTCDate();
  return ((list || NEWS).njoftime || []).filter(n => {
    if (!n || !String(n.titulli || '').trim()) return false;
    const d = ymdNum(n.data), deri = ymdNum(n.deri);
    if (!d || d > today || d < from) return false;
    return !(deri && deri < today);
  }).map(n => ({ n, id: crypto.createHash('sha256').update(String(n.data) + '|' + String(n.titulli)).digest('hex').slice(0, 20) }));
}
function newsMessage(n){
  const type = NEWS_TYPES[n.lloji] || 'Njoftim';
  let body = String(n.teksti || '').replace(/\s+/g, ' ').trim();
  if (body.length > 150) body = body.slice(0, 147).replace(/\s+\S*$/, '') + '…';
  const when = [n.ora ? 'Ora ' + n.ora : '', n.vendi || ''].filter(Boolean).join(' · ');
  return { title: type + ' · ' + String(n.titulli).trim(), body: body || when || 'Njoftim i ri nga Xhamia e Fshatit Ratkoc.' };
}

function readJson(req){
  return new Promise(resolve => {
    if (req.body && typeof req.body === 'object') return resolve(req.body);
    if (typeof req.body === 'string'){ try { return resolve(JSON.parse(req.body)); } catch(e){ return resolve({}); } }
    let b = ''; req.on('data', c => { b += c; }); req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch(e){ resolve({}); } });
  });
}
function send(res, code, obj){ res.statusCode = code; res.setHeader('Content-Type','application/json; charset=utf-8'); res.setHeader('Cache-Control','no-store'); res.end(JSON.stringify(obj)); }

module.exports = { freshNews, newsMessage, vapidKeys, redis, redisCfg, webpush, pushConfigured, subId, localNow, timesFor, message, hhmm, readJson, send, ORDER, LABELS, SUBS_KEY };

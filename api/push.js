/* api/push.js — Regjistrimi i telefonave për njoftimet e namazit.
 *   GET  /api/push                 → { configured, publicKey }
 *   POST /api/push {op:'subscribe', subscription, prefs}
 *   POST /api/push {op:'unsubscribe', endpoint}
 *   POST /api/push {op:'test', subscription}   → dërgon menjëherë një njoftim provë
 */
'use strict';
const L = require('./_lib');

function cleanPrefs(p){
  p = p || {};
  const prayers = {};
  L.ORDER.forEach(k => { prayers[k] = !!(p.prayers && p.prayers[k]); });
  const before = [0, 5, 10, 15, 30].indexOf(+p.before) >= 0 ? +p.before : 0;
  return { prayers, before, atTime: p.atTime !== false, news: p.news !== false };
}
function validSub(s){ return s && typeof s.endpoint === 'string' && /^https:\/\//.test(s.endpoint) && s.keys && s.keys.p256dh && s.keys.auth; }

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET'){
      if (!L.pushConfigured()) return L.send(res, 200, { configured: false, publicKey: null });
      const k = await L.vapidKeys();
      return L.send(res, 200, { configured: true, publicKey: k.publicKey });
    }
    if (req.method !== 'POST') return L.send(res, 405, { error: 'Metoda nuk lejohet' });
    if (!L.pushConfigured()) return L.send(res, 503, { error: 'Njoftimet push nuk janë konfiguruar në server' });
    const body = await L.readJson(req);

    if (body.op === 'subscribe'){
      if (!validSub(body.subscription)) return L.send(res, 400, { error: 'Abonim i pavlefshëm' });
      const id = L.subId(body.subscription.endpoint);
      const rec = { sub: body.subscription, prefs: cleanPrefs(body.prefs), ua: String(req.headers['user-agent'] || '').slice(0, 120), at: Date.now() };
      await L.redis(['HSET', L.SUBS_KEY, id, JSON.stringify(rec)]);
      return L.send(res, 200, { ok: true, id });
    }
    if (body.op === 'unsubscribe'){
      if (body.endpoint) await L.redis(['HDEL', L.SUBS_KEY, L.subId(body.endpoint)]);
      return L.send(res, 200, { ok: true });
    }
    if (body.op === 'test'){
      if (!validSub(body.subscription)) return L.send(res, 400, { error: 'Abonim i pavlefshëm' });
      const now = L.localNow();
      await (await L.webpush()).sendNotification(body.subscription, JSON.stringify({
        title: 'Xhamia e Ratkocit',
        body: 'Njoftimet funksionojnë. Do të njoftoheni për çdo kohë namazi, edhe kur aplikacioni është i mbyllur.',
        tag: 'test-' + now.ymd + '-' + now.min, url: './index.html?tab=namazi'
      }), { TTL: 120, urgency: 'high' });
      return L.send(res, 200, { ok: true });
    }
    return L.send(res, 400, { error: 'Veprim i panjohur' });
  } catch (e) {
    const code = e && e.statusCode;
    if (code === 404 || code === 410) return L.send(res, 410, { error: 'Abonimi ka skaduar' });
    return L.send(res, 500, { error: String((e && e.message) || e) });
  }
};

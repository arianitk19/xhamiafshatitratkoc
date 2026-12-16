/* api/cron.js — Thirret ÇDO MINUTË (nga cron-job.org ose Vercel Cron).
 * Kontrollon kohët e namazit për Ratkocin dhe u dërgon njoftim telefonave
 * që e kanë zgjedhur atë kohë (kur hyn koha dhe/ose X minuta para).
 * Mbrojtja (opsionale): nëse vendoset CRON_SECRET, kërkohet ?key=… ose "Authorization: Bearer …".
 * Pa të, thirrja është e sigurt: çdo njoftim dërgohet vetëm një herë (SET NX), dhe ?at= (provë) kërkon çelësin. */
'use strict';
const L = require('./_lib');
const WINDOW = 3; // minuta tolerancë nëse një thirrje e cron-it humbet

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  const url = new URL(req.url, 'http://x');
  const given = url.searchParams.get('key') || String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const authed = !!secret && given === secret;
  if (secret && !authed) return L.send(res, 401, { error: 'Pa autorizim' });
  if (!L.pushConfigured()) return L.send(res, 503, { error: 'Push nuk është konfiguruar' });

  try {
    const now = L.localNow(authed && url.searchParams.get('at') ? new Date(url.searchParams.get('at')) : new Date());
    const times = await L.timesFor(now.m, now.d, now.y);
    if (!times) return L.send(res, 200, { ok: true, note: 'S’ka kohë për këtë datë' });

    const flat = (await L.redis(['HGETALL', L.SUBS_KEY])) || [];
    let checked = 0, sent = 0, removed = 0;
    const jobs = [];
    for (let i = 0; i < flat.length; i += 2){
      const id = flat[i]; let rec;
      try { rec = JSON.parse(flat[i + 1]); } catch (e) { continue; }
      checked++;
      const p = rec.prefs || {};
      for (const k of L.ORDER){
        if (!p.prayers || !p.prayers[k] || times[k] == null) continue;
        const evs = [];
        if (p.atTime !== false) evs.push({ kind: 'onTime', at: times[k] });
        if (p.before > 0) evs.push({ kind: 'pre', at: times[k] - p.before });
        for (const ev of evs){
          const diff = now.min - ev.at;
          if (diff < 0 || diff >= WINDOW) continue;
          jobs.push((async () => {
            // mos e dërgo dy herë të njëjtin njoftim
            const ok = await L.redis(['SET', 'xr:sent:' + now.ymd + ':' + id + ':' + k + ':' + ev.kind, '1', 'NX', 'EX', 86400]);
            if (ok !== 'OK') return;
            const msg = L.message(k, ev.kind, p.before, L.hhmm(times[k]), now.wd === 5);
            try {
              await (await L.webpush()).sendNotification(rec.sub, JSON.stringify({ title: msg.title, body: msg.body, tag: now.ymd + ':' + k + ':' + ev.kind, url: './index.html?tab=namazi', prayer: k, kind: ev.kind }), { TTL: 600, urgency: 'high' });
              sent++;
            } catch (e) {
              if (e && (e.statusCode === 404 || e.statusCode === 410)){ await L.redis(['HDEL', L.SUBS_KEY, id]); removed++; }
            }
          })());
        }
      }
    }
    await Promise.all(jobs);
    return L.send(res, 200, { ok: true, local: now.ymd + ' ' + L.hhmm(now.min), subscribers: checked, sent, removed });
  } catch (e) {
    return L.send(res, 500, { error: String((e && e.message) || e) });
  }
};

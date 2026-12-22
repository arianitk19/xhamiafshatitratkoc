/* api/cron.js — Thirret ÇDO MINUTË (nga cron-job.org ose Vercel Cron).
 * Kontrollon kohët e namazit për Ratkocin dhe u dërgon njoftim telefonave
 * që e kanë zgjedhur atë kohë (kur hyn koha dhe/ose X minuta para).
 * Dërgon edhe njoftimet e reja të xhamisë (data/njoftime.json) një herë, ndërmjet 06:30 dhe 22:00.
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
    const times = (await L.timesFor(now.m, now.d, now.y)) || {};

    const flat = (await L.redis(['HGETALL', L.SUBS_KEY])) || [];
    let checked = 0, sent = 0, removed = 0, newsSent = 0;
    const jobs = [];
    const subs = [];
    for (let i = 0; i < flat.length; i += 2){
      try { subs.push({ id: flat[i], rec: JSON.parse(flat[i + 1]) }); } catch (e) {}
    }
    const gone = new Set();
    async function push(id, rec, payload, opts){
      try { await (await L.webpush()).sendNotification(rec.sub, JSON.stringify(payload), opts); return true; }
      catch (e) {
        if (e && (e.statusCode === 404 || e.statusCode === 410) && !gone.has(id)){ gone.add(id); await L.redis(['HDEL', L.SUBS_KEY, id]); removed++; }
        return false;
      }
    }

    /* ---- Njoftimet e xhamisë: secili dërgohet vetëm një herë (çelësi global NX) ---- */
    if (now.min >= 390 && now.min < 1320){
      for (const it of L.freshNews(now)){
        const claim = await L.redis(['SET', 'xr:news:' + it.id, '1', 'NX', 'EX', 40 * 86400]);
        if (claim !== 'OK') continue;
        const msg = L.newsMessage(it.n);
        const payload = { title: msg.title, body: msg.body, tag: 'news-' + it.id, url: './index.html?tab=ibadeti&v=njoftimet', kind: 'news' };
        for (const s of subs){
          if (s.rec.prefs && s.rec.prefs.news === false) continue;
          jobs.push(push(s.id, s.rec, payload, { TTL: 12 * 3600, urgency: 'normal' }).then(ok => { if (ok) newsSent++; }));
        }
      }
    }

    for (const { id, rec } of subs){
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
            if (await push(id, rec, { title: msg.title, body: msg.body, tag: now.ymd + ':' + k + ':' + ev.kind, url: './index.html?tab=namazi', prayer: k, kind: ev.kind }, { TTL: 600, urgency: 'high' })) sent++;
          })());
        }
      }
    }
    await Promise.all(jobs);
    return L.send(res, 200, { ok: true, local: now.ymd + ' ' + L.hhmm(now.min), subscribers: checked, sent, news: newsSent, removed });
  } catch (e) {
    return L.send(res, 500, { error: String((e && e.message) || e) });
  }
};

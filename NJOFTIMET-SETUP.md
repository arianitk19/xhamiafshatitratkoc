# Njoftimet për namaz — aktivizimi në server (një herë, ~10 minuta)

Aplikacioni i dërgon njoftimet në dy mënyra:

- **Lokale:** funksionojnë menjëherë, por vetëm kur aplikacioni është i hapur.
- **Push nga serveri:** vijnë edhe kur telefoni është i kyçur dhe aplikacioni i mbyllur. Për këto duhen hapat më poshtë.

## 1. Publiko kodin
Bëj **push** në GitHub. Vercel e publikon vetë (përfshirë folderin `api/`).

## 2. Krijo bazën e të dhënave (falas)
1. Hap Vercel dhe shko te projekti **xhamiafshatitratkoc**, pastaj te **Storage**.
2. Zgjidh **Create Database → Upstash (Redis)**, planin **Free**.
3. Shtyp **Connect to Project** dhe zgjidh këtë projekt.

Vercel i shton vetë variablat `KV_REST_API_URL` dhe `KV_REST_API_TOKEN`.

## 3. Shto çelësat
Shko te **Vercel → Settings → Environment Variables** dhe shto këto katër vlera nga skedari `.env.local`. Skedari ndodhet në folderin e projektit dhe NUK ngarkohet në GitHub.

| Emri | Vlera |
|---|---|
| `VAPID_PUBLIC_KEY` | nga `.env.local` |
| `VAPID_PRIVATE_KEY` | nga `.env.local` (sekret!) |
| `VAPID_SUBJECT` | nga `.env.local` |
| `CRON_SECRET` | nga `.env.local` (sekret!) |

Pastaj shko te **Deployments**, hap deploy-in e fundit dhe zgjidh **⋯ → Redeploy**.

Për ta kontrolluar, hap `https://xhamiafshatitratkoc.vercel.app/api/push`. Duhet të shfaqet `"configured": true`.

## 4. Ora që i dërgon njoftimet (falas)
1. Krijo një llogari falas te **https://cron-job.org**.
2. Zgjidh **Create cronjob** dhe plotëso:
   - **URL:** `https://xhamiafshatitratkoc.vercel.app/api/cron?key=CRON_SECRET`, ku `CRON_SECRET` zëvendësohet me vlerën nga `.env.local`
   - **Schedule:** Every 1 minute
3. Ruaje. Te historiku i cron-job.org çdo thirrje duhet të shfaqë `"ok": true`.

## 5. Provo
1. Në aplikacion shko te **Më shumë → Njoftimet për namaz** dhe ndize çelësin.
2. Shtyp **Provo një njoftim tani**. Duhet të shfaqet mesazhi "Njoftimi u dërgua nga serveri".

**iPhone:** njoftimet funksionojnë vetëm nga app-i i instaluar (iOS 16.4 ose më i ri). Në Safari shtyp **Share → Add to Home Screen**, hape app-in nga ikona dhe pastaj aktivizo njoftimet.

## Si funksionon
- `api/push.js` regjistron telefonat dhe ruan zgjedhjet e tyre: cilat kohë dhe sa minuta para.
- `api/cron.js` thirret çdo minutë. Llogarit kohët e BIK për Ratkocin (me të njëjtin rregull si aplikacioni: Sabahu = Lindja − 40 min) dhe dërgon njoftimet.
- Njoftimet dërgohen vetëm një herë, dhe telefonat e çregjistruar fshihen vetë.

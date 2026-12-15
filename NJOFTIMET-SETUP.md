# Njoftimet për namaz: aktivizimi në server

Ky konfigurim bëhet **një herë** dhe zgjat rreth 10 minuta. Pa të, njoftimet vijnë vetëm kur aplikacioni është i hapur. Me të, vijnë edhe kur telefoni është i kyçur dhe aplikacioni i mbyllur.

Për të parë nëse është aktiv, hap `https://xhamiafshatitratkoc.vercel.app/api/push`:
- `"configured": false`: nuk është konfiguruar ende. Ndiq hapat më poshtë.
- `"configured": true`: gjithçka është gati.

---

## 1. Baza e të dhënave (falas)
1. Hap **vercel.com** → projekti **xhamiafshatitratkoc** → skeda **Storage**.
2. Zgjidh **Create Database** (ose **Browse Marketplace**) → **Upstash** → **Redis**, planin **Free** dhe rajonin **Frankfurt (eu-central-1)**.
3. Shtyp **Connect** dhe zgjidh projektin **xhamiafshatitratkoc** për të gjitha mjediset (Production, Preview, Development).

Vercel i shton vetë variablat `KV_REST_API_URL` dhe `KV_REST_API_TOKEN`.

## 2. Çelësat (Environment Variables)
Shko te **Settings → Environment Variables** dhe shto këto katër vlera, secilën për **Production**:

| Emri | Vlera |
|---|---|
| `VAPID_PUBLIC_KEY` | çelësi publik |
| `VAPID_PRIVATE_KEY` | çelësi privat (**sekret**, mos e publiko) |
| `VAPID_SUBJECT` | `https://xhamiafshatitratkoc.vercel.app` |
| `CRON_SECRET` | një fjalëkalim i gjatë i rastësishëm (**sekret**) |

Si t'i krijosh çelësat: në kompjuter, brenda dosjes së projektit, ekzekuto
`npx web-push generate-vapid-keys`

> Çelësat **nuk** vendosen kurrë në GitHub. Skedari `.env.local` është te `.gitignore`.

## 3. Publiko sërish
Shko te **Deployments** → deploy-i i fundit → **⋯ → Redeploy**.

Pastaj hap `/api/push`. Duhet të shohësh `"configured": true`.

## 4. Ora që i dërgon njoftimet (falas)
Vercel në planin falas e lejon cron-in vetëm një herë në ditë, prandaj përdorim **cron-job.org**:
1. Krijo një llogari falas te **https://cron-job.org**.
2. Zgjidh **Create cronjob** dhe plotëso:
   - **URL:** `https://xhamiafshatitratkoc.vercel.app/api/cron?key=CRON_SECRET`, ku `CRON_SECRET` zëvendësohet me fjalëkalimin nga hapi 2.
   - **Execution schedule:** **Every 1 minute**
   - **Timezone:** Europe/Belgrade
3. Ruaje. Te **History** çdo thirrje duhet të tregojë `200` dhe `"ok": true`.

## 5. Provo në telefon
1. **iPhone:** hap faqen në Safari → **Share → Add to Home Screen**, pastaj hape aplikacionin **nga ikona** (iOS 16.4 ose më i ri).
   **Android:** Chrome → **Instalo aplikacionin** (ose përdore direkt nga Chrome).
2. Te aplikacioni: **Më shumë → Njoftimet për namaz** → ndize çelësin → **Lejo**.
3. Shtyp **Provo një njoftim tani**. Duhet të dalë mesazhi **"Njoftimi u dërgua nga serveri"** dhe njoftimi të vijë menjëherë. Provoje edhe me aplikacionin të mbyllur.

Statusi te Cilësimet:
- **"Aktive"**: njoftimet vijnë edhe me aplikacionin të mbyllur.
- **"Aktive · lokale"**: serveri nuk është konfiguruar ende (shih hapat 1–4).

---

## Si funksionon
- `api/push.js` regjistron telefonat dhe ruan zgjedhjet e tyre: cilat kohë dhe sa minuta para.
- `api/cron.js` thirret çdo minutë dhe llogarit kohët e BIK për Ratkocin, me të njëjtin rregull si aplikacioni (Sabahu = Lindja − 40 min). Pastaj dërgon njoftimet.
- Të premteve, njoftimi i drekës thotë "xhumaja".
- Çdo njoftim dërgohet vetëm një herë, edhe nëse cron-i thirret dy herë. Nëse një thirrje humbet, njoftimi dërgohet brenda 3 minutave.
- Telefonat që e çinstalojnë aplikacionin fshihen vetë nga lista.

# Njoftimet për namaz: aktivizimi në server

Ky konfigurim bëhet **një herë** dhe zgjat rreth 10 minuta. Pa të, njoftimet vijnë vetëm kur aplikacioni është i hapur. Me të, vijnë edhe kur telefoni është i kyçur dhe aplikacioni i mbyllur.

Për të parë nëse është aktiv, hap `https://xhamiafshatitratkoc.vercel.app/api/push`:
- `"configured": false`: nuk është konfiguruar ende. Ndiq hapat më poshtë.
- `"configured": true`: gjithçka është gati.

---

## 1. Baza e të dhënave (falas, me klikime)
1. Hap **vercel.com**, zgjidh projektin **xhamiafshatitratkoc** dhe shko te skeda **Storage**.
2. Zgjidh **Create Database** → **Upstash** → **Redis**, planin **Free** dhe rajonin **Frankfurt (eu-central-1)**.
3. Shtyp **Connect** te projekti **xhamiafshatitratkoc**.
4. **Deployments → ⋯ → Redeploy.**

Çelësat e njoftimeve (VAPID) nuk duhen vendosur me dorë. Serveri i krijon vetë herën e parë dhe i ruan në këtë bazë.
Nëse dëshiron, mund të vendosësh `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` te Environment Variables, dhe atëherë përdoren ato.

## 2. Ora që i dërgon njoftimet (falas)
1. Krijo një llogari te **https://cron-job.org**.
2. Zgjidh **Create cronjob** dhe plotëso:
   - **URL:** `https://xhamiafshatitratkoc.vercel.app/api/cron`
   - **Execution schedule:** **Every 1 minute**
3. Ruaje. Te **History** çdo thirrje duhet të tregojë `200` dhe `"ok": true`.

Fjalëkalimi `CRON_SECRET` është opsional. Edhe pa të, çdo njoftim dërgohet vetëm një herë, sado herë të thirret URL-ja.

## 3. Provo në telefon
1. **iPhone:** hap faqen në Safari → **Share → Add to Home Screen**, pastaj hape aplikacionin **nga ikona** (iOS 16.4 ose më i ri).
   **Android:** Chrome → **Instalo aplikacionin** (ose përdore direkt nga Chrome).
2. Te aplikacioni: **Më shumë → Njoftimet për namaz** → ndize çelësin → **Lejo**.
3. Shtyp **Provo një njoftim tani**. Duhet të dalë mesazhi **"Njoftimi u dërgua nga serveri"** dhe njoftimi të vijë menjëherë. Provoje edhe me aplikacionin të mbyllur.

Teksti nën çelësin "Më njofto për namazin":
- **"Vijnë edhe kur aplikacioni është i mbyllur"**: gjithçka punon.
- **"Vijnë kur aplikacioni është i hapur"**: serveri nuk është konfiguruar ende (shih hapat 1–2).

---

## Si funksionon
- `api/push.js` regjistron telefonat dhe ruan zgjedhjet e tyre: cilat kohë dhe sa minuta para.
- `api/cron.js` thirret çdo minutë dhe llogarit kohët e BIK për Ratkocin, me të njëjtin rregull si aplikacioni (Sabahu = Lindja − 40 min). Pastaj dërgon njoftimet.
- Të premteve, njoftimi i drekës thotë "xhumaja".
- Çdo njoftim dërgohet vetëm një herë, edhe nëse cron-i thirret dy herë. Nëse një thirrje humbet, njoftimi dërgohet brenda 3 minutave.
- Telefonat që e çinstalojnë aplikacionin fshihen vetë nga lista.

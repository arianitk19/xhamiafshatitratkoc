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

## 2. Ora që i dërgon njoftimet: GitHub Actions (automatike)
Nuk duhet bërë asgjë. Skedari `.github/workflows/njoftimet.yml` e thërret serverin çdo minutë, pa asnjë llogari tjetër.
Për repo publike është falas.
- Kontroll: te GitHub → **Actions → "Njoftimet e namazit"** duhet të shohësh xhiro që nisin çdo orë dhe punojnë rreth 90 minuta.
- Për ta nisur menjëherë: **Actions → Njoftimet e namazit → Run workflow**.
- GitHub e ndal një workflow pas 60 ditësh pa aktivitet. Ky workflow e riaktivizon vetveten në çdo xhiro, dhe nëse prapë ndalet, GitHub dërgon email dhe mjafton **Enable workflow**.

## 3. Provo në telefon
1. **iPhone:** hap faqen në Safari → **Share → Add to Home Screen**, pastaj hape aplikacionin **nga ikona** (iOS 16.4 ose më i ri).
   **Android:** Chrome → **Instalo aplikacionin** (ose përdore direkt nga Chrome).
2. Te aplikacioni: **Më shumë → Njoftimet për namaz** → ndize çelësin → **Lejo**.
3. Shtyp **Provo një njoftim tani**. Duhet të dalë mesazhi **"Njoftimi u dërgua nga serveri"** dhe njoftimi të vijë menjëherë. Provoje edhe me aplikacionin të mbyllur.

Teksti nën çelësin "Më njofto për namazin":
- **"Vijnë edhe kur aplikacioni është i mbyllur"**: gjithçka punon.
- **"Vijnë kur aplikacioni është i hapur"**: serveri nuk është konfiguruar ende (shih hapat 1–2).

---

## Si publikohet një njoftim i xhamisë

1. Në GitHub hap `data/njoftime.json` dhe shtyp lapsin (Edit).
2. Brenda `"njoftime": [ ]` shto një njoftim si ai që është në skedar (hytbeja e xhumasë): `data`, `lloji`, `titulli`, `teksti`, dhe sipas dëshirës `ora`, `vendi`, `deri`, `ngjitur`.
3. Shtyp **Commit changes**. Pas 1–2 minutash njoftimi shfaqet te Ibadeti → Njoftimet e xhamisë, dhe telefonat me njoftime aktive marrin njoftimin (ndërmjet 06:30 dhe 22:00).

## Si funksionon
- `api/push.js` regjistron telefonat dhe ruan zgjedhjet e tyre: cilat kohë dhe sa minuta para.
- `api/cron.js` thirret çdo minutë dhe llogarit kohët e BIK për Ratkocin, me të njëjtin rregull si aplikacioni (Sabahu = Lindja − 40 min). Pastaj dërgon njoftimet.
- Të premteve, njoftimi i drekës thotë "xhumaja".
- Çdo njoftim dërgohet vetëm një herë, edhe nëse cron-i thirret dy herë. Nëse një thirrje humbet, njoftimi dërgohet brenda 3 minutave.
- Telefonat që e çinstalojnë aplikacionin fshihen vetë nga lista.

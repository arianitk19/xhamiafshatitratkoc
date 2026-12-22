# Ndryshimet

## 3.9.0

- **Njoftimet e xhamisë** zënë vendin e Zekatit te Ibadeti:
  - Ekran i ri me filtra sipas kategorisë: Njoftim, Aktivitet, Mësim, Xhenaze, Ramazan, Bajram.
  - Njoftimet e rëndësishme qëndrojnë në krye. Njoftimet e reja kanë pikë ari, dhe shenja me numër shfaqet në pllakë dhe në ikonën e aplikacionit.
  - Ora dhe vendi shfaqen kur jepen. Njoftimet që kanë kaluar ruhen te "Njoftimet e kaluara".
  - "Shiko të gjitha" në faqen kryesore e hap këtë ekran.
- **Njoftim në telefon për çdo njoftim të ri të xhamisë:**
  - Vjen një herë, ndërmjet 06:30 dhe 22:00, edhe kur aplikacioni është i mbyllur.
  - Ndizet ose fiket te Cilësimet → "Njoftimet e xhamisë".
- **Zekati u hoq** nga aplikacioni.
- **Hyrja: vetëm një, minimaliste (rreth 2.4 sekonda):**
  - Në app-in e instaluar në iPhone, ekrani i nisjes dhe hyrja janë identike, kështu që nuk shfaqen më dy hyrje njëra pas tjetrës. Logoja dhe emri qëndrojnë, një dritë e butë kalon mbi vijën e artë dhe pastaj hapet aplikacioni.
  - Në shfletues, logoja shfaqet butë, pastaj vjen emri "Xhamia e Fshatit Ratkoc" dhe hapet vija e artë.
- Njoftimet publikohen duke ndryshuar `data/njoftime.json` në GitHub; si shembull është vënë njoftimi për hytbenë e xhumasë.

## 3.8.0

- **Hyrja:** ekrani i nisjes në iPhone/iPad dhe hyrja në aplikacion janë tani identike: logoja, emri "Xhamia e Fshatit Ratkoc" dhe vija e artë. Kur hapet nga ikona nuk kërcen asgjë, vetëm një kalim i butë te aplikacioni. Bismilja në arabisht u hoq nga hyrja.
- **Ibadeti:** shiriti sipër mjeteve (Kibla, Tesbihu…) u zëvendësua me një titull të thjeshtë dhe lidhjen "‹ Ibadeti", si te Cilësimet.
- **Faqja Namazi:** u hoq etiketa "BIK" pranë datës. Burimi shënohet ende poshtë.
- **Njoftimet:**
  - U hoq etiketa e statusit ("Aktive · lokale").
  - U hoq "Kujtesa para kohës": njoftimi vjen vetëm kur hyn koha e namazit.
  - Serveri krijon vetë çelësat e njoftimeve dhe i ruan në Redis, kështu që nuk duhet vendosur asnjë çelës me dorë.
  - Ora që i dërgon njoftimet është tani një **GitHub Action** (`.github/workflows/njoftimet.yml`), falas dhe pa llogari të tjera. cron-job.org nuk nevojitet më.

## 3.7.0

- **Kremi është pamja kryesore** (si letër): kartat janë të bardha me fije ari, dhe logoja e teksti marrin të gjelbrën e xhamisë. Karta e namazit të radhës, namazi aktiv dhe shiriti "Tani" mbeten të gjelbra si theks.
- **E gjelbra e plotë mbetet opsion** te Cilësimet → Tema ("E gjelbër"). Opsionet tani janë: Krem · E gjelbër · E butë · Automatike.
- Ekrani i hapjes, ekranet e hapjes për iPhone/iPad dhe paneli i desktopit janë krem, me logon e gjelbër dhe kornizë ari.
- Tema aplikohet menjëherë, pa u shfaqur për një çast ngjyra tjetër.
- Ikona e aplikacionit dhe ikona te "Më shumë" përdorin logon reale të xhamisë.
- **Hyrje e re, e butë:** logoja del nga mjegulla, emri shtrëngohet në vend, vija e artë vizatohet nga qendra dhe pastaj del bismilja. Dalja është një fade i butë dhe aplikacioni hyn me një lëvizje të lehtë. Nuk ka më kornizë dhe shirit progresi. Ekranet e nisjes së iPhone/iPad kanë logon në të njëjtin vend, që kalimi të mos kërcejë.
- Hoqa vijat anësore pranë emrit të xhamisë në krye.

## 3.6.0

### Identiteti i xhamisë, si në postimet në rrjete sociale
- **Logoja reale** (harku me hënën, pena dhe libri i hapur), e vektorizuar si SVG. Përdoret te ikonat e aplikacionit, në krye, në ekranin e hapjes, në panelin e desktopit dhe te fotoja e ndarjes.
- **Ngjyrat e postimeve:** e gjelbër `#183F35`, ar `#D9B46A`, tekst krem. Emrat e namazeve shkruhen me serif Cormorant, dhe kokat me shkronja kapitale të ndara e vijë ari.
- **Ekrani i hapjes** dhe **fotoja "Ndaj"** kanë kornizën e hollë të artë të postimeve.
- **Desktop:** paneli anësor ndërtohet si postimi (logo, emri, vija e artë, ora, namazi i radhës).

### Të thjeshtuara
- **Sfondi parazgjedhur është i gjelbër, pa foto.** Fotot e xhamisë mbeten si opsion te Cilësimet → Sfondi.
- Hoqa unazën nga faqja e namazit dhe rrethin nga karta e namazit të radhës.
- Hoqa ikametin dhe etiketat "Tani" / "Në radhë" / "Pastaj".
- Hoqa "Rahovec · Kosovë" nga titujt.

### Të dhënat e namazit
- Takvimi i BIK ruhet tani brenda aplikacionit (`data/bik-2026.json`) dhe nuk varet më nga një repo i jashtëm.
- **Rregullim për 2027:** derisa të shtohet takvimi i ri, përdoret dita përkatëse e 2026 dhe korrigjohet ndryshimi i orës verore. Pa këtë, më 28 mars dhe 25–30 tetor 2027 kohët do të dilnin gabim me një orë. I njëjti rregullim vlen edhe për serverin e njoftimeve.

## 3.5.0

### Studio e kohëve të namazit
- **Unaza 24-orëshe**, si fytyra "Solar" e Apple Watch. Çdo namaz ka hapësirën e vet kohore me ngjyrë dhe dielli ose hëna tregon orën e tanishme. Mesdita është lart, mesnata poshtë, dhe një vijë me pika shënon kohën kur dielli është mbi horizont.
- **Qendra e gjallë:** namazi aktiv dhe sa mbetet, me sekonda. Gjatë sabahut numëron deri te lindja ("mbaron sabahu"). Nga lindja deri te dreka shkruan "Paradite".
- **Lista e hapësirave:** "11:37 – 13:57" për çdo namaz, shiriti i progresit për namazin aktual, "pas 1 orë 37 min" / "para 5 orë", ikameti dhe **ndryshimi nga dita e djeshme** (+1 min).
- **Dita dhe nata:** gjatësia e ditës, gjatësia e natës, gjysma e natës dhe e treta e fundit e natës (koha e tehexhudit).
- **Shiriti i ditës** në Kreu: të gjitha kohët në një vijë, me pikën e orës së tanishme.

### Desktop
- Navigim lart, në formë kapsule, si në faqet e internetit. Shiriti i poshtëm i celularit nuk shfaqet më në desktop.
- Studio në formë paneli: unaza dhe të dhënat e natës lart, kohët poshtë në dy kolona (në tre kolona në ekrane të gjera).
- Përmbajtja përshtatet në ekranet 1280px dhe 1600px+. Shtova efekte hover, shirit lëvizës të hollë dhe titullin e errët në temën e çelët.

## 3.4.0

### Ndjesia e një aplikacioni iOS
- Faqet e brendshme (Rreth xhamisë, Galeria, Cilësimet, mjetet e Ibadetit, lexuesi i Kuranit) hyjnë nga e djathta dhe kthehen nga e majta, si në iPhone.
- **Rrëshqit nga skaji i majtë** i ekranit për t'u kthyer pas.
- Reagim i butë kur prek butonat, kartat dhe menytë. Teksti nuk zgjidhet më rastësisht me prekje të gjatë.
- Pamje më serioze: hoqa yjet që shkëlqenin në sfond, animacionin e shkëlqimit te shiriti i progresit dhe emoji-t nga njoftimet, kalendari dhe ndarja.

### Kibla
- Butoni "Aktivizo busullën" tani është menjëherë nën busull, me një hapësirë të vogël. Mesazhi i statusit del vetëm kur busulla është aktive.

### Njoftimet
- Të premteve njoftimi i drekës thotë "Hyri koha e xhumasë".
- Serveri dhe aplikacioni u testuan nga fillimi në fund: kujtesa para kohës, njoftimi në kohë, mosdërgimi dy herë dhe njoftimi provë.
- Udhëzuesi `NJOFTIMET-SETUP.md` u rishkrua, hap pas hapi.

## 3.3.0

### Të reja
- **Pill-i i gjallë (si Dynamic Island):** kur lëviz poshtë, në krye shfaqet namazi i radhës me numërimin mbrapsht. Pill-i pulson kur mbeten më pak se 15 minuta dhe, kur e prek, të kthen në Kreu.
- **Në Kalendar:** kohët e namazit të muajit, xhumatë e 3 muajve të ardhshëm dhe festat islame shtohen te Kalendari i telefonit (Apple ose Google), me kujtesë. Funksionon edhe kur njoftimet push nuk punojnë.
- **Ndaj si foto:** një kartë 1080×1350 me kohët e ditës dhe foton e xhamisë, gati për WhatsApp, Viber ose Instagram.
- **Rrëshqitja e ditëve:** te faqja Namazi rrëshqit majtas ose djathtas për ditën tjetër ose të mëparshme.
- **Ekrani mbetet ndezur** gjatë leximit të Kuranit, tesbihut, kiblës dhe dhikrit.
- **Haptika në iPhone** (iOS 18+), krahas vibrimit ekzistues në Android.
- **Shenja në ikonë** (badge) për njoftimet e reja të xhamisë. Njoftimet e palexuara kanë një pikë blu.
- **Tema "Automatike":** ndjek pamjen e telefonit, e çelët ose e errët.
- **Ekranet e hapjes për iPhone/iPad:** iOS nuk shfaq më ekran të bardhë kur hapet aplikacioni.
- **Fontet ruhen lokalisht**, pa Google Fonts. Aplikacioni ngarkohet më shpejt, punon plotësisht pa internet dhe shenjat e ajeteve në arabisht dalin gjithmonë saktë.
- Fleta e veprimeve në stilin iOS (mbyllet duke e rrëshqitur poshtë).

### Rregullime
- Unaza e progresit të "Namazi i radhës" mbetej bosh pas mesnatës.
- Te karta kryesore numërimi shfaqej dy herë. Tani poshtë del teksti "pas 5 orësh e 48 min".
- Shiriti i mjeteve të Ibadetit (Kibla, Tesbihu, …) mbulonte titullin dhe gradët e kiblës.
- Tema e çelët: shumë tekste nuk lexoheshin (të bardha mbi sfond të bardhë, ari mbi krem). E gjithë tema u ribë me kontrast të saktë.
- Teksti i faqes "Rreth xhamisë" nuk shihej në temën e çelët.

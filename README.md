# FAN/STAGE · Echipa POWER

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Montserrat&weight=800&size=25&pause=1000&color=FF4081&center=true&vCenter=true&repeat=false&width=750&lines=Nu+fi+doar+un+utilizator%2C+fii+un+PowerFan!" alt="Nu fi doar un utilizator, fii un PowerFan!">

![FAN/STAGE](https://img.shields.io/badge/FAN%2FSTAGE-FF4081?style=for-the-badge)
![POWER](https://img.shields.io/badge/TEAM-POWER-FF4081?style=for-the-badge)
![HACKSTAGE](https://img.shields.io/badge/HACKSTAGE-2026-FF4081?style=for-the-badge)

</div>

FAN/STAGE este o aplicație-joc dedicată promovării artiștilor la început de drum, prin implicarea activă a fanilor. Fanii primesc misiuni zilnice și misiuni speciale prin care promovează pe rețelele sociale piese și artiști noi Global Records. Pentru ele câștigă puncte (duble pentru artistul lunii), urcă în niveluri și în clasament, iar **activitatea lor este verificată de AI, direct pe platformă**. Punctele se schimbă pe merch, reduceri la bilete și acces exclusiv. La finalul fiecărui sezon, liderul clasamentului își alege premiul: la prima victorie, bilete backstage/VIP sau o zi surpriză în studiourile Global Records; la a doua, propunerea unei colaborări între doi artiști, o zi în studio cu artistul preferat sau trimiterea propriei piese la label pentru feedback (vezi *Premiile câștigătorului*).

Artiștii câștigă vizibilitate, iar fanii sunt răsplătiți.

## Ce e special la FAN/STAGE

| | |
|---|---|
| 🤖 **AI-ul verifică pe bune, direct pe platformă** | Nu „bifezi că ai făcut”. AI-ul citește comentariul tău de pe YouTube sau clipul tău de pe TikTok, verifică dacă e al tău, dacă e la piesa potrivită și dacă e un mesaj real. Apoi îți spune exact de ce a aprobat sau a respins. |
| 🔒 **Artistul misterios** | În fiecare sezon, artistul lunii e un secret. Primești un indiciu nou în fiecare zi, iar cine ghicește mai devreme ia mai multe puncte. După dezvăluire, misiunile lui dau **puncte duble**. |
| 💿 **Pick-up 3D construit din cod** | Pe prima pagină e un pick-up 3D făcut în three.js, fără modele și fără video. Camera se mișcă odată cu scroll-ul, lumina urmărește cursorul, iar dacă **ții apăsat**, discul se învârte pe un beat generat live. |
| 🎠 **Carusel 3D cu artiștii** | Cardurile artiștilor se trag cu mouse-ul sau cu degetul, cu efect de dizolvare în pixeli la schimbare. Fiecare artist are fragmentul oficial de 30 s din cea mai nouă piesă, ascultat direct în aplicație. |
| 🎮 **Un joc muzical nou în fiecare zi** | 7 jocuri: ghicește piesa după emoji, puzzle cu artistul, din ce album e piesa, continuă titlul, ghicește după indicii și altele. Cu FAN/STAGE Pass primești și un joc bonus zilnic. |
| 💥 **Fiecare reușită se simte** | O ștampilă „APROBAT” se trântește pe ecran, punctele sar din scor („+60 XP”), confetti magenta. Cursorul e o notă muzicală care se leagănă, iar sunetele interfeței sunt generate live, fără fișiere audio. |
| 🏆 **Premii pe care nu le cumperi** | Câștigătorul sezonului alege: backstage, o zi surpriză în studiourile Global Records, o colaborare propusă de el sau feedback de la label pe propria piesă. |
| 💸 **Model de business care merge deja** | Misiunile sponsorizate de branduri sunt verificate de AI și aprobate de un om, iar brandul primește un raport cu costul pe clip. Pass-ul de abonament dă FanCoins în plus, fără să strice corectitudinea clasamentului. |

<p align="center"><img src="docs/12-pickup-3d.png" width="720" alt="Pick-up-ul 3D de pe prima pagină: ții apăsat și pornește un beat generat live"></p>

<p align="center">
  <img src="docs/13-carousel.png" width="720" alt="Caruselul 3D cu artiștii Global Records și fragmentul de 30 s din cea mai nouă piesă">
</p>

| Artistul misterios | Verdictul AI |
|---|---|
| <img src="docs/14-mystery-artist.png" width="360" alt="Indiciile zilei pentru artistul misterios, cu XP care scade cu fiecare zi"> | <img src="docs/16-stamp.png" width="360" alt="Ștampila RESPINS, cu motivul"> |
| **Verificare TikTok, cu motivul respingerii** | **Misiune sponsorizată (brand fictiv)** |
| <img src="docs/15-tiktok-verdict.png" width="360" alt="Misiunea sponsorizată verificată pe TikTok: respinsă, cu verificarea care nu a trecut"> | <img src="docs/17-sponsored-mission.png" width="360" alt="Misiunea Volta Energy (demo) cu hashtag-ul și eticheta de reclamă cerute"> |

**Încearcă în 2 minute:** deschide [aplicația](https://frontend-one-weld-pb6owqa109.vercel.app), ține apăsat pe pick-up, trage de caruselul cu artiști, joacă jocul zilei, apoi apasă butoanele **S1–S4** ca să vezi cum trece un sezon întreg: indicii, dezvăluirea artistului și finala.

## Linkuri

| | |
|---|---|
| **Prototip live** (merge pe telefon și pe laptop) | **https://frontend-one-weld-pb6owqa109.vercel.app** |
| Prezentare (PDF) | [docs/FANSTAGE-POWER-prezentare.pdf](docs/FANSTAGE-POWER-prezentare.pdf) |
| Prezentare (PowerPoint) | [docs/FANSTAGE-POWER-prezentare.pptx](docs/FANSTAGE-POWER-prezentare.pptx) |
| Video de promovare (vertical, 12 s) | [docs/fanstage-promo.mp4](docs/fanstage-promo.mp4) |
| API backend (FastAPI, documentație) | https://fanstage-power-api.onrender.com/docs |

> Backend-ul rulează pe planul gratuit Render: după 15 minute fără vizite „adoarme”, iar prima verificare AI poate dura până la un minut. Apoi răspunde normal.

<p>
  <img src="docs/01-hero.png" width="160" alt="Ecranul Descoperă">
  <img src="docs/06-mission-open.png" width="160" alt="O misiune pentru artistul lunii, cu puncte duble">
  <img src="docs/11-stamp.png" width="160" alt="Misiune aprobată de AI">
  <img src="docs/07-ranking.png" width="160" alt="Clasamentul sezonului">
  <img src="docs/08-shop.png" width="160" alt="Magazinul cu premii">
</p>

## Problema

- Piesele artiștilor la început de drum se pierd printre miile de lansări de pe rețele.
- Fanii care distribuie, comentează sau merg la concerte nu primesc nimic în schimb.
- Label-ul nu are o imagine clară a fanilor activi și a pieselor care prind la public.

## Cum funcționează

1. **Misiuni.** Fanul alege artistul și piesa pe care le promovează: comentează la clipul piesei, postează un clip cu ea, o distribuie sau merge la concert.
2. **Verificare AI.** Trimite linkul dovezii. Backend-ul citește dovada direct de pe platformă și o verifică (vezi mai jos).
3. **Puncte și niveluri.** XP pentru clasament, FanCoins pentru magazin și 13 badge-uri pe profil.
4. **Premii.** Merch, bilete, album semnat, acces exclusiv. Câștigătorul sezonului își alege un premiu mare (vezi mai jos).

### Premiile câștigătorului

Fanul lunii alege **una** dintre variante. Cu fiecare sezon câștigat se deblochează premii mai mari:

| Victoria | Variante |
|---|---|
| **Prima victorie** | **Backstage / VIP, 2 bilete** la concertul unui artist ales de el · **O zi surpriză la studio**: o zi aleasă la întâmplare în studiourile Global Records, fără să știe ce artiști va întâlni |
| **A doua victorie** | **Propune o colaborare**: alege doi artiști Global Records pe care vrea să-i audă împreună · **În studio cu artistul tău**: petrece timp în studio cât artistul înregistrează · **Trimite-ți piesa la label**: trimite o piesă proprie echipei A&R și primește feedback scris |

Pentru colaborări și sesiuni de studio, decizia finală rămâne la artiști și la label.

### Sezonul de 4 săptămâni

| Săptămâna | Ce se întâmplă |
|---|---|
| **S1 · Artist secret** | Sezonul începe, artistul lunii e un mister. |
| **S2 · Indicii zilnice** | Câte un indiciu pe zi, luat din piesele reale ale artistului. Cine ghicește primul ia mai multe puncte. |
| **S3 · Anunț + 2X** | Artistul e dezvăluit. Apare o rubrică de misiuni doar pentru el, cu **puncte duble**. |
| **S4 · Finala** | Continuă misiunile 2X. La final se alege **fanul lunii**, care își alege premiul (vezi *Premiile câștigătorului*). |

În aplicație, butoanele **S1–S4** permit juriului să vadă fiecare săptămână fără să aștepte o lună.

### Verificarea AI pe YouTube

![AI Validator](https://img.shields.io/badge/AI-VALIDATOR-FF4081?style=flat-square)
![YouTube](https://img.shields.io/badge/YouTube-Data_API_v3-FF4081?style=flat-square)
![Gemini](https://img.shields.io/badge/Google-Gemini-FF4081?style=flat-square)

Fanul lipește linkul comentariului său de pe YouTube. Backend-ul:

1. **citește comentariul de pe YouTube** prin YouTube Data API v3: autorul, clipul și textul;
2. verifică că **autorul este contul fanului**, că **clipul este al artistului** și că **titlul clipului conține piesa aleasă** (piesa e validată și prin iTunes Search API);
3. trimite textul la **Gemini**, care verifică dacă mesajul e real și **pozitiv**: nu spam, nu ofensator, nu fără legătură cu piesa;
4. respinge **linkurile folosite a doua oară**.

Rezultatul e *aprobat*, *respins cu motiv* sau *în verificare* (la echipă, când nu e sigur).

Teste reale pe clipul oficial INNA x Sean Paul · Up:

| Ce trimite fanul | Ce decide aplicația |
|---|---|
| „Îmi place mult, e super piesă” | Aprobat |
| „Nu îmi place primul vers” | Respins: misiunea e să promovezi piesa |
| „follow me pls” | Respins: spam |
| Comentariul altui utilizator | Respins: scris de altcineva |
| Comentariu la clipul altei piese | Respins: clipul e al altei piese |
| Același link a doua oară | Respins: linkul a mai fost folosit |

### Verificarea AI pe TikTok

![TikTok](https://img.shields.io/badge/TikTok-Login_Kit-FF4081?style=flat-square)

Fanul se conectează cu **contul lui de TikTok** (TikTok Login Kit, cu acordul lui). Backend-ul:

1. citește clipurile publice postate recent de fan, prin API-ul oficial TikTok;
2. trimite la Gemini **descrierea și imaginea de copertă** a fiecărui clip nou, ca să vadă dacă e făcut cu piesa sau despre artist și dacă e un mesaj real și pozitiv;
3. fără AI disponibil, descrierea trebuie să pomenească artistul sau piesa;
4. respinge clipurile folosite deja la altă misiune.

Dacă fanul nu are niciun clip nou, misiunea e respinsă cu un mesaj clar, fără listă de verificări. La un clip respins se văd doar verificările care nu au trecut.

> Aplicația TikTok e în modul **sandbox**: conectarea merge doar cu conturile de test adăugate de echipă. Pentru publicul larg trebuie aprobarea TikTok.

### Celelalte misiuni

- **Repost:** API-ul TikTok nu arată reposturile, așa că fanul trimite un **screenshot**, pe care Gemini îl citește (artistul, piesa, dacă e chiar un repost).
- **Abonare pe YouTube:** aplicația deschide căutarea canalului artistului pe YouTube; abonarea e marcată ca simulată în demo.
- **Concert:** codul de pe bilet (în demo: `GR-2026-DEMO`).
- Fiecare tip de misiune are **lista lui de verificări**, pe care fanul o vede la rezultat.

### Implicare zilnică

- **Joacă:** câte un mini-joc muzical pe zi (emoji, puzzle, albume, indicii).
- **Descoperă:** fragmente oficiale de 30 s din cea mai nouă piesă a fiecărui artist (iTunes Search API), ascultate direct în aplicație.
- **Artistul misterios:** indiciul zilei.
- **Clasament din baza de date:** clasamentul sezonului vine din Supabase (`GET /api/leaderboard`), cu fani fictivi. Dacă serverul nu răspunde, aplicația folosește date locale.

## Monetizare (funcționează în demo)

![Monetizare](https://img.shields.io/badge/MONETIZARE-DEMO-FF4081?style=flat-square)

- **Misiuni sponsorizate.** Un brand plătește pentru o misiune, de exemplu „Fă un clip cu piesa nouă și #VoltaVibes” (brand fictiv, *Volta Energy (demo)*). Fanii primesc **FanCoins duble**.
  - AI-ul verifică automat **hashtag-ul brandului** și **eticheta de reclamă** (#ad, #publicitate, #sponsorizat…). Fără ele, clipul e respins.
  - Dacă trec, clipul ajunge la echipă: **aprobarea finală o dă un om**, pentru că brandul plătește pentru conținut.
  - În **Admin → Campanii sponsorizate**, brandul vede un raport: clipuri aprobate, obiectiv, buget și **cost pe clip**.
- **FAN/STAGE Pass** (19 lei/lună, plată simulată). Dă **+50% FanCoins** pe misiuni și **un joc bonus pe zi**. Bonusul e doar la FanCoins, nu la XP, așa că clasamentul rămâne corect pentru toți.
- **Premiu la a doua victorie: „Trimite-ți piesa la label”.** Fanul care face și muzică trimite o piesă la echipa A&R Global Records și primește feedback scris. Platforma ajută și la descoperirea artiștilor noi dintre fani.

## Avantajele aplicației

- **Verificare reală, nu pe încredere.** AI-ul citește dovada direct de pe platformă (autorul, clipul, piesa, textul), nu din screenshoturi care se pot falsifica. Punctele ajung doar la activitate reală.
- **Promovare organică, de la oameni reali.** Comentariile și clipurile vin de la fani adevărați, cu cuvintele lor. Algoritmii rețelelor sociale răsplătesc exact acest tip de activitate.
- **Reflector pe artiștii noi.** Sezonul cu artistul misterios și misiunile cu puncte duble mută atenția fanilor de pe numele mari pe artiștii la început de drum.
- **Fanii sunt răsplătiți concret.** Merch, bilete, album semnat, acces exclusiv și, pentru câștigătorul sezonului, premii mari la alegere: backstage, o zi la studio, o colaborare propusă de el sau feedback de la label pe piesa lui.
- **Motiv să revii zilnic.** Joc nou în fiecare zi, indiciul zilei, fragmente din cele mai noi piese, badge-uri și clasament.
- **Date utile pentru label.** Global Records vede ce artiști și ce piese prind la public, chiar înainte de lansare, și cine sunt fanii cei mai activi.
- **Cost mic.** Promovare mai ieftină decât reclamele plătite. Verificarea AI costă fracțiuni de cent pe dovadă.
- **Corect și sigur.** Un link se folosește o singură dată, spamul și mesajele negative nu primesc puncte, iar cazurile neclare ajung la un om. Cheile API stau doar pe server.
- **Funcționează oriunde.** Aplicație web gândită pentru telefon, în română și engleză, fără instalare.

## Ce urmează

- **TikTok pentru toți fanii:** aprobarea aplicației de către TikTok, ca să iasă din modul sandbox.
- **Instagram:** aceleași reguli ca pe YouTube și TikTok, prin API-ul oficial Instagram.
- **Plăți reale** pentru Pass și pentru campaniile sponsorizate, plus conturi de fani salvate pe server (acum progresul fanului stă în browser).
- **Pass:** acces mai devreme la piese noi și o ramă specială pe profil.

## Tehnologii

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16-FF4081?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-FF4081?style=for-the-badge&logo=react&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-FF4081?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-FF4081?style=for-the-badge&logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-FF4081?style=for-the-badge&logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-FF4081?style=for-the-badge&logo=googlegemini&logoColor=white)
![TikTok](https://img.shields.io/badge/TikTok_API-FF4081?style=for-the-badge&logo=tiktok&logoColor=white)

</div>

| Parte | Tehnologii |
|---|---|
| Frontend (`frontend/`) | Next.js 16, React 19, Tailwind CSS 4, GSAP, three.js. Interfață RO/EN, gândită pentru telefon. Găzduit pe Vercel. |
| Backend (`backend/`) | FastAPI (Python 3.12), Google Gemini (`gemini-flash-lite-latest`), YouTube Data API v3, TikTok Login Kit și Display API, iTunes Search API, Supabase (clasamentul). Găzduit pe Render. |

Principalele rute ale API-ului: `POST /api/link/check` (verifică un link pe platformă), `POST /api/validate` (verificare AI a unei dovezi), `POST /api/activity/check` (verifică un screenshot), `GET /api/song/check` (verifică titlul piesei), `GET /api/tiktok/status`, `GET /api/tiktok/login`, `POST /api/tiktok/verify` (caută și verifică clipul nou al fanului), `GET /api/leaderboard` (clasamentul din Supabase), `GET /api/ai-status`.

## Rulare locală

**Backend**

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    ·    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # completează cheile în .env (nu se urcă niciodată în git)
uvicorn app.main:app --reload --port 8000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev             # http://localhost:3000
```

Fără niciun fișier `.env.local`, frontend-ul rulează complet pe date locale (mod demo, fără AI). Ca să folosească backend-ul, creează `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=/backend
BACKEND_URL=http://localhost:8000
```

## Calitate și securitate

Am verificat toată aplicația (frontend și backend) înainte de predare:

| Unealtă | Ce verifică | Rezultat |
|---|---|---|
| Semgrep | probleme de securitate în cod | 0 |
| npm audit, pip-audit, OSV-Scanner | biblioteci cu vulnerabilități cunoscute | 0 |
| Gitleaks | chei sau parole în cod și în tot istoricul git | 0 |
| ESLint, Ruff, TypeScript | erori și cod nefolosit | 0 erori |
| Lighthouse | accesibilitate, bune practici, SEO | 100 / 100 / 100 |

După audit, pozele oficiale ale artiștilor sunt redimensionate automat: pagina de start a scăzut de la **24,8 MB la 0,9 MB**.

## Date, drepturi și reguli

- Toate datele de fani din prototip sunt **fictive** (art. 9.5), inclusiv cei din baza de date a clasamentului. Brandul din misiunea sponsorizată e și el fictiv, iar plățile sunt simulate.
- Numele și imaginile artiștilor Global Records provin din canalele oficiale și sunt folosite doar pentru HACKSTAGE 2026 (art. 8.4, 9.1).
- Fragmentele audio sunt previzualizările oficiale de 30 s, cu atribuire. Nu folosim versuri.
- Cheile API stau doar în variabilele de mediu ale serverului, niciodată în repo sau în frontend.

---

**Echipa POWER** · HACKSTAGE 2026 ·

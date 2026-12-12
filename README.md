# FAN/STAGE · Echipa POWER

**HACKSTAGE 2026 · Global Records**

> Fanii devin promotori. AI-ul verifică.

FAN/STAGE este o aplicație-joc dedicată promovării artiștilor la început de drum, prin implicarea activă a fanilor. Fanii primesc misiuni zilnice și misiuni speciale prin care promovează pe rețelele sociale piese și artiști noi Global Records. Pentru ele câștigă puncte (duble pentru artistul lunii), urcă în niveluri și în clasament, iar **activitatea lor este verificată de AI, direct pe platformă**. Punctele se schimbă pe merch, reduceri la bilete și acces exclusiv. La finalul fiecărui sezon, liderul clasamentului propune doi artiști pentru o colaborare produsă de label (decizia finală rămâne la artiști și la label).

Artiștii câștigă vizibilitate, iar fanii sunt răsplătiți.

## Linkuri

| | |
|---|---|
| **Prototip live** (merge pe telefon și pe laptop) | **https://frontend-one-weld-pb6owqa109.vercel.app** |
| Prezentare (PDF) | [docs/FANSTAGE-POWER-prezentare.pdf](docs/FANSTAGE-POWER-prezentare.pdf) |
| Prezentare (PowerPoint, cu notițe de vorbitor) | [docs/FANSTAGE-POWER-prezentare.pptx](docs/FANSTAGE-POWER-prezentare.pptx) |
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
4. **Premii.** Merch, bilete, album semnat, acces exclusiv. Câștigătorul sezonului propune o colaborare.

### Sezonul de 4 săptămâni

| Săptămâna | Ce se întâmplă |
|---|---|
| **S1 · Artist secret** | Sezonul începe, artistul lunii e un mister. |
| **S2 · Indicii zilnice** | Câte un indiciu pe zi, luat din piesele reale ale artistului. Cine ghicește primul ia mai multe puncte. |
| **S3 · Anunț + 2X** | Artistul e dezvăluit. Apare o rubrică de misiuni doar pentru el, cu **puncte duble**. |
| **S4 · Finala** | Continuă misiunile 2X. La final se alege **fanul lunii**, care propune doi artiști pentru o colaborare. |

În aplicație, butoanele **S1–S4** permit juriului să vadă fiecare săptămână fără să aștepte o lună.

### Verificarea AI (funcționează acum, pe YouTube)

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

**Următorul pas:** TikTok și Instagram dau acces la comentarii doar prin API-urile de business, care cer aprobare. Cu conturile oficiale ale artiștilor, aceeași logică funcționează și acolo. Până atunci, dovezile de pe aceste rețele ajung la echipă pentru verificare manuală.

### Implicare zilnică

- **Joacă:** câte un mini-joc muzical pe zi (emoji, puzzle, albume, indicii).
- **Descoperă:** fragmente oficiale de 30 s din cea mai nouă piesă a fiecărui artist (iTunes Search API), ascultate direct în aplicație.
- **Artistul misterios:** indiciul zilei.

## Impact și model de business

- **Artiștii:** vizibilitate organică, prin fani reali.
- **Fanii:** premii, experiențe și recunoaștere.
- **Global Records:** promovare mai ieftină decât reclamele și date despre piesele care prind, chiar înainte de lansare.
- **Brandurile:** misiuni și premii sponsorizate.

**Venituri:** misiuni și premii sponsorizate de branduri, un abonament opțional FAN/STAGE Pass pentru superfani și vânzare de merch și bilete. Punctele de clasament nu se pot cumpăra. Nu plătim pentru streamuri sau vizualizări, ca să respectăm regulile platformelor.

## Tehnologii

| Parte | Tehnologii |
|---|---|
| Frontend (`frontend/`) | Next.js 16, React 19, Tailwind CSS 4, GSAP, three.js. Interfață RO/EN, gândită pentru telefon. Găzduit pe Vercel. |
| Backend (`backend/`) | FastAPI (Python 3.12), Google Gemini (`gemini-flash-lite-latest`), YouTube Data API v3, iTunes Search API, Supabase. Găzduit pe Render. |

Principalele rute ale API-ului: `POST /api/link/check` (verifică un link pe platformă), `POST /api/validate` (verificare AI a unei dovezi), `GET /api/song/check` (verifică titlul piesei), `GET /api/ai-status`.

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

## Date, drepturi și reguli

- Toate datele de fani din prototip sunt **fictive** (art. 9.5).
- Numele și imaginile artiștilor Global Records provin din canalele oficiale și sunt folosite doar pentru HACKSTAGE 2026 (art. 8.4, 9.1).
- Fragmentele audio sunt previzualizările oficiale de 30 s, cu atribuire. Nu folosim versuri.
- Cheile API stau doar în variabilele de mediu ale serverului, niciodată în repo sau în frontend.

---

**Echipa POWER** · HACKSTAGE 2026 · *Nu mai fi doar ascultător. Fii FAN pe bune.*

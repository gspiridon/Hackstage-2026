# FAN/STAGE · notă de predare (12 dec 2026)

Notă pentru o conversație nouă cu asistentul AI. Începe cu: **„Citește HANDOFF.md și continuăm de acolo.”**
Răspunsurile se dau în română.

## Context

- **HACKSTAGE 2026**, București. Organizator: SELLY MEDIA NETWORK. Beneficiar: **Global Records**.
- **Predare: 13 decembrie, ora 10:00** (art. 5.5): linkul la prototip, repo-ul și prezentarea sau un video demo.
- **Demo live:** maxim 4 minute, plus 3 minute de întrebări.
- **Notare:** Impact 30%, Funcționalitate în demo 25%, Originalitate 20%, Aplicabilitate 15%, Prezentare 10%.
- **Echipa:** eu fac frontend-ul. Colega a făcut backend-ul (FastAPI + Supabase), pe branch-ul `feature/backend`.
- **Proiectul:** FAN/STAGE, o aplicație web gândită pentru telefon, în negru și magenta, în română și engleză. Fanii descoperă artiștii Global Records, joacă mini-jocuri, trimit dovezi de promovare verificate de AI, urcă în clasament și câștigă experiențe.

## Reguli de respectat

- **Nu se face commit pe `feature/backend`**, care e al colegei. Validatorul AI e pe branch-ul meu, `feature/ai-validation`.
- **Cheile nu intră niciodată în repo sau în frontend.** Stau doar în `backend/.env`, pe care git îl ignoră.
  - Cheia Supabase și cheia Gemini au trecut prin chat, deci trebuie schimbate sau șterse după eveniment.
- **Datele fanilor sunt doar fictive** (art. 9.5).
- **Artiștii Global Records:** numele și pozele se iau doar de pe canalele oficiale și se folosesc doar pentru eveniment (art. 9.1 și 8.4). Orice conținut generat cu AI trebuie etichetat (art. 9.2).
- **Commit-urile:** `git -c user.name="dariasanda11" -c user.email="dariasanda11@users.noreply.github.com" commit ...`, iar mesajul se termină cu linia `Co-Authored-By` a asistentului.

## Branch-uri (repo public `gspiridon/Hackstage-2026`)

| Branch | Ce conține | Ultimul commit |
|---|---|---|
| `feature/frontend` | tot frontend-ul (Next.js), în `frontend/` | 9fa652a |
| `feature/ai-validation` | backend-ul colegei + validatorul AI (`backend/app/validation.py`) | a06efce |
| `feature/backend` | backend-ul colegei (doar citire pentru noi) | e1c96b8 |

**De făcut:** colega trebuie să unească `feature/ai-validation` în `feature/backend`.
Linkul pentru PR: https://github.com/gspiridon/Hackstage-2026/pull/new/feature/ai-validation

## Cum pornești proiectul

**Frontend** (Windows, din folderul `frontend/`):
```
npm install
npm run dev        # http://localhost:3000
```
- `frontend/.env.local` conține `NEXT_PUBLIC_API_URL=http://localhost:8000`.
- Dacă lipsește, aplicația merge pe reguli demo, fără backend.
- `next.config.ts` permite deschiderea de pe telefon în rețeaua locală (IP 10.x / 192.168.x).

**Backend** (Python în **WSL**, venv în `~/fanstage-venv`):
- Rulează dintr-un worktree separat, `backend-run/`, aflat lângă `Hackstage-2026/`, pe branch-ul `feature/ai-validation`.
- Din Git Bash, în `backend-run/backend`:
  ```
  MSYS_NO_PATHCONV=1 wsl.exe --cd "$(pwd -W)" -e /home/<utilizator-wsl>/fanstage-venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
  ```
  Scrie calea completă: cu `-e` nu se interpretează `~`.
- `backend/.env` (necomis) are nevoie de `SUPABASE_URL`, `SUPABASE_KEY` și `GEMINI_API_KEY`. Modelul implicit e `gemini-flash-lite-latest`.
  - De ce acest model: `gemini-2.5-flash` nu mai e disponibil pentru chei noi, iar `gemini-flash-latest` răspunde în 10–30 s.
- Verificare: `GET http://localhost:8000/api/ai-status` → `{"ai":true,"provider":"gemini",...}`.
- Dacă folderele au fost mutate și git spune că worktree-ul e stricat, rulează din `Hackstage-2026`: `git worktree repair ../backend-run`.

## Ce e făcut

### Frontend
- **Discover**
  - Vinil 3D (Three.js) care se desface la scroll.
  - Carusel 3D cu cei **37 de artiști Global Records** și pozele de pe globalrecords.com/our-artists, în `mock.ts` → `GR_ARTISTS`. Artiștii nu vin din baza de date.
- **Play:** 3 mini-jocuri. Pe pagina principală e și ghicitoarea cu artistul misterios al săptămânii.
- **Misiuni**
  - Tipuri: comentariu, repost, sunet, bilet, poză, follow.
  - Dovezile sunt verificate de AI. Misiunile cu rețele sociale cer cont public legat.
  - **Tabul „Automat”** (simulare etichetată): găsește activitatea fanului pe contul oficial al artistului, fără screenshot.
- **Artistul lunii**
  - E singurul cu 2× XP, și **doar după anunț**. Până atunci fanii văd „??? · se anunță pe 15 decembrie”.
  - Se anunță din admin → Creare → „Anunță acum”. Starea e în store: `monthArtist`.
- **Cont** (`/account`)
  - Înregistrare și login doar în browser, cu parola hash-uită.
  - Fanul leagă TikTok, Instagram, Facebook și YouTube și marchează fiecare cont public sau privat. Contul privat blochează misiunile pe care nu le putem verifica.
- **Clasament:** 10 fani, cu animație de urcare.
- **Shop** și **Profil**: recompense la 1 și 2 victorii.
- **Admin Global Records** (butonul „Global Records ↗”):
  - Verificare: coada de dovezi în așteptare;
  - Creare: misiuni, artistul misterios, artistul lunii;
  - Insights;
  - **Conturi oficiale**: fluxul simulat și API-urile reale pentru producție.
- **Detalii vizuale:** cursor în formă de notă muzicală, neon, cortină între pagini, sunete de interfață (Web Audio).
- **Starea** se ține în `localStorage`, sub cheia `fanstage-state-v1`. Butonul „Reset demo” e în Profil.

### Backend (`feature/ai-validation`)
- `POST /api/validate`: verifică comentariile cu AI (relevanță, spam, ofensă, duplicat), biletele după cod și screenshot-urile cu AI vizual plus hash, ca să prindă pozele refolosite.
- `POST /api/activity/check`: verifică textul postării găsite pe contul oficial.
- `POST /api/admin/review` și `GET /api/ai-status`.
- Fără cheie AI rulează reguli locale, deci demo-ul nu se strică.

## Ce a rămas de făcut (în ordinea priorității)

1. **Prezentarea și scenariul demo de 4 minute.** Opțional, un video demo.
2. **Deploy**, ca juriul să aibă un link: frontend-ul pe Vercel, backend-ul pe Render sau Railway, cu cheile setate ca variabile de mediu. Altfel prezentăm de pe laptop.
3. **Unirea `feature/ai-validation` cu backend-ul colegei** (vezi linkul de mai sus).
4. **Predarea linkurilor până la 13 dec, ora 10:00.**
5. **Cronometrul din caruselul Discover** e decorativ: a venit din designul „Codescan”. Variantele discutate: numărătoare inversă până la următoarea lansare sau scoaterea lui. Încă nu s-a decis.
6. **Opțional:** pozele artiștilor sunt încărcate de pe globalrecords.com. Le putem copia în proiect, dar doar cu acordul echipei.
7. **Modificările anulate** la cererea mea sunt în commit-ul 87e5865 și se pot reaplica selectiv:
   - vinilul 02 mai vizibil;
   - muzica de fundal la butonul ♪;
   - meniul tradus în română;
   - hover mai rapid;
   - statistici, niveluri și badge-uri în profil;
   - recompensa „apari în videoclip” în magazin.

## Verificări înainte de commit

În `frontend/`:
```
npx tsc --noEmit
npx eslint src
npx next build
```

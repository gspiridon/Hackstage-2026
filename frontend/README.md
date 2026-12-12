# Fan/Stage · frontend

Platformă de descoperire muzicală pentru Global Records: fanii descoperă artiști emergenți,
joacă mini-jocuri, trimit dovezi de promovare verificate de AI, urcă în clasamentul sezonului
și câștigă experiențe (backstage, studio, colaborări propuse).

## Pornire

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

Fără backend, aplicația merge pe date mock locale (bara de jos arată „Mod demo”).
Pentru a o lega de API-ul FastAPI din `backend/`, creează `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Contractul de date: [API_CONTRACT.md](API_CONTRACT.md).

## Ecrane

| Fan | Global Records (admin) |
|---|---|
| `/` Discover: vinil 3D, artistul misterios, Rising Stars | `/admin` Verificare manuală |
| `/play` Mini-jocuri | `/admin/create` Misiuni și indicii |
| `/missions` Misiuni + verdict AI | `/admin/insights` Fan Insights |
| `/ranking` Clasamentul sezonului | |
| `/shop` FanCoins | |
| `/profile` Nivel, badge-uri, premii pe victorii | |

Butonul RO/EN schimbă limba, butonul Global Records ↗ trece în modul admin.
Pe Discover, butoanele „Zi demo” simulează zilele săptămânii pentru indicii; pe Profil,
„Demo: setează victoriile” arată premiile pentru 1 și 2 victorii.

## Tehnologii

Next.js 16, React 19, TypeScript, Tailwind CSS 4, GSAP (+ ScrollTrigger), Three.js
(vinilul 3D, construit procedural, fără modele sau video), Web Audio API (sunet generat live).
Fonturi Google: Anton, Space Grotesk, Space Mono.

## Date și materiale

- Numele artiștilor Global Records sunt folosite conform art. 9 din regulamentul HACKSTAGE 2026.
- Fanii, comentariile, clasamentul, artiștii „Rising Stars”, titlurile pieselor demo și versurile
  din mini-jocuri sunt fictive (art. 9.5). Pozele oficiale se pun în `imageUrl` în `src/lib/mock.ts`.

## Utilizarea AI (art. 5.2)

- Codul frontend-ului a fost scris cu asistența Claude (Anthropic), prin Claude Code.
- Verificarea misiunilor din modul demo (`src/lib/api.ts`) e o simulare cu reguli locale;
  verificarea reală cu AI e implementată în backend.

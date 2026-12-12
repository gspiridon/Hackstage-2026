# API contract: frontend ↔ backend (FastAPI)

The frontend works on its own with mock data. To connect it to the backend, create `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

and restart `npm run dev`. All calls live in `src/lib/api.ts`; the data shapes are in `src/lib/types.ts`.
The backend's CORS list already allows `http://localhost:3000`.

Bilingual texts use `{ "ro": "...", "en": "..." }`.

---

## 1. `POST /api/validate`: the AI Mission Validator

Called when a fan sends proof for a mission.

**Request**

```json
{
  "userId": "me",
  "missionId": "m1",
  "missionType": "comment",
  "text": "Îmi place cum intră refrenul după strofa a doua",
  "imageDataUrl": "data:image/jpeg;base64,...",
  "link": "https://www.tiktok.com/@user/video/123",
  "code": "GR-2026-DEMO",
  "mission": { "title": "Tell us how Midnight Rain feels", "description": "...", "artist": "NOVA", "xp": 30, "coins": 10, "multiplier": 2 }
}
```

`mission` carries what the mission asks for, so the AI can judge relevance and the server can compute points, while missions still live in the frontend mock. Once missions are in Supabase, the server should read them from the `missions` table instead.

**Implemented** on branch `feature/ai-validation`, file `backend/app/validation.py` (OpenAI JSON mode + vision, perceptual hash for reused screenshots, local rules when `OPENAI_API_KEY` is empty). `GET /api/ai-status` returns `{ ai, model }`. The response also carries `submissionId` and `aiUsed`.

`missionType` is one of `comment`, `repost`, `sound`, `ticket`, `photo`, `follow`.
Fields that don't apply are left out: `text` for `comment`, `code` for `ticket`, `imageDataUrl` (+ optional `link`) for the rest.

**Response: `ValidationResult`**

```json
{
  "status": "approved",
  "reason": { "ro": "Feedback concret și relevant despre piesă.", "en": "Specific, relevant feedback about the track." },
  "xpAwarded": 60,
  "coinsAwarded": 10,
  "checks": {
    "relevant": true,
    "specific": true,
    "spam": false,
    "offensive": false,
    "duplicate": false
  }
}
```

`status`: `approved` | `pending` | `rejected`.

**Decision rules the frontend expects** (the mock in `api.ts` follows them):

| Mission type | Result |
|---|---|
| `comment` | LLM checks relevant / specific / spam / offensive; backend checks duplicates. All good → `approved`. Spam, offensive or duplicate → `rejected`. Too vague → `rejected` with a hint. LLM error or unsure → `pending`. |
| `ticket` | Code valid and unused → `approved`, otherwise `rejected`. |
| `repost`, `sound`, `photo`, `follow` | Vision AI reads the screenshot, but can't prove it was posted → at most `pending`. Never auto-approve. No face recognition on `photo`. |

`xpAwarded = mission.xp × mission.multiplier` when approved, else `0`. Constructive negative feedback must stay valid.

## 2. `POST /api/admin/review`: manual review

```json
{ "submissionId": "uuid", "decision": "approved" }
```

Response: `{ "ok": true }`.

## 3. Artists (connected)

`GET /artists` (backend branch `feature/backend`, Supabase table `artists`) returns rows
`{ id, name, genre, bio, image_url, is_emerging, created_at }`. The frontend maps them in
`src/lib/api.ts` (`fetchArtists()`) to `Artist { id, name, genre, emerging, imageUrl, bio: { ro, en } }`;
the same `bio` text is shown in both languages. Used by the artist carousel on Discover.
If the call fails or returns an empty list, the demo artists from `mock.ts` stay.

## 4. Next endpoints (frontend still uses mock data for these)

| Endpoint | Returns | Shape |
|---|---|---|
| `GET /api/missions` | Active missions | `Mission[]` |
| `POST /api/missions` | Admin creates a mission | `Mission` |
| `GET /api/mystery` | Current week, **without** `answerArtistId`, only hints unlocked so far | `{ id, hints: Text[] }` |
| `POST /api/mystery/guess` | `{ userId, value }` → `{ correct, xp, day }` | the server keeps the answer |
| `GET /api/leaderboard` | Season ranking | `Fan[]` |
| `GET /api/insights?artistId=` | Fan Insights dashboard | see `src/app/admin/insights/page.tsx` `DATA` |

Data for tests must be fictional (hackathon rules, art. 9.5).

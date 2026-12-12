"""AI Mission Validator.

POST /api/validate      checks a fan's proof for a mission and decides approved / pending / rejected.
POST /api/admin/review  records the Global Records team's manual decision.
GET  /api/ai-status     tells the frontend whether the AI model is active.
POST /api/activity/check checks a post found on an official artist account (comment, mention,
                        video with the sound) that matched one of the fan's linked public profiles.

Decision rules (same as frontend/API_CONTRACT.md):
- comment: the LLM checks relevant / positive / spam / offensive, the server checks duplicates.
  ("specific" in Checks now means "positive": the mission is to promote the song, so simple praise counts
  and negative comments don't.)
  All good -> approved. Spam, offensive or duplicate -> rejected. Too vague -> rejected with a hint.
  LLM error -> pending (manual review).
- ticket: code valid and unused -> approved, otherwise rejected.
- repost / sound / photo / follow: vision AI reads the screenshot, but it can't prove the post is
  live, so the best result is pending. Reused screenshots (perceptual hash) are rejected.
  No face recognition: the model is told never to identify people.

AI provider (set in .env):
- GEMINI_API_KEY  -> Google Gemini through its OpenAI-compatible endpoint (free tier, key from aistudio.google.com).
- OPENAI_API_KEY  -> OpenAI.
Gemini wins when both are set. With neither, the same rules run with local heuristics, so the demo never breaks.
Fan data sent to the model is limited to the proof itself: user ids are never sent and
emails / phone numbers / @handles are masked first (hackathon rules art. 9.5, GDPR).

State (previous comments, image hashes, used tickets, reviews) is kept in memory for the demo.
"""

from __future__ import annotations

import base64
import io
import json
import os
import re
import threading
import uuid
from typing import Literal, Optional

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api", tags=["validation"])

MissionType = Literal["comment", "repost", "sound", "ticket", "photo", "follow"]
Status = Literal["approved", "pending", "rejected"]


# ---------- request / response shapes ----------

class MissionContext(BaseModel):
    """What the mission asks for. Sent by the frontend while missions still live in its mock data;
    once missions are in Supabase the server should read these values from the missions table."""
    title: str = ""
    description: str = ""
    artist: str = ""
    xp: int = 0
    coins: int = 0
    multiplier: int = 1


class ValidateRequest(BaseModel):
    userId: str
    missionId: str
    missionType: MissionType
    text: Optional[str] = None
    imageDataUrl: Optional[str] = None
    link: Optional[str] = None
    code: Optional[str] = None
    mission: MissionContext = Field(default_factory=MissionContext)


class Text(BaseModel):
    ro: str
    en: str


class Checks(BaseModel):
    relevant: bool = True
    specific: bool = True
    spam: bool = False
    offensive: bool = False
    duplicate: bool = False


class ValidationResult(BaseModel):
    status: Status
    reason: Text
    xpAwarded: int = 0
    coinsAwarded: int = 0
    checks: Checks
    submissionId: str = ""
    aiUsed: bool = False


class ReviewRequest(BaseModel):
    submissionId: str
    decision: Literal["approved", "rejected"]


# ---------- in-memory demo state ----------

_lock = threading.Lock()
_comments: dict[str, list[str]] = {}          # missionId -> accepted comment texts (all fans)
_image_hashes: dict[str, list] = {}           # missionId -> perceptual hashes of proofs
_used_tickets: set[str] = set()
_submissions: dict[str, dict] = {}            # submissionId -> {missionId, status}

VALID_TICKETS = {"GR-2026-DEMO", "GR-2026-0001", "GR-2026-0002"}
REUSABLE_TICKETS = {"GR-2026-DEMO"}           # so the live demo can be repeated
SOCIAL_DOMAINS = ("tiktok.com", "instagram.com", "youtube.com", "youtu.be", "facebook.com", "fb.watch")

SPAM = re.compile(r"(follow\s*(me|back)|f4f|link in bio|http|www\.|giveaway|abonează-te|sub4sub)", re.I)
OFFENSIVE = re.compile(r"\b(idiot|idioat|prost|proasta|proastă|stupid|jeg|hate)\b", re.I)
# Fallback without AI: obvious dislike (the AI handles the subtle cases).
NEGATIVE = re.compile(r"\b(nu[- ]?mi place|nu imi place|nu-mi plac|urât|urat|plictisitoar|nasol|slab[aă]?|groaznic|horrible|boring|hate|don't like|dont like|bad)\b", re.I)


# ---------- helpers ----------

def _words(text: str) -> list[str]:
    cleaned = re.sub(r"[^\w\s']", " ", text.lower())
    return [w for w in cleaned.split() if len(w) > 1]


def _similarity(a: str, b: str) -> float:
    A, B = set(_words(a)), set(_words(b))
    if not A or not B:
        return 0.0
    return len(A & B) / max(len(A), len(B))


def _mask_personal_data(text: str) -> str:
    text = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", "[email]", text)
    text = re.sub(r"\+?\d[\d\s().-]{7,}\d", "[telefon]", text)
    return re.sub(r"@\w{2,}", "@[cont]", text)


def _points(req: ValidateRequest) -> tuple[int, int]:
    m = req.mission
    return m.xp * max(1, m.multiplier), m.coins


def _result(req: ValidateRequest, status: Status, ro: str, en: str, checks: Checks, ai: bool) -> ValidationResult:
    xp, coins = _points(req) if status == "approved" else (0, 0)
    sid = str(uuid.uuid4())
    with _lock:
        _submissions[sid] = {"missionId": req.missionId, "status": status}
    return ValidationResult(
        status=status, reason=Text(ro=ro, en=en), xpAwarded=xp, coinsAwarded=coins,
        checks=checks, submissionId=sid, aiUsed=ai,
    )


GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"


def _provider() -> Optional[str]:
    if os.getenv("GEMINI_API_KEY", "").strip():
        return "gemini"
    if os.getenv("OPENAI_API_KEY", "").strip():
        return "openai"
    return None


def _model() -> str:
    if _provider() == "gemini":
        return os.getenv("GEMINI_MODEL", "").strip() or "gemini-flash-lite-latest"
    return os.getenv("OPENAI_MODEL", "").strip() or "gpt-4o-mini"


def _client():
    provider = _provider()
    if provider is None:
        return None
    from openai import OpenAI  # imported lazily so the server starts without the package configured
    if provider == "gemini":
        # Gemini speaks the OpenAI chat-completions format, so the same code (JSON mode, images) works.
        return OpenAI(api_key=os.getenv("GEMINI_API_KEY", "").strip(), base_url=GEMINI_BASE_URL, timeout=25)
    return OpenAI(api_key=os.getenv("OPENAI_API_KEY", "").strip(), timeout=25)


def _ask_json(messages: list[dict]) -> Optional[dict]:
    """One JSON-mode chat call. Returns None when there is no key or the call fails."""
    client = _client()
    if client is None:
        return None
    try:
        resp = client.chat.completions.create(
            model=_model(),
            messages=messages,
            temperature=0,
            response_format={"type": "json_object"},
        )
        return json.loads(resp.choices[0].message.content or "{}")
    except Exception as exc:  # network, quota, bad JSON: fall back to manual review
        print(f"[validation] {_provider()} call failed: {exc!r}")
        return None


# ---------- comment ----------

COMMENT_PROMPT = """You check fan feedback for a music-label fan platform (Global Records, Romania).
A fan was asked to PROMOTE a release with a comment. Judge ONLY the comment text.

Return JSON with exactly these keys:
- "relevant": true if it reacts to this song, this artist or their music. Short, simple reactions count:
  "îmi place mult", "e super piesa", "ce piesă!", "love this song" are relevant. Off-topic text is not.
- "positive": true if the overall tone supports or praises the song or the artist. Simple praise is enough; no
  details are needed. false if the comment is negative or critical (e.g. "nu-mi place primul vers", "e plictisitoare",
  "the chorus is bad"), even if polite. Mixed comments count as positive only if the praise clearly dominates.
- "spam": true for self-promotion, links, follow-for-follow, giveaways, copy-paste filler, emoji-only.
- "offensive": true for insults, hate, harassment or slurs toward anyone. Negative but constructive criticism of the music is NOT offensive and stays valid.
- "reason_ro": one short sentence in Romanian explaining the decision to the fan, friendly tone. For a negative comment,
  say kindly that the mission is to promote the song, so only supportive comments earn points.
- "reason_en": the same sentence in English.
The comment may be in Romanian or English."""


def _validate_comment(req: ValidateRequest) -> ValidationResult:
    text = (req.text or "").strip()
    with _lock:
        previous = list(_comments.get(req.missionId, []))
    duplicate = any(_similarity(p, text) > 0.8 for p in previous)
    local_spam, local_off = bool(SPAM.search(text)), bool(OFFENSIVE.search(text))
    wc = len(_words(text))

    if not text:
        return _result(req, "rejected", "Scrie un comentariu despre piesă.", "Write a comment about the track.",
                       Checks(relevant=False, specific=False), False)

    ai = _ask_json([
        {"role": "system", "content": COMMENT_PROMPT},
        {"role": "user", "content": json.dumps({
            "release": req.mission.title, "artist": req.mission.artist,
            "mission": req.mission.description, "comment": _mask_personal_data(text),
        }, ensure_ascii=False)},
    ])

    if ai is None and _client() is not None:
        return _result(req, "pending", "Verificarea automată nu a răspuns. Echipa verifică manual.",
                       "Automatic check didn't answer. The team will review it.",
                       Checks(duplicate=duplicate), False)

    if ai is not None:
        checks = Checks(
            relevant=bool(ai.get("relevant")), specific=bool(ai.get("positive")),
            spam=bool(ai.get("spam")) or local_spam, offensive=bool(ai.get("offensive")) or local_off,
            duplicate=duplicate,
        )
        ai_ro, ai_en = str(ai.get("reason_ro", "")), str(ai.get("reason_en", ""))
    else:
        checks = Checks(relevant=wc >= 2, specific=not NEGATIVE.search(text), spam=local_spam, offensive=local_off, duplicate=duplicate)
        ai_ro = ai_en = ""
    used_ai = ai is not None

    if checks.spam:
        return _result(req, "rejected", ai_ro or "Arată ca spam. Spune ceva despre piesă.",
                       ai_en or "Looks like spam. Say something about the track.", checks, used_ai)
    if checks.offensive:
        return _result(req, "rejected", ai_ro or "Limbaj ofensator. Critica e ok, jignirile nu.",
                       ai_en or "Offensive language. Criticism is fine, insults aren't.", checks, used_ai)
    if checks.duplicate:
        return _result(req, "rejected", "Comentariul e aproape identic cu unul trimis deja.",
                       "This comment is almost identical to one already sent.", checks, used_ai)
    if not checks.relevant or not checks.specific:
        return _result(req, "rejected",
                       ai_ro or ("Misiunea e să promovezi piesa, așa că punctele se dau doar pe comentarii care o susțin."
                                 if checks.relevant else "Spune ceva despre piesă sau despre artist."),
                       ai_en or ("The mission is to promote the song, so only supportive comments earn points."
                                 if checks.relevant else "Say something about the song or the artist."), checks, used_ai)

    with _lock:
        _comments.setdefault(req.missionId, []).append(text)
    return _result(req, "approved", ai_ro or "Comentariu pozitiv despre piesă.",
                   ai_en or "A supportive comment about the song.", checks, used_ai)


# ---------- ticket ----------

def _validate_ticket(req: ValidateRequest) -> ValidationResult:
    code = (req.code or "").strip().upper()
    with _lock:
        valid = code in VALID_TICKETS and (code in REUSABLE_TICKETS or code not in _used_tickets)
        if valid and code not in REUSABLE_TICKETS:
            _used_tickets.add(code)
    if valid:
        return _result(req, "approved", "Bilet valid. Ne vedem la concert!", "Valid ticket. See you at the show!",
                       Checks(), False)
    return _result(req, "rejected", "Codul nu există sau a fost deja folosit.",
                   "This code doesn't exist or was already used.", Checks(relevant=False), False)


# ---------- screenshots / photos ----------

WHAT_TO_SEE = {
    "repost": "a screenshot showing the fan reposted or shared the official post about this release",
    "sound": "a screenshot of a TikTok or Instagram Reel that uses this song as its sound",
    "follow": "a screenshot of the artist's social profile showing it is followed (Following / Urmărești)",
    "photo": "a photo taken at a concert or meeting with the artist. Do NOT identify or recognise any person",
}

IMAGE_PROMPT = """You check proof screenshots for a music fan platform (Global Records, Romania).
Never identify, name or recognise real people from their faces. Judge only what is visibly shown
(app interface, text on screen, stage, venue). Return JSON with exactly these keys:
- "matches": true if the image plausibly shows what the mission asks for.
- "offensive": true if the image is sexual, violent, hateful or otherwise inappropriate.
- "reason_ro": one short friendly sentence in Romanian for the fan.
- "reason_en": the same sentence in English."""


def _decode_image(data_url: str):
    try:
        from PIL import Image
        payload = data_url.split(",", 1)[1] if "," in data_url else data_url
        return Image.open(io.BytesIO(base64.b64decode(payload))).convert("RGB")
    except Exception:
        return None


def _validate_image(req: ValidateRequest) -> ValidationResult:
    if not req.imageDataUrl:
        return _result(req, "rejected", "Încarcă un screenshot sau o poză ca dovadă.",
                       "Upload a screenshot or photo as proof.", Checks(relevant=False), False)

    link_ok = True
    if req.link:
        link_ok = any(d in req.link.lower() for d in SOCIAL_DOMAINS)
    if not link_ok:
        return _result(req, "rejected", "Linkul trebuie să fie de pe TikTok, Instagram, YouTube sau Facebook.",
                       "The link must be from TikTok, Instagram, YouTube or Facebook.", Checks(relevant=False), False)

    # Same screenshot sent again (even resized or recompressed) -> duplicate.
    img = _decode_image(req.imageDataUrl)
    if img is None:
        return _result(req, "rejected", "Imaginea nu a putut fi citită. Încearcă alt fișier.",
                       "The image couldn't be read. Try another file.", Checks(relevant=False), False)
    import imagehash
    h = imagehash.phash(img)
    with _lock:
        seen = _image_hashes.setdefault(req.missionId, [])
        duplicate = any(h - old <= 6 for old in seen)
        if not duplicate:
            seen.append(h)
    if duplicate:
        return _result(req, "rejected", "Această imagine a mai fost trimisă pentru misiune.",
                       "This image was already sent for this mission.", Checks(duplicate=True), False)

    ai = _ask_json([
        {"role": "system", "content": IMAGE_PROMPT},
        {"role": "user", "content": [
            {"type": "text", "text": json.dumps({
                "mission": req.mission.title, "artist": req.mission.artist,
                "expected": WHAT_TO_SEE.get(req.missionType, "proof for the mission"),
                "link_given": bool(req.link),
            }, ensure_ascii=False)},
            {"type": "image_url", "image_url": {"url": req.imageDataUrl, "detail": "low"}},
        ]},
    ])

    if ai is None:
        return _result(req, "pending", "Dovada a fost primită. Echipa Global Records o confirmă.",
                       "Proof received. The Global Records team will confirm it.", Checks(), False)
    if ai.get("offensive"):
        return _result(req, "rejected", str(ai.get("reason_ro") or "Imagine nepotrivită."),
                       str(ai.get("reason_en") or "Inappropriate image."), Checks(offensive=True), True)
    if not ai.get("matches"):
        return _result(req, "rejected",
                       str(ai.get("reason_ro") or "Imaginea nu arată ce cere misiunea."),
                       str(ai.get("reason_en") or "The image doesn't show what the mission asks for."),
                       Checks(relevant=False), True)
    # Looks right, but a screenshot can't prove the post is live: a human confirms.
    return _result(req, "pending",
                   (str(ai.get("reason_ro") or "Dovada arată corect.")) + " Echipa confirmă și primești XP.",
                   (str(ai.get("reason_en") or "The proof looks right.")) + " The team confirms, then you get XP.",
                   Checks(), True)


# ---------- activity found on official accounts ----------
# Demo: the frontend simulates the feed. In production the post comes from the platforms' official APIs
# (Instagram Graph API comments / mentions, Facebook Pages API, TikTok Display API with the fan's consent,
# YouTube Data API), so it is proof the post is live and needs no screenshot.

ActivityKind = Literal["comment", "mention", "sound_video", "subscribe"]


class ActivityRequest(BaseModel):
    missionId: str
    missionType: MissionType
    platform: Literal["tiktok", "instagram", "facebook", "youtube"]
    kind: ActivityKind
    text: str = ""
    teamConfirms: bool = False   # e.g. a photo with the artist: found automatically, still confirmed by a person
    mission: MissionContext = Field(default_factory=MissionContext)


ACTIVITY_PROMPT = """You check a public social media post by a fan, found on or linked to an official artist account
of Global Records (Romanian music label). The fan did it for a promotion mission.

Return JSON with exactly these keys:
- "on_topic": true if the post plausibly promotes or reacts to this artist or this release (the caption can be short,
  casual or only hashtags/emojis about the artist or track; that is fine).
- "spam": true for unrelated self-promotion, follow-for-follow, giveaways, links to unrelated things.
- "offensive": true for insults, hate or harassment toward anyone.
- "reason_ro": one short friendly sentence in Romanian for the fan.
- "reason_en": the same sentence in English.
Never try to identify people."""

KIND_LABEL = {
    "comment": ("comentariul tău de pe contul oficial", "your comment on the official account"),
    "mention": ("postarea în care ai menționat artistul", "your post mentioning the artist"),
    "sound_video": ("clipul tău cu sunetul artistului", "your video with the artist's sound"),
    "subscribe": ("abonarea ta la canalul oficial", "your subscription to the official channel"),
}


@router.post("/activity/check", response_model=ValidationResult)
def check_activity(req: ActivityRequest) -> ValidationResult:
    vreq = ValidateRequest(userId="activity", missionId=req.missionId, missionType=req.missionType, mission=req.mission)
    what_ro, what_en = KIND_LABEL[req.kind]
    text = (req.text or "").strip()
    final: Status = "pending" if req.teamConfirms else "approved"
    tail_ro = " Echipa confirmă și primești XP." if req.teamConfirms else ""
    tail_en = " The team confirms, then you get XP." if req.teamConfirms else ""

    # A subscription has no text to judge: the platform's answer is the proof.
    if req.kind == "subscribe" or not text:
        return _result(vreq, final, f"Am găsit {what_ro}.{tail_ro}", f"We found {what_en}.{tail_en}", Checks(), False)

    ai = _ask_json([
        {"role": "system", "content": ACTIVITY_PROMPT},
        {"role": "user", "content": json.dumps({
            "platform": req.platform, "kind": req.kind, "artist": req.mission.artist,
            "release_or_mission": req.mission.title, "post_text": _mask_personal_data(text),
        }, ensure_ascii=False)},
    ])

    if ai is None:
        if _client() is not None:  # the model didn't answer: a person looks at it
            return _result(vreq, "pending", f"Am găsit {what_ro}. Echipa o verifică.",
                           f"We found {what_en}. The team will check it.", Checks(), False)
        spam, off = bool(SPAM.search(text)), bool(OFFENSIVE.search(text))
        if spam or off:
            return _result(vreq, "rejected", "Postarea găsită nu respectă regulile (spam sau limbaj ofensator).",
                           "The post we found breaks the rules (spam or offensive language).",
                           Checks(spam=spam, offensive=off), False)
        return _result(vreq, final, f"Am găsit {what_ro}.{tail_ro}", f"We found {what_en}.{tail_en}", Checks(), False)

    if ai.get("offensive") or ai.get("spam"):
        return _result(vreq, "rejected", str(ai.get("reason_ro") or "Postarea nu respectă regulile."),
                       str(ai.get("reason_en") or "The post breaks the rules."),
                       Checks(spam=bool(ai.get("spam")), offensive=bool(ai.get("offensive"))), True)
    if not ai.get("on_topic"):
        return _result(vreq, "rejected", str(ai.get("reason_ro") or "Postarea nu pare legată de artist sau de lansare."),
                       str(ai.get("reason_en") or "The post doesn't seem to be about the artist or the release."),
                       Checks(relevant=False), True)
    return _result(vreq, final, f"{ai.get('reason_ro') or 'Am găsit ' + what_ro + '.'}{tail_ro}",
                   f"{ai.get('reason_en') or 'We found ' + what_en + '.'}{tail_en}", Checks(), True)


# ---------- routes ----------

@router.post("/validate", response_model=ValidationResult)
def validate(req: ValidateRequest) -> ValidationResult:
    if req.missionType == "comment":
        return _validate_comment(req)
    if req.missionType == "ticket":
        return _validate_ticket(req)
    return _validate_image(req)


@router.post("/admin/review")
def review(req: ReviewRequest) -> dict:
    with _lock:
        if req.submissionId in _submissions:
            _submissions[req.submissionId]["status"] = req.decision
    return {"ok": True}


@router.get("/ai-status")
def ai_status() -> dict:
    provider = _provider()
    return {"ai": provider is not None, "provider": provider, "model": _model() if provider else None}

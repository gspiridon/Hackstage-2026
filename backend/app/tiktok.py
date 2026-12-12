"""TikTok: the fan connects their account (Login Kit), we read their public videos (Display API) and the AI
checks the video they made for the mission.

GET  /api/tiktok/status            is TikTok configured on this server?
GET  /api/tiktok/login             URL of TikTok's consent page (scopes user.info.basic, video.list)
POST /api/tiktok/exchange          code from the redirect -> access token, kept on the server; returns a session id
POST /api/tiktok/verify            finds the fan's video for the mission among their latest videos, AI checks it

What TikTok shares with apps (and what it doesn't):
- yes: the fan's own public videos: id, date, caption (title / video_description), cover image, share link
- no:  reposts, comments (theirs or on the artist's videos), who they follow, which sound a video uses
So TikTok proves "the fan posted a video about this song"; the AI reads the caption and looks at the cover.

Setup (backend/.env, never in git):
  TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET   from developers.tiktok.com (app in Sandbox mode for the demo)
  TIKTOK_REDIRECT_URI                       https://<public address>/tiktok/callback, also registered in the app
Tokens live in memory only (demo); a restart means connecting again.
"""

from __future__ import annotations

import base64
import json
import os
import secrets
import threading
import time
import unicodedata
import re
from typing import Optional
from urllib.parse import urlencode

import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.validation import (
    ACTIVITY_PROMPT, Checks, MissionContext, MissionType, ValidateRequest, ValidationResult,
    _ask_json, _mask_personal_data, _result,
)

router = APIRouter(prefix="/api/tiktok", tags=["tiktok"])

AUTH_URL = "https://www.tiktok.com/v2/auth/authorize/"
TOKEN_URL = "https://open.tiktokapis.com/v2/oauth/token/"
USER_URL = "https://open.tiktokapis.com/v2/user/info/"
VIDEOS_URL = "https://open.tiktokapis.com/v2/video/list/"
SCOPES = "user.info.basic,video.list"

_lock = threading.Lock()
_states: dict[str, float] = {}               # OAuth state -> created at
_sessions: dict[str, dict] = {}              # session id -> {token, open_id, name, avatar, expires}
_used_videos: set[str] = set()               # a video counts once


def _conf() -> tuple[str, str, str]:
    return (os.getenv("TIKTOK_CLIENT_KEY", "").strip(), os.getenv("TIKTOK_CLIENT_SECRET", "").strip(),
            os.getenv("TIKTOK_REDIRECT_URI", "").strip())


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s or "").encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", s.lower())


@router.get("/status")
def status() -> dict:
    key, secret, redirect = _conf()
    return {"configured": bool(key and secret and redirect), "redirectUri": redirect or None}


@router.get("/login")
def login() -> dict:
    key, secret, redirect = _conf()
    if not (key and secret and redirect):
        raise HTTPException(503, "TikTok is not configured on the server (TIKTOK_CLIENT_KEY / SECRET / REDIRECT_URI).")
    state = secrets.token_urlsafe(16)
    with _lock:
        now = time.time()
        for s in [s for s, t in _states.items() if now - t > 900]:
            _states.pop(s, None)
        _states[state] = now
    q = urlencode({"client_key": key, "scope": SCOPES, "response_type": "code", "redirect_uri": redirect, "state": state})
    return {"url": f"{AUTH_URL}?{q}"}


class ExchangeRequest(BaseModel):
    code: str
    state: str


@router.post("/exchange")
def exchange(req: ExchangeRequest) -> dict:
    key, secret, redirect = _conf()
    with _lock:
        ok = _states.pop(req.state, None) is not None
    if not ok:
        raise HTTPException(400, "Invalid or expired state. Start the TikTok login again.")
    r = httpx.post(TOKEN_URL, timeout=15, headers={"Content-Type": "application/x-www-form-urlencoded"}, data={
        "client_key": key, "client_secret": secret, "code": req.code,
        "grant_type": "authorization_code", "redirect_uri": redirect,
    })
    try:
        tok = r.json()
    except ValueError:
        tok = {}
    if r.status_code != 200 or "access_token" not in tok:
        print(f"[tiktok] token exchange failed: {r.status_code} {str(tok)[:300]}")
        raise HTTPException(400, "TikTok didn't accept the login. Try again.")
    access = tok["access_token"]
    try:
        u = httpx.get(USER_URL, timeout=15, params={"fields": "open_id,display_name,avatar_url"},
                      headers={"Authorization": f"Bearer {access}"}).json().get("data", {}).get("user", {}) or {}
    except (httpx.HTTPError, ValueError):
        u = {}
    sid = secrets.token_urlsafe(24)
    with _lock:
        _sessions[sid] = {"token": access, "open_id": tok.get("open_id") or u.get("open_id"),
                          "name": u.get("display_name", ""), "avatar": u.get("avatar_url", ""),
                          "expires": time.time() + int(tok.get("expires_in", 86400))}
    return {"session": sid, "displayName": u.get("display_name", ""), "avatar": u.get("avatar_url", "")}


def _cover(url: str) -> Optional[str]:
    """The cover image as a data URL: the AI gets the bytes, it doesn't fetch TikTok's signed links itself."""
    if not url:
        return None
    try:
        r = httpx.get(url, timeout=10, follow_redirects=True)
        kind = r.headers.get("content-type", "image/jpeg").split(";")[0]
        if r.status_code != 200 or not kind.startswith("image/") or len(r.content) > 4_000_000:
            return None
        return f"data:{kind};base64,{base64.b64encode(r.content).decode()}"
    except httpx.HTTPError:
        return None


def _videos(token: str, count: int = 20) -> Optional[list[dict]]:
    fields = "id,create_time,title,video_description,cover_image_url,share_url,duration"
    try:
        r = httpx.post(f"{VIDEOS_URL}?fields={fields}", timeout=15, json={"max_count": count},
                       headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
    except httpx.HTTPError as exc:
        print(f"[tiktok] video.list failed: {exc!r}")
        return None
    if r.status_code != 200:
        print(f"[tiktok] video.list failed: {r.status_code} {r.text[:300]}")
        return None
    return r.json().get("data", {}).get("videos", []) or []


class VerifyRequest(BaseModel):
    session: str
    missionId: str
    missionType: MissionType
    song: str = ""
    # Only videos posted in the last `days` days count (the mission's window).
    days: int = 14
    mission: MissionContext = Field(default_factory=MissionContext)


class FoundVideo(BaseModel):
    id: str
    caption: str
    cover: str = ""
    url: str = ""
    created: int = 0


class VerifyResult(ValidationResult):
    found: bool = False
    video: Optional[FoundVideo] = None
    scanned: int = 0
    account: str = ""


VIDEO_PROMPT = ACTIVITY_PROMPT + """
You also get the video's cover image (when available). The caption may be short, only hashtags or emojis.
"on_topic" is true when the caption or the cover plausibly shows the video is made with or about this song or artist
(e.g. the song title, the artist's name or hashtag). A video about something else is not on topic."""


@router.post("/verify", response_model=VerifyResult)
def verify(req: VerifyRequest) -> VerifyResult:
    vreq = ValidateRequest(userId="tiktok", missionId=req.missionId, missionType=req.missionType, mission=req.mission)

    def out(status, ro, en, checks, ai, **extra) -> VerifyResult:
        base = _result(vreq, status, ro, en, checks, ai)
        return VerifyResult(**base.model_dump(), **extra)

    with _lock:
        sess = _sessions.get(req.session)
    if not sess or sess["expires"] < time.time():
        raise HTTPException(401, "TikTok session expired. Connect TikTok again.")

    videos = _videos(sess["token"])
    if videos is None:
        return out("rejected", "TikTok nu a răspuns. Încearcă din nou.", "TikTok didn't answer. Try again.",
                   Checks(relevant=False), False, account=sess["name"])
    since = time.time() - req.days * 86400
    fresh = [v for v in videos if v.get("create_time", 0) >= since and f"tt:{v['id']}" not in _used_videos]
    artist, song = req.mission.artist, req.song

    # Cheap pre-filter: captions that name the artist or the song go to the AI first.
    def mentions(v):
        cap = _norm(f"{v.get('title', '')} {v.get('video_description', '')}")
        return (bool(_norm(artist)) and _norm(artist) in cap) or (bool(_norm(song)) and _norm(song) in cap)
    fresh.sort(key=lambda v: (not mentions(v), -v.get("create_time", 0)))

    last_reason = None
    for v in fresh[:5]:
        caption = (v.get("video_description") or v.get("title") or "").strip()
        content: list = [{"type": "text", "text": json.dumps({
            "platform": "tiktok", "kind": "sound_video", "artist": artist, "song": song,
            "release_or_mission": req.mission.title, "post_text": _mask_personal_data(caption),
        }, ensure_ascii=False)}]
        cover = _cover(v.get("cover_image_url", ""))
        if cover:
            content.append({"type": "image_url", "image_url": {"url": cover, "detail": "low"}})
        ai = _ask_json([{"role": "system", "content": VIDEO_PROMPT}, {"role": "user", "content": content}])
        found = FoundVideo(id=v["id"], caption=caption, cover=v.get("cover_image_url", ""),
                           url=v.get("share_url", ""), created=v.get("create_time", 0))
        if ai is None:  # no AI: the caption must name the artist or the song
            if mentions(v):
                with _lock:
                    _used_videos.add(f"tt:{v['id']}")
                return out("approved", "Am găsit clipul tău pe TikTok.", "We found your video on TikTok.", Checks(), False,
                           found=True, video=found, scanned=len(videos), account=sess["name"])
            continue
        if ai.get("offensive") or ai.get("spam"):
            last_reason = (ai, found)
            continue
        if ai.get("on_topic"):
            with _lock:
                _used_videos.add(f"tt:{v['id']}")
            return out("approved", str(ai.get("reason_ro") or "Am găsit clipul tău pe TikTok."),
                       str(ai.get("reason_en") or "We found your video on TikTok."), Checks(), True,
                       found=True, video=found, scanned=len(videos), account=sess["name"])
        last_reason = (ai, found)

    if last_reason:
        ai, found = last_reason
        return out("rejected", str(ai.get("reason_ro") or "Clipurile tale recente nu par să fie despre piesă."),
                   str(ai.get("reason_en") or "Your recent videos don't seem to be about the song."),
                   Checks(relevant=False, spam=bool(ai.get("spam")), offensive=bool(ai.get("offensive"))), True,
                   found=False, video=found, scanned=len(videos), account=sess["name"])
    return out("rejected",
               f"Nu am găsit un clip nou despre {song or artist} în ultimele {req.days} zile. Postează-l public și apasă din nou.",
               f"No new video about {song or artist} in the last {req.days} days. Post it publicly and try again.",
               Checks(relevant=False), False, found=False, scanned=len(videos), account=sess["name"])

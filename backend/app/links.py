"""Proof by link: the fan pastes the link to what they posted, the server checks it for real where it can.

POST /api/link/check

What each platform lets us check without the fan's or the label's login:
- YouTube: everything public, through the YouTube Data API (needs YOUTUBE_API_KEY, or a Google key with
  "YouTube Data API v3" enabled). We read the video or the comment (link with &lc=...), check the author is
  the fan's linked channel and that it's about the artist, then the AI judges the text. -> approved.
- TikTok: the link itself carries the author (tiktok.com/@handle/video/id), so we check it's the fan's linked
  account. TikTok doesn't let other apps read a video's caption or sound without the fan's TikTok login, so the
  AI checks the screenshot and the team confirms. -> pending.
- Instagram / Facebook: reading posts needs the label's connected business accounts (Meta Graph API). Until then:
  the link's format, the AI on the screenshot, then the team. -> pending.
A link counts once, for every fan and every mission.
"""

from __future__ import annotations

import json
import os
import re
import threading
import unicodedata
from typing import Literal, Optional
from urllib.parse import parse_qs, urlparse

import httpx
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.validation import (
    ACTIVITY_PROMPT, COMMENT_PROMPT, IMAGE_PROMPT, WHAT_TO_SEE, Checks, MissionContext, MissionType, Status,
    ValidateRequest, ValidationResult, _ask_json, _mask_personal_data, _result,
)

router = APIRouter(prefix="/api", tags=["links"])

Platform = Literal["tiktok", "youtube", "instagram", "facebook"]

_lock = threading.Lock()
_used_links: set[str] = set()
YT = "https://www.googleapis.com/youtube/v3"


class LinkRequest(BaseModel):
    missionId: str
    missionType: MissionType
    url: str
    # The fan's linked PUBLIC handles, per platform (from the account page).
    handles: dict[str, str] = Field(default_factory=dict)
    imageDataUrl: Optional[str] = None
    # The song the fan says they promoted: must match the video (YouTube title or description).
    song: str = ""
    mission: MissionContext = Field(default_factory=MissionContext)


class LinkInfo(BaseModel):
    platform: Platform
    kind: Literal["video", "comment", "post"]
    url: str
    author: str = ""
    title: str = ""
    text: str = ""
    published: str = ""
    # True when these details were read from the platform itself, not just from the link.
    fromPlatform: bool = False


class LinkResult(ValidationResult):
    link: Optional[LinkInfo] = None


# ---------- helpers ----------

def _norm(s: str) -> str:
    s = unicodedata.normalize("NFD", s or "").encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", s.lower())


def _handle(h: str) -> str:
    return (h or "").strip().lstrip("@").lower()


def _out(req: LinkRequest, status: Status, ro: str, en: str, checks: Checks, ai: bool,
         link: Optional[LinkInfo] = None) -> LinkResult:
    vreq = ValidateRequest(userId="link", missionId=req.missionId, missionType=req.missionType, mission=req.mission)
    base = _result(vreq, status, ro, en, checks, ai)
    return LinkResult(**base.model_dump(), link=link)


def _youtube_key() -> str:
    return os.getenv("YOUTUBE_API_KEY", "").strip() or os.getenv("GEMINI_API_KEY", "").strip()


def _yt(path: str, **params) -> Optional[dict]:
    key = _youtube_key()
    if not key:
        return None
    try:
        r = httpx.get(f"{YT}/{path}", params={**params, "key": key}, timeout=10)
        if r.status_code != 200:
            print(f"[links] YouTube {path} -> {r.status_code}: {r.text[:200]}")
            return None
        return r.json()
    except Exception as exc:
        print(f"[links] YouTube {path} failed: {exc!r}")
        return None


def _parse(url: str) -> Optional[dict]:
    """Platform and ids from a link. Short TikTok links are followed to the full one."""
    url = url.strip()
    if not re.match(r"^https?://", url, re.I):
        url = "https://" + url
    u = urlparse(url)
    host = (u.hostname or "").lower().removeprefix("www.").removeprefix("m.")

    if host in ("vm.tiktok.com", "vt.tiktok.com") or (host == "tiktok.com" and u.path.startswith("/t/")):
        try:  # only the redirect target is read, not the page
            url = str(httpx.head(url, follow_redirects=True, timeout=8).url)
            u = urlparse(url)
            host = (u.hostname or "").lower().removeprefix("www.").removeprefix("m.")
        except Exception:
            return None
    if host == "tiktok.com":
        m = re.match(r"^/@([\w.]+)/(video|photo)/(\d+)", u.path)
        return {"platform": "tiktok", "author": m.group(1), "id": m.group(3), "url": url} if m else None

    if host in ("youtube.com", "youtu.be", "music.youtube.com"):
        q = parse_qs(u.query)
        vid = None
        if host == "youtu.be":
            vid = u.path.strip("/").split("/")[0]
        elif u.path == "/watch":
            vid = (q.get("v") or [None])[0]
        else:
            m = re.match(r"^/(shorts|live|embed)/([\w-]{6,})", u.path)
            vid = m.group(2) if m else None
        if not vid:
            return None
        return {"platform": "youtube", "id": vid, "comment": (q.get("lc") or [None])[0], "url": url}

    if host == "instagram.com":
        m = re.match(r"^/(?:[\w.]+/)?(p|reel|reels|tv)/([\w-]+)", u.path)
        return {"platform": "instagram", "id": m.group(2), "url": url} if m else None

    if host in ("facebook.com", "fb.watch", "web.facebook.com"):
        return {"platform": "facebook", "id": u.path.strip("/") or url, "url": url} if (u.path.strip("/")) else None
    return None


def _names_song(song: str, *texts: str) -> bool:
    """True when the song title appears in one of the texts (accents, case and punctuation ignored)."""
    s = _norm(song)
    return not s or any(s in _norm(t) for t in texts)


def _about_artist(artist: str, *texts: str) -> bool:
    a = _norm(artist)
    return bool(a) and any(a in _norm(t) for t in texts)


def _screenshot_ai(req: LinkRequest) -> Optional[dict]:
    if not req.imageDataUrl:
        return None
    return _ask_json([
        {"role": "system", "content": IMAGE_PROMPT},
        {"role": "user", "content": [
            {"type": "text", "text": json.dumps({
                "mission": req.mission.title, "artist": req.mission.artist,
                "expected": WHAT_TO_SEE.get(req.missionType, "proof for the mission"), "link_given": True,
            }, ensure_ascii=False)},
            {"type": "image_url", "image_url": {"url": req.imageDataUrl, "detail": "low"}},
        ]},
    ])


# ---------- per platform ----------

def _check_youtube(req: LinkRequest, p: dict) -> LinkResult:
    fan = _handle(req.handles.get("youtube", ""))
    video = _yt("videos", part="snippet", id=p["id"])
    items = (video or {}).get("items") or []
    if video is None:
        return _out(req, "pending",
                    "Am primit linkul. Verificarea YouTube nu e conectată încă, așa că echipa îl confirmă.",
                    "Link received. The YouTube check isn't connected yet, so the team confirms it.", Checks(), False,
                    LinkInfo(platform="youtube", kind="comment" if p.get("comment") else "video", url=p["url"]))
    if not items:
        return _out(req, "rejected", "Clipul de YouTube nu există sau nu e public.",
                    "The YouTube video doesn't exist or isn't public.", Checks(relevant=False), False)
    sn = items[0]["snippet"]
    v_title, v_desc, v_channel = sn.get("title", ""), sn.get("description", ""), sn.get("channelTitle", "")

    # A comment on the artist's video (link copied from the comment's date, it has &lc=...).
    if p.get("comment"):
        c = _yt("comments", part="snippet", id=p["comment"], textFormat="plainText")
        citems = (c or {}).get("items") or []
        if not citems:
            return _out(req, "rejected", "Nu am găsit comentariul. Copiază linkul de la data comentariului tău.",
                        "Comment not found. Copy the link from your comment's date.", Checks(relevant=False), False)
        cs = citems[0]["snippet"]
        author, text = cs.get("authorDisplayName", ""), cs.get("textOriginal") or cs.get("textDisplay", "")
        info = LinkInfo(platform="youtube", kind="comment", url=p["url"], author=author, title=v_title,
                        text=text, published=cs.get("publishedAt", ""), fromPlatform=True)
        if not fan:
            return _out(req, "rejected", "Leagă-ți canalul de YouTube în cont ca să verificăm că e comentariul tău.",
                        "Link your YouTube channel in your account so we can check it's your comment.",
                        Checks(relevant=False), False, info)
        if _handle(author) != fan:
            return _out(req, "rejected", f"Comentariul e scris de {author}, nu de @{fan}.",
                        f"The comment was written by {author}, not @{fan}.", Checks(relevant=False), False, info)
        if not _about_artist(req.mission.artist, v_channel, v_title, v_desc):
            return _out(req, "rejected", f"Clipul nu pare să fie al lui {req.mission.artist}.",
                        f"The video doesn't seem to be by {req.mission.artist}.", Checks(relevant=False), False, info)
        if not _names_song(req.song, v_title):
            return _out(req, "rejected", f"Comentariul e la clipul «{v_title}», nu la piesa «{req.song}».",
                        f"The comment is on “{v_title}”, not on “{req.song}”.", Checks(relevant=False), False, info)
        ai = _ask_json([
            {"role": "system", "content": COMMENT_PROMPT},
            {"role": "user", "content": json.dumps({
                "release": req.mission.title, "artist": req.mission.artist, "video": v_title,
                "mission": req.mission.description, "comment": _mask_personal_data(text),
            }, ensure_ascii=False)},
        ])
        if ai is None:
            return _out(req, "pending", "Comentariul e al tău, la clipul artistului. Echipa îl confirmă.",
                        "It's your comment, on the artist's video. The team confirms it.", Checks(), False, info)
        checks = Checks(relevant=bool(ai.get("relevant")), specific=bool(ai.get("positive")),
                        spam=bool(ai.get("spam")), offensive=bool(ai.get("offensive")))
        ok = checks.relevant and checks.specific and not checks.spam and not checks.offensive
        return _out(req, "approved" if ok else "rejected",
                    str(ai.get("reason_ro") or ("Comentariu verificat pe YouTube." if ok else "Comentariul nu e relevant.")),
                    str(ai.get("reason_en") or ("Comment verified on YouTube." if ok else "The comment isn't relevant.")),
                    checks, True, info)

    # The fan's own video (Short) promoting the song.
    ch = _yt("channels", part="snippet", id=sn.get("channelId", ""))
    citems = (ch or {}).get("items") or []
    channel_handle = citems[0]["snippet"].get("customUrl", "") if citems else ""
    info = LinkInfo(platform="youtube", kind="video", url=p["url"], author=channel_handle or v_channel, title=v_title,
                    text=v_desc[:500], published=sn.get("publishedAt", ""), fromPlatform=True)
    if not fan or _handle(channel_handle) != fan:
        return _out(req, "rejected", f"Clipul e pe canalul {channel_handle or v_channel}, nu pe canalul tău legat.",
                    f"The video is on {channel_handle or v_channel}, not your linked channel.",
                    Checks(relevant=False), False, info)
    if not _names_song(req.song, v_title, v_desc[:1000]):
        return _out(req, "rejected", f"Titlul piesei «{req.song}» nu apare în titlul sau descrierea clipului. Adaugă-l și încearcă din nou.",
                    f"“{req.song}” isn't in the video's title or description. Add it and try again.",
                    Checks(relevant=False), False, info)
    ai = _ask_json([
        {"role": "system", "content": ACTIVITY_PROMPT},
        {"role": "user", "content": json.dumps({
            "platform": "youtube", "kind": "sound_video", "artist": req.mission.artist,
            "release_or_mission": req.mission.title,
            "post_text": _mask_personal_data(f"{v_title}\n{v_desc[:800]}"),
        }, ensure_ascii=False)},
    ])
    if ai is None:
        return _out(req, "pending", "Clipul e al tău. Echipa confirmă că e despre piesă.",
                    "The video is yours. The team confirms it's about the song.", Checks(), False, info)
    if ai.get("spam") or ai.get("offensive") or not ai.get("on_topic"):
        return _out(req, "rejected", str(ai.get("reason_ro") or "Clipul nu pare legat de artist sau de piesă."),
                    str(ai.get("reason_en") or "The video doesn't seem to be about the artist or the song."),
                    Checks(relevant=bool(ai.get("on_topic")), spam=bool(ai.get("spam")),
                           offensive=bool(ai.get("offensive"))), True, info)
    return _out(req, "approved", str(ai.get("reason_ro") or "Clip verificat pe YouTube."),
                str(ai.get("reason_en") or "Video verified on YouTube."), Checks(), True, info)


def _check_by_screenshot(req: LinkRequest, p: dict, owner_note: tuple[str, str]) -> LinkResult:
    info = LinkInfo(platform=p["platform"], kind="post" if p["platform"] != "tiktok" else "video",
                    url=p["url"], author=p.get("author", ""))
    ai = _screenshot_ai(req)
    if ai is not None:
        if ai.get("offensive"):
            return _out(req, "rejected", str(ai.get("reason_ro") or "Imagine nepotrivită."),
                        str(ai.get("reason_en") or "Inappropriate image."), Checks(offensive=True), True, info)
        if not ai.get("matches"):
            return _out(req, "rejected", str(ai.get("reason_ro") or "Screenshot-ul nu arată ce cere misiunea."),
                        str(ai.get("reason_en") or "The screenshot doesn't show what the mission asks for."),
                        Checks(relevant=False), True, info)
    ro, en = owner_note
    shot_ro = " Screenshot-ul arată corect." if ai else " Adaugă și un screenshot ca să meargă mai repede."
    shot_en = " The screenshot looks right." if ai else " Add a screenshot to speed it up."
    return _out(req, "pending", f"{ro}{shot_ro} Echipa confirmă și primești XP.",
                f"{en}{shot_en} The team confirms, then you get XP.", Checks(), ai is not None, info)


# ---------- route ----------

@router.post("/link/check", response_model=LinkResult)
def check_link(req: LinkRequest) -> LinkResult:
    p = _parse(req.url)
    if p is None:
        return _out(req, "rejected",
                    "Linkul nu e recunoscut. Trimite linkul clipului sau al postării de pe TikTok, YouTube, Instagram sau Facebook.",
                    "Unrecognised link. Send the link to your TikTok, YouTube, Instagram or Facebook video or post.",
                    Checks(relevant=False), False)

    key = f"{p['platform']}:{p['id']}:{p.get('comment') or ''}"
    with _lock:
        if key in _used_links:
            return _out(req, "rejected", "Linkul a mai fost folosit ca dovadă.", "This link was already used as proof.",
                        Checks(duplicate=True), False)

    if p["platform"] == "youtube":
        res = _check_youtube(req, p)
    elif p["platform"] == "tiktok":
        fan = _handle(req.handles.get("tiktok", ""))
        if not fan:
            return _out(req, "rejected", "Leagă-ți contul TikTok (public) ca să verificăm că e clipul tău.",
                        "Link your (public) TikTok account so we can check it's your video.", Checks(relevant=False), False)
        if _handle(p["author"]) != fan:
            return _out(req, "rejected", f"Clipul e postat de @{p['author']}, nu de @{fan}.",
                        f"The video was posted by @{p['author']}, not @{fan}.", Checks(relevant=False), False,
                        LinkInfo(platform="tiktok", kind="video", url=p["url"], author=p["author"]))
        res = _check_by_screenshot(req, p, ("Clipul e de pe contul tău TikTok.", "The video is on your TikTok account."))
    else:
        res = _check_by_screenshot(req, p, ("Am primit linkul.", "Link received."))

    if res.status != "rejected":
        with _lock:
            _used_links.add(key)
    return res


# ---------- song lookup ----------

class SongCheck(BaseModel):
    found: bool
    title: str = ""
    artist: str = ""
    year: str = ""


@router.get("/song/check", response_model=SongCheck)
def song_check(artist: str, title: str) -> SongCheck:
    """Is this a real song by this artist? Looked up in the public iTunes catalogue (no key needed)."""
    a, t = _norm(artist), _norm(title)
    if not a or not t:
        return SongCheck(found=False)
    try:
        r = httpx.get("https://itunes.apple.com/search", timeout=10,
                      params={"term": f"{artist} {title}", "country": "ro", "entity": "song", "limit": 25})
        items = r.json().get("results", []) if r.status_code == 200 else []
    except httpx.HTTPError:
        items = []
    for it in items:
        name = _norm(it.get("trackName", ""))
        if a in _norm(it.get("artistName", "")) and (name == t or name.startswith(t) or t in name):
            return SongCheck(found=True, title=it.get("trackName", ""), artist=it.get("artistName", ""),
                             year=str(it.get("releaseDate", ""))[:4])
    return SongCheck(found=False)

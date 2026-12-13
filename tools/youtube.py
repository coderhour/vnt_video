#!/usr/bin/env python3
"""Upload videos/<slug> to YouTube (stdlib only).

One-time setup: python3 tools/youtube.py auth [science]   (needs YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET in the environment;
                "science" = the @VanteeScience channel: pick it on Google's account chooser. Every call for a video
                whose contest is "Science" uses that login, all others the main AMC channel.)
Over SSH: connect with `ssh -L 8765:localhost:8765 <server>`, run auth there, open the printed URL in your local browser.
Upload from the shell: python3 tools/youtube.py upload <slug>   (the preview site's button calls upload() too)
                       python3 tools/youtube.py upload-short <slug>   (needs the full video uploaded first; its URL
                       fills {full_video_url} in meta.json short.description. A short-only entry, with no long
                       video at all, publishes on its own)
                       python3 tools/youtube.py republish-short <slug>   (upload the current short.mp4 as a NEW short,
                       set the old one private; YouTube can't replace a video's file)
                       python3 tools/youtube.py meta <slug>   (push meta.json title + description to a published video)
                       python3 tools/youtube.py thumb <slug> [short]   (re-upload poster.jpg as a published video's thumbnail;
                       short = short-cover.jpg as the published short's, which upload-short sets when the file exists)
                       python3 tools/youtube.py comments   (post the pending comments of scheduled videos that are now live;
                       serve.py does this every 15 min)
                       python3 tools/youtube.py retention <slug> [short]   (audience retention by scene -> meta.json
                       "retention"; needs the yt-analytics.readonly scope: re-run auth if the token predates it)
                       python3 tools/youtube.py playlists   (add every published video / short to its AMC 8 / AMC 10 (Shorts) playlist;
                       uploads do this too. Needs the "youtube" scope: re-run auth if the token predates it)
Schedule: append an ISO time with offset, e.g. upload <slug> 2026-11-08T16:00-08:00 (also upload-short; the site has a
date box). YouTube holds the video private and makes it public at that time (status.publishAt), nothing runs here.
Comments: each upload posts its comment as the channel (video: meta.json pinned_comment; while a promo runs,
videos/<slug>/promo/promo.json pinned_comment / short_pinned_comment). The API can't pin: pin it in Studio. A scheduled
upload is private until it goes live and can't take comments, so its comment waits ("comment": {"status": "pending"}).
Promo (tools/promo.py): until promo.json "ends", uploads use its descriptions and promo/short.mp4.
Optional env: YOUTUBE_PRIVACY (public | unlisted | private, default public), YOUTUBE_MADE_FOR_KIDS=1."""
import contextvars
import functools
import http.server
import json
from datetime import datetime, timedelta, timezone
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOKEN = ROOT / ".youtube-token.json"  # refresh token, gitignored
# one login per channel (a refresh token is bound to the channel chosen at consent); science = @VanteeScience
CHANNELS = {"main": TOKEN, "science": ROOT / ".youtube-token-science.json"}
CHANNEL = contextvars.ContextVar("channel", default="main")  # per thread: serve.py publishes from request threads
# upload + playlists (youtube.upload alone can't manage playlists) + comments (commentThreads.insert needs force-ssl)
SCOPE = ("https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/youtube.force-ssl"
         " https://www.googleapis.com/auth/yt-analytics.readonly")  # analytics: retention()
PLAYLISTS = ROOT / "videos" / "playlists.json"  # {"AMC 8": playlist id, "AMC 10": ...}, created on first use
TOKEN_URL = "https://oauth2.googleapis.com/token"
AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"


def call(url, data=None, headers=None, method=None):
    """HTTP request -> (response headers, parsed JSON body). Raises RuntimeError with Google's error text."""
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            body = r.read()
            return r.headers, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code} {e.read().decode(errors='replace')[:500]}") from None


def form(url, **fields):
    return call(url, urllib.parse.urlencode(fields).encode())[1]


def auth(channel="main"):
    """Browser consent on a loopback redirect; saves the refresh token for `channel` and prints which channel it got."""
    cid, secret = os.environ["YOUTUBE_CLIENT_ID"], os.environ["YOUTUBE_CLIENT_SECRET"]
    got = {}

    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            got.update(urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query))
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"Done, you can close this tab.")

    srv = http.server.HTTPServer(("127.0.0.1", 8765), H)  # fixed so `ssh -L 8765:localhost:8765` can reach it
    redirect = f"http://127.0.0.1:{srv.server_port}"
    print("Open this URL, sign in with the channel's Google account and allow access:\n" + AUTH_URL + "?" + urllib.parse.urlencode(dict(
            client_id=cid, redirect_uri=redirect, response_type="code", scope=SCOPE,
            access_type="offline", prompt="select_account consent")))  # select_account: show the channel chooser
    while "code" not in got and "error" not in got:
        srv.handle_request()
    if "error" in got:
        sys.exit(f"denied: {got['error'][0]}")
    tok = form(TOKEN_URL, code=got["code"][0], client_id=cid, client_secret=secret,
               redirect_uri=redirect, grant_type="authorization_code")
    f = CHANNELS[channel]
    f.write_text(json.dumps({"refresh_token": tok["refresh_token"]}))
    f.chmod(0o600)
    CHANNEL.set(channel)
    ch = call("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
              headers={"Authorization": f"Bearer {access_token()}"})[1].get("items", [{}])[0].get("snippet", {})
    print(f"saved {f.name}: channel {ch.get('title')} ({ch.get('customUrl')}). Wrong channel? Run auth {channel} again.")


def access_token():
    ch = CHANNEL.get()
    if not CHANNELS[ch].exists():  # never fall back to another channel's login
        raise RuntimeError(f"not authorized for the {ch} channel yet: run python3 tools/youtube.py auth {'' if ch == 'main' else ch}".strip())
    return form(TOKEN_URL, refresh_token=json.loads(CHANNELS[ch].read_text())["refresh_token"],
                client_id=os.environ["YOUTUBE_CLIENT_ID"], client_secret=os.environ["YOUTUBE_CLIENT_SECRET"],
                grant_type="refresh_token")["access_token"]


def now():
    """Local time with UTC offset, e.g. 2026-11-04T18:05:00-08:00: kept on each post to find the best time to publish."""
    return datetime.now().astimezone().isoformat(timespec="seconds")


def schedule(at):
    """Validate a publish time ("2026-11-08T16:00-08:00" or ...Z) -> local ISO with offset, or None for "now".
    YouTube needs a future time; it publishes the private upload then."""
    if not at:
        return None
    t = datetime.fromisoformat(at.replace("Z", "+00:00"))  # Python < 3.11 rejects "Z"
    if t.tzinfo is None:
        raise ValueError("publish time needs a UTC offset")
    if t <= datetime.now(timezone.utc):
        raise ValueError(f"publish time is in the past: {at}")
    return t.astimezone().isoformat(timespec="seconds")


def post(platform, url, publish_at=None):
    """A meta.json post; a scheduled one has its future publish time and "scheduled_at" = when it was scheduled (uploaded)."""
    return {"platform": platform, "url": url, "published_at": publish_at or now(), **({"scheduled_at": now()} if publish_at else {})}


def contest(meta):
    """meta.json "contest" (videos without a quiz question, e.g. the contest guides), else from question_id."""
    qid = meta.get("question_id", "")
    return meta.get("contest") or ("SAT" if qid.startswith("sat_") else "Science" if qid.startswith("science_")
                                   else "Fun Math" if qid.startswith("math_fun_") else "AMC 10" if "amc10" in qid else "AMC 8")


def series(meta):
    """Playlist name: "AMC 8" / "AMC 10", or "<contest> Core Formulas" / "<contest> Core Strategies" for the series
    (meta.json "formula" / "strategy")."""
    return f"{contest(meta)} Core Formulas" if meta.get("formula") else f"{contest(meta)} Core Strategies" if meta.get("strategy") else contest(meta)


def channel(meta):
    """Which YouTube channel a video belongs on: "science" (@VanteeScience) for Science videos, else "main"."""
    return "science" if contest(meta) == "Science" else "main"


def on_channel(fn):
    """For functions taking a slug first: every API call inside uses that video's channel login."""
    @functools.wraps(fn)
    def run(slug, *a, **k):
        t = CHANNEL.set(channel(json.loads((ROOT / "videos" / slug / "meta.json").read_text())))
        try:
            return fn(slug, *a, **k)
        finally:
            CHANNEL.reset(t)
    return run


def tags(meta):
    """meta.json "tags", else defaults from the contest in question_id (the site shows these too)."""
    if contest(meta) == "Science":
        return meta.get("tags") or ["science", "fun science", "fun facts", "Vantee"]
    if contest(meta) == "Fun Math":  # general audience, main channel (math-fun-short skill)
        return meta.get("tags") or ["math", "fun math", "math facts", "math puzzles", "Vantee"]
    if contest(meta) == "AI Math":  # The Math Inside AI (math-ai skill), main channel
        return meta.get("tags") or ["math behind AI", "how AI works", "AI for kids", "math for kids", "Vantee"]
    return meta.get("tags") or [contest(meta), "math competition", "math olympiad", "problem solving", "Vantee", "math for kids"]


def api(path, body):
    """POST a JSON body to the Data API with a fresh token."""
    return call(f"https://www.googleapis.com/youtube/v3/{path}", json.dumps(body).encode(),
                {"Authorization": f"Bearer {access_token()}", "Content-Type": "application/json; charset=UTF-8"})[1]


def playlist_id(name, short=False):
    """The channel's playlist for "AMC 8" / "AMC 10" (or its numbered shorts, key "AMC 10 Shorts"), created on first use."""
    ids = json.loads(PLAYLISTS.read_text()) if PLAYLISTS.exists() else {}
    key = f"{name} Shorts" if short else name
    if key not in ids:
        contest_name = name.removesuffix(" Core Formulas").removesuffix(" Core Strategies")
        if name.endswith(" Core Strategies"):
            title, desc = (f"{name} in 60 Seconds", f"One {contest_name} problem-solving strategy per short: when to use it "
                           f"and how. Full lessons in the {name} playlist.") if short else (
                           f"{name}: When and How to Use Them", f"The problem-solving strategies behind {contest_name} "
                           f"questions, one per video: the signals that tell you to use it, the steps, and practice problems "
                           f"from basic to hard, with Vantee.")
        elif name != contest_name:  # the formula series, e.g. "AMC 8 Core Formulas" (see series())
            title, desc = (f"{name} in 60 Seconds", f"One {contest_name} core formula per short: why it's true and when "
                           f"to use it. Full lessons in the {name} playlist.") if short else (
                           f"{name}: Proofs + Practice Problems", f"Every formula you need for the {contest_name}, one per "
                           f"video: what it says, a visual proof, and practice problems from basic to hard, with Vantee.")
        elif name == "Science":  # science explainers + fun-science shorts (science-explainer / science-short skills)
            title, desc = ("Fun Science in 60 Seconds", "Surprising science questions in under a minute: guess in the "
                           "comments, then see why.") if short else (
                           "Science Explained: Surprising Questions for Curious Kids", "Middle school science questions, "
                           "explained step by step by Vantee: guess first, see why, learn the common mix-ups.")
        elif name == "AI Math":  # The Math Inside AI (math-ai skill): full episodes in episode order + their shorts
            title, desc = ("The Math Inside AI · Shorts", "How AI works, one surprising idea per short: guess in the comments, "
                           "then see the math. Full episodes in The Math Inside AI playlist.") if short else (
                           "The Math Inside AI: How AI Works, Explained With School Math", "AI isn't magic: it's math you "
                           "already know. Each episode shrinks one AI idea (pictures as numbers, word maps, neurons, learning) "
                           "until you can do it by hand, with Vantee. For grade 5 and up.")
        elif name == "Fun Math":  # guess-first surprising-math shorts (math-fun-short skill)
            title, desc = ("Fun Math in 60 Seconds", "Surprising math in under a minute: guess in the comments, "
                           "then see why it's true.") if short else (
                           "Fun Math: Surprising Facts, Explained", "Surprising math facts, explained step by step by Vantee.")
        else:
            title, desc = (f"{name} Math Challenges", f"Numbered {name}-style challenges in under a minute: spot the trap, "
                           f"guess in the comments, then watch the full lesson.") if short else (
                           f"{name}-Style Practice Problems, Explained", f"Hard {name}-style questions, solved step by step by "
                           f"Vantee: try it yourself, see more than one way, learn the traps, then solve a variant.")
        ids[key] = api("playlists?part=snippet,status", {
            "snippet": {"title": title, "defaultLanguage": "en", "description": desc + footer("playlist", "playlist", {"contest": name})},
            "status": {"privacyStatus": os.environ.get("YOUTUBE_PRIVACY", "public")}})["id"]
        PLAYLISTS.write_text(json.dumps(ids, indent=1) + "\n")
    return ids[key]


@on_channel
def add_to_playlist(slug, short=False):
    """Add the published full video (or its short) to its contest playlist, once: saves playlist_id in meta.json
    (or meta.json short). Returns True if added."""
    d = ROOT / "videos" / slug
    meta = json.loads((d / "meta.json").read_text())
    item = meta.get("short", {}) if short else meta
    if not item.get("youtube_id") or item.get("playlist_id"):
        return False
    if not meta.get("question_id") and not meta.get("contest"):  # e.g. the screen-time shorts: no contest playlist
        return False
    pid = playlist_id(series(meta), short)
    snippet = {"playlistId": pid, "resourceId": {"kind": "youtube#video", "videoId": item["youtube_id"]}}
    if short and item.get("challenge"):  # numbered series: slot in after the lower-numbered shorts already listed
        snippet["position"] = sum(1 for m in (ROOT / "videos").glob("*/meta.json")
                                  if (o := json.loads(m.read_text()).get("short", {})).get("playlist_id") == pid
                                  and o.get("challenge", 0) < item["challenge"])
    api("playlistItems?part=snippet", {"snippet": snippet})
    meta = json.loads((d / "meta.json").read_text())
    (meta["short"] if short else meta)["playlist_id"] = pid
    save(d, meta)
    return True


# Appended to every upload. Speaks to parents too (viewers are kids), and disclaims the MAA trademark.
FOOTER = """

Want full AMC 8 and AMC 10 practice? Vantee has many more questions like this one, with a tutor that helps step by step. Parents and students, try it at https://www.vantee.ai/?utm_source=youtube&utm_medium={medium}&utm_campaign={slug}

AMC 8 and AMC 10 are trademarks of the Mathematical Association of America (MAA). This is original practice material by Vantee, not affiliated with or endorsed by the MAA."""


# SAT videos: College Board footnote (vnt spec trademark-notes) and no promise of in-app SAT practice yet.
SAT_FOOTER = """

More math practice, with a tutor that helps step by step: https://www.vantee.ai/?utm_source=youtube&utm_medium={medium}&utm_campaign={slug}

SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this video. This is original practice material by Vantee."""


# Science videos: no contest trademark, and no promise of science practice in the app (it has none yet).
SCIENCE_FOOTER = """

Made by Vantee: original science for curious minds, and a math tutor app that helps step by step: https://www.vantee.ai/?utm_source=youtube&utm_medium={medium}&utm_campaign={slug}"""


# Fun Math shorts: general audience, so no "questions like this one" promise; still names the contests (MAA line).
FUN_MATH_FOOTER = """

Love math puzzles? Vantee is a math tutor app with AMC 8 and AMC 10 practice that helps step by step: https://www.vantee.ai/?utm_source=youtube&utm_medium={medium}&utm_campaign={slug}

AMC 8 and AMC 10 are trademarks of the Mathematical Association of America (MAA). Vantee is not affiliated with or endorsed by the MAA."""


# The Math Inside AI: no contest named, so no MAA line; the app is a math tutor (no AI course promise).
AI_MATH_FOOTER = """

The math behind AI is the math you practice in school. Vantee is a math tutor app that helps step by step: https://www.vantee.ai/?utm_source=youtube&utm_medium={medium}&utm_campaign={slug}"""


def footer(slug, medium, meta=None):
    c = contest(meta) if meta else None
    return {"SAT": SAT_FOOTER, "Science": SCIENCE_FOOTER, "Fun Math": FUN_MATH_FOOTER, "AI Math": AI_MATH_FOOTER}.get(c, FOOTER).format(slug=slug, medium=medium)


def put(file, title, description, tags, publish_at=None):
    """Upload one mp4. publish_at (from schedule()): upload private, YouTube publishes it then. Returns the new video id."""
    video = file.read_bytes()  # ponytail: whole file in memory, fine for ~30 MB explainers
    auth_h = {"Authorization": f"Bearer {access_token()}"}
    body = {
        "snippet": {"title": title[:100], "description": description.replace("<", "‹").replace(">", "›"),
                    "tags": tags, "categoryId": "27", "defaultLanguage": "en", "defaultAudioLanguage": "en"},
        "status": {"privacyStatus": os.environ.get("YOUTUBE_PRIVACY", "public"),
                   "selfDeclaredMadeForKids": os.environ.get("YOUTUBE_MADE_FOR_KIDS") == "1"},
    }
    if publish_at:  # publishAt only works on a private video
        utc = datetime.fromisoformat(publish_at).astimezone(timezone.utc)
        body["status"] |= {"privacyStatus": "private", "publishAt": utc.strftime("%Y-%m-%dT%H:%M:%SZ")}
    # Subscribers aren't notified / fed (Studio's "Publish to subscriptions feed and notify subscribers" off); YOUTUBE_NOTIFY=1 turns it back on
    notify = "true" if os.environ.get("YOUTUBE_NOTIFY") == "1" else "false"
    h, _ = call("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status"
                f"&notifySubscribers={notify}",
                json.dumps(body).encode(), {**auth_h, "Content-Type": "application/json; charset=UTF-8",
                                            "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(len(video))})
    return call(h["Location"], video, {**auth_h, "Content-Type": "video/mp4"}, "PUT")[1]["id"]


def set_thumbnail(vid, jpg):
    """Upload jpg as the video's custom thumbnail -> "set", "missing poster.jpg" or "failed: <why>" (saved in meta.json
    "thumbnail" so a silent failure shows on the site). Custom thumbnails need a phone-verified channel."""
    if not jpg.exists():
        return f"missing {jpg.name}"
    try:
        call(f"https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}", jpg.read_bytes(),
             {"Authorization": f"Bearer {access_token()}", "Content-Type": "image/jpeg"})
        return "set"
    except RuntimeError as e:
        return f"failed: {e}"[:300]


@on_channel
def thumb(slug, short=False):
    """Re-upload poster.jpg as the published full video's thumbnail (e.g. after a new designed thumbnail);
    short=True: short-cover.jpg as the published short's (it shows on the channel page and in search)."""
    d = ROOT / "videos" / slug
    meta = json.loads((d / "meta.json").read_text())
    m = (meta.get("short") or {}) if short else meta
    if not m.get("youtube_id"):
        raise RuntimeError("not on YouTube yet")
    m["thumbnail"] = set_thumbnail(m["youtube_id"], d / ("short-cover.jpg" if short else "poster.jpg"))
    save(d, meta)
    return m["thumbnail"]


@on_channel
def sync_meta(slug):
    """Push meta.json title + description (+ footer) to the published full video. videos.update replaces the whole
    snippet, so the current one is fetched and only title/description change (tags, category, language kept)."""
    d = ROOT / "videos" / slug
    meta = json.loads((d / "meta.json").read_text())
    vid = meta.get("youtube_id")
    if not vid:
        raise RuntimeError("not on YouTube yet")
    auth_h = {"Authorization": f"Bearer {access_token()}"}
    items = call(f"https://www.googleapis.com/youtube/v3/videos?part=snippet&id={vid}", headers=auth_h)[1].get("items")
    if not items:
        raise RuntimeError(f"video {vid} not found")
    keep = ("title", "description", "tags", "categoryId", "defaultLanguage", "defaultAudioLanguage")
    snippet = {k: v for k, v in items[0]["snippet"].items() if k in keep} | {
        "title": meta["title"][:100], "description": (meta.get("description", "") + footer(slug, "video", meta)).replace("<", "‹").replace(">", "›")}
    call("https://www.googleapis.com/youtube/v3/videos?part=snippet", json.dumps({"id": vid, "snippet": snippet}).encode(),
         {**auth_h, "Content-Type": "application/json"}, "PUT")
    return snippet["title"]


def later(at, minutes=5):
    """The short's publish time when it goes up with its video: 5 min after the video (at, or now), so the full lesson
    is already live when the short links to it."""
    t = datetime.fromisoformat(at) if at else datetime.now().astimezone()
    return (t + timedelta(minutes=minutes)).isoformat(timespec="seconds")


def watch_url(vid):
    return f"https://www.youtube.com/watch?v={vid}"


SUP = str.maketrans("0123456789+-n", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ")
SYM = {"le": "≤", "leq": "≤", "ge": "≥", "geq": "≥", "ne": "≠", "neq": "≠", "times": "×", "cdot": "·", "div": "÷",
       "mid": "|", "pi": "π", "in": "∈", "ldots": "…", "cdots": "…", "dots": "…", "angle": "∠", "triangle": "△",
       "star": "⋆", "circ": "°", "quad": " ", "left": "", "right": "", "displaystyle": "", "gcd": "gcd", "infty": "∞",
       "lfloor": "⌊", "rfloor": "⌋", "lceil": "⌈", "rceil": "⌉"}
ARG = r"(?:\{([^{}]*)\}|(\\[A-Za-z]+|[A-Za-z0-9]))"  # {group} or one token


def _arg(m, i):
    return m.group(i) if m.group(i) is not None else m.group(i + 1)


def _wrap(x):
    return x if re.fullmatch(r"[\w√.]+|C\(\w+,\w+\)", x) else f"({x})"


def _sup(x):
    return x.translate(SUP) if re.fullmatch(r"[0-9+\-n]+", x) else f"^{_wrap(x)}"


def plain(tex):
    """Quiz-bank LaTeX → plain text for YouTube (no math rendering). ponytail: covers the bank's macros;
    unknown ones lose their backslash, add them to SYM if one reads badly."""
    t = re.sub(r"\\[()\[\]]", "", tex.replace("\u2060", "")).replace(r"\{", "\x01").replace(r"\}", "\x02").replace(r"\%", "%")
    t = re.sub(r"\\[,;:! ]", " ", t)
    t = re.sub(r"\^\{?\\circ\}?", "°", t)
    t = re.sub(r"\\(?:text|textbf|mathrm|operatorname|overline|mathbf)\s*\{([^{}]*)\}", r"\1", t)
    rules = [
        (r"\\sqrt\s*" + ARG, lambda m: "√" + _wrap(_arg(m, 1))),
        (r"\^" + ARG, lambda m: _sup(_arg(m, 1))),
        (r"\\[dt]?frac\s*" + ARG + r"\s*" + ARG, lambda m: f"{_wrap(_arg(m, 1))}/{_wrap(_arg(m, 3))}"),
        (r"\\binom\s*" + ARG + r"\s*" + ARG, lambda m: f"C({_arg(m, 1)},{_arg(m, 3)})"),
    ]
    while True:  # innermost brace groups first, until nothing changes
        old = t
        for pat, f in rules:
            t = re.sub(pat, f, t)
        t = re.sub(r"\{([^{}]*)\}(?![{^])", r"\1", t) if t == old else t
        if t == old:
            break
    t = re.sub(r"\\([A-Za-z]+)", lambda m: SYM.get(m.group(1), m.group(1)), t)
    t = re.sub(r"([⌊⌈]) +| +([⌋⌉])", lambda m: m.group(1) or m.group(2), t)
    return re.sub(r" {2,}", " ", t.replace("\x01", "{").replace("\x02", "}")).strip()


def quiz_post(meta, bank_dir=Path(os.environ.get("VNT", "/home/brad/code/vnt")) / "priv/quiz_banks"):
    """Copy-paste text for a YouTube quiz Post (the Data API can't create Posts). Limits: 4 answers × 80 chars,
    explanation 350 chars, one correct answer. AMC has 5 choices, so the last wrong one is dropped."""
    from export_vnt import find_question
    q = find_question(bank_dir, meta.get("question_id", ""))
    if not q or "correct_index" not in q:
        return None
    choices = q["choices"][:]
    drop = max(i for i in range(len(choices)) if i != q["correct_index"])  # ponytail: drop the last distractor
    correct = choices[q["correct_index"]]
    if len(choices) > 4:
        del choices[drop]
    link = f"\n\nFull solution, every trap: {watch_url(meta['youtube_id'])}" if meta.get("youtube_id") else ""
    lines = [f"{contest(meta)} challenge: {plain(q['prompt'])}{link}", ""]
    lines += [f"{'✓' if c == correct else '•'} {plain(c)[:80]}" for c in choices]
    expl = plain(q.get("explanation", ""))
    lines += ["", "Explanation: " + (expl if len(expl) <= 350 else expl[:349] + "…")]
    return "\n".join(lines)


def promo(d):
    """videos/<slug>/promo/promo.json while its offer runs (through "ends", local date), else None."""
    p = d / "promo/promo.json"
    if not p.exists():
        return None
    pr = json.loads(p.read_text())
    return pr if datetime.now().date().isoformat() <= pr["ends"] else None


def comment(vid, text):
    """Post a top-level comment as the channel -> its id. (No API to pin it.)"""
    return api("commentThreads?part=snippet", {"snippet": {"videoId": vid, "topLevelComment": {"snippet": {"textOriginal": text}}}})["id"]


def post_comment(item):
    """Post item["comment"] (a meta.json video or short) if it is pending and the video is live. Returns True if posted."""
    c = item.get("comment")
    if not c or c.get("status") != "pending" or not item.get("youtube_id"):
        return False
    live = [p for p in item.get("posts", []) if p.get("platform", "").startswith("YouTube") and "quiz" not in p["platform"]]
    if live and datetime.fromisoformat(live[-1]["published_at"]) > datetime.now(timezone.utc):
        return False  # scheduled, still private
    try:
        c |= {"status": "posted", "id": comment(item["youtube_id"], c["text"]), "posted_at": now()}
        c.pop("error", None)
        return True
    except RuntimeError as e:
        c["error"] = str(e)[:300]
        return False


def comments():
    """Post every pending comment whose video is now live. Returns the slugs (+ "/short") posted."""
    done = []
    for m in sorted((ROOT / "videos").glob("*/meta.json")):
        meta = json.loads(m.read_text())
        t = CHANNEL.set(channel(meta))
        try:
            hits = [k for k, item in (("", meta), ("/short", meta.get("short", {}))) if post_comment(item)]
        finally:
            CHANNEL.reset(t)
        if hits or any(i.get("comment", {}).get("error") for i in (meta, meta.get("short", {}))):
            save(m.parent, meta)
        done += [m.parent.name + k for k in hits]
    return done


def save(d, meta):
    (d / "meta.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False) + "\n")


@on_channel
def upload(slug, publish_at=None):
    """Upload video.mp4 (+ poster.jpg as thumbnail), then save youtube_id and a post in meta.json. Returns the id."""
    d = ROOT / "videos" / slug
    meta = json.loads((d / "meta.json").read_text())
    if meta.get("youtube_id"):
        raise RuntimeError(f"already on YouTube: {meta['youtube_id']}")
    pr = promo(d) or {}
    vid = put(d / "video.mp4", meta["title"], pr.get("description", meta.get("description", "")) + footer(slug, "video", meta), tags(meta), publish_at)
    shot = set_thumbnail(vid, d / "poster.jpg")
    meta = json.loads((d / "meta.json").read_text())  # re-read: the upload took a while
    meta["youtube_id"], meta["thumbnail"] = vid, shot
    meta.setdefault("posts", []).append(post("YouTube", watch_url(vid), publish_at))
    if text := pr.get("pinned_comment", meta.get("pinned_comment")):
        meta["comment"] = {"text": text, "status": "pending"}
        post_comment(meta)  # now, unless scheduled (then serve.py / `comments` posts it once live)
    save(d, meta)
    return vid


def short_description(meta, desc=None):
    """The short's description (or desc, e.g. the promo one) with {full_video_url} filled in (appended if the token is missing).
    A short-only entry has no full video: the token (and a "Full lesson:" line) is dropped, unless short.full_video names
    another video (several shorts cut from one long video, e.g. the AMC 8 all-formulas compilation): then its link."""
    desc = meta["short"].get("description", "") if desc is None else desc
    meta = {**meta, "youtube_id": meta.get("youtube_id") or linked_video_id(meta)}
    if not meta.get("youtube_id"):
        return re.sub(r"\n{3,}", "\n\n", desc.replace(f"Full lesson: {FULL}", "").replace(FULL, "")).strip()
    url = watch_url(meta["youtube_id"])
    return desc.replace(FULL, url) if FULL in desc else f"{desc}\n\nFull lesson: {url}".strip()


def linked_video_id(meta):
    """The YouTube id of the long video a short-only entry points to (meta.json short.full_video = its slug), or None."""
    slug = meta.get("short", {}).get("full_video")
    f = ROOT / "videos" / slug / "meta.json" if slug else None
    return json.loads(f.read_text()).get("youtube_id") if f and f.exists() else None


def short_title(meta):
    t = meta["short"]["title"]
    return t if "#shorts" in t.lower() else f"{t} #Shorts"


def short_only(slug, meta):
    """A short with no long video at all (no video.mp4, no Remotion source, not "mp4": "pending"), e.g. the fun-science
    and screen-time shorts: it publishes on its own instead of waiting for (and linking to) a full video."""
    return not ((ROOT / "videos" / slug / "video.mp4").exists() or meta.get("mp4") == "pending"
                or (ROOT / "studio/src/videos" / slug / "Composition.tsx").exists())


FULL = "{full_video_url}"


def shorts_url(vid):
    return f"https://www.youtube.com/shorts/{vid}"


@on_channel
def upload_short(slug, replace=False, publish_at=None):
    """Upload short.mp4 after the full video is on YouTube; saves short.youtube_id and short.posts. Returns the id.
    replace=True re-uploads a short that is already up (YouTube can't swap a video's file): the new one gets the
    current short.mp4/title/description, the old one is set to private (kept, not deleted) and moves to short.replaced."""
    d = ROOT / "videos" / slug
    meta = json.loads((d / "meta.json").read_text())
    if not meta.get("youtube_id") and not short_only(slug, meta):
        raise RuntimeError("publish the full video first: the short links to it")
    if (meta.get("short") or {}).get("full_video") and not linked_video_id(meta):
        raise RuntimeError(f"publish {meta['short']['full_video']} first: the short links to it")
    short = meta.get("short")
    pr = promo(d) or {}
    mp4 = d / "promo/short.mp4" if pr and (d / "promo/short.mp4").exists() else d / "short.mp4"
    if not short or not mp4.exists():
        raise RuntimeError("no short.mp4 / meta.json short")
    old = short.get("youtube_id")
    if old and not replace:
        raise RuntimeError(f"short already on YouTube: {old}")
    if replace and not old:
        raise RuntimeError("no short on YouTube to replace: use Publish short")
    if replace and publish_at:  # the old short goes private now, so a scheduled new one would leave a gap
        raise RuntimeError("Republish short can't be scheduled")
    title = short_title(meta)
    vid = put(mp4, title, short_description(meta, pr.get("short_description")) + footer(slug, "short", meta), tags(meta), publish_at=publish_at)
    meta = json.loads((d / "meta.json").read_text())
    s = meta["short"]
    s["youtube_id"] = vid
    s.pop("thumbnail", None)
    if (d / "short-cover.jpg").exists():  # the cover the short was designed with (else YouTube picks a frame)
        s["thumbnail"] = set_thumbnail(vid, d / "short-cover.jpg")
    s.pop("comment", None)  # a republished short gets its own comment
    s.pop("playlist_id", None)  # the new short still needs adding to the shorts playlist
    s["posts"] = [p for p in s.get("posts", []) if p.get("platform") != "YouTube Shorts"] + [post("YouTube Shorts", shorts_url(vid), publish_at)]
    if old:  # the new short is saved first, so a failure below never loses it
        try:
            set_private(old)
            hidden = "private"
        except RuntimeError as e:
            hidden = f"still public, set it private in YouTube Studio ({e})"
        s.setdefault("replaced", []).append({"youtube_id": old, "url": shorts_url(old), "status": hidden})
    if pr.get("short_pinned_comment"):
        s["comment"] = {"text": pr["short_pinned_comment"], "status": "pending"}
        post_comment(s)
    save(d, meta)
    return vid


def set_private(vid):
    """Make a video private, keeping its other status settings (videos.update replaces the whole status part)."""
    auth_h = {"Authorization": f"Bearer {access_token()}"}
    items = call(f"https://www.googleapis.com/youtube/v3/videos?part=status&id={vid}", headers=auth_h)[1].get("items")
    if not items:
        raise RuntimeError(f"video {vid} not found")
    keep = ("embeddable", "license", "publicStatsViewable", "selfDeclaredMadeForKids")
    status = {k: v for k, v in items[0]["status"].items() if k in keep} | {"privacyStatus": "private"}
    call("https://www.googleapis.com/youtube/v3/videos?part=status", json.dumps({"id": vid, "status": status}).encode(),
         {**auth_h, "Content-Type": "application/json"}, "PUT")


def analyze_retention(rows, timeline):
    """rows: YouTube Analytics [elapsedVideoTimeRatio, audienceWatchRatio, relativeRetentionPerformance] (100 points),
    timeline: the video's timeline.json -> where viewers leave, named by scene and line (what was on screen)."""
    fps, dur = timeline["fps"], timeline["durationInFrames"] / timeline["fps"]
    pts = [(r[0] * dur, r[1] * 100) for r in rows]
    lines = [(sc, (sc["from"] + ln["from"]) / fps, ln.get("caption") or ln["text"]) for sc in timeline["scenes"] for ln in sc.get("lines", [])]

    def kept(t):  # % still watching at t seconds (nearest point)
        return min(pts, key=lambda p: abs(p[0] - t))[1]

    def said(t):
        return next((txt for sc, at, txt in reversed(lines) if at <= t), "")

    def scene_at(t):
        return next((sc["id"] for sc in reversed(timeline["scenes"]) if sc["from"] / fps <= t), "")

    hook_s = 3 if dur <= 75 else 30  # a short is won or lost in ~3 s, a long video in its first 30
    scenes = []
    for i, sc in enumerate(timeline["scenes"]):
        a, b = sc["from"] / fps, (sc["from"] + sc["frames"]) / fps
        lost = kept(a) - kept(b)
        scenes.append({"scene": sc["id"], "chapter": sc.get("chapter"), "start": round(a, 1), "kept": round(kept(a), 1),
                       "lost": round(lost, 1), "per_min": round(lost / max(b - a, 1) * 60, 1)})
    drops = sorted(((pts[i - 1][1] - pts[i][1], pts[i - 1][0]) for i in range(1, len(pts))), reverse=True)
    cliffs = [{"at": round(t, 1), "lost": round(d, 1), "scene": scene_at(t), "said": said(t)[:120]}
              for d, t in drops[:3] if d >= 2]
    rel = [r[2] for r in rows if len(r) > 2 and r[2] is not None]
    worst = max(scenes[:-1] or scenes, key=lambda s: s["per_min"])  # the last scene always loses people at the end
    hook = round(100 - kept(hook_s), 1)
    fix = (f"the opening: {hook}% gone by {hook_s} s, so change the first line or first frame" if hook > (30 if hook_s == 3 else 25)
           else f"the biggest cliff at {cliffs[0]['at']} s in '{cliffs[0]['scene']}' (\"{cliffs[0]['said']}\")" if cliffs
           else f"the '{worst['scene']}' scene, the fastest leak ({worst['per_min']}% per minute): tighten it")
    return {"duration": round(dur, 1), "hook_s": hook_s, "hook_lost": hook, "end_kept": round(pts[-1][1], 1),
            "vs_similar": round(sum(rel) / len(rel), 2) if rel else None,  # 0.5 = typical for videos this long
            "fix_first": fix, "cliffs": cliffs, "scenes": scenes}


@on_channel
def retention(slug, short=False):
    """Fetch a published video's (or short's) audience retention and save the scene-by-scene report in meta.json."""
    d = ROOT / "videos" / slug
    meta = json.loads((d / "meta.json").read_text())
    item = meta["short"] if short else meta
    if not item.get("youtube_id"):
        raise RuntimeError("not on YouTube yet")
    tl = ROOT / "studio/public" / slug / ("short/timeline.json" if short else "timeline.json")
    if not tl.exists():
        raise RuntimeError(f"no {tl.relative_to(ROOT)}: can't name the scenes")
    q = urllib.parse.urlencode({"ids": "channel==MINE", "startDate": "2020-01-01", "endDate": datetime.now().strftime("%Y-%m-%d"),
                                "metrics": "audienceWatchRatio,relativeRetentionPerformance", "dimensions": "elapsedVideoTimeRatio",
                                "filters": f"video=={item['youtube_id']}"})
    try:
        rows = call(f"https://youtubeanalytics.googleapis.com/v2/reports?{q}",
                    headers={"Authorization": f"Bearer {access_token()}"})[1].get("rows") or []
    except RuntimeError as e:
        if "has not been used" in str(e) or "disabled" in str(e):
            raise RuntimeError("turn on the YouTube Analytics API in the Google Cloud project of YOUTUBE_CLIENT_ID "
                               "(console.cloud.google.com → APIs & Services → Library), wait a few minutes, then re-run auth") from None
        if "insufficient" in str(e).lower() or "scope" in str(e).lower():
            raise RuntimeError(f"this login can't read analytics yet: run python3 tools/youtube.py auth {'' if CHANNEL.get() == 'main' else CHANNEL.get()}".strip()) from None
        raise
    if len(rows) < 10:
        raise RuntimeError("YouTube has no retention data for it yet (it needs more views; try again in a few days)")
    item["retention"] = analyze_retention(rows, json.loads(tl.read_text())) | {"checked_at": now()}
    (d / "meta.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False) + "\n")
    return item["retention"]


if __name__ == "__main__":
    if sys.argv[1:2] == ["auth"] and sys.argv[2:3] in ([], ["science"]):
        auth(sys.argv[2] if len(sys.argv) > 2 else "main")
    elif sys.argv[1:2] == ["upload"] and len(sys.argv) in (3, 4):
        print(upload(sys.argv[2], schedule(sys.argv[3] if len(sys.argv) == 4 else None)))
    elif sys.argv[1:2] == ["upload-short"] and len(sys.argv) in (3, 4):
        print(upload_short(sys.argv[2], publish_at=schedule(sys.argv[3] if len(sys.argv) == 4 else None)))
    elif sys.argv[1:2] == ["republish-short"] and len(sys.argv) == 3:
        print(upload_short(sys.argv[2], replace=True))
    elif sys.argv[1:2] == ["meta"] and len(sys.argv) == 3:
        print(sync_meta(sys.argv[2]))
    elif sys.argv[1:2] == ["thumb"] and len(sys.argv) in (3, 4):
        print(thumb(sys.argv[2], sys.argv[3:4] == ["short"]))
    elif sys.argv[1:2] == ["retention"] and len(sys.argv) in (3, 4):
        print(json.dumps(retention(sys.argv[2], sys.argv[3:4] == ["short"]), indent=1, ensure_ascii=False))
    elif sys.argv[1:2] == ["comments"]:
        print("\n".join(comments()) or "nothing to post")
    elif sys.argv[1:2] == ["playlists"]:  # backfill: every published video into its contest playlist
        for m in sorted((ROOT / "videos").glob("*/meta.json")):
            for short in (False, True):
                if add_to_playlist(m.parent.name, short):
                    print("added", m.parent.name, "short" if short else "video")
    else:
        sys.exit(__doc__)

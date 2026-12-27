#!/usr/bin/env python3
"""Local preview server for videos/. Usage: python3 tools/serve.py [port]"""
import base64
import gzip
import json
import posixpath
import re
import subprocess
import sys
import threading
import time
import urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import facebook
import jobs
import tiktok
import trends
import youtube

ROOT = Path(__file__).resolve().parent.parent
VIDEOS = ROOT / "videos"
STUDIO = ROOT / "studio"
PLAYERS = STUDIO / "out/player"  # gitignored (studio/out/)
_build_lock = threading.Lock()


def player_bundle(slug):
    """Review player for a video without video.mp4: studio/export/build.mjs on the full (YouTube) cut, rebuilt when stale.
    Returns the bundle path, or None if the video has no Remotion source."""
    src = STUDIO / "src/videos" / slug
    timeline = STUDIO / "public" / slug / "timeline.json"
    if not valid_slug(slug) or not (src / "Composition.tsx").is_file() or not timeline.is_file():
        return None
    out = PLAYERS / f"{slug}.js"
    # ponytail: staleness = this video's source + timeline + shared lib; edits elsewhere (node_modules) need a manual delete
    deps = [timeline, *src.rglob("*"), *(STUDIO / "src/lib").rglob("*"), *(STUDIO / "export").glob("*")]
    with _build_lock:
        if not out.exists() or out.stat().st_mtime < max(f.stat().st_mtime for f in deps):
            out.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(["node", "export/build.mjs", slug, str(out)], cwd=STUDIO, check=True)
    return out


def fb_cover(slug, kind):
    """The darkened Facebook cover (facebook.darken) of a video ("video": poster.jpg) or its Reel ("short"), cached in
    studio/out/fb-cover/ and rebuilt when its source changes. None if there is no source."""
    d = VIDEOS / slug
    src, at = (d / "poster.jpg", None) if kind == "video" else facebook.reel_cover_source(d)
    if not src.exists():
        return None
    out = STUDIO / "out/fb-cover" / f"{slug}-{kind}.jpg"
    # stale when the source or the cover recipe (facebook.py: PORTRAIT / DARKEN) is newer
    if not out.exists() or out.stat().st_mtime < max(src.stat().st_mtime, Path(facebook.__file__).stat().st_mtime):
        out.parent.mkdir(parents=True, exist_ok=True)
        facebook.darken(src, out, at, portrait=kind == "video")
    return out


def list_videos():
    out = []
    for meta in VIDEOS.glob("*/meta.json"):
        d = meta.parent
        try:
            v = json.loads(meta.read_text())
        except json.JSONDecodeError as e:
            v = {"title": f"{d.name} (bad meta.json: {e})"}
        v.update(
            slug=d.name,  # script.md is fetched by the page when opened (/videos/<slug>/script.md), not sent for all 1000+
            video=f"/videos/{d.name}/video.mp4" if (d / "video.mp4").exists() else None,
            # no video.mp4 yet: the site plays the Remotion source instead (player_bundle), marked not publishable
            player=f"/player/{d.name}.js" if (STUDIO / "src/videos" / d.name / "Composition.tsx").is_file() else None,
            poster=f"/videos/{d.name}/poster.jpg" if (d / "poster.jpg").exists() else None,
            short_video=f"/videos/{d.name}/short.mp4" if (d / "short.mp4").exists() else None,
            short_cover=f"/videos/{d.name}/short-cover.jpg" if (d / "short-cover.jpg").exists() else None,
            # what Facebook gets (darkened, built on request by /fb-cover/): the video's poster and the Reel's cover
            fb_covers={k: f"/fb-cover/{d.name}/{k}.jpg" for k, ok in (("video", (d / "poster.jpg").exists()),
                       ("short", (d / "short-cover.jpg").exists() or (d / "short.mp4").exists())) if ok},  # ShortCover still: upload as the Shorts/TikTok cover
            # promo cut (tools/promo.py): published instead of short.mp4 / meta texts until promo.json "ends"; hidden after
            promo_short=f"/videos/{d.name}/promo/short.mp4" if youtube.promo(d) and (d / "promo/short.mp4").exists() else None,
            promo=youtube.promo(d),
            # *-zh videos are rendered without the domain, so they are their own China cut
            video_cn=next((f"/videos/{d.name}/{f}" for f in ["video-cn.mp4", *(["video.mp4"] if d.name.endswith("-zh") else [])] if (d / f).exists()), None),
            short_video_cn=next((f"/videos/{d.name}/{f}" for f in ["short-cn.mp4", *(["short.mp4"] if d.name.endswith("-zh") else [])] if (d / f).exists()), None),
            # 饭桌一问 note (videos/<slug>/fanzhuo/; a 上/下集 cut links its single video's note) on the 小红书图文 page
            fanzhuo=next((f"/xhs?n={s}" for s in (d.name, re.sub(r"-part\d-zh$", "-zh", d.name)) if (VIDEOS / s / "fanzhuo/note.md").exists()), None),
            # App Store preview cuts (tools/app_preview.sh): appstore-ipad / -iphone / -wide.mp4
            appstore=[f"/videos/{d.name}/appstore-{z}.mp4" for z in ("ipad", "iphone", "wide") if (d / f"appstore-{z}.mp4").exists()],
            covers=[f"/videos/{d.name}/{f}" for f in ("cover-3x4.jpg", "cover-4x3.jpg") if (d / f).exists()],  # WeChat Channels
            publish_tags=youtube.tags(v),
            # a short-only entry goes up as just its short (youtube.upload_short): show that text, not the label
            **({"publish_title": youtube.short_title(v), "publish_description": youtube.short_description(v) + youtube.footer(d.name, "short", v)}
               if v.get("short") and youtube.short_only(d.name, v) else
               {"publish_description": v.get("description", "") + youtube.footer(d.name, "video", v)}),
            tiktok_caption=tiktok.caption(v) if v.get("short", {}).get("title") else None,  # short.challenge alone = no short yet
            youtube_quiz=youtube.quiz_post(v),
        )
        out.append(v)
    return sorted(out, key=lambda v: str(v.get("created", "")), reverse=True)


STATUSES = ("draft", "ready", "fix")  # "published" is implied by meta.json posts


def valid_slug(slug):
    return isinstance(slug, str) and "/" not in slug and not slug.startswith(".") and (VIDEOS / slug / "meta.json").is_file()


def set_status(slug, status, fixes=None):
    """Write status (and fix notes) into videos/<slug>/meta.json. Returns False on bad input."""
    if status not in STATUSES or not valid_slug(slug):
        return False
    meta = VIDEOS / slug / "meta.json"
    v = json.loads(meta.read_text())
    v["status"] = status
    if status == "fix":
        v["fixes"] = [str(f) for f in (fixes or [])]
    else:
        v.pop("fixes", None)
    meta.write_text(json.dumps(v, indent=1, ensure_ascii=False) + "\n")
    return True


def mark_tiktok(slug, url):
    """Record a hand-made TikTok post of the short (the API can't post publicly until the app is audited)."""
    if not valid_slug(slug) or not re.fullmatch(r"https://(www\.|vm\.)?tiktok\.com/\S+", url or ""):
        return False
    d = VIDEOS / slug
    meta = json.loads((d / "meta.json").read_text())
    if "short" not in meta:
        return False
    posts = meta["short"].setdefault("posts", [])
    posts[:] = [p for p in posts if p.get("platform") != "TikTok"] + [{"platform": "TikTok", "url": url, "published_at": youtube.now()}]  # ponytail: time of marking, ~ the hand post
    youtube.save(d, meta)
    return True


def mark_quiz(slug, url):
    """Record a hand-made YouTube quiz Post (the Data API can't create Posts). Needs the video on YouTube first."""
    if not valid_slug(slug) or not re.fullmatch(r"https://(www\.)?youtube\.com/\S+", url or ""):
        return False
    d = VIDEOS / slug
    meta = json.loads((d / "meta.json").read_text())
    if not meta.get("youtube_id"):
        return False
    posts = meta.setdefault("posts", [])
    posts[:] = [p for p in posts if p.get("platform") != "YouTube quiz post"] + [{"platform": "YouTube quiz post", "url": url}]
    youtube.save(d, meta)
    return True


def mark_related(slug):
    """Record that the short's Related video (the full lesson) was set by hand in YouTube Studio (the API can't)."""
    if not valid_slug(slug):
        return False
    d = VIDEOS / slug
    meta = json.loads((d / "meta.json").read_text())
    if not meta.get("short", {}).get("youtube_id"):
        return False
    meta["short"]["related_set"] = True
    youtube.save(d, meta)
    return True


def mark_wechat(slug, kind):
    """Record a hand-made WeChat Channels post of the China cut (no public web link, so just kind + time)."""
    if not valid_slug(slug) or kind not in ("video", "short"):
        return False
    d = VIDEOS / slug
    meta = json.loads((d / "meta.json").read_text())
    posts = meta.setdefault("cn", {}).setdefault("posts", [])
    posts[:] = [p for p in posts if (p.get("platform"), p.get("kind")) != ("WeChat Channels", kind)] + [
        {"platform": "WeChat Channels", "kind": kind, "published_at": youtube.now()}]  # ponytail: time of marking
    youtube.save(d, meta)
    return True


def parse_range(header, size):
    """'bytes=a-b' -> (start, end) inclusive, or None if unsatisfiable."""
    m = re.fullmatch(r"bytes=(\d*)-(\d*)", header.strip())
    if not m or m.groups() == ("", ""):
        return None
    a, b = m.groups()
    if a == "":  # suffix range: last b bytes
        start, end = max(0, size - int(b)), size - 1
    else:
        start, end = int(a), min(int(b) if b else size - 1, size - 1)
    return (start, end) if start <= end else None


def download_name(path):
    """Save-as name for a video file: its title (meta.json; the short's title for short*.mp4, the China title for *-cn / -zh),
    spaces -> "_", characters files can't hold dropped; extra parts of the file name ("portrait", "promo") appended. None if not a video."""
    m = re.fullmatch(r"/videos/([^/]+)/(promo/)?([^/]+)\.mp4", path)
    if not m or not valid_slug(m[1]):
        return None
    try:
        meta = json.loads((VIDEOS / m[1] / "meta.json").read_text())
    except (OSError, json.JSONDecodeError):
        meta = {}
    kind, *parts = m[3].split("-")
    cn = "cn" in parts or m[1].endswith("-zh")
    short = kind == "short"
    title = ((meta.get("cn") or {}).get("short" if short else "video") or {}).get("title") if cn else None
    title = title or ((meta.get("short") or {}).get("title") if short else None) or meta.get("title") or m[1]
    name = "_".join([re.sub(r'[\\/:*?"<>|#]', "", title).strip(), *[p for p in parts if p != "cn"], *(["promo"] if m[2] else [])])
    return re.sub(r"_+", "_", re.sub(r"\s+", "_", name)).strip("_") + ".mp4"


def note_cards(d):
    """A note's images in upload order. Cheat-sheet folders (videos/<slug>/sheet/) put the ask image first, then the
    phone cards 00…04, then the print pages; plain notes are just 00.png, 01.png, …"""
    rank = lambda p: (0 if p.stem.startswith("ask") else 2 if p.stem.startswith("print") else 1, p.name)
    return sorted(d.glob("*.png"), key=rank)


def xhs_zip(note, d=None):
    """All cards of a note, renamed 01-<note>.png, 02-… in upload order (cards are rendered as 00.png…), plus any PDF."""
    import io, zipfile
    d = d or ROOT / "xhs" / note
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as z:  # PNGs are already compressed
        for i, p in enumerate(note_cards(d), 1):
            z.write(p, f"{i:02d}-{note}-{p.stem}.png" if d.name == "sheet" else f"{i:02d}-{note}.png")
        for p in sorted(d.glob("*.pdf")):
            z.write(p, f"{note}-{p.name}")
    return buf.getvalue()


def fanzhuo_num(d):
    """A 饭桌一问 note's series number, from its note.md heading "# AMC 8 · 饭桌一问 #N · topic" (the page lists them in order)."""
    m = re.search(r"#(\d+)", (d / "note.md").read_text().split("\n", 1)[0]) if (d / "note.md").exists() else None
    return int(m[1]) if m else 1e9


def xhs_notes():
    """(id, name, dir) of every note: xhs/<note>/ (newest first), then the 饭桌一问 notes saved with their video
    (videos/<slug>/fanzhuo/, tools/fanzhuo.py; id = the video slug, named by its note.md heading "AMC 8 · 饭桌一问 #N · topic").
    Cheat sheets saved with a video (videos/<slug>/sheet/: phone cards, print pages, PDF, "comment to get it" image) come
    first, id "sheet-<slug>", named by the video's (China) title."""
    for d in sorted((ROOT / "videos").glob("*/sheet/"), reverse=True):
        meta = json.loads((d.parent / "meta.json").read_text()) if (d.parent / "meta.json").exists() else {}
        title = ((meta.get("cn") or {}).get("video") or {}).get("title") or meta.get("title") or d.parent.name
        yield f"sheet-{d.parent.name}", f"📄 速查表 · {title}", d
    for d in sorted((ROOT / "xhs").glob("*/"), reverse=True):
        yield d.name, d.name, d
    for d in sorted((ROOT / "videos").glob("*/fanzhuo/"), key=fanzhuo_num):
        md = d / "note.md"
        yield d.parent.name, f"{md.read_text().splitlines()[0].lstrip('# ') if md.exists() else '饭桌一问'} · {d.parent.name}", d


def xhs_page(want=None):
    """Xiaohongshu image notes (tools/xhs_cards.py): /xhs = the list of notes, /xhs?n=<id> = one note's cards in upload order + its note.md."""
    from html import escape
    out = ['<!doctype html><meta charset="utf-8"><title>小红书图文</title><style>body{font-family:sans-serif;margin:24px;background:#f6f7fb}'
           '.row{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px}.row img{height:480px;border-radius:12px}'
           'li{margin:6px 0}.note{background:#fff;padding:16px;border-radius:12px;max-width:900px}.note p{margin:0;line-height:1.5;white-space:pre-wrap}</style>']
    notes = list(xhs_notes())
    hit = next((n for n in notes if n[0] == want), None)
    if not hit:
        out.append('<p><a href="/">← Vantee Videos</a></p><h1>小红书图文</h1><ul>')
        out += [f'<li><a href="/xhs?n={nid}">{escape(name)}</a></li>' for nid, name, _ in notes]
        return "".join(out) + "</ul>"
    nid, name, d = hit
    rel = d.relative_to(ROOT).as_posix()
    md = d / "note.md"
    zip_href = f"/xhs/{d.name}.zip" if d.parent.name == "xhs" else f"/{d.name}/{d.parent.name}.zip"
    imgs = "".join(f'<a href="/{rel}/{p.name}" target="_blank"><img src="/{rel}/{p.name}" title="{p.name}"></a>' for p in note_cards(d))
    imgs += "".join(f' <a href="/{rel}/{p.name}" target="_blank" style="align-self:center;font-size:18px">📄 {p.name}</a>' for p in sorted(d.glob("*.pdf")))
    # one <p> per line, not a <pre>: a selection pasted into Xiaohongshu's rich-text editor keeps its line breaks
    note = "".join(f"<p>{escape(l) or '<br>'}</p>" for l in md.read_text().splitlines()) if md.exists() else ""
    out.append(f'<p><a href="/xhs">← 小红书图文</a></p><h2>{escape(name)} <a href="{zip_href}" style="font-size:16px">⬇ 下载全部图片</a></h2><div class="row">{imgs}</div><div class="note">{note}</div>')
    return "".join(out)


def posts_page(root=None):
    """/posts: image posts (posts/<NN-slug>/, in posting order), each a folder with the cards, post.md and an
    index.html (all written by posts/cards.py: cards + post texts with Copy buttons); named by post.md's "# " heading."""
    from html import escape
    out = ['<!doctype html><meta charset="utf-8"><title>Image posts</title><style>body{font-family:sans-serif;margin:24px;background:#f6f7fb}'
           'li{margin:10px 0;display:flex;gap:12px;align-items:center}li img{height:120px;border-radius:8px}</style>'
           '<p><a href="/">← Vantee Videos</a></p><h1>Image posts</h1>'
           '<details><summary><b>Pinterest: one-time setup</b></summary><ol style="display:block">'
           '<li style="display:list-item">Make a free business account at <a href="https://www.pinterest.com/business/create/" target="_blank">pinterest.com/business/create</a>'
           ' (or convert yours in Settings → Account management): it shows the link clicks.</li>'
           '<li style="display:list-item">Settings → Claimed accounts: claim vantee.ai (add the HTML tag, file or DNS record Pinterest gives you).</li>'
           '<li style="display:list-item">Make a board: “Math Puzzles for Kids (with Answers)”.</li></ol>'
           '<p>Then each post with an answer video has its pin steps and texts on its own page.</p></details>'
           '<ul style="list-style:none;padding:0">']
    for d in sorted(p for p in (root or ROOT / "posts").glob("*/") if p.is_dir()):  # 3.10 globs files for "*/" too
        md = d / "post.md"
        name = md.read_text().splitlines()[0].lstrip("# ") if md.exists() else d.name
        thumb = next(iter(sorted(d.glob("question-*.png")) or sorted(d.glob("*.png"))), None)
        img = f'<img src="/posts/{d.name}/{thumb.name}">' if thumb else ""
        out.append(f'<li><a href="/posts/{d.name}/">{img}</a><a href="/posts/{d.name}/">{escape(name)}</a></li>')
    return "".join(out) + "</ul>"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        if self.path.startswith(("/site/", "/posts/")):  # the page and the cards change often: always revalidate (304 when unchanged)
            self.send_header("Cache-Control", "no-cache")
        if name := download_name(posixpath.normpath(urllib.parse.unquote(self.path.split("?")[0]))):  # player "Download" saves as the title
            ascii_name = name.encode("ascii", "ignore").decode() or "video.mp4"
            self.send_header("Content-Disposition", f"inline; filename=\"{ascii_name}\"; filename*=UTF-8''{urllib.parse.quote(name)}")
        super().end_headers()

    def do_GET(self):
        path = posixpath.normpath(urllib.parse.unquote(self.path.split("?")[0]))
        if path == "/api/jobs":
            return self.send_json(jobs.all_jobs()[:100])
        if m := re.fullmatch(r"/api/jobs/(\w+)", path):
            try:
                return self.send_json({"job": jobs.read(m[1]), "log": jobs.log(m[1])})
            except (ValueError, FileNotFoundError):
                return self.send_error(404)
        if path == "/api/trends":  # clips (text cut for the list) + the latest briefs
            return self.send_json({"clips": [{**c, "text": c["text"][:600], "chars": len(c["text"])} for c in reversed(trends.clips())],
                                   "briefs": trends.briefs()})
        if m := re.fullmatch(r"/api/trends/clip/(\w+)", path):  # one clip's full text
            c = next((c for c in trends.clips() if c["id"] == m[1]), None)
            return self.send_json(c) if c else self.send_error(404)
        if path == "/api/videos":
            body = gzip.compress(json.dumps(list_videos()).encode(), 5)  # ~4 MB of text; every browser accepts gzip
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if m := re.fullmatch(r"/fb-cover/([^/]+)/(video|short)\.jpg", path):
            try:
                f = fb_cover(m[1], m[2]) if valid_slug(m[1]) else None
            except subprocess.CalledProcessError:
                f = None
            if not f:
                return self.send_error(404)
            body = f.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "image/jpeg")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if m := re.fullmatch(r"/player/([^/]+)\.js", path):
            try:
                f = player_bundle(m[1])
            except subprocess.CalledProcessError:
                return self.send_error(500, "player build failed (see the server log)")
            if not f:
                return self.send_error(404)
            body = f.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/javascript")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        zm = re.fullmatch(r"/(xhs|fanzhuo|sheet)/([\w-]+)\.zip", path)
        zd = zm and (ROOT / "xhs" / zm[2] if zm[1] == "xhs" else ROOT / "videos" / zm[2] / zm[1])
        if zm and zd.is_dir():
            body = xhs_zip(zm[2], zd)
            self.send_response(200)
            self.send_header("Content-Type", "application/zip")
            self.send_header("Content-Disposition", f'attachment; filename="{zm[2]}.zip"')
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if path in ("/xhs", "/posts"):
            body = (posts_page() if path == "/posts" else
                    xhs_page(urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query).get("n", [None])[0])).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if path == "/":
            self.path = "/site/index.html"
        elif not path.startswith(("/site/", "/videos/", "/studio/public/", "/xhs/", "/posts/")):  # keep .env etc. unreachable
            return self.send_error(404)
        if "Range" in self.headers:
            return self.send_range()
        super().do_GET()

    def do_POST(self):
        if self.path in ("/api/youtube", "/api/tiktok", "/api/facebook"):
            return self.post_youtube()
        if self.path == "/api/retention":
            return self.post_retention()
        if self.path.startswith(("/api/trends/", "/api/jobs/")):
            return self.post_api()
        if self.path not in ("/api/status", "/api/tiktok-posted", "/api/quiz-posted", "/api/wechat-posted", "/api/related-set"):
            return self.send_error(404)
        try:
            d = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            mark = {"/api/tiktok-posted": mark_tiktok, "/api/quiz-posted": mark_quiz}.get(self.path)
            ok = mark_related(d.get("slug")) if self.path == "/api/related-set" else \
                mark_wechat(d.get("slug"), d.get("kind")) if self.path == "/api/wechat-posted" else \
                mark(d.get("slug"), d.get("url")) if mark else set_status(d.get("slug"), d.get("status"), d.get("fixes"))
        except (ValueError, AttributeError):
            ok = False
        self.send_response(204 if ok else 400)
        self.end_headers()

    def post_youtube(self):
        # Blocks until the upload finishes (a minute or so); ThreadingHTTPServer keeps the site responsive.
        try:
            d = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            slug, kind = d["slug"], d.get("kind", "video")  # video | short | both
            if not valid_slug(slug) or kind not in ("video", "short", "both", "republish"):
                raise RuntimeError("bad slug or kind")
            at = youtube.schedule(d.get("publish_at")) if self.path != "/api/tiktok" else None  # None = publish now
            body = {"scheduled": at} if at else {}  # the page checks this: a stale server would publish right away
            if self.path == "/api/facebook":  # video, then the Reel (5 min later when scheduled), which links to it
                if kind == "republish":
                    raise RuntimeError("Facebook has no republish")
                if kind in ("video", "both"):
                    body["id"] = facebook.upload(slug, at)
                if kind in ("short", "both"):
                    sat = youtube.later(at) if kind == "both" and at else at
                    body["short_id"] = facebook.upload_reel(slug, sat)
                    if kind == "both" and sat:
                        body["short_scheduled"] = sat
            elif self.path == "/api/tiktok":  # ponytail: shorts only; the 16:9 videos don't suit TikTok
                body["short_id"] = tiktok.upload_short(slug)
            elif kind in ("video", "both"):
                body["id"] = youtube.upload(slug, at)
            if self.path == "/api/youtube" and kind in ("short", "both"):  # after the video, so the short can link to it
                sat = youtube.later(at) if kind == "both" and at else at  # scheduled with its video: the short 5 min later; "now" = both now
                body["short_id"] = youtube.upload_short(slug, publish_at=sat)
                if kind == "both" and sat:
                    body["short_scheduled"] = sat
            if self.path == "/api/youtube" and kind == "republish":  # new short; the old one goes private
                body["short_id"] = youtube.upload_short(slug, replace=True, publish_at=at)
                gone = json.loads((VIDEOS / slug / "meta.json").read_text())["short"]["replaced"][-1]
                if gone["status"] != "private":
                    body["warning"] = f"New short is up, but the old one ({gone['url']}) is {gone['status']}"
            if self.path == "/api/youtube":
                for short in (False, True):
                    try:
                        youtube.add_to_playlist(slug, short)  # no-op unless that one is up and not yet listed
                    except Exception as e:  # the upload worked; just report the playlist step
                        body["warning"] = f"uploaded, but not added to the playlist: {e}"
            code = 200
        except Exception as e:  # report every failure (auth, quota, network) to the page
            body, code = {"error": str(e)}, 500
        body = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def post_retention(self):
        # Fetches YouTube Analytics retention for the video or short and saves the scene report in meta.json.
        try:
            d = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            if not valid_slug(d.get("slug")):
                raise RuntimeError("bad slug")
            body, code = youtube.retention(d["slug"], d.get("kind") == "short"), 200
        except Exception as e:  # auth, scope, no data yet: show it on the page
            body, code = {"error": str(e)}, 500
        body = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def user(self):
        """Who is clicking: the HTTP basic auth user HAProxy checked (it forwards the header), else "local"."""
        try:
            kind, cred = self.headers.get("Authorization", "").split(" ", 1)
            return base64.b64decode(cred).decode().split(":", 1)[0] if kind.lower() == "basic" else "local"
        except ValueError:
            return "local"

    def send_json(self, body, code=200):
        body = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def post_api(self):  # /api/trends/* and /api/jobs/*
        # JSON only: a cross-site <form> can't send application/json, so other sites can't post clips (CSRF).
        if self.headers.get("Content-Type", "").split(";")[0] != "application/json":
            return self.send_json({"error": "JSON only"}, 415)
        try:
            d = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            act = self.path.removeprefix("/api/trends/")
            if act == "clip":
                body = trends.add_clip(self.user(), d.get("url"), d.get("title"), d.get("text"))
            elif act == "delete":
                body = trends.delete_clip(d.get("id"))
            elif act == "yt-search":
                body = trends.yt_search(str(d["q"])[:200], d.get("order") if d.get("order") in ("viewCount", "relevance", "date") else "viewCount",
                                        min(max(int(d.get("days", 30)), 1), 365))
            elif act == "agy":  # blocks ~1 min
                body = trends.agy_search(self.user(), str(d["q"])[:200])
            elif act == "replies":  # Gemini, ~30 s
                body = trends.draft_replies(str(d["id"]))
            elif act == "yt-save":
                body = trends.yt_save(self.user(), str(d["id"]))
            elif act == "/api/jobs/start":
                body = jobs.start(self.user(), d.get("type"), d.get("prompt"), d.get("resume_of"))
            elif act == "/api/jobs/cancel":
                body = jobs.cancel(d.get("id"))
            elif act == "summarize":  # blocks ~1 min; ThreadingHTTPServer keeps the site up
                titles = [m.get("title", "") for m in list_videos()]
                body = trends.summarize(self.user(), list(d.get("ids", [])), str(d.get("focus", ""))[:500], titles)
            else:
                return self.send_json({"error": "unknown"}, 404)
            self.send_json(body)
        except Exception as e:  # quota, auth, claude failure: show it on the page
            self.send_json({"error": str(e)}, 500)

    def send_range(self):
        # http.server has no Range support; browsers need it to seek in <video>.
        f = Path(self.translate_path(self.path))
        if not f.is_file():
            return self.send_error(404)
        size = f.stat().st_size
        rng = parse_range(self.headers["Range"], size)
        if rng is None:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return
        start, end = rng
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(str(f)))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        try:
            with f.open("rb") as fh:
                fh.seek(start)
                left = end - start + 1
                while left > 0:
                    chunk = fh.read(min(left, 1 << 20))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except ConnectionError:  # browser cancels range requests while seeking
            pass


def comment_loop():
    """Post scheduled videos' comments once they go live (youtube.comments). ponytail: only while the site runs;
    `python3 tools/youtube.py comments` does the same by hand."""
    while True:
        try:
            for slug in youtube.comments():
                print("comment posted:", slug)
            for slug in facebook.comments():
                print("facebook comment posted:", slug)
        except Exception as e:  # no token / network: try again next round
            print("comments:", e)
        time.sleep(900)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f"http://localhost:{port}")
    threading.Thread(target=comment_loop, daemon=True).start()
    threading.Thread(target=jobs.worker, daemon=True).start()
    ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()

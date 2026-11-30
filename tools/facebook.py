#!/usr/bin/env python3
"""Publish videos/<slug> to the Vantee Facebook Page: the full video, the short as a Reel, and a comment on the Reel
linking to the full video (Facebook has no "related video"). Stdlib only, like youtube.py.

One-time setup (Meta developer app in Development mode; you admin both the app and the Page, so no App Review):
  1. developers.facebook.com → My Apps → Create App, use case "Manage everything on your Page".
  2. Add permissions: pages_show_list, pages_read_engagement, pages_manage_posts, pages_manage_engagement,
     pages_read_user_content (needed by pages_manage_engagement), and publish_video if offered.
  3. Graph API Explorer → your app → Get User Access Token with those permissions, allow the Vantee Page.
  4. In your own shell: export FB_APP_ID=... FB_APP_SECRET=...; python3 tools/facebook.py auth <that short-lived token>
     It swaps it for a long-lived token and saves the Vantee Page's token (no expiry) in .facebook-token.json (gitignored).
     FB_PAGE_NAME picks the Page when you admin several (default: the one whose name contains "Vantee"); FB_PAGE_ID=<id>
     asks for that Page directly (needed when /me/accounts comes back empty, e.g. a Page in a Business portfolio).
Covers: the video gets poster.jpg as a 9:16 cover (PORTRAIT: every Page video shows as a Reel), the Reel short-cover.jpg (else the short's frame at 0.5 s), both darkened (DARKEN: Facebook
writes the view count in white on the cover). Saved as "thumbnail": "set" | "failed: …"; a Reel cover has no documented API, so
on "failed" set it by hand (Edit Reel → Cover). Re-set both on a published video: python3 tools/facebook.py cover <slug>. Needs ffmpeg and pages_read_user_content + pages_manage_engagement.
Check:   python3 tools/facebook.py check   (the saved token's Page, expiry and granted permissions; "missing:" lists what to re-grant)
Publish: python3 tools/facebook.py upload <slug> [ISO time]   (video.mp4 → Page video)
         python3 tools/facebook.py upload-reel <slug> [ISO time]   (short.mp4 → Reel; after the video if there is one)
         python3 tools/facebook.py comments   (post pending comments once their video / Reel is live; serve.py does this every 15 min)
The site's Facebook buttons call these (serve.py /api/facebook). Scheduled: the video goes up unpublished with
scheduled_publish_time; the Reel finishes with video_state SCHEDULED (Meta's docs disagree on whether Reels scheduling
works: if it fails, publish the Reel now or at the time by hand). A scheduled Reel's linking comment waits until it's live.
meta.json: "facebook": {"video_id", "url"} and posts "Facebook"; short "facebook": {"reel_id", "url"} and
short.posts "Facebook Reels"; each has "comments": [{"text", "status"}] (video: pinned_comment; Reel: the promo's
short_pinned_comment while it runs + the full-video link). Pin them by hand on Facebook. While a promo runs (tools/promo.py, promo.json "ends"), uploads use its descriptions and
promo/short.mp4, as on YouTube ("promo": code is saved with the ids). Optional env: FB_GRAPH_VERSION (default v23.0)."""
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import youtube  # noqa: E402  (now / schedule / post / save / later / footer: same meta.json conventions)

ROOT = Path(__file__).resolve().parent.parent
TOKEN = ROOT / ".facebook-token.json"  # {"page_id", "page_name", "page_token"}, gitignored
VER = os.environ.get("FB_GRAPH_VERSION", "v23.0")
GRAPH = f"https://graph.facebook.com/{VER}"
# Meta restricted the account from resharing until then (code 368): a comment linking a Facebook video counts as a reshare,
# so Reels skip the "Watch the full lesson" comment until this date (their description still links the video)
RESHARE_OK = "2027-02-22T11:00:00-08:00"
GRAPH_VIDEO = f"https://graph-video.facebook.com/{VER}"  # file uploads


def call(url, data=None, headers=None, method=None):
    """HTTP request -> parsed JSON. Raises RuntimeError with Meta's error text."""
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=900) as r:
            body = r.read()
            return json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code} {e.read().decode(errors='replace')[:500]}") from None


def page():
    if not TOKEN.exists():
        raise RuntimeError("no Facebook token: run python3 tools/facebook.py auth <token> (see its docstring)")
    return json.loads(TOKEN.read_text())


def graph(path, method="GET", **fields):
    """Graph API call as the Page (page token added). GET puts fields in the query, POST in a form body."""
    fields["access_token"] = page()["page_token"]
    q = urllib.parse.urlencode(fields)
    if method == "GET":
        return call(f"{GRAPH}/{path}?{q}")
    return call(f"{GRAPH}/{path}", q.encode(), method=method)


def auth(user_token):
    """Short-lived user token -> long-lived user token -> the Page's token (a Page token from a long-lived user token doesn't expire)."""
    app, secret = os.environ["FB_APP_ID"], os.environ["FB_APP_SECRET"]
    q = urllib.parse.urlencode({"grant_type": "fb_exchange_token", "client_id": app, "client_secret": secret, "fb_exchange_token": user_token})
    long_lived = call(f"{GRAPH}/oauth/access_token?{q}")["access_token"]
    q = {"fields": "id,name,access_token", "access_token": long_lived}
    if pid := os.environ.get("FB_PAGE_ID"):  # works when /me/accounts is empty, e.g. a Page managed through a Business portfolio
        try:
            hit = call(f"{GRAPH}/{pid}?" + urllib.parse.urlencode(q))
        except RuntimeError as e:
            if "nonexisting field (access_token)" not in str(e):
                raise
            raise RuntimeError(f"Facebook won't give a Page token for {pid}: either it isn't the Page's id (check {pid}?fields=id,name "
                               "in the Graph API Explorer), or the token isn't connected to the Page: get a new token, click "
                               "'Edit previous settings' and tick the Page, and make sure your account has a role on it "
                               "(Business Suite → Settings → Pages → People).") from None
        if not hit.get("access_token"):
            raise RuntimeError(f"Page {pid}: no Page token returned; check the token has pages_show_list + pages_manage_posts on it")
    else:
        pages = call(f"{GRAPH}/me/accounts?" + urllib.parse.urlencode(q)).get("data", [])
        want = os.environ.get("FB_PAGE_NAME", "Vantee").lower()
        hit = next((p for p in pages if want in p["name"].lower()), None)
        if not hit:
            raise RuntimeError(f"no Page matching {want!r} among: {[p['name'] for p in pages]}. Empty list: the Page wasn't picked in the "
                               "token dialog, pages_show_list is missing, or the Page is managed through a Business portfolio "
                               "(add business_management, or set FB_PAGE_ID=<the Page's id>). Set FB_PAGE_NAME to pick among several.")
    TOKEN.write_text(json.dumps({"page_id": hit["id"], "page_name": hit["name"], "page_token": hit["access_token"]}, indent=1))
    TOKEN.chmod(0o600)
    return f"saved the token of Page {hit['name']} ({hit['id']}) to {TOKEN.name}"


NEEDED = ["pages_show_list", "pages_read_engagement", "pages_manage_posts", "pages_manage_engagement", "pages_read_user_content"]
OPTIONAL = ["publish_video"]  # older video permission; newer apps may not offer it (Reels docs list pages_manage_posts only)


def check():
    """What the saved Page token can do (never prints the token): its Page, type, expiry and granted permissions."""
    p = page()
    info = call(f"{GRAPH}/debug_token?" + urllib.parse.urlencode({"input_token": p["page_token"], "access_token": p["page_token"]}))["data"]
    scopes = info.get("scopes", [])
    missing = [x for x in NEEDED if x not in scopes]
    exp = info.get("expires_at", 0)
    return "\n".join([f"Page: {p['page_name']} ({p['page_id']}), token type {info.get('type')}, valid {info.get('is_valid')}, "
                      f"expires {'never' if not exp else datetime.fromtimestamp(exp).isoformat()}",
                      f"granted: {', '.join(sorted(scopes))}",
                      f"missing: {', '.join(missing)}" if missing else "all needed permissions granted",
                      *[f"optional, not granted: {x} (grant it if the app offers it; needed only if video uploads say 'No permission')"
                        for x in OPTIONAL if x not in scopes]])


def multipart(fields, file_field, path, ctype="video/mp4"):
    """multipart/form-data body (stdlib has no encoder) -> (body bytes, content type)."""
    b = uuid.uuid4().hex
    parts = [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items()]
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{file_field}"; filename="{path.name}"\r\n'
                 f"Content-Type: {ctype}\r\n\r\n".encode() + path.read_bytes() + b"\r\n")  # ponytail: whole file in memory, fine for ~30 MB videos
    return b"".join(parts) + f"--{b}--\r\n".encode(), f"multipart/form-data; boundary={b}"


def unix(publish_at):
    return int(datetime.fromisoformat(publish_at).timestamp())


def footer(slug, medium, meta):
    """youtube.py's footer (vantee.ai link, SAT trademark line) with the UTM source set to facebook."""
    return youtube.footer(slug, medium, meta).replace("utm_source=youtube", "utm_source=facebook")


# Facebook writes the view count in white over the cover: dim it a little, and the bottom (where the count sits) more.
DARKEN = "format=yuv444p,geq=lum='lum(X,Y)*0.9*(1-0.6*max(0,(Y-0.6*H)/(0.4*H)))':cb='cb(X,Y)':cr='cr(X,Y)',format=yuvj420p"


# A wide poster as a 9:16 cover (Facebook shows every Page video as a Reel, in a 9:16 grid): the poster whole in the middle,
# a blurred, dimmed copy of it filling above and below. A 16:9 center crop of the result is the poster itself.
PORTRAIT = ("split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:4,eq=brightness=-0.12[bg];"
            "[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,")


def darken(src, out, at=None, portrait=False):
    """src image (or a frame of src video at `at` s) -> darker jpg at out (portrait: as a 9:16 cover, see PORTRAIT)."""
    seek = ["-ss", str(at)] if at is not None else []
    vf = (PORTRAIT if portrait else "") + DARKEN
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *seek, "-i", str(src), "-frames:v", "1", "-filter_complex" if portrait else "-vf", vf,
                    "-q:v", "2", str(out)], check=True, capture_output=True)
    return out


def set_cover(vid, src, at=None, portrait=False):
    """Darkened src as vid's preferred thumbnail (POST /{vid}/thumbnails, is_preferred) -> "set" or "failed: …".
    Documented for Page videos; for Reels it is a try (Meta documents no Reels cover API): set it by hand if it fails."""
    try:
        with tempfile.TemporaryDirectory() as tmp:
            jpg = darken(src, Path(tmp) / "cover.jpg", at, portrait)
            body, ctype = multipart({"is_preferred": "true", "access_token": page()["page_token"]}, "source", jpg, "image/jpeg")
            call(f"{GRAPH}/{vid}/thumbnails", body, {"Content-Type": ctype})
        return "set"
    except (RuntimeError, subprocess.CalledProcessError, OSError) as e:
        return f"failed: {str(e)[:200]}"


def reel_cover_source(d):
    """(image or video, seek s) for the Reel cover: short-cover.jpg, else the Reel's frame at 0.5 s (promo cut while a promo runs)."""
    if (d / "short-cover.jpg").exists():
        return d / "short-cover.jpg", None
    return (d / "promo/short.mp4" if youtube.promo(d) and (d / "promo/short.mp4").exists() else d / "short.mp4"), 0.5


def video_url(vid):
    return f"https://www.facebook.com/{page()['page_id']}/videos/{vid}"


def reel_url(vid):
    return f"https://www.facebook.com/reel/{vid}"


def load(slug):
    if "/" in slug or ".." in slug or not (ROOT / "videos" / slug / "meta.json").exists():
        raise RuntimeError(f"bad slug {slug!r}")
    return json.loads((ROOT / "videos" / slug / "meta.json").read_text())


def upload(slug, publish_at=None):
    """video.mp4 -> a Page video (scheduled: unpublished + scheduled_publish_time). Saves meta.json "facebook". Returns its id."""
    d = ROOT / "videos" / slug
    meta = load(slug)
    if meta.get("facebook", {}).get("video_id"):
        raise RuntimeError(f"already on Facebook: {meta['facebook']['video_id']}")
    pr = youtube.promo(d) or {}  # while a promo runs (promo.json "ends"): its description, like youtube.upload
    fields = {"title": meta["title"][:255], "description": pr.get("description", meta.get("description", "")) + footer(slug, "video", meta)}
    if publish_at:
        fields |= {"published": "false", "scheduled_publish_time": str(unix(publish_at))}
    fields["access_token"] = page()["page_token"]
    body, ctype = multipart(fields, "source", d / "video.mp4")
    vid = call(f"{GRAPH_VIDEO}/{page()['page_id']}/videos", body, {"Content-Type": ctype})["id"]
    wait_ready(vid)  # a cover set while Facebook still processes is replaced by its own auto frame
    meta = load(slug)  # re-read: the upload took a while
    meta["facebook"] = {"video_id": vid, "url": video_url(vid), **({"promo": pr["code"]} if pr else {}),
                        "thumbnail": set_cover(vid, d / "poster.jpg", portrait=True) if (d / "poster.jpg").exists() else "none: no poster.jpg"}
    meta.setdefault("posts", []).append(youtube.post("Facebook", video_url(vid), publish_at))
    if text := pr.get("pinned_comment", meta.get("pinned_comment")):  # as on YouTube: the promo comment (coupon link) while it runs
        meta["facebook"]["comments"] = [{"text": text, "status": "pending"}]
        post_comments(meta, "Facebook", meta["facebook"])  # now, unless scheduled (then serve.py / `comments` once live)
    youtube.save(d, meta)
    return vid


def reel_description(slug, meta, desc=None):
    """The short's description (or desc, e.g. the promo one); {full_video_url} becomes the Facebook video (or is dropped when there is none)."""
    desc = meta["short"].get("description", "") if desc is None else desc
    url = meta.get("facebook", {}).get("url", "")
    desc = desc.replace(youtube.FULL, url) if url else desc.replace(f"Full lesson: {youtube.FULL}", "").replace(youtube.FULL, "")
    return desc.strip() + footer(slug, "short", meta)


def wait_ready(vid, tries=40, every=15):
    """Poll until Facebook has processed the upload (Reels can sit in processing). Returns the last status dict."""
    st = {}
    for _ in range(tries):
        st = graph(vid, fields="status").get("status", {})
        if st.get("video_status") in ("ready", "error") or st.get("processing_phase", {}).get("status") == "error":
            return st
        time.sleep(every)
    return st


def upload_reel(slug, publish_at=None):
    """short.mp4 -> a Reel (start, upload to rupload, finish). After the full video when there is one, so the Reel can
    link to it: its description fills {full_video_url}, and a comment as the Page links the full video. Returns the Reel id."""
    d = ROOT / "videos" / slug
    meta = load(slug)
    short = meta.get("short")
    pr = youtube.promo(d) or {}  # while a promo runs: promo/short.mp4 (coupon banner) + its short description, like youtube.upload_short
    mp4_path = d / "promo/short.mp4" if pr and (d / "promo/short.mp4").exists() else d / "short.mp4"
    if not short or not mp4_path.exists():
        raise RuntimeError("no short.mp4 / meta.json short")
    if short.get("facebook", {}).get("reel_id"):
        raise RuntimeError(f"Reel already on Facebook: {short['facebook']['reel_id']}")
    if (d / "video.mp4").exists() and not meta.get("facebook", {}).get("video_id"):
        raise RuntimeError("publish the full video on Facebook first: the Reel links to it")
    pid = page()["page_id"]
    start = graph(f"{pid}/video_reels", "POST", upload_phase="start")
    rid, mp4 = start["video_id"], mp4_path.read_bytes()
    call(start.get("upload_url") or f"https://rupload.facebook.com/video-upload/{VER}/{rid}", mp4,
         {"Authorization": f"OAuth {page()['page_token']}", "offset": "0", "file_size": str(len(mp4))}, "POST")
    fin = {"upload_phase": "finish", "video_id": rid, "description": reel_description(slug, meta, pr.get("short_description"))}
    fin |= {"video_state": "SCHEDULED", "scheduled_publish_time": str(unix(publish_at))} if publish_at else {"video_state": "PUBLISHED"}
    graph(f"{pid}/video_reels", "POST", **fin)
    meta = load(slug)
    s = meta["short"]
    s["facebook"] = {"reel_id": rid, "url": reel_url(rid), **({"promo": pr["code"]} if pr else {})}
    s.setdefault("posts", []).append(youtube.post("Facebook Reels", reel_url(rid), publish_at))
    texts = [pr.get("short_pinned_comment")]  # the promo comment (coupon link) while a promo runs, as on YouTube
    if (url := meta.get("facebook", {}).get("url")) and datetime.now(timezone.utc) >= datetime.fromisoformat(RESHARE_OK):
        texts.append(f"Watch the full lesson: {url}")  # Facebook has no "related video": this links the Reel to it
    if texts := [t for t in texts if t]:
        s["facebook"]["comments"] = [{"text": t, "status": "pending"} for t in texts]
        if not publish_at:  # a Reel takes comments once processed
            s["facebook"]["status"] = wait_ready(rid).get("video_status", "unknown")
            post_comments(s, "Facebook Reels", s["facebook"])
    s["facebook"]["thumbnail"] = set_cover(rid, *reel_cover_source(d))
    youtube.save(d, meta)
    return rid


def post_comments(item, platform, fb):
    """Post fb["comments"] that are pending, as the Page, once item's `platform` post is live (a meta.json video or short).
    Returns how many were posted; a failure becomes "failed" with its error and is never retried (repeat tries look like spam to Meta)."""
    pending = [c for c in fb.get("comments", []) if c.get("status") == "pending"]
    live = [p for p in item.get("posts", []) if p.get("platform") == platform]
    if not pending or (live and datetime.fromisoformat(live[-1]["published_at"]) > datetime.now(timezone.utc)):
        return 0  # nothing to do, or scheduled and not live yet
    obj, n = fb.get("video_id") or fb.get("reel_id"), 0
    for c in pending:
        try:
            c |= {"status": "posted", "id": graph(f"{obj}/comments", "POST", message=c["text"])["id"], "posted_at": youtube.now()}
            c.pop("error", None)
            n += 1
        except RuntimeError as e:
            c |= {"status": "failed", "error": str(e)[:300]}
    return n


def cover(slug):
    """(Re)set the darkened covers of a published video and its Reel (e.g. posted before covers, or after a new poster).
    Saves each "thumbnail" in meta.json. Returns {"video": …, "reel": …}."""
    d = ROOT / "videos" / slug
    meta = load(slug)
    done = {}
    if vid := meta.get("facebook", {}).get("video_id"):
        meta["facebook"]["thumbnail"] = done["video"] = set_cover(vid, d / "poster.jpg", portrait=True) if (d / "poster.jpg").exists() else "none: no poster.jpg"
    if rid := meta.get("short", {}).get("facebook", {}).get("reel_id"):
        meta["short"]["facebook"]["thumbnail"] = done["reel"] = set_cover(rid, *reel_cover_source(d))
    if not done:
        raise RuntimeError("nothing of this video is on Facebook yet")
    youtube.save(d, meta)
    return done


def comments():
    """Post every pending video / Reel comment whose post is now live. Returns the slugs (+ "/reel") posted."""
    if not TOKEN.exists():
        return []
    done = []
    for m in sorted((ROOT / "videos").glob("*/meta.json")):
        meta = json.loads(m.read_text())
        items = [("", meta, "Facebook"), ("/reel", meta.get("short", {}), "Facebook Reels")]
        hits = [k for k, item, platform in items if item.get("facebook", {}).get("comments") and post_comments(item, platform, item["facebook"])]
        if hits or any(c.get("error") for _, item, _ in items for c in item.get("facebook", {}).get("comments", [])):
            youtube.save(m.parent, meta)
        done += [m.parent.name + k for k in hits]
    return done


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["auth"] and len(a) == 2:
        print(auth(a[1]))
    elif a[:1] == ["upload"] and len(a) in (2, 3):
        print(upload(a[1], youtube.schedule(a[2] if len(a) == 3 else None)))
    elif a[:1] == ["upload-reel"] and len(a) in (2, 3):
        print(upload_reel(a[1], youtube.schedule(a[2] if len(a) == 3 else None)))
    elif a[:1] == ["cover"] and len(a) == 2:
        print(cover(a[1]))
    elif a[:1] == ["check"]:
        print(check())
    elif a[:1] == ["comments"]:
        print(comments())
    else:
        sys.exit(__doc__)

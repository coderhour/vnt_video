"""Offline check of tools/facebook.py: Meta's API is stubbed, so this tests the flow and what lands in meta.json.
Run: cd tools && python3 test_facebook.py"""
import json
import tempfile
from pathlib import Path

import facebook

calls = []


def fake_call(url, data=None, headers=None, method=None):
    calls.append((url, data, headers))
    if url.endswith("/videos"):
        return {"id": "V1"}
    if "/video_reels" in url and data and b"upload_phase=start" in data:
        return {"video_id": "R1", "upload_url": "https://rupload.facebook.com/video-upload/v23.0/R1"}
    if "rupload" in url:
        return {"success": True}
    if "fields=status" in url:
        return {"status": {"video_status": "ready"}}
    if url.endswith("/comments"):
        return {"id": "C1"}
    return {"success": True}


with tempfile.TemporaryDirectory() as d:
    root = Path(d)
    facebook.ROOT, facebook.TOKEN, facebook.call = root, root / "tok.json", fake_call
    facebook.RESHARE_OK = "2000-01-01T00:00:00+00:00"  # past the restriction: the full-video comment is on
    facebook.TOKEN.write_text(json.dumps({"page_id": "P", "page_name": "Vantee", "page_token": "T"}))
    v = root / "videos" / "s"
    v.mkdir(parents=True)
    (v / "video.mp4").write_bytes(b"full")
    (v / "short.mp4").write_bytes(b"short")
    (v / "meta.json").write_text(json.dumps({"title": "T", "description": "D", "posts": [],
                                             "short": {"title": "S", "description": "Watch: {full_video_url}", "posts": []}}))

    try:  # the Reel needs the full video first (it links to it)
        facebook.upload_reel("s")
        raise AssertionError("reel before video should fail")
    except RuntimeError as e:
        assert "full video" in str(e)

    assert facebook.upload("s") == "V1"
    body = next(c[1] for c in calls if c[0].endswith("/videos"))
    assert b'name="source"; filename="video.mp4"' in body and b"full" in body and b"utm_source=facebook" in body
    assert facebook.upload_reel("s") == "R1"
    m = json.loads((v / "meta.json").read_text())
    assert m["facebook"] == {"video_id": "V1", "url": "https://www.facebook.com/P/videos/V1", "thumbnail": "none: no poster.jpg"}
    assert m["posts"][-1]["platform"] == "Facebook"
    fb = m["short"]["facebook"]
    assert fb["reel_id"] == "R1" and fb["url"] == "https://www.facebook.com/reel/R1"
    assert [(c["text"], c["status"]) for c in fb["comments"]] == [("Watch the full lesson: https://www.facebook.com/P/videos/V1", "posted")]
    fin = next(c[1] for c in calls if c[1] and b"upload_phase=finish" in c[1]).decode()
    assert "video_state=PUBLISHED" in fin and "Watch%3A+https%3A%2F%2Fwww.facebook.com%2FP%2Fvideos%2FV1" in fin
    rup = next(c for c in calls if "rupload" in c[0])
    assert rup[2]["Authorization"] == "OAuth T" and rup[2]["file_size"] == "5"

    # short-only entry (no video.mp4): Reel alone, no linking comment, {full_video_url} dropped
    w = root / "videos" / "only"
    w.mkdir()
    (w / "short.mp4").write_bytes(b"x")
    (w / "meta.json").write_text(json.dumps({"title": "O", "short": {"title": "S", "description": "Hi. Full lesson: {full_video_url}", "posts": []}}))
    calls.clear()
    facebook.upload_reel("only", "2099-01-01T10:00:00-08:00")
    fin = next(c[1] for c in calls if c[1] and b"upload_phase=finish" in c[1]).decode()
    assert "video_state=SCHEDULED" in fin and "scheduled_publish_time=4070973600" in fin and "full_video_url" not in fin
    m = json.loads((w / "meta.json").read_text())
    assert "comments" not in m["short"]["facebook"] and m["short"]["posts"][-1]["scheduled_at"]

    # promo running: promo/short.mp4 + promo descriptions, code saved
    p = root / "videos" / "pr"
    (p / "promo").mkdir(parents=True)
    (p / "video.mp4").write_bytes(b"v")
    (p / "short.mp4").write_bytes(b"plain")
    (p / "promo/short.mp4").write_bytes(b"PROMOCUT")
    (p / "promo/promo.json").write_text(json.dumps({"code": "THANKS50", "ends": "2099-01-01", "description": "DEAL video",
                                                    "short_description": "DEAL short {full_video_url}", "pinned_comment": "PC video https://x",
                                                    "short_pinned_comment": "PC short https://vantee.ai/math-coach"}))
    (p / "meta.json").write_text(json.dumps({"title": "P", "description": "plain", "short": {"title": "S", "description": "plain", "posts": []}}))
    calls.clear()
    facebook.upload("pr")
    up = next(c[1] for c in calls if c[0].endswith("/videos"))
    assert b"DEAL video" in up and b"plain" not in up
    facebook.upload_reel("pr")
    assert next(c for c in calls if "rupload" in c[0])[1] == b"PROMOCUT"
    fin = next(c[1] for c in calls if c[1] and b"upload_phase=finish" in c[1]).decode()
    assert "DEAL+short+https%3A%2F%2Fwww.facebook.com%2FP%2Fvideos%2FV1" in fin
    m = json.loads((p / "meta.json").read_text())
    assert m["facebook"]["promo"] == m["short"]["facebook"]["promo"] == "THANKS50"
    assert [c["text"] for c in m["facebook"]["comments"]] == ["PC video https://x"]
    assert [c["text"] for c in m["short"]["facebook"]["comments"]] == ["PC short https://vantee.ai/math-coach", "Watch the full lesson: https://www.facebook.com/P/videos/V1"]
    assert all(c["status"] == "posted" for c in m["short"]["facebook"]["comments"] + m["facebook"]["comments"])
    posted = [c for c in calls if c[0].endswith("/comments")]
    assert posted[0][0].endswith("/V1/comments") and posted[-1][0].endswith("/R1/comments")

    # scheduled: comments wait, then comments() posts them once live
    q = root / "videos" / "sch"
    q.mkdir()
    (q / "video.mp4").write_bytes(b"v")
    (q / "meta.json").write_text(json.dumps({"title": "Q", "pinned_comment": "Q?", "posts": []}))
    facebook.upload("sch", "2099-01-01T10:00:00-08:00")
    assert json.loads((q / "meta.json").read_text())["facebook"]["comments"][0]["status"] == "pending"
    assert "sch" not in facebook.comments()
    m = json.loads((q / "meta.json").read_text())
    m["posts"][-1]["published_at"] = "2020-01-01T00:00:00+00:00"  # it went live
    (q / "meta.json").write_text(json.dumps(m))
    assert "sch" in facebook.comments()
    assert json.loads((q / "meta.json").read_text())["facebook"]["comments"][0]["status"] == "posted"

    # covers: a darkened poster.jpg goes to /{video}/thumbnails as preferred; a broken source is recorded, not raised
    import subprocess
    c = root / "videos" / "cov"
    c.mkdir()
    (c / "video.mp4").write_bytes(b"v")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=white:s=64x36", "-frames:v", "1", str(c / "poster.jpg")], check=True)
    (c / "meta.json").write_text(json.dumps({"title": "C", "posts": []}))
    calls.clear()
    facebook.upload("cov")
    thumb = next(x for x in calls if x[0].endswith("/V1/thumbnails"))
    assert b'name="is_preferred"\r\n\r\ntrue' in thumb[1] and b"Content-Type: image/jpeg" in thumb[1]
    assert json.loads((c / "meta.json").read_text())["facebook"]["thumbnail"] == "set"
    assert facebook.set_cover("R9", c / "video.mp4", at=0.5).startswith("failed")  # not a real video

    # during the restriction: no full-video comment on the Reel (only the promo one)
    facebook.RESHARE_OK = "2999-01-01T00:00:00+00:00"
    m = json.loads((p / "meta.json").read_text())
    m["short"].pop("facebook")
    (p / "meta.json").write_text(json.dumps(m))
    facebook.upload_reel("pr")
    assert [c["text"] for c in json.loads((p / "meta.json").read_text())["short"]["facebook"]["comments"]] == ["PC short https://vantee.ai/math-coach"]

    # a refused comment fails once and is never retried
    facebook.call = lambda *a, **k: (_ for _ in ()).throw(RuntimeError('400 {"error":{"code":368}}'))
    item = {"posts": [], "facebook": {"video_id": "V1", "comments": [{"text": "x", "status": "pending"}]}}
    facebook.post_comments(item, "Facebook", item["facebook"])
    assert item["facebook"]["comments"][0]["status"] == "failed"
print("ok facebook")

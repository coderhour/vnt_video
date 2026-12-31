import hashlib, json, tempfile
from pathlib import Path
import export_vnt as ex

# qualification rule
assert ex.qualifies({"status": "ready"})
assert ex.qualifies({"posts": [{"platform": "YouTube", "url": "u"}]})
assert ex.qualifies({"status": "draft", "posts": []})
assert ex.qualifies({})
assert not ex.qualifies({"status": "fix", "posts": [{"platform": "YouTube", "url": "u"}]})
assert not ex.qualifies({"status": "fix"})

# fixture: absolute frames, caption text, prompt hash, key order
tl = {"fps": 30, "durationInFrames": 300, "scenes": [
    {"id": "a", "chapter": None, "from": 0, "frames": 100, "lines": [{"text": "Hi <short pause>", "caption": "Hi", "file": "x/audio/1.wav", "from": 5, "frames": 40}]},
    {"id": "b", "chapter": "Solve", "from": 100, "frames": 200, "lines": [{"text": "Go", "caption": "Go", "file": "x/audio/2.wav", "from": 10, "frames": 50}]},
]}
meta = {"title": "T", "question_id": "bank1:q-1"}
q = {"id": "q-1", "prompt": "What is 2 + 2? ½"}
out = ex.explainer_json("x", meta, tl, q, None)
assert out["prompt_sha256"] == hashlib.sha256("What is 2 + 2? ½".encode()).hexdigest()
assert [(s["from"], s["lines"][0]["from"], s["lines"][0]["text"]) for s in out["scenes"]] == [(0, 5, "Hi"), (100, 110, "Go")]
assert out["scenes"][0]["chapter"] is None and out["brief"] is None
assert (out["slug"], out["fps"], out["duration_frames"], out["title"]) == ("x", 30, 300, "T")
text = ex.dump(out)
assert text.endswith("}\n") and json.loads(text) == out and text.index('"brief"') < text.index('"slug"')

# bank lookup
with tempfile.TemporaryDirectory() as d:
    (Path(d) / "bank1.json").write_text(json.dumps({"questions": [q, {"id": "q-2", "prompt": "p"}]}))
    assert ex.find_question(d, "bank1:q-2")["prompt"] == "p"
    assert ex.find_question(d, "bank1:nope") is None
    assert ex.find_question(d, "missing:q-1") is None

# CJK skip
assert not ex.has_cjk(tl)
zh = json.loads(json.dumps(tl)); zh["scenes"][1]["lines"][0]["caption"] = "P10 在哪里"
assert ex.has_cjk(zh)
# app cut: challenge scenes dropped, later scenes moved up, YouTube lines re-voiced (fake clip, no TTS)
yt = {"fps": 30, "durationInFrames": 600, "scenes": [
    {"id": "try2", "chapter": None, "from": 0, "frames": 200, "lines": [{"text": "Pause the video and try it. Comment your answer!", "caption": "Pause the video and try it. Comment your answer!", "file": "x/audio/p.wav", "from": 0, "frames": 90}]},
    {"id": "last-answer", "chapter": "Last", "from": 200, "frames": 100, "lines": []},
    {"id": "challenge", "chapter": "Your challenge", "from": 300, "frames": 150, "lines": []},
    {"id": "summary", "chapter": "Summary", "from": 450, "frames": 150, "lines": [{"text": "Bye", "caption": "Bye", "file": "x/audio/b.wav", "from": 3, "frames": 20}]},
]}
app = ex.app_timeline(yt, clip=lambda t: ("brand/voice/app/p.wav", 1.5))
assert [(s["id"], s["from"]) for s in app["scenes"]] == [("try2", 0), ("summary", 200)] and app["durationInFrames"] == 350
assert app["scenes"][0]["lines"][0] == {"text": "Pause the video and try it.", "caption": "Pause the video and try it.", "file": "brand/voice/app/p.wav", "from": 0, "frames": 45}
assert yt["scenes"][1]["id"] == "last-answer" and ex.app_timeline(tl, clip=None) == tl  # input untouched; no-op without them

# formula links: rank, stale prompt skipped, untagged skipped; formula file shape
with tempfile.TemporaryDirectory() as d:
    (Path(d) / "bank1.json").write_text(json.dumps({"questions": [q, {"id": "q-2", "prompt": "p"}, {"id": "q-3", "prompt": "new"}]}))
    h = lambda t: hashlib.sha256(t.encode()).hexdigest()
    links = {"bank1:q-1": {"prompt_sha256": h(q["prompt"]), "formulas": ["amc8-ratio", "amc8-mean"]},
             "bank1:q-2": {"prompt_sha256": h("p"), "formulas": ["amc8-mean"]},
             "bank1:q-3": {"prompt_sha256": h("old"), "formulas": ["amc8-mean"]},
             "bank1:q-9": {"prompt_sha256": h("x"), "formulas": ["amc8-mean"]}}
    got = ex.formula_links("amc8-mean", links, d)
    assert got == [{"question_id": "bank1:q-1", "prompt_sha256": h(q["prompt"]), "rank": 2}, {"question_id": "bank1:q-2", "prompt_sha256": h("p"), "rank": 1}]
    fj = ex.formula_json("x", meta, tl, {"tag": "amc8-mean", "name": "Mean and sum"}, got, None)
    assert (fj["kind"], fj["formula"], fj["formula_name"], fj["questions"]) == ("formula", "amc8-mean", "Mean and sum", got)
    assert "series" not in fj
    sj = ex.formula_json("y", meta, tl, {"tag": "amc8-strat-casework", "name": "Casework", "kind": "strategy"}, got, None)
    assert (sj["kind"], sj["series"], sj["formula_name"]) == ("formula", "strategy", "Casework")
    assert ex.qualifies({"strategy": "amc8-strat-casework"}) and not ex.qualifies({"strategy": "amc8-strat-casework", "status": "fix"})
    assert "question_id" not in fj and fj["scenes"] == out["scenes"]
print("ok")

# poster (vnt change public-video-page): 1200×675 JPEG staged for upload; no poster -> False
from PIL import Image
with tempfile.TemporaryDirectory() as d:
    assert ex.stage_poster("2026-10-30-rolling-ring", Path(d))
    im = Image.open(Path(d) / "2026-10-30-rolling-ring/poster.jpg")
    assert im.size == (1200, 675) and im.format == "JPEG"
    assert not ex.stage_poster("no-such-video", Path(d))
assert ex.no_poster(["2026-10-30-rolling-ring", "no-such-video"]) == ["no-such-video"]

# --only: just the named videos, and nothing of the rest is deleted; a full export would delete it
with tempfile.TemporaryDirectory() as d:
    old = Path(d) / "priv/video_explainers/some-older-video"
    old.mkdir(parents=True)
    (Path(d) / "priv/quiz_banks").symlink_to("/home/brad/code/vnt/priv/quiz_banks")
    slug = "2026-10-30-rolling-ring"
    e, s, gone = ex.export(d, [slug], dry_run=True, only=True)
    assert [x for x, _ in e] == [slug] and gone == []
    e, s, gone = ex.export(d, [slug], dry_run=True)
    assert len(e) > 1 and gone == ["priv/video_explainers/some-older-video"]

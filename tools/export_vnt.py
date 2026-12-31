#!/usr/bin/env python3
"""Deliver explainer videos to the Vantee app (contract: vnt openspec/changes/quiz-video-explainer/design.md, D1).
Usage: python3 tools/export_vnt.py <vnt repo> [--slug SLUG ...] [--only] [--dry-run]
--slug adds a video to the full export; with --only just those videos are exported and nothing is deleted.
Writes only <vnt>/priv/static/video_explainers/, <vnt>/priv/video_explainers/ and <vnt>/tmp/video_explainers/.
Core Formula videos (meta "formula") go out as `"kind": "formula"` files linked to the questions in
videos/formula_links.json (tools/formula_tags.py). Every video plays its app cut (app_timeline: no challenge chain).
Players are split: one shared runtime (React, Remotion, KaTeX, fonts) at video_explainers/_runtime/runtime.min.js, which
the host loads first, and a small <slug>/player.min.js per video (studio/export/build.mjs --split). Every bundle runs
against the runtime built last, so a react/remotion/katex bump needs a full re-export, not --only."""
import argparse
import copy
import hashlib
import functools
import math
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEOS = ROOT / "videos"
STUDIO = ROOT / "studio"
CJK = re.compile("[぀-ヿ㐀-䶿一-鿿가-힯豈-﫿＀-￯]")
STAGE_EXT = {".mp3", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}
FORMULA_TAGS = VIDEOS / "formula_tags.json"
FORMULA_LINKS = VIDEOS / "formula_links.json"
STRATEGY_LINKS = VIDEOS / "strategy_links.json"  # Core Strategy videos (meta "strategy"): same shape, one tag per question
APP_TIMELINES = STUDIO / "out/app-timelines"
# App cut (vnt change `quiz-formula-videos`): the YouTube-only challenge chain ("last video's challenge", "your
# challenge") is dropped, and lines that talk to YouTube viewers are re-voiced with one shared clip each.
APP_DROP_SCENES = {"last-answer", "challenge"}
APP_LINES = {
    "Pause the video and try it. Comment your answer!": "Pause the video and try it.",
    "See sixty degrees, or a regular hexagon? Think equilateral. Now go try the challenge again without me!":
        "See sixty degrees, or a regular hexagon? Think equilateral.",
}
MAX_FORMULAS = 3
RUNTIME_DIR = "_runtime"  # under video_explainers/: the shared player runtime, never pruned


def app_clip(text, voice=None):
    """-> (staticFile path, seconds) of the shared app clip for `text`, synthesized once (Gemini TTS, the narration
    voice) and checked by transcribing it back. ponytail: 4 takes, then give up loudly."""
    sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
    import tts  # noqa: E402  (needs GOOGLE_API_KEY only when a clip is missing)

    rel = f"brand/voice/app/{hashlib.sha1((text + (voice or '')).encode()).hexdigest()[:16]}.wav"
    f = STUDIO / "public" / rel
    if not f.exists():
        f.parent.mkdir(parents=True, exist_ok=True)
        for _ in range(4):
            f.write_bytes(tts.synth(text, voice or tts.DEFAULT_VOICE, tts.line_style(text, tts.DEFAULT_STYLE)))
            if not tts.listen(text, f)[0]:  # tts.py --check's comparison (numbers, plurals)
                break
        else:
            f.unlink()
            sys.exit(f"no clean take for app line {text!r}")
    return rel, tts.wav_seconds(f)


def app_timeline(timeline, clip=app_clip):
    """The timeline the app plays: challenge scenes dropped (later scenes moved up), APP_LINES re-voiced."""
    tl = copy.deepcopy(timeline)
    scenes, shift = [], 0
    for s in tl["scenes"]:
        if s["id"] in APP_DROP_SCENES:
            shift += s["frames"]
            continue
        s["from"] -= shift
        for l in s["lines"]:
            new = APP_LINES.get(l["text"])
            if new:
                rel, secs = clip(new, tl["voice"]) if "voice" in tl else clip(new)
                frames = math.ceil(secs * tl["fps"])
                assert frames <= l["frames"], f"app clip longer than {l['text']!r}"
                l.update(text=new, caption=new, file=rel, frames=frames)
        scenes.append(s)
    tl["scenes"] = scenes
    tl["durationInFrames"] -= shift
    return tl


def qualifies(meta):
    """Every video goes out unless it's flagged for a fix (drafts too: quality is trusted now).
    ponytail: Core Strategy videos only with --slug until vnt ships `quiz-strategy-videos` (it reads "series")."""
    return meta.get("status") != "fix" and not meta.get("strategy")


def has_cjk(timeline):
    return any(CJK.search(l.get("caption", "") + l.get("text", "")) for s in timeline["scenes"] for l in s["lines"])


@functools.lru_cache(maxsize=64)
def _bank(path, mtime):  # ponytail: keyed on mtime, so an edited bank is re-read
    return {q.get("id"): q for q in json.loads(Path(path).read_text()).get("questions", [])}


def find_question(bank_dir, question_id):
    bank, _, qid = question_id.partition(":")
    f = Path(bank_dir) / f"{bank}.json"
    if not f.exists():
        return None
    return _bank(str(f), f.stat().st_mtime).get(qid)


def _scenes(timeline):
    return [
        {
            "id": s["id"],
            "chapter": s.get("chapter"),
            "from": s["from"],
            "frames": s["frames"],
            "lines": [{"text": l["caption"], "from": s["from"] + l["from"], "frames": l["frames"]} for l in s["lines"]],
        }
        for s in timeline["scenes"]
    ]


def explainer_json(slug, meta, timeline, question, brief):
    return {
        "slug": slug,
        "question_id": meta["question_id"],
        "prompt_sha256": hashlib.sha256(question["prompt"].encode("utf-8")).hexdigest(),
        "title": meta["title"],
        "fps": timeline["fps"],
        "duration_frames": timeline["durationInFrames"],
        "scenes": _scenes(timeline),
        "brief": brief,
    }


def formula_json(slug, meta, timeline, tag, links, brief):
    """A formula video (`"kind": "formula"`) linked to every question tagged with it (`links` from formula_links)."""
    return {
        "slug": slug,
        "kind": "formula",
        **({"series": "strategy"} if tag.get("kind") == "strategy" else {}),  # vnt change quiz-strategy-videos
        "formula": tag["tag"],
        "formula_name": tag["name"],
        "title": meta["title"],
        "fps": timeline["fps"],
        "duration_frames": timeline["durationInFrames"],
        "scenes": _scenes(timeline),
        "brief": brief,
        "questions": links,
    }


def formula_links(tag, links, bank_dir):
    """-> [{question_id, prompt_sha256, rank}] for questions tagged `tag` whose bank prompt still matches the tag run."""
    out = []
    for qid, v in sorted(links.items()):
        if tag not in v["formulas"][:MAX_FORMULAS]:
            continue
        q = find_question(bank_dir, qid)
        sha = q and hashlib.sha256(q["prompt"].encode("utf-8")).hexdigest()
        if sha and sha == v["prompt_sha256"]:
            out.append({"question_id": qid, "prompt_sha256": sha, "rank": v["formulas"].index(tag) + 1})
    return out


def dump(obj):
    return json.dumps(obj, indent=2, sort_keys=True, ensure_ascii=False) + "\n"


def candidates(explicit):
    slugs = sorted(p.parent.name for p in VIDEOS.glob("*/meta.json"))
    for s in explicit:
        if s not in slugs:
            sys.exit(f"unknown slug {s}")
    return [(s, s in explicit or qualifies(json.loads((VIDEOS / s / "meta.json").read_text()))) for s in slugs]


def formula_tag(meta):
    """The formula_tags.json entry of a Core Formula video, or None."""
    f = meta.get("formula") or meta.get("strategy")
    tags = json.loads(FORMULA_TAGS.read_text()) if f and FORMULA_TAGS.exists() else []
    return next((t for t in tags if t["tag"] == f), None)


def check(slug, bank_dir):
    """-> (meta, timeline, question, None) or (..., reason to skip). A formula video's `question` is its tag entry."""
    meta = json.loads((VIDEOS / slug / "meta.json").read_text())
    tl_file = STUDIO / "public" / slug / "timeline.json"
    if not tl_file.exists() or not (STUDIO / "src/videos" / slug / "Composition.tsx").exists():
        return meta, None, None, "no timeline/composition"
    timeline = json.loads(tl_file.read_text())
    if has_cjk(timeline):
        return meta, timeline, None, "not English"
    if meta.get("formula") or meta.get("strategy"):
        tag = formula_tag(meta)
        return meta, timeline, tag, None if tag else f"{meta.get('formula') or meta.get('strategy')} not in formula_tags.json"
    q = find_question(bank_dir, meta.get("question_id", ""))
    if q is None:
        return meta, timeline, None, f"question {meta.get('question_id')} not in bank"
    return meta, timeline, q, None


def newer(dst, src):
    return dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime


def stage_poster(slug, dest):
    """videos/<slug>/poster.jpg -> dest/<slug>/poster.jpg as a 1200×675 JPEG (~50 KB; the og:image of vnt's
    public /v/<slug> page, uploaded with the audio). -> True when the video has a poster."""
    src = VIDEOS / slug / "poster.jpg"
    if not src.exists():
        return False
    out = dest / slug / "poster.jpg"
    if not newer(out, src):
        from PIL import Image
        out.parent.mkdir(parents=True, exist_ok=True)
        Image.open(src).convert("RGB").resize((1200, 675), Image.LANCZOS).save(out, "JPEG", quality=80, optimize=True)
    return True


def no_poster(slugs):
    """The slugs with no videos/<slug>/poster.jpg (an app-only batch never runs render.sh, which makes it)."""
    return [s for s in slugs if not (VIDEOS / s / "poster.jpg").exists()]


def stage(slug, timeline, dest):
    """Copy/convert audio and other assets to dest at their staticFile-relative paths. -> count written."""
    public = STUDIO / "public"
    n = 0
    jobs = [public / l["file"] for s in timeline["scenes"] for l in s["lines"]]
    for f in jobs:
        out = dest / f.relative_to(public).with_suffix(".mp3")
        if f.suffix != ".wav" or newer(out, f):
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(f), "-ac", "1", "-b:a", "64k", str(out)], check=True)
        n += 1
    srcs = [p for p in (public / slug).rglob("*") if p.is_file() and "short" not in p.relative_to(public / slug).parts]
    srcs += [p for p in (public / "brand").rglob("*") if p.is_file() and p.name != "logo.svg"]
    for f in srcs:
        out = dest / f.relative_to(public)
        if f.suffix not in STAGE_EXT or newer(out, f):
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, out)
        n += 1
    return n


def export(vnt, explicit=(), dry_run=False, only=False):
    vnt = Path(vnt)
    bank_dir = vnt / "priv/quiz_banks"
    static, priv, tmp = (vnt / "priv/static/video_explainers", vnt / "priv/video_explainers", vnt / "tmp/video_explainers")
    exported, skipped = [], []
    if not dry_run:
        runtime = static / RUNTIME_DIR / "runtime.min.js"
        runtime.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["node", "export/build.mjs", "--runtime", str(runtime)], cwd=STUDIO, check=True)
    for slug, wanted in candidates(list(explicit)):
        if not wanted or (only and slug not in explicit):
            continue
        meta, timeline, q, why = check(slug, bank_dir)
        if why:
            skipped.append((slug, why))
            continue
        links = None
        if meta.get("formula") or meta.get("strategy"):
            lf = STRATEGY_LINKS if meta.get("strategy") else FORMULA_LINKS
            all_links = json.loads(lf.read_text()) if lf.exists() else {}
            links = formula_links(q["tag"], all_links, bank_dir)
            if not links:
                skipped.append((slug, "no linked questions"))
                continue
        if dry_run:
            exported.append((slug, None))
            continue
        timeline = app_timeline(timeline)
        tl_path = APP_TIMELINES / f"{slug}.json"
        tl_path.parent.mkdir(parents=True, exist_ok=True)
        tl_path.write_text(json.dumps(timeline))
        out = static / slug / "player.min.js"
        out.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["node", "export/build.mjs", "--split", slug, str(out), str(tl_path)], cwd=STUDIO, check=True)
        brief_f = STUDIO / "src/videos" / slug / "brief.md"
        brief = brief_f.read_text() if brief_f.exists() else None
        (priv / slug).mkdir(parents=True, exist_ok=True)
        doc = formula_json(slug, meta, timeline, q, links, brief) if links is not None else explainer_json(slug, meta, timeline, q, brief)
        if stage_poster(slug, tmp):
            doc["poster"] = True  # vnt change public-video-page: og:image of /v/<slug>
        (priv / slug / "explainer.json").write_text(dump(doc))
        staged = stage(slug, timeline, tmp)
        exported.append((slug, (out.stat().st_size, staged)))
    keep = {s for s, _ in exported} | {RUNTIME_DIR}
    deleted = []
    for base in () if only else (static, priv):  # a partial export must not prune the rest
        for d in sorted(base.glob("*")) if base.exists() else []:
            if d.is_dir() and d.name not in keep:
                deleted.append(str(d.relative_to(vnt)))
                if not dry_run:
                    shutil.rmtree(d)
    return exported, skipped, deleted


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("vnt")
    ap.add_argument("--slug", action="append", default=[])
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--only", action="store_true", help="export just the --slug videos, delete nothing")
    a = ap.parse_args()
    if a.only and not a.slug:
        ap.error("--only needs --slug")
    exported, skipped, deleted = export(a.vnt, a.slug, a.dry_run, a.only)
    print(("DRY RUN\n" if a.dry_run else "") + "exported:")
    for s, info in exported:
        print(f"  {s}" + (f"  bundle {info[0] / 1024:.0f} KB, {info[1]} staged files written" if info else ""))
    bare = no_poster(s for s, _ in exported)
    if bare:
        print(f"WARNING: {len(bare)} without videos/<slug>/poster.jpg, so /v/<slug> gets no preview image (make them: studio/thumbs.mjs):")
        for s in bare:
            print(f"  {s}")
    print("skipped:")
    for s, why in skipped:
        print(f"  {s}: {why}")
    print("deleted:")
    for d in deleted:
        print(f"  {d}")


if __name__ == "__main__":
    main()

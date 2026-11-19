#!/usr/bin/env python3
"""timeline.json captions -> videos/<slug>/captions.srt (for players that show captions outside the video): srt.py <slug>..."""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def ts(f, fps):
    ms = round(f * 1000 / fps)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def srt(tl):
    lines = [(s["from"] + l["from"], s["from"] + l["from"] + l["frames"], l["caption"]) for s in tl["scenes"] for l in s["lines"]]
    return "\n".join(f"{i}\n{ts(a, tl['fps'])} --> {ts(b, tl['fps'])}\n{c}\n" for i, (a, b, c) in enumerate(lines, 1))


if __name__ == "__main__":
    assert ts(45, 30) == "00:00:01,500" and ts(30 * 3725, 30) == "01:02:05,000"
    for slug in sys.argv[1:]:
        tl = json.loads((ROOT / "studio/public" / slug / "timeline.json").read_text())
        (ROOT / "videos" / slug / "captions.srt").write_text(srt(tl))
        print(slug, "->", f"videos/{slug}/captions.srt")

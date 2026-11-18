#!/usr/bin/env python3
"""Thanksgiving 2026 promo text: writes videos/<slug>/promo/promo.json from meta.json (meta.json is never changed).

Usage: python3 tools/promo.py <slug> [slug ...]

promo.json = {code, ends, description, short_description, pinned_comment, short_pinned_comment}:
the descriptions get the offer line on top, the video's pinned comment keeps its challenge and adds the offer below.
The promo short itself: .claude/skills/math-explainer/scripts/render.sh <slug> - short promo -> promo/short.mp4.
ponytail: one hard-coded promo (AMC 8 price); make the texts per-contest when AMC 10 gets its own offer.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

LINE = ("🦃 Thanksgiving deal for parents: 50% off the AMC8 Goal Pass, just $2.50/month, "
        "with code THANKS50 at https://vantee.ai/math-coach (until Nov 30).")

PINNED = """🦃 Thanksgiving offer for parents: 50% off with code THANKS50, through Nov 30, 2026.

Vantee's competition math coach covers AMC 8, AMC 10, Math Kangaroo, MOEMS and more:
• Free skill check, no signup: a 15-minute quick check or a full check, then a report showing which topics need work
• A 10–15 minute daily plan built from that report, one topic at a time, with check-ins to track progress
• "Explain more" on every question, plus video explanations like this one that your kid can pause to ask questions
• "Teach Vantee": your kid explains the solution back, so you know they understand it and didn't just memorize it
• Works on e-ink tablets and Kindle (open https://vantee.ai/ink on the device)
• A daily report for parents, so you can cheer them on

With THANKS50, AMC 8 practice is just $2.50 a month.
Try the free skill check: https://vantee.ai/math-coach
Also on iOS, Android and Mac. I'm a parent too, so feedback is very welcome!"""

SHORT_PINNED = """🦃 Parents: 50% off Vantee's AMC 8 math coach with code THANKS50, just $2.50 a month (through Nov 30, 2026).

Start with the free 15-minute skill check, no signup: vantee.ai/math-coach
Then a 10–15 minute daily plan, "Explain more" on every question, video explanations your kid can pause to ask questions, and a daily report for parents.

Also on iOS, Android and Mac."""


def build(meta):
    out = {"code": "THANKS50", "ends": "2026-11-30", "description": f"{LINE}\n\n{meta['description']}",
           "pinned_comment": f"{meta['pinned_comment']}\n\n{PINNED}" if meta.get("pinned_comment") else PINNED}
    if meta.get("short", {}).get("description"):
        out["short_description"] = f"{LINE}\n\n{meta['short']['description']}"
        out["short_pinned_comment"] = SHORT_PINNED
    return out


def main():
    slugs = sys.argv[1:]
    if not slugs:
        sys.exit(__doc__)
    for slug in slugs:
        d = ROOT / "videos" / slug
        p = d / "promo/promo.json"
        p.parent.mkdir(exist_ok=True)
        p.write_text(json.dumps(build(json.loads((d / "meta.json").read_text())), indent=1, ensure_ascii=False) + "\n")
        print(p.relative_to(ROOT))


if __name__ == "__main__":
    main()

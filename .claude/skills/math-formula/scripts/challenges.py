#!/usr/bin/env python3
"""Core Formula series chain: each video ends with a homework challenge, answered at the end of the NEXT video.

Usage: challenges.py [--tts] [slug ...]     (no slugs = every video in formulas.md that has a challenge)
       challenges.py --order                print the publish order of both series

Also the AI Math chain (.claude/skills/math-ai: episodes.md order, challenges.json there; no short reveal).
Order = formulas.md row order, per contest (AMC 8 and AMC 10 are separate chains). Data = challenges.json beside
formulas.md: {slug: {question, choices[5], answer, say, steps[], explain[], short: {question, choices, say}}}.
For each video it writes:
  meta.json        short.challenge = the video's number in its series (site sort, shorts playlist order),
                   pinned_comment = the challenge; a "ready" video goes back to "draft" (it needs a re-render + review)
  narration.json   scenes "last-answer" (previous video's challenge, solved) + "challenge", inserted before the summary
                   (its sign-off must stay the last screen, or the video looks over before the challenge)
  short narration  the reveal scene ends with this video's Example 3 ("answer in the full video")
--tts  runs tts.py for the video and its short, then rewrites the chapter list in the meta.json description.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path[:0] = [str(ROOT / "tools"), str(ROOT / ".claude/skills/math-explainer/scripts")]
from youtube import plain  # noqa: E402
import tts  # noqa: E402

DATA = json.loads((HERE.parent / "challenges.json").read_text())
# The Math Inside AI (math-ai skill): its own episode list + data, chain "AI Math" (episodes.md row order).
AI = ROOT / ".claude/skills/math-ai"
DATA.update(json.loads((AI / "challenges.json").read_text()))
NEW = ("last-answer", "challenge")
for _s, _z in json.loads((AI / "challenges_zh.json").read_text()).items():  # AI Math China cuts (no short)
    DATA[_s + "-zh"] = {**DATA[_s], **_z}
    assert len(DATA[_s + "-zh"]["explain"]) == len(DATA[_s]["steps"]), _s
# Chinese twins (<slug>-zh): challenges_zh.json overrides the wording; answer/values come from English.
for _s, _z in json.loads((HERE.parent / "challenges_zh.json").read_text()).items():
    _e = DATA[_s]
    DATA[_s + "-zh"] = {**_e, **_z, "short": {**_e["short"], **_z.get("short", {})}}
    for _k in ("explain", "steps"):
        assert len(DATA[_s + "-zh"][_k]) == len(_e[_k]), (_s, _k)

T = {
    "en": {"prev_ch": "Last video's challenge", "prev": "Before we wrap up: last video's challenge!", "ch": "Your challenge",
           "intro": "Now here's your challenge!", "tail": "Comment your letter below. I'll reveal the answer in the next video!",
           "tail_last": "Comment your letter below. I'll post the answer in the pinned comment in a few days!",
           "promise": "Answer in the next video!", "promise_last": "Answer in the pinned comment soon!",
           "save": "Save this for the {c}!", "full": "The answer is in the full video!",
           "pin": "🧩 Challenge: {q}\n{ch}\n\nComment your letter! {t}", "pin_t": "Answer in the next video.", "pin_last": "Answer in a few days.", "ui": None},
    "zh": {"prev_ch": "上期挑战", "prev": "总结之前，先看上期的挑战题！", "ch": "你的挑战",
           "intro": "现在，给你一道挑战题！", "tail": "把你的选项写在评论区，答案下期揭晓！",
           "tail_last": "把你的选项写在评论区，答案过几天在置顶评论里公布！",
           "promise": "答案下期揭晓！", "promise_last": "答案很快在置顶评论公布！",
           "save": "收藏起来，{c}用得上！", "full": "答案在完整视频里！",
           "pin": "🧩 挑战题：{q}\n{ch}\n\n在评论区留下你的选项！{t}", "pin_t": "答案下期揭晓。", "pin_last": "答案过几天公布。",
           "ui": {"title": "🧩 你的挑战", "comment": "💬 评论你的选项！", "answer": "✅ 揭晓答案！", "ask": "🧩 你会做吗？", "full": "▶ 答案在完整视频里"}},
}


AI_LAST = set()  # an AI Math episode is "last" only when it is the final planned row, not just the newest made


def chains():
    """{"AMC 8": [slug, …], "AMC 10": [...], "AMC 8 Strategies": [...]} in formulas.md / strategies.md row order
    (rows whose last column is a slug). Each series is its own chain."""
    out, cur = {}, None
    lines = (HERE.parent / "formulas.md").read_text().splitlines() + (HERE.parent / "strategies.md").read_text().splitlines()
    for line in lines:
        if m := re.match(r"## (AMC \d+) Core (Formulas|Strategies)", line):
            cur = out.setdefault(m[1] + (" Strategies" if m[2] == "Strategies" else ""), [])
        elif line.startswith("## "):
            cur = None
        elif cur is not None and (m := re.search(r"\| (\d{4}-\d\d-\d\d-[a-z0-9-]+) \|$", line)):
            cur.append(m[1])
    rows = [r for r in (AI / "episodes.md").read_text().splitlines() if re.match(r"\| \d+ \|", r)]
    out["AI Math"] = [m[1] for r in rows if (m := re.search(r"\| (\d{4}-\d\d-\d\d-[a-z0-9-]+) \|$", r))]
    AI_LAST.update({out["AI Math"][-1]} if out["AI Math"] and rows[-1].endswith(f"| {out['AI Math'][-1]} |") else set())
    out["AI Math zh"] = [s + "-zh" for s in out["AI Math"] if (ROOT / "studio/src/videos" / (s + "-zh")).exists()]
    out["AMC 8 zh"] = [s + "-zh" for s in out.get("AMC 8", [])]
    out["AMC 10 zh"] = [s + "-zh" for s in out.get("AMC 10", [])]
    return out


def choices_plain(c):
    return "  ".join(f"({'ABCDE'[i]}) {plain(x.replace('$', ''))}" for i, x in enumerate(c["choices"]))


def card(c):
    return {k: c[k] for k in ("question", "choices", "answer", "steps") if k in c}


def apply(slug, contest, n, prev, last):
    vdir, sdir = ROOT / "videos" / slug, ROOT / "studio/src/videos" / slug
    c = DATA[slug]
    t = T["zh" if slug.endswith("-zh") else "en"]
    ui = {"ui": t["ui"]} if t["ui"] else {}
    assert len(c["choices"]) == 5 and c["answer"] in "ABCDE", slug

    p = sdir / "narration.json"
    nar = json.loads(p.read_text())
    scenes = [s for s in nar["scenes"] if s["id"] not in NEW]
    tail = scenes[[s["id"] for s in scenes].index("summary"):]  # summary (+ sign-off) stays last
    del scenes[-len(tail):]
    if prev:
        pc = DATA[prev]
        assert len(pc["explain"]) == len(pc.get("steps", pc["explain"])), prev
        scenes.append({"id": "last-answer", "chapter": t["prev_ch"], "hold": 1,
                       "lines": [t["prev"], *pc["explain"]], "data": {**card(pc), **ui}})
    ask = t["tail_last" if last else "tail"]
    if contest.startswith("AI Math") and t["ui"]:  # the voice said 想象 for 选项 in 3 of 3 takes
        ask = ("把你选的字母写在评论区，答案过几天在置顶评论里公布！" if last
               else "把你选的字母写在评论区，答案下期揭晓！")
    scenes.append({"id": "challenge", "chapter": t["ch"], "hold": 1,
                   "lines": [t["intro"], c["say"], ask],
                   "data": {**card(c), "steps": [], "promise": t["promise_last" if last else "promise"], **ui}})
    nar["scenes"] = scenes + tail
    caps = {**(DATA[prev].get("captions", {}) if prev else {}), **c.get("captions", {})}  # spoken text -> caption (zh: digits on screen)
    if caps:
        nar.setdefault("captions", {}).update(caps)
    if contest.startswith("AI Math") and nar.get("captions"):  # drop captions of lines that no longer exist
        spoken = {l for sc in nar["scenes"] for l in sc["lines"]}
        nar["captions"] = {k: v for k, v in nar["captions"].items() if k in spoken}
    p.write_text(json.dumps(nar, indent=1, ensure_ascii=False) + "\n")

    p = sdir / "short/narration.json"
    if p.exists() and "short" in c:
        sn = json.loads(p.read_text())
        rv = next(s for s in sn["scenes"] if s["id"] == "reveal")
        name = contest.replace(" Strategies", "")
        name = name.replace(" zh", "") if t["ui"] else name.replace("10", "ten").replace("8", "eight")
        save = "Save this for your next contest!" if "Strategies" in contest else t["save"].format(c=name)  # strategy content names no contest
        rv["lines"] = [save, c["short"]["say"], t["full"]]
        if c["short"].get("captions"):
            sn.setdefault("captions", {}).update(c["short"]["captions"])
        if t["ui"]:  # zh box captions grow to 3-5 lines and cover the logo pill; the question card already shows the full text
            sn.setdefault("captions", {})[c["short"]["say"]] = c["short"]["say"].split("！")[0] + "！"
        rv["data"] = {"short_q": {"choices": [], "answer": "", **{k: c["short"][k] for k in ("question", "choices", "answer") if k in c["short"]}, **ui}}
        p.write_text(json.dumps(sn, indent=1, ensure_ascii=False) + "\n")

    p = vdir / "meta.json"
    meta = json.loads(p.read_text())
    meta.setdefault("short", {})["challenge"] = n
    meta["pinned_comment"] = t["pin"].format(q=plain(c["question"].replace("$", "")), ch=choices_plain(c), t=t["pin_last" if last else "pin_t"])
    if meta.get("status") == "ready":
        meta["status"] = "draft"
        print(f"{slug}: ready -> draft (re-render + review)")
    p.write_text(json.dumps(meta, indent=1, ensure_ascii=False) + "\n")


def run_tts(slug):
    for s in (slug, f"{slug}/short"):
        if (ROOT / "studio/src/videos" / s / "narration.json").exists():
            subprocess.run([sys.executable, str(ROOT / ".claude/skills/math-explainer/scripts/tts.py"), s], check=True, stdout=subprocess.DEVNULL)
    tl = json.loads((ROOT / "studio/public" / slug / "timeline.json").read_text())
    lines, warnings = tts.chapters(tl)
    for w in warnings:
        print(f"{slug}: WARNING {w}")
    p = ROOT / "videos" / slug / "meta.json"
    meta = json.loads(p.read_text())
    block = re.compile(r"(?m)^0:00 .*(?:\n\d+:\d\d .*)*")
    assert block.search(meta["description"]), f"{slug}: no chapter list in the description"
    meta["description"] = block.sub(lambda _: "\n".join(lines), meta["description"], count=1)
    p.write_text(json.dumps(meta, indent=1, ensure_ascii=False) + "\n")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    ch = chains()
    if "--order" in sys.argv:
        for contest, slugs in ch.items():
            if contest.endswith("zh"):
                continue  # same order as its English chain
            print(f"\n{'The Math Inside AI' if contest == 'AI Math' else contest.replace(' Strategies', ' Core Strategies') if contest.endswith('Strategies') else contest + ' Core Formulas'}")
            print("\n".join(f"{i:2}. {s}" for i, s in enumerate(slugs, 1)))
        return
    for contest, slugs in ch.items():
        for i, slug in enumerate(slugs):
            if slug not in DATA or (args and slug not in args) or not (ROOT / "studio/src/videos" / slug / "narration.json").exists():
                continue
            prev = slugs[i - 1] if i and slugs[i - 1] in DATA else None
            last = slug.removesuffix("-zh") in AI_LAST if contest.startswith("AI Math") else i == len(slugs) - 1
            apply(slug, contest, i + 1, prev, last=last)
            if "--tts" in sys.argv:
                run_tts(slug)
            print(f"{slug}: #{i + 1} {contest}{' (answers ' + prev + ')' if prev else ''}")


if __name__ == "__main__":
    main()

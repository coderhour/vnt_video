#!/usr/bin/env python3
"""Tag AMC quiz-bank questions with Core Formula videos (vnt change `quiz-formula-videos`).

Usage: python3 tools/formula_tags.py batches <vnt repo> [--size N]   # questions not yet tagged (or changed) -> tmp batch files
       python3 tools/formula_tags.py merge <vnt repo>                # tagger outputs -> videos/formula_links.json
       python3 tools/formula_tags.py stats                           # questions per tag

Tags: videos/formula_tags.json (tag, name, slug, use_when). Every question sees every formula tag (both contests).
Strategies (entries with "kind": "strategy", math-strategy skill) are tagged in their own pass: `batches --strategy TAG[,TAG…]
[--contest amc10] [--grep REGEX]` offers those strategy tags to one contest's questions (default amc8) not yet judged for all of
them (optionally only those whose prompt/explanation matches REGEX), leaving out questions with 3 formula videos: the review shows
3 videos, formulas first. AMC 10 is offered its own strategies plus the AMC 8 ones strategies.md reuses. `merge --strategy TAG[,TAG…]` (the same tags) writes videos/strategy_links.json (same shape as
formula_links.json, at most one strategy per question; the first tag that claims a question keeps it).
Batches: tools/.formula_tags/in/<n>.json; a tagger (a Haiku agent) writes tools/.formula_tags/out/<n>.json as
{"results": [{"q": "<bank>:<id>", "formulas": [{"tag", "why"}]}]} (0-3 tags, most important first).
videos/formula_links.json: {"<bank>:<id>": {"prompt_sha256", "formulas": [tag...], "why": [...]}}. A question whose
prompt changed (sha differs) is re-batched; links whose tag is no longer in the tag list are dropped at export.
ponytail: the Sonnet re-check of weak and secondary links (its verdicts kept as "rejected") was a one-off run from
a scratch script; a re-batched question is tagged by Haiku alone, so rerun such a check if precision matters."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TAGS = ROOT / "videos/formula_tags.json"
LINKS = ROOT / "videos/formula_links.json"
STRATEGY_LINKS = ROOT / "videos/strategy_links.json"
WORK = Path(__file__).resolve().parent / ".formula_tags"
MAX_TAGS = 3
EXPLANATION_CHARS = 1500


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def contest(bank):
    return "amc8" if bank.startswith("amc_practice_amc8_") else "amc10" if bank.startswith("amc_practice_amc10_") else None


def tags_for(c, tags):
    return [t for t in tags if t.get("kind") != "strategy"]  # both contests see every formula tag (2026-11-19)


def load_json(p, default):
    return json.loads(p.read_text()) if p.exists() else default


def questions(vnt):
    """-> [(key, contest, question)] for every AMC practice bank question."""
    out = []
    for f in sorted((Path(vnt) / "priv/quiz_banks").glob("amc_practice_amc*.json")):
        c = contest(f.stem)
        for q in json.loads(f.read_text()).get("questions", []):
            out.append((f"{f.stem}:{q['id']}", c, q))
    return out


def batches(vnt, size, strategy=None, grep=None, only="amc8"):
    tags = json.loads(TAGS.read_text())
    links = load_json(STRATEGY_LINKS if strategy else LINKS, {})
    strategies = strategy.split(",") if strategy else []
    judged = load_json(WORK / "judged.json", {})
    formulas = load_json(LINKS, {}) if strategy else {}
    todo = {"amc8": [], "amc10": []}
    for key, c, q in questions(vnt):
        if strategy:
            text = q["prompt"] + " " + q.get("explanation", "") + " " + q.get("key_idea", "")
            if c != only or key in links or len(formulas.get(key, {}).get("formulas", [])) >= MAX_TAGS or all(judged.get(s, {}).get(key) == sha(q["prompt"]) for s in strategies) or (grep and not re.search(grep, text, re.I)):
                continue
            todo[c].append({"q": key, "prompt": q["prompt"], "key_idea": q.get("key_idea", ""),
                            "explanation": q.get("explanation", "")[:EXPLANATION_CHARS]})
        elif links.get(key, {}).get("prompt_sha256") != sha(q["prompt"]):
            todo[c].append({"q": key, "prompt": q["prompt"], "key_idea": q.get("key_idea", ""),
                            "explanation": q.get("explanation", "")[:EXPLANATION_CHARS]})
    inp = WORK / "in"
    for d in (inp, WORK / "out"):
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("*.json"):
            old.unlink()
    n = 0
    for c, qs in todo.items():
        tl = [{"tag": t["tag"], "use_when": t["use_when"]} for t in (
            [x for x in tags if x["tag"] in strategies] if strategy else tags_for(c, tags))]
        assert tl and len(tl) >= len(strategies), f"unknown tag in {strategy}"
        for i in range(0, len(qs), size):
            (inp / f"{n:04d}.json").write_text(json.dumps({"contest": c, "tags": tl, "questions": qs[i:i + size]}, ensure_ascii=False))
            n += 1
    print(json.dumps({"batches": n, "amc8": len(todo["amc8"]), "amc10": len(todo["amc10"]), "dir": str(inp)}))


def merge(vnt, strategy=None):
    tags = set(strategy.split(",")) if strategy else {t["tag"] for t in json.loads(TAGS.read_text()) if t.get("kind") != "strategy"}
    links = load_json(STRATEGY_LINKS if strategy else LINKS, {})
    judged_all = load_json(WORK / "judged.json", {})
    prompts = {key: (c, q["prompt"]) for key, c, q in questions(vnt)}
    done = bad = missing = 0
    for f in sorted((WORK / "in").glob("*.json")):
        want = {q["q"] for q in json.loads(f.read_text())["questions"]}
        out = WORK / "out" / f.name
        got = {}
        try:
            got = {r["q"]: r for r in json.loads(out.read_text())["results"] if isinstance(r, dict) and r.get("q") in want}
        except (OSError, ValueError, KeyError, TypeError):
            pass
        missing += len(want - got.keys())
        for key, r in got.items():
            c, prompt = prompts[key]
            fs, seen = [], set()
            for x in r.get("formulas") or []:
                t = x.get("tag") if isinstance(x, dict) else None
                ok = t in tags and t not in seen
                bad += t is not None and not ok
                if ok:
                    seen.add(t)
                    fs.append((t, str(x.get("why", ""))[:200]))
            fs = fs[:1 if strategy else MAX_TAGS]
            done += 1
            if strategy:  # only questions that got the strategy go in strategy_links; every judged one is remembered
                for s in tags:
                    judged_all.setdefault(s, {})[key] = sha(prompt)
                if not fs:
                    continue
            links[key] = {"prompt_sha256": sha(prompt), "formulas": [t for t, _ in fs], "why": [w for _, w in fs]}
    (STRATEGY_LINKS if strategy else LINKS).write_text(json.dumps(dict(sorted(links.items())), indent=1, ensure_ascii=False) + "\n")
    if strategy:
        (WORK / "judged.json").write_text(json.dumps(judged_all, indent=1) + "\n")
    print(json.dumps({"merged": done, "missing": missing, "invalid_tags_dropped": bad, "total": len(links)}))
    return missing


def stats():
    links = {**load_json(LINKS, {}), **{k + " (strategy)": v for k, v in load_json(STRATEGY_LINKS, {}).items()}}
    count = {}
    for v in links.values():
        for t in v["formulas"]:
            count[t] = count.get(t, 0) + 1
    tagged = sum(1 for v in links.values() if v["formulas"])
    print(json.dumps({"questions": len(links), "with_a_formula": tagged, "per_tag": dict(sorted(count.items()))}, indent=1))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("batches")
    b.add_argument("vnt")
    b.add_argument("--size", type=int, default=100)
    b.add_argument("--strategy")
    b.add_argument("--grep")
    b.add_argument("--contest", choices=["amc8", "amc10"], default="amc8", help="with --strategy")
    m = sub.add_parser("merge")
    m.add_argument("vnt")
    m.add_argument("--strategy")
    sub.add_parser("stats")
    a = ap.parse_args()
    if a.cmd == "batches":
        batches(a.vnt, a.size, a.strategy, a.grep, a.contest)
    elif a.cmd == "merge":
        sys.exit(1 if merge(a.vnt, a.strategy) else 0)
    else:
        stats()


if __name__ == "__main__":
    main()

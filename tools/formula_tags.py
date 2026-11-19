#!/usr/bin/env python3
"""Tag AMC quiz-bank questions with Core Formula videos (vnt change `quiz-formula-videos`).

Usage: python3 tools/formula_tags.py batches <vnt repo> [--size N]   # questions not yet tagged (or changed) -> tmp batch files
       python3 tools/formula_tags.py merge <vnt repo>                # tagger outputs -> videos/formula_links.json
       python3 tools/formula_tags.py stats                           # questions per tag

Tags: videos/formula_tags.json (tag, name, slug, use_when). AMC 8 questions see only amc8-* tags; AMC 10 see all.
Batches: tools/.formula_tags/in/<n>.json; a tagger (a Haiku agent) writes tools/.formula_tags/out/<n>.json as
{"results": [{"q": "<bank>:<id>", "formulas": [{"tag", "why"}]}]} (0-3 tags, most important first).
videos/formula_links.json: {"<bank>:<id>": {"prompt_sha256", "formulas": [tag...], "why": [...]}}. A question whose
prompt changed (sha differs) is re-batched; links whose tag is no longer in the tag list are dropped at export.
ponytail: the Sonnet re-check of weak and secondary links (its verdicts kept as "rejected") was a one-off run from
a scratch script; a re-batched question is tagged by Haiku alone, so rerun such a check if precision matters."""
import argparse
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TAGS = ROOT / "videos/formula_tags.json"
LINKS = ROOT / "videos/formula_links.json"
WORK = Path(__file__).resolve().parent / ".formula_tags"
MAX_TAGS = 3
EXPLANATION_CHARS = 1500


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def contest(bank):
    return "amc8" if bank.startswith("amc_practice_amc8_") else "amc10" if bank.startswith("amc_practice_amc10_") else None


def tags_for(c, tags):
    return [t for t in tags if c == "amc10" or t["tag"].startswith("amc8-")]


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


def batches(vnt, size):
    tags = json.loads(TAGS.read_text())
    links = load_json(LINKS, {})
    todo = {"amc8": [], "amc10": []}
    for key, c, q in questions(vnt):
        if links.get(key, {}).get("prompt_sha256") != sha(q["prompt"]):
            todo[c].append({"q": key, "prompt": q["prompt"], "key_idea": q.get("key_idea", ""),
                            "explanation": q.get("explanation", "")[:EXPLANATION_CHARS]})
    inp = WORK / "in"
    for d in (inp, WORK / "out"):
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("*.json"):
            old.unlink()
    n = 0
    for c, qs in todo.items():
        tl = [{"tag": t["tag"], "use_when": t["use_when"]} for t in tags_for(c, tags)]
        for i in range(0, len(qs), size):
            (inp / f"{n:04d}.json").write_text(json.dumps({"contest": c, "tags": tl, "questions": qs[i:i + size]}, ensure_ascii=False))
            n += 1
    print(json.dumps({"batches": n, "amc8": len(todo["amc8"]), "amc10": len(todo["amc10"]), "dir": str(inp)}))


def merge(vnt):
    tags = {t["tag"] for t in json.loads(TAGS.read_text())}
    links = load_json(LINKS, {})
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
                ok = t in tags and t not in seen and (c == "amc10" or t.startswith("amc8-"))
                bad += t is not None and not ok
                if ok:
                    seen.add(t)
                    fs.append((t, str(x.get("why", ""))[:200]))
            fs = fs[:MAX_TAGS]
            links[key] = {"prompt_sha256": sha(prompt), "formulas": [t for t, _ in fs], "why": [w for _, w in fs]}
            done += 1
    LINKS.write_text(json.dumps(dict(sorted(links.items())), indent=1, ensure_ascii=False) + "\n")
    print(json.dumps({"merged": done, "missing": missing, "invalid_tags_dropped": bad, "total": len(links)}))
    return missing


def stats():
    links = load_json(LINKS, {})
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
    sub.add_parser("merge").add_argument("vnt")
    sub.add_parser("stats")
    a = ap.parse_args()
    if a.cmd == "batches":
        batches(a.vnt, a.size)
    elif a.cmd == "merge":
        sys.exit(1 if merge(a.vnt) else 0)
    else:
        stats()


if __name__ == "__main__":
    main()

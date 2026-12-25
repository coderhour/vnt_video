"""Checks every number used in the video. Run: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def can(n, p, q, least):
    return any((n - p * a) % q == 0 and (n - p * a) // q >= least
               for a in range(least, n // p + 1) if n >= p * a)


def solve(p, q, top):
    """(failing sizes, failing left-overs, grid row counts, works per q-count)."""
    fails = [n for n in range(1, top + 1) if not can(n, p, q, 1)]
    left = [m for m in range(top - p - q + 1) if not can(m, p, q, 0)]
    assert fails == list(range(1, p + q)) + [m + p + q for m in left]
    marks = [m for m in range(0, top - p - q + 1, q)]
    assert sorted(m % p for m in marks) == list(range(p))  # one mark per row
    rows = [next(m for m in marks if m % p == r) // p for r in range(p)]
    assert sorted(left) == sorted(r + p * c for r in range(p) for c in range(rows[r]))
    works = [max(0, (top - q * b) // p) for b in range(1, top // q + 1)]
    pairs = [p * a + q * b for a in range(1, top) for b in range(1, top) if p * a + q * b <= top]
    assert len(set(pairs)) == len(pairs) == sum(works) == top - len(fails)  # nothing repeats
    assert p * q + p + q > top
    return fails, left, marks, rows, works


# The question
fails, left, marks, rows, works = solve(7, 12, 100)
assert len(fails) == 51 and max(fails) == 84 and max(left) == 65 and len(left) == 33
assert marks == [0, 12, 24, 36, 48, 60, 72]
assert rows == [0, 5, 10, 3, 8, 1, 6]
assert works == [12, 10, 9, 7, 5, 4, 2, 0] and sum(works) == 49
assert 31 not in fails and 24 in fails and 19 not in fails

# Traps
no_rule = [n for n in range(1, 101) if not can(n, 7, 12, 0)]
assert (len(no_rule), 100 - len(fails), len(fails) + 1, 100 - len(no_rule)) == (33, 49, 52, 67)

# Variant
vf, vl, vm, vr, vw = solve(5, 8, 50)
assert len(vf) == 26 and len(vl) == 14 and vm == [0, 8, 16, 24, 32] and vr == [0, 3, 6, 1, 4]

# Bank (skipped where the vnt repo is absent)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def walk(x):
        if isinstance(x, dict):
            if x.get("id") == "c7-004" and "prompt" in x:
                yield x
            x = list(x.values())
        if isinstance(x, list):
            for v in x:
                yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert q["choices"][q["correct_index"]] == r"\(51\)"

# Script and packaging limits
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60
assert max(len(l.replace("<short pause> ", "")) for l in lines) <= 105, max(lines, key=len)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("ok:", len(fails), "variant:", len(vf), "lines:", len(lines))

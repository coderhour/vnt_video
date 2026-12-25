"""Checks every number in narration.json / brief.md. Run from any directory."""
import json
from collections import Counter
from itertools import combinations
from pathlib import Path


def subs(pool):
    pool = list(pool)
    return [s for k in range(len(pool) + 1) for s in combinations(pool, k)]


def hits(n, avg):
    return [s for s in subs(range(1, n + 1)) if s and sum(s) == avg * len(s)]


# --- the bank's question, by brute force
H = hits(12, 4)
assert len(H) == 31
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c5-113" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r:
                return r


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(31\)"

# --- intro: 11 (and 12) can never be used, 10 can
used = {x for s in H for x in s}
assert used == set(range(1, 11))

# --- solution 1: the matching table, as drawn
TABLE = [  # low group, steps below, high groups, ways
    ((), 0, [()]),
    ((3,), 1, [(5,)]),
    ((2,), 2, [(6,)]),
    ((1,), 3, [(7,), (5, 6)]),
    ((2, 3), 3, [(7,), (5, 6)]),
    ((1, 3), 4, [(8,), (5, 7)]),
    ((1, 2), 5, [(9,), (5, 8), (6, 7)]),
    ((1, 2, 3), 6, [(10,), (5, 9), (6, 8), (5, 6, 7)]),
]
assert {t[0] for t in TABLE} == set(subs((1, 2, 3)))
for low, below, highs in TABLE:
    assert sum(4 - x for x in low) == below
    assert set(highs) == {h for h in subs(range(5, 13)) if sum(x - 4 for x in h) == below}
assert [len(t[2]) for t in TABLE] == [1, 1, 1, 2, 2, 2, 3, 4]
no4 = [low + h for low, _, highs in TABLE for h in highs]
assert len(no4) == 16 and 16 * 2 - 1 == 31
assert {tuple(sorted(s + e)) for s in no4 for e in ((), (4,))} - {()} == set(H)

# --- solution 2: by size, lists as drawn
SIZES = {
    1: ["4"],
    2: ["1 7", "2 6", "3 5"],
    3: ["1 2 9", "1 3 8", "1 4 7", "1 5 6", "2 3 7", "2 4 6", "3 4 5"],
    4: ["1 2 3 10", "1 2 4 9", "1 2 5 8", "1 2 6 7", "1 3 4 8", "1 3 5 7", "1 4 5 6", "2 3 4 7", "2 3 5 6"],
    5: ["1 2 3 4 10", "1 2 3 5 9", "1 2 3 6 8", "1 2 4 5 8", "1 2 4 6 7", "1 3 4 5 7", "2 3 4 5 6"],
    6: ["1 2 3 4 5 9", "1 2 3 4 6 8", "1 2 3 5 6 7"],
    7: ["1 2 3 4 5 6 7"],
}
for k, rows in SIZES.items():
    assert [tuple(map(int, r.split())) for r in rows] == sorted(s for s in H if len(s) == k)
assert [len(r) for r in SIZES.values()] == [1, 3, 7, 9, 7, 3, 1]
first = lambda k: [Counter(r.split()[0] for r in SIZES[k])[c] for c in "123"]
assert (first(3), first(4), first(5)) == ([4, 2, 1], [7, 2, 0], [6, 1, 0])
assert sum(range(1, 9)) / 8 == 4.5 and sum(range(1, 8)) == 28

# --- traps
assert sum(1 for s in H if 4 not in s) == 15  # A: 4 left out
assert len(no4) == 16                         # B: stopped before bringing 4 back
assert 2 * 15 == 30 and (4,) in H             # C: {4} alone missed
assert len(H) + 1 == 32                       # E: empty group counted

# --- variant: average 10, pool 1..12
V = hits(12, 10)
assert set(V) == {(10,), (9, 11), (9, 10, 11), (8, 12), (8, 10, 12), (7, 11, 12),
                  (7, 10, 11, 12), (8, 9, 11, 12), (8, 9, 10, 11, 12)}
assert len(V) == 9 == 5 * 2 - 1
for highs, lows in [((), [()]), ((11,), [(9,)]), ((12,), [(8,)]), ((11, 12), [(7,), (8, 9)])]:
    assert {l for l in subs(range(1, 10)) if sum(10 - x for x in l) == sum(x - 10 for x in highs)} == set(lows)

# --- script shape
here = Path(__file__).resolve().parent
lines = [l for s in json.loads((here / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, (len(lines), max(lines, key=len))
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("all checks pass:", len(lines), "lines")

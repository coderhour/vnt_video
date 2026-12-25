"""Checks every number in narration.json / brief.md. Cells 1..9 row by row; turns are clockwise."""
import json
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
QUARTER = {(r * 3 + c + 1): (c * 3 + (2 - r) + 1) for r in range(3) for c in range(3)}
MIRROR = {(r * 3 + c + 1): (r * 3 + (2 - c) + 1) for r in range(3) for c in range(3)}
f = lambda *s: frozenset(s)


def move(look, m):
    return frozenset(m[x] for x in look)


def turns(look):
    out = [look]
    for _ in range(3):
        out.append(move(out[-1], QUARTER))
    return out  # stay, quarter, half, three-quarter


def count(k):
    looks = [frozenset(c) for c in combinations(range(1, 10), k)]
    fixed = [sum(turns(l)[i] == l for l in looks) for i in range(4)]
    fams = {frozenset(turns(l)) for l in looks}
    sizes = {n: sum(len(x) == n for x in fams) for n in (1, 2, 4)}
    return looks, fixed, fams, sizes


# The question
looks, fixed, fams, sizes = count(4)
assert len(looks) == comb(9, 4) == 9 * 8 * 7 * 6 // 24 == 126
assert fixed == [126, 2, 6, 2] and sum(fixed) == 136
assert len(fams) == 34 == 136 // 4 == 30 + 2 + 2
assert sizes == {1: 2, 2: 2, 4: 30} and 126 - 6 == 120 == 30 * 4
assert 126 / 4 == 31.5

# Squares move: corners cycle, edge middles cycle, the center stays
assert [QUARTER[x] for x in (1, 3, 9, 7)] == [3, 9, 7, 1]
assert [QUARTER[x] for x in (2, 6, 8, 4)] == [6, 8, 4, 2] and QUARTER[5] == 5
assert {l for l in looks if turns(l)[1] == l} == {f(1, 3, 7, 9), f(2, 4, 6, 8)}
half = {l for l in looks if turns(l)[2] == l}
pairs = [f(1, 9), f(3, 7), f(2, 8), f(4, 6)]
assert half == {a | b for a, b in combinations(pairs, 2)} and len(half) == 6
assert all(5 not in l for l in half)

# Families drawn on screen
assert turns(f(1, 2, 3, 4)) == [f(1, 2, 3, 4), f(2, 3, 6, 9), f(6, 7, 8, 9), f(1, 4, 7, 8)]
assert set(turns(f(1, 2, 8, 9))) == {f(1, 2, 8, 9), f(3, 4, 6, 7)}
assert set(turns(f(1, 4, 6, 9))) == {f(1, 4, 6, 9), f(2, 3, 7, 8)}
# Each family earns exactly four ticks
assert all(sum(t == l for l in fam for t in turns(l)) == 4 for fam in fams)

# Wrong choices: 126 no turns; 31 = 126/4 cut down; 33 = quarter turns missed; 23 = flips allowed too
assert 126 // 4 == 31 and (126 + 6) / 4 == 33
flips = [sum(turns(move(l, MIRROR))[i] == l for l in looks) for i in range(4)]
assert flips == [12] * 4 and (136 + 48) / 8 == 23
assert len({frozenset(turns(l) + turns(move(l, MIRROR))) for l in looks}) == 23
# Flips merge designs: 12 match their own mirror twin, the other 22 pair up into 11
own = sum(move(next(iter(x)), MIRROR) in x for x in fams)
assert own == 12 and 34 - own == 22 and own + 22 // 2 == 23
twin = move(f(1, 2, 3, 4), MIRROR)
assert twin == f(1, 2, 3, 6) and twin not in turns(f(1, 2, 3, 4))

# Variant: three shaded squares
v, vfixed, vfams, vsizes = count(3)
assert len(v) == 9 * 8 * 7 // 6 == 84 and vfixed == [84, 0, 4, 0]
assert len(vfams) == 22 == 88 // 4 and vsizes == {1: 0, 2: 2, 4: 20}
assert {l for l in v if turns(l)[2] == l} == {p | {5} for p in pairs}

# Bank (only when the vnt repo is there) and narration contract
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-658":
                yield o
            for x in o.values():
                yield from walk(x)
        elif isinstance(o, list):
            for x in o:
                yield from walk(x)
    q = next(walk(json.loads(bank.read_text())))
    assert "34" in q["choices"][q["correct_index"]] and q["correct_index"] == 3
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 105, max(lines, key=len)
print("all checks pass:", len(lines), "lines; answer 34 (D); variant 22")

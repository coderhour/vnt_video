"""Checks every number used in narration.json / brief.md. Run from anywhere."""
import json
from itertools import combinations, permutations
from pathlib import Path


def val(ds, b):
    v = 0
    for d in ds:
        v = v * b + d
    return v


def count(b, k, m):
    return sum(1 for p in permutations(range(b), k) if p[0] and val(p, b) % m == 0)


# bank question, by brute force over the actual integers
def digits(n, b):
    out = []
    while n:
        n, r = divmod(n, b)
        out.append(r)
    return out[::-1]


ans = sum(1 for n in range(7**3, 7**4) if n % 6 == 0 and len(set(digits(n, 7))) == 4)
assert ans == count(7, 4, 6) == 144

# the rule
assert all(n % 6 == sum(digits(n, 7)) % 6 for n in range(1, 7**4))
assert (49, 343) == (6 * 8 + 1, 6 * 57 + 1)

# hook + worked values
assert all(val(p, 7) % 6 == 0 for p in permutations((1, 2, 4, 5)))
assert val((1, 2, 4, 5), 7) == 343 + 98 + 28 + 5 == 474 == 6 * 79
assert val((5, 4, 2, 1), 7) == 1715 + 196 + 14 + 1 == 1926 == 6 * 321
assert val((2, 5, 1, 4), 7) == 686 + 245 + 7 + 4 == 942 == 6 * 157

# solution 1: used sets
used = {}
for s in combinations(range(7), 4):
    if sum(s) % 6 == 0:
        used.setdefault(sum(s), set()).add(s)
assert used == {6: {(0, 1, 2, 3)},
                12: {(0, 1, 5, 6), (0, 2, 4, 6), (0, 3, 4, 5), (1, 2, 3, 6), (1, 2, 4, 5)},
                18: {(3, 4, 5, 6)}}
assert min(sum(s) for s in combinations(range(7), 4)) == 6 and max(sum(s) for s in combinations(range(7), 4)) == 18
assert 1 + 3 + 4 + 5 == 13
assert 2 + 4 + 5 == 11 == max(sum(t) for t in combinations(range(1, 6), 3) if t != (3, 4, 5) and max(t) == 5)
sets = [s for v in used.values() for s in v]
orders = {s: sum(1 for p in permutations(s) if p[0]) for s in sets}
assert all(o == (18 if 0 in s else 24) for s, o in orders.items())
assert sum(0 in s for s in sets) == 4 and 4 * 18 == 72 == 3 * 24

# solution 2: left-out sets
left = {}
for s in sets:
    t = tuple(sorted(set(range(7)) - set(s)))
    left.setdefault(sum(t), set()).add(t)
assert sum(range(7)) == 21
assert left == {3: {(0, 1, 2)}, 15: {(4, 5, 6)},
                9: {(0, 3, 6), (0, 4, 5), (1, 2, 6), (1, 3, 5), (2, 3, 4)}}
assert sum(0 in t for v in left.values() for t in v) == 3

# traps
assert 7 * 18 == 126 and 7 * 24 == 168 and 2 * 144 == 288
allnum = sum(1 for p in permutations(range(7), 4) if p[0])
assert allnum == 6 * 6 * 5 * 4 == 720 and 720 // 6 == 120

# variant
assert count(6, 4, 5) == 60 == 24 + 18 + 18
assert sum(range(6)) == 15 and (36, 216) == (5 * 7 + 1, 5 * 43 + 1)
vleft = {t for t in combinations(range(6), 2) if (15 - sum(t)) % 5 == 0}
assert vleft == {(0, 5), (1, 4), (2, 3)}

# script limits
here = Path(__file__).resolve().parent
scenes = json.loads((here / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 105, max(lines, key=len)
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "144" not in json.dumps(meta).split('"pinned_comment"')[0]
print("ok", ans, "lines:", len(lines), "title:", len(meta["title"]))

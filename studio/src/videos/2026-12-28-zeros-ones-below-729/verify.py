"""Checks every number used in narration.json / brief.md. Run from anywhere."""
import json
import re
from itertools import combinations, product
from math import comb
from pathlib import Path


def digits(n, b):
    out = []
    while n:
        n, r = divmod(n, b)
        out.append(r)
    return out  # lowest place first


def brute(b, k, m):
    return [n for n in range(1, b**k) if n % m == 0 and max(digits(n, b)) <= 1]


# bank question, brute force over the integers
hits = brute(3, 6, 4)
choices = [9, 15, 19, 20, 21]
assert 3**6 == 729 and len(hits) == 19 == choices[2]
assert digits(28, 3) == [1, 0, 0, 1] and 28 == 1 + 27 == 4 * 7

# signs: 1 = 0+1, 3 = 4-1, 9 = 8+1, 27 = 28-1, 81 = 80+1, 243 = 244-1
P = [3**k for k in range(6)]
near = [0, 4, 8, 28, 80, 244]
sign = [1, -1, 1, -1, 1, -1]
assert all(p == n + s and n % 4 == 0 for p, n, s in zip(P, near, sign))
assert sign.count(1) == sign.count(-1) == 3

# solution 1: score classes; solution 2: painted = score + 3, a one-to-one match
by, seen, scores = {}, set(), set()
for bits in product((0, 1), repeat=6):
    n = sum(b * p for b, p in zip(bits, P))
    score = sum(b * s for b, s in zip(bits, sign))
    paint = tuple(i for i in range(6) if bits[i] == (sign[i] == 1))
    assert len(paint) == score + 3 and paint not in seen
    seen.add(paint)
    scores.add(score)
    assert (n % 4 == 0) == (score == 0)
    if n and score == 0:
        by[sum(bits[0::2])] = by.get(sum(bits[0::2]), 0) + 1
    if n == 0:
        assert paint == (1, 3, 5)  # places 3, 27, 243
    if n == 9:
        assert paint == (1, 2, 3, 5) and score == 1
    if n == 36:
        assert paint == (1, 2, 5) and score == 0
    if n == 28:
        assert paint == (0, 1, 5)
assert (min(scores), max(scores)) == (-3, 3)
assert by == {1: 9, 2: 9, 3: 1} and 9 + 9 + 1 == 19 and comb(3, 2) == 3
assert sum(P) == 364 == 4 * 91 and 364 in hits
assert len(list(combinations(range(6), 3))) == 20 == 6 * 5 * 4 // 6 and 6 * 5 * 4 == 120

# brief: the two 3 x 3 grids
one = [[a + b for b in (3, 27, 243)] for a in (1, 9, 81)]
two = [[a + b for b in (30, 246, 270)] for a in (10, 82, 90)]
assert one == [[4, 28, 244], [12, 36, 252], [84, 108, 324]]
assert two == [[40, 256, 280], [112, 328, 352], [120, 336, 360]]
assert sorted(sum(one, []) + sum(two, []) + [364]) == hits

# traps
assert by[1] == 9 == choices[0]
assert 2**6 == 64 and 64 // 4 == 16 and 16 - 1 == 15 == choices[1]
assert 19 / 63 > 1 / 4 and 20 / 64 > 1 / 4 and round(1900 / 63, 1) == 30.2  # with or without zero
assert 19 + 1 == 20 == choices[3] and 9 + 9 + 3 == 21 == choices[4] and comb(3, 3) ** 2 == 1

# variant: base 9, four places, divisible by 10
v = brute(9, 4, 10)
assert 9**4 == 6561 and len(v) == 5 == 2 * 2 + 1 == comb(4, 2) - 1
assert [9**k for k in range(4)] == [1, 9, 81, 729] and [9**k % 10 for k in range(4)] == [1, 9, 1, 9]
assert (0 + 1, 10 - 1, 80 + 1, 730 - 1) == (1, 9, 81, 729)
assert v == [10, 90, 730, 810, 820] == sorted([1 + 9, 1 + 729, 81 + 9, 81 + 729, 1 + 9 + 81 + 729])

# script limits
here = Path(__file__).resolve().parent
nar = json.loads((here / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)
assert set(nar["captions"]) <= set(lines), set(nar["captions"]) - set(lines)
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert meta["title"] == nar["title"] and len(meta["title"]) <= 60
assert not re.search(r"\b19\b", meta["title"] + meta["description"])
print("ok", len(hits), "variant", len(v), "lines", len(lines), "title", len(meta["title"]))

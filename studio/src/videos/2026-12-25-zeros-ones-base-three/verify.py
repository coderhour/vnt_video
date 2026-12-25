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
hits = brute(3, 7, 4)
choices = [32, 34, 35, 36, 64]
assert 3**7 == 2187 and len(hits) == 35 == choices[2]
assert {4, 28, 820} <= set(hits)

# signs: 1 = 0+1, 3 = 4-1, 9 = 8+1, 27 = 28-1, 81 = 80+1, 243 = 244-1, 729 = 728+1
P = [3**k for k in range(7)]
near = [0, 4, 8, 28, 80, 244, 728]
sign = [1, -1, 1, -1, 1, -1, 1]
assert all(p == n + s and n % 4 == 0 for p, n, s in zip(P, near, sign))
assert sign.count(1) == 4 and sign.count(-1) == 3

# solution 1: score classes; solution 2: painted = score + 3, a one-to-one match
by, seen, evens = {}, set(), 0
for bits in product((0, 1), repeat=7):
    n = sum(b * p for b, p in zip(bits, P))
    score = sum(b * s for b, s in zip(bits, sign))
    paint = tuple(i for i in range(7) if bits[i] == (sign[i] == 1))
    assert -3 <= score <= 4 and len(paint) == score + 3 and paint not in seen
    seen.add(paint)
    assert (n % 4 == 0) == (score % 4 == 0) == (score in (0, 4))
    evens += n % 2 == 0
    if n and score in (0, 4):
        key = (score, sum(bits[0::2]))
        by[key] = by.get(key, 0) + 1
    if n == 0:
        assert paint == (1, 3, 5)
    if n == 28:
        assert paint == (0, 1, 5)
assert by == {(0, 1): 12, (0, 2): 18, (0, 3): 4, (4, 4): 1}
assert (4 * 3, comb(4, 2) * comb(3, 2), 4 * 1) == (12, 18, 4) and comb(4, 2) == 6 and comb(3, 2) == 3
assert 1 + 9 + 81 + 729 == 820 == 4 * 205 and 1 + 27 == 28 == 4 * 7
assert len(list(combinations(range(7), 3))) == 35 == 7 * 6 * 5 // 6 and 7 * 6 * 5 == 210

assert [[a + b for b in (3, 27, 243)] for a in (1, 9, 81, 729)] == [[4, 28, 244], [12, 36, 252], [84, 108, 324], [732, 756, 972]]
assert 1 + 9 + 3 + 27 == 40 and 1 + 9 + 81 + 3 + 27 + 243 == 364 and {40, 364} <= set(hits)

# traps
assert 2**7 == 128 and 128 // 4 == 32 and 12 + 18 + 4 == 34 and 35 + 1 == 36 and evens == 64
assert 35 / 127 > 1 / 4 and 36 / 128 > 1 / 4  # more than a quarter, with or without zero
assert 1 + 9 == 10 and 10 % 4 == 2

# variant: base 4, five places, divisible by 5
v = brute(4, 5, 5)
assert 4**5 == 1024 and len(v) == 9 == 3 * 2 + 3 * 1 == comb(5, 2) - 1
assert [4**k % 5 for k in range(5)] == [1, 4, 1, 4, 1]
assert v == [5, 20, 65, 80, 85, 260, 320, 325, 340]

# script limits
here = Path(__file__).resolve().parent
nar = json.loads((here / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert set(nar["captions"]) <= set(lines), set(nar["captions"]) - set(lines)
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert meta["title"] == nar["title"] and len(meta["title"]) <= 60
assert not re.search(r"\b35\b", meta["title"] + meta["description"])
print("ok", len(hits), "variant", len(v), "lines", len(lines), "title", len(meta["title"]))

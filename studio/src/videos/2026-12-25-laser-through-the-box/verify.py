"""Checks every number in the script, brief and meta. Run from anywhere: python3 verify.py"""
import json
import math
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def brute(a, b, c):
    """Unit cubes whose open inside meets the segment: test every cube exactly."""
    n = 0
    for i, j, k in product(range(a), range(b), range(c)):
        lo = max(F(i, a), F(j, b), F(k, c))
        hi = min(F(i + 1, a), F(j + 1, b), F(k + 1, c))
        n += lo < hi
    return n


def walls(n):
    return {F(k, n) for k in range(1, n)}


def shortcut(a, b, c):
    g = math.gcd
    return a + b + c - g(a, b) - g(b, c) - g(a, c) + g(a, b, c)


# main question
assert 6 * 10 * 15 == 900 and 900 - 31 > 850  # hook: true for every choice
choices = [16, 19, 22, 25, 31]
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-972":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(bank)
assert [int(c.strip("\\()")) for c in q["choices"]] == choices
assert brute(6, 10, 15) == 22 == choices[q["correct_index"]]

# solution 1
x, y, z = walls(6), walls(10), walls(15)
assert (len(x), len(y), len(z)) == (5, 9, 14) and 1 + 5 + 9 + 14 == 29
assert x & y == {F(1, 2)}
assert y & z == {F(k, 5) for k in range(1, 5)}
assert x & z == {F(1, 3), F(2, 3)}
assert not x & y & z
assert 29 - 1 - 4 - 2 == 29 - 7 == 22 == 1 + len(x | y | z)

# solution 2: 30-second clock
marks = {s for s in range(1, 31) if s % 5 == 0 or s % 3 == 0 or s % 2 == 0}
assert (30 // 6, 30 // 10, 30 // 15) == (5, 3, 2)
assert {t * 30 for t in x | y | z | {F(1)}} == marks
assert sorted(set(range(1, 31)) - marks) == [1, 7, 11, 13, 17, 19, 23, 29]
assert 30 - 8 == len(marks) == 22

# shortcut for any box
assert 6 + 10 + 15 == 31 and 31 - 2 - 5 - 3 == 21 and shortcut(6, 10, 15) == 22
for a, b, c in product(range(1, 9), repeat=3):
    assert brute(a, b, c) == shortcut(a, b, c)

# traps
assert (6 + 10, 29 - (2 + 5 + 3), 29 - 4, 6 + 10 + 15) == (16, 19, 25, 31)

# variant 4 by 6 by 9
x, y, z = walls(4), walls(6), walls(9)
assert 1 + len(x) + len(y) + len(z) == 1 + 3 + 5 + 8 == 17
assert x & y == {F(1, 2)} and y & z == {F(1, 3), F(2, 3)} and not x & z
assert brute(4, 6, 9) == 17 - 1 - 2 == 14 == shortcut(4, 6, 9) == 19 - 2 - 3 - 1 + 1

# box figure (brief): no other corner of the box may look as if it lies on the laser
X = lambda l, d, h: (180 + 44 * (l + .5 * d), 640 - 44 * (h + .3 * d))
(x0, y0), (x1, y1) = X(0, 0, 0), X(15, 10, 6)
assert (x0, y0, x1, y1) == (180, 640, 1060, 244)
for l, d, h in product((0, 15), (0, 10), (0, 6)):
    if (l, d, h) not in ((0, 0, 0), (15, 10, 6)):
        px, py = X(l, d, h)
        assert abs((x1 - x0) * (py - y0) - (y1 - y0) * (px - x0)) / math.hypot(x1 - x0, y1 - y0) > 25

# script and meta rules
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(l) <= 110 for l in lines), [l for l in lines if len(l) > 110]
assert all(s.get("hold") == 5 for s in n["scenes"] if s.get("kind") == "pause")
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60, len(m["title"])
assert "\n0:00 The question\n" in m["description"] and "CHAPTERS" not in m["description"] and m["question_id"] == "amc_practice_amc10_mixed_template:c1-972"
print("all checks pass;", len(lines), "lines; title", len(m["title"]))

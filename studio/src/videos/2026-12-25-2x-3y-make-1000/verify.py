"""Checks for 2026-12-25-2x-3y-make-1000 (amc_practice_amc10_number_theory_template:c1-512).
2x + 3y = 1000, x, y > 0, gcd(x, y) = 1.  Answer 66 (choice B)."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
choices = [33, 66, 67, 83, 166]


def pairs(a, b, total):
    return [(x, y) for x in range(1, total) for y in range(1, total) if a * x + b * y == total]


P = pairs(2, 3, 1000)
assert len(P) == 166 and sum(gcd(*p) == 1 for p in P) == 66 == choices[1]

# examples, trades, range of t
assert (497, 2) in P and gcd(497, 2) == 1 and (494, 4) in P and gcd(494, 4) == 2
assert 2 * 500 == 1000 and 3 * 2 == 2 * 3 == 6
T = range(1, 167)
X = lambda t: 500 - 3 * t
assert sorted(P) == sorted((X(t), 2 * t) for t in T) and X(166) == 2 and X(167) < 0

# brief's bar: 5 short tiles + 978 hidden units + 6 short tiles; 1 + 163 + 2 trades
assert 10 + 978 + 12 == 1000 and 978 == 163 * 6 and 1 + 163 + 2 == 166

# only 2 and 5 can be shared; tests on t
assert 1000 == 2**3 * 5**3
for t in T:
    x, y = X(t), 2 * t
    assert 1000 % gcd(x, y) == 0
    assert (gcd(x, y) % 2 == 0) == (x % 2 == 0) == (t % 2 == 0)
    assert (y % 5 == 0) == (t % 5 == 0) == (gcd(x, y) % 5 == 0)

# Solution 1 count
odd = [t for t in T if t % 2]
out = [t for t in odd if t % 5 == 0]
assert len(odd) == 83 and out == [10 * k + 5 for k in range(17)] and out[-1] == 165 and 83 - 17 == 66

# Solution 2 count
good = [t for t in T if t % 10 in (1, 3, 7, 9)]
assert good == [t for t in T if gcd(X(t), 2 * t) == 1]
assert all(sum(t in good for t in range(10 * k + 1, 10 * k + 11)) == 4 for k in range(16))
assert 16 * 4 == 64 and [t for t in good if t > 160] == [161, 163] and len(range(161, 167)) == 6

# traps
assert (X(5), 2 * 5) == (485, 10) and gcd(485, 10) == 5
groups = [odd[5 * k:5 * k + 5] for k in range(16)]
assert groups[0] == [1, 3, 5, 7, 9] and groups[-1] == [151, 153, 155, 157, 159]
assert all(sum(t % 5 == 0 for t in g) == 1 for g in groups) and odd[80:] == [161, 163, 165] and 83 - 16 == 67
assert sum(t % 5 == 0 for t in T) == 33 and 33 * 5 == 165

# variant: 2x + 5y = 196
V = pairs(2, 5, 196)
assert V == sorted((98 - 5 * t, 2 * t) for t in range(1, 20)) and 98 - 5 * 19 == 3 and 196 == 2**2 * 7**2
v = [t for t in range(1, 20) if gcd(98 - 5 * t, 2 * t) == 1]
assert v == [1, 3, 5, 9, 11, 13, 15, 17, 19] and len(v) == 9 and len(range(1, 20, 2)) == 10
assert (98 - 35, 14, gcd(63, 14)) == (63, 14, 7) and (98 - 25, 10, gcd(73, 10)) == (73, 10, 1)

# files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("all checks pass,", len(lines), "lines")

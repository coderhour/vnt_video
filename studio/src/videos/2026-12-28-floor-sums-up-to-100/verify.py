"""Verify: #{n in 1..100 : n = floor(x)+floor(2x)+floor(3x) for some real x} = 67 (bank choice index 3, D),
every number in the script, every wrong choice's story, and the variant (floors of x, 2x, 3x, 4x; 1..75 -> 46)."""
import json
import re
from fractions import Fraction as F
from math import floor
from pathlib import Path

HERE = Path(__file__).resolve().parent


def f(x, ks=(1, 2, 3)):
    return sum(floor(k * x) for k in ks)


def reachable(ks, top_x):
    """Exact: every breakpoint is a multiple of 1/12 and f is constant between them. Starts at x = -2."""
    return {f(F(j, 12), ks) for j in range(-24, 12 * top_x + 1)}


def staircase(ks):
    """(start, value) of each step on 0 <= x < 1."""
    out = []
    for j in range(1200):
        v = f(F(j, 1200), ks)
        if not out or v != out[-1][1]:
            out.append((F(j, 1200), v))
    return out


# ---- main question: f(20) = 120 > 100 and f never decreases, so x <= 20 covers all
choices = [50, 60, 66, 67, 100]
vals = reachable((1, 2, 3), 20)
hit = [n for n in range(1, 101) if n in vals]
assert len(hit) == 67 == choices[3]

# asked
assert floor(F(7, 2)) == 3 and floor(F(5)) == 5
assert all(f(F(-j, 97)) < 0 for j in range(1, 500))

# steps + jump
assert staircase((1, 2, 3)) == [(F(0), 0), (F(1, 3), 1), (F(1, 2), 2), (F(2, 3), 3)]
assert [floor(k * F(1)) for k in (1, 2, 3)] == [1, 2, 3] and f(F(1)) == 6
assert [f(1 + t) for t in (F(0), F(1, 3), F(1, 2), F(2, 3), F(1))] == [6, 7, 8, 9, 12]
assert all(f(F(j, 97) + 1) == f(F(j, 97)) + 6 for j in range(600))
assert {n for n in range(121) if n not in vals} == {n for n in range(121) if n % 6 in (4, 5)}

# count the skips
r4 = [n for n in range(1, 101) if n % 6 == 4]
r5 = [n for n in range(1, 101) if n % 6 == 5]
assert 100 == 6 * 16 + 4 and len(r4) == 16 + 1 and r4[-2:] == [94, 100] and len(r5) == 16 and r5[-1] == 95
assert len(r4) + len(r5) == 33 and 100 - 33 == 67

# rows of six
rows = [range(6 * k + 1, 6 * k + 7) for k in range(16)]
assert rows[-1][-1] == 96 and rows[-1][0] == 91
assert all([n - r[0] + 1 for n in r if n in vals] == [1, 2, 3, 6] for r in rows)
assert 16 * 4 == 64 and [n for n in range(97, 101) if n in vals] == [97, 98, 99] and 64 + 3 == 67

# ---- traps
assert len([n for n in hit if n % 6 != 3]) == 50 == choices[0]             # A: remainder 3 left out
assert len([n for n in hit if n <= 90]) == 15 * 4 == 60 == choices[1]      # B: stopped at 90
assert F(4, 6) == F(2, 3) and floor(F(2, 3) * 100) == 66 == choices[2]     # C: two thirds, rounded down
assert len(range(1, 101)) == 100 == choices[4]                             # E: nothing skipped

# ---- variant
ks = (1, 2, 3, 4)
assert staircase(ks) == [(F(0), 0), (F(1, 4), 1), (F(1, 3), 2), (F(1, 2), 4), (F(2, 3), 5), (F(3, 4), 6)]
assert [k for k in ks if floor(k * F(1, 2)) > floor(k * F(499, 1000))] == [2, 4]   # two floors step at 1/2
assert f(F(1), ks) == 10 and all(f(F(j, 97) + 1, ks) == f(F(j, 97), ks) + 10 for j in range(600))
vv = reachable(ks, 10)
assert [n for n in range(1, 11) if n in vv] == [1, 2, 4, 5, 6, 10]
assert 75 == 7 * 10 + 5 and len([n for n in range(1, 71) if n in vv]) == 7 * 6 == 42
assert [n for n in range(71, 76) if n not in vv] == [73]
assert len([n for n in range(1, 76) if n in vv]) == 42 + 4 == 46

# ---- script shape
nar = json.loads((HERE / "narration.json").read_text())
lines = [re.sub(r"<[^>]+> ?", "", l) for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95
print("all checks passed: 67 (D), variant 46,", len(lines), "lines, longest", max(map(len, lines)))

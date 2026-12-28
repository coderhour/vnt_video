"""Verify: #{n in 1..100 : n = floor(x)+floor(2x)+floor(3x)+floor(5x) for some real x} = 73 (bank choice index 2, C),
every number in the script, every wrong choice's story, and the variant (floors of x, 2x, 3x, 6x; 1..75 -> 38)."""
import json
import re
from fractions import Fraction as F
from math import floor
from pathlib import Path

HERE = Path(__file__).resolve().parent
MAIN, VAR = (1, 2, 3, 5), (1, 2, 3, 6)


def f(x, ks=MAIN):
    return sum(floor(k * x) for k in ks)


def reachable(ks, top_x):
    """Exact: every breakpoint is a multiple of 1/30 and f is constant between them. Starts at x = -2."""
    return {f(F(j, 30), ks) for j in range(-60, 30 * top_x + 1)}


def staircase(ks):
    """(start, value) of each step on 0 <= x < 1."""
    out = []
    for j in range(600):
        v = f(F(j, 600), ks)
        if not out or v != out[-1][1]:
            out.append((F(j, 600), v))
    return out


# ---- main question: f(10) = 110 > 100 and f never decreases, so x <= 10 covers all
choices = [71, 72, 73, 74, 75]
vals = reachable(MAIN, 11)
hit = [n for n in range(1, 101) if n in vals]
assert len(hit) == 73 == choices[2]
assert 7 in vals and 8 not in vals                                         # intro

# asked
assert floor(F(7, 2)) == 3 and floor(F(5)) == 5
assert all(f(F(-j, 97)) < 0 for j in range(1, 500))

# steps + jump
stairs = staircase(MAIN)
assert stairs == [(F(0), 0), (F(1, 5), 1), (F(1, 3), 2), (F(2, 5), 3), (F(1, 2), 4), (F(3, 5), 5), (F(2, 3), 6), (F(4, 5), 7)]
assert [floor(k * F(1)) for k in MAIN] == [1, 2, 3, 5] and f(F(1)) == 11
assert all(f(F(j, 97) + 1) == f(F(j, 97)) + 11 for j in range(600))
assert sorted(vals & set(range(11, 23))) == [*range(11, 19), 22]
assert {n for n in range(111) if n not in vals} == {n for n in range(111) if n % 11 in (8, 9, 10)}

# count the skips
assert 100 == 9 * 11 + 1
assert all([n - 11 * b for n in range(11 * b + 1, 11 * b + 12) if n not in vals] == [8, 9, 10] for b in range(9))
assert 9 * 3 == 27 == 100 - len(hit) and 100 in vals and 100 - 27 == 73

# solution 2: count the jumps
js = [F(j, 30) for j in range(1, 30 * 10 + 1) if f(F(j, 30)) > f(F(j, 30) - F(1, 1000))]
assert all(f(F(j, 97)) <= f(F(j + 1, 97)) for j in range(1000))
assert [sum((k * j) % 30 == 0 for j in range(1, 30)) for k in MAIN] == [0, 1, 2, 4]
assert len([x for x in js if x < 1]) == 7 and len([x for x in js if x <= 1]) == 8
assert [9 * k for k in MAIN] == [9, 18, 27, 45] and f(F(9)) == 99
assert len([x for x in js if x <= 9]) == 9 * 8 == 72
assert js[72] == 9 + F(1, 5) and f(js[72]) == 100 and [f(x) for x in js[:73]] == hit

# ---- traps
assert [n for n in hit if n > 95] == [99, 100] and len(hit) - 2 == 71 == choices[0]    # A: missed 99 and 100
assert len([n for n in hit if n <= 99]) == 72 == choices[1]                            # B: stopped at 99
assert 0 in vals and len(hit) + 1 == 74 == choices[3]                                  # D: counted 0
assert 100 - 100 // 4 == 75 == choices[4] and F(1, 4) < F(3, 11) < F(3, 10)            # E: one in four skipped

# ---- variant
assert staircase(VAR) == [(F(0), 0), (F(1, 6), 1), (F(1, 3), 3), (F(1, 2), 5), (F(2, 3), 7), (F(5, 6), 8)]
both = {x: [k for k in VAR if (k * x).denominator == 1] for x in (F(1, 3), F(1, 2), F(2, 3))}
assert both == {F(1, 3): [3, 6], F(1, 2): [2, 6], F(2, 3): [3, 6]}
assert f(F(1), VAR) == 12 and all(f(F(j, 97) + 1, VAR) == f(F(j, 97), VAR) + 12 for j in range(600))
vv = reachable(VAR, 8)
assert all([n - 12 * r for n in range(12 * r + 1, 12 * r + 13) if n in vv] == [1, 3, 5, 7, 8, 12] for r in range(6))
assert 75 == 6 * 12 + 3 and len([n for n in range(1, 73) if n in vv]) == 6 * 6 == 36
assert [n for n in range(73, 76) if n in vv] == [73, 75]
assert len([n for n in range(1, 76) if n in vv]) == 36 + 2 == 38

# ---- script shape
nar = json.loads((HERE / "narration.json").read_text())
lines = [re.sub(r"<[^>]+> ?", "", l) for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), [l for l in lines if len(l) > 95])
print("all checks passed: 73 (C), variant 38,", len(lines), "lines, longest", max(map(len, lines)))

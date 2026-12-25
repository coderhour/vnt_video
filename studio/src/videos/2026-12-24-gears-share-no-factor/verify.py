"""Checks for 2026-12-24-gears-share-no-factor (amc_practice_amc10_number_theory_template:c1-225).
n in 1..1000 with gcd(n^2 + n + 1, n + 10) = 1.  Answer 791 (choice B)."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
f = lambda n: n * n + n + 1
choices = [780, 791, 857, 909, 923]
good = [n for n in range(1, 1001) if gcd(f(n), n + 10) == 1]
assert len(good) == 791 and choices.index(791) == 1

# hook gears (n = 2): coprime tooth counts -> every pair of teeth meets; examples
assert (f(2), 2 + 10) == (7, 12) and len({(t % 7, t % 12) for t in range(84)}) == 7 * 12
assert 2 in good and (f(4), 4 + 10, gcd(21, 14)) == (21, 14, 7) and 4 not in good

# Solution 1: leftover 91 (two quadratics equal at > 2 points are equal), and the gcd swap
for n in range(-50, 1001):
    assert (n + 10) * (n - 9) == n * n + n - 90 and f(n) == (n + 10) * (n - 9) + 91
    assert gcd(f(n), n + 10) == gcd(91, n + 10)
assert f(20) == 421 == 30 * 11 + 91 and 30 * 11 == 330
assert 7 * 13 == 91
M = range(11, 1011)  # n + 10
s7, s13 = ({m for m in M if m % p == 0} for p in (7, 13))
assert (min(s7), max(s7), len(s7)) == (14, 1008, 143) and 7 * 144 == 1008 < 1010 < 7 * 145
assert (min(s13), max(s13), len(s13)) == (13, 1001, 77) and 13 * 77 == 1001 < 1010 < 13 * 78
assert s7 & s13 == {91 * k for k in range(1, 12)} and 91 * 11 == 1001 < 1010 < 91 * 12
assert 143 + 77 - 11 == len(s7 | s13) == 209 and 1000 - 209 == 791

# Solution 2: loops of 91
assert f(-10) == 100 - 10 + 1 == 91
bad = lambda m: m % 7 == 0 or m % 13 == 0
for k in range(11):
    loop = range(11 + 91 * k, 102 + 91 * k)
    assert len(loop) == 91 and [bad(m) for m in loop] == [bad(m) for m in range(11, 102)]
    assert (sum(m % 7 == 0 for m in loop), sum(m % 13 == 0 for m in loop), sum(m % 91 == 0 for m in loop)) == (13, 7, 1)
    assert sum(map(bad, loop)) == 19 == 13 + 7 - 1
assert loop[-1] == 1011 and 91 - 19 == 72 and 11 * 91 == 1001 and 11 * 72 == 792 and 792 - 1 == 791
assert 1011 == 7 * 144 + 3 == 13 * 77 + 10
# 7 x 13 board of 11..101 in the brief: multiples of 13 fill column 2; multiples of 7, one per column
cell = {m: divmod(m - 11, 13) for m in range(11, 102)}
assert [cell[m] for m in cell if m % 13 == 0] == [(r, 2) for r in range(7)]
assert sorted(cell[m][1] for m in cell if m % 7 == 0) == list(range(13)) and cell[91] == (6, 2)
assert [m for m in cell if m % 7 == 0] == [14, 21, 28, 35, 42, 49, 56, 63, 70, 77, 84, 91, 98]

# traps
assert [1000 - 143 - 77, 1000 - 143, 1000 - 91, 1000 - 77] == [780, 857, 909, 923] and 780 + 11 == 791

# variant: gcd(n^2 + n + 1, n + 5) = 1, n in 1..100
assert f(-5) == 25 - 5 + 1 == 21 and all(f(n) == (n + 5) * (n - 4) + 21 for n in range(-9, 200))
V = range(6, 106)
v3, v7 = ({m for m in V if m % p == 0} for p in (3, 7))
assert 105 == 3 * 35 == 7 * 15 == 21 * 5 and (len(v3), len(v7), len(v3 & v7)) == (34, 15, 5)
assert 34 + 15 - 5 == 44 and sum(gcd(f(n), n + 5) == 1 for n in range(1, 101)) == 56 == 100 - 44

# files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(nar["captions"]) <= set(lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("all checks pass;", len(lines), "lines")

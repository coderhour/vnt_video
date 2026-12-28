"""Checks for 2026-12-28-pairs-below-100-by-35 (amc_practice_amc10_number_theory_template:c4-075).
How many pairs (a, b), 1 <= a < b <= 100, make a^2 + ab + b^2 divisible by 35?  Answer: 55 (C)."""
import json
from itertools import combinations
from math import comb
from pathlib import Path

f = lambda a, b: a * a + a * b + b * b

# Brute force
pairs = [p for p in combinations(range(1, 101), 2) if f(*p) % 35 == 0]
choices = [28, 54, 55, 110, 190]
assert len(pairs) == 55 and choices.index(55) == 2  # bank correct_index = 2 (C)
assert comb(100, 2) == 100 * 99 // 2 == 4950

# Solution 1: table by 5 (the example cell and the only zero), then a = 5x, b = 5y
W = range(-20, 21)
for p in (5, 7):
    assert all((f(x + p, y) - f(x, y)) % p == 0 == (f(x, y + p) - f(x, y)) % p for x in W for y in W)
T5 = [[f(a, b) % 5 for b in range(5)] for a in range(5)]
assert T5 == [[0, 1, 4, 4, 1], [1, 3, 2, 3, 1], [4, 2, 2, 4, 3], [4, 3, 4, 2, 2], [1, 1, 3, 2, 3]]
assert f(1, 2) == 7 and T5[1][2] == 2 and sum(r.count(0) for r in T5) == 1
S = range(1, 21)
assert all(f(5 * x, 5 * y) == 25 * f(x, y) for x in S for y in S) and 25 % 7
red = [p for p in combinations(S, 2) if f(*p) % 7 == 0]
assert [(5 * x, 5 * y) for x, y in red] == pairs

# Table by 7
T7 = [[f(x, y) % 7 for y in range(7)] for x in range(7)]
assert T7 == [[0, 1, 4, 2, 2, 4, 1], [1, 3, 0, 6, 0, 3, 1], [4, 0, 5, 5, 0, 4, 3], [2, 6, 5, 6, 2, 0, 0],
              [2, 0, 0, 2, 6, 5, 6], [4, 3, 4, 0, 5, 5, 0], [1, 1, 3, 0, 6, 0, 3]]
assert [y for y in range(7) if T7[0][y] == 0] == [0]
for x in range(1, 7):
    ys = {y for y in range(7) if T7[x][y] == 0}
    assert ys == {2 * x % 7, 4 * x % 7} and len(ys) == 2 and x not in ys
assert all(f(x, 2 * x) == 7 * x * x and f(x, 4 * x) == 21 * x * x for x in W)
by7 = {r: [n for n in S if n % 7 == r] for r in range(7)}
assert all(len(by7[r]) == 3 for r in range(1, 7)) and by7[0] == [7, 14]
off = [(x, y) for x in S for y in S if f(x, y) % 7 == 0 and x % 7]
assert len(off) == 6 * 2 * 3 * 3 == 12 * 9 == 108 and all(x != y and (y, x) in off for x, y in off)
assert [p for p in red if p[0] % 7 == 0] == [(7, 14)] and 108 // 2 + 1 == 54 + 1 == 55

# Solution 2: cubes and families
assert all((a - b) * f(a, b) == a**3 - b**3 for a in W for b in W)
assert [n**3 % 5 for n in range(5)] == [0, 1, 3, 2, 4]
assert [n**3 % 7 for n in range(7)] == [0, 1, 1, 6, 1, 6, 6]
for p in (5, 7):  # same remainder: the sum acts like 3a^2, zero only for multiples of p
    assert all((f(a, b) - 3 * a * a) % p == 0 and (3 * a * a % p == 0) == (a % p == 0)
               for a in W for b in W if (a - b) % p == 0)
fam = [{1, 2, 4}, {3, 5, 6}]
fam_pairs = [[(x, y) for x, y in red if {x % 7, y % 7} <= F] for F in fam]
assert [len(v) for v in fam_pairs] == [27, 27] and comb(3, 2) * 3 * 3 == 27 and 27 + 27 + 1 == 55
for x in range(7):
    for y in range(7):
        if x != y:
            assert (T7[x][y] == 0) == any({x, y} <= F for F in fam)

# Traps
assert 27 + 1 == 28                                                    # A: one family plus the corner pair
assert len([p for p in pairs if p != (35, 70)]) == 54 and (35, 70) in pairs  # B: corner pair forgotten
assert sum(f(a, b) % 35 == 0 for a in range(1, 101) for b in range(1, 101) if a != b) == 110  # D: both orders
assert sum(f(*p) % 5 == 0 for p in combinations(range(1, 101), 2)) == comb(20, 2) == 20 * 19 // 2 == 190  # E: only the 5

# Variant: 1 <= a < b <= 28, divisible by 14 -> 25
V = [p for p in combinations(range(1, 29), 2) if f(*p) % 14 == 0]
assert len(V) == 25 == 3 * 2 * 2 + 3 * 2 * 2 + 1
assert all((f(a, b) % 2 == 0) == (a % 2 == 0 == b % 2) for a in W for b in W)
assert all(sum(n % 7 == r for n in range(1, 15)) == 2 for r in range(7))
assert [p for p in V if p[0] % 7 == 0] == [(14, 28)] and f(14, 28) == 4 * f(7, 14)
VF = [[(a, b) for a, b in V if {a // 2 % 7, b // 2 % 7} <= F] for F in fam]
assert [len(v) for v in VF] == [12, 12]

# Script limits
lines = [l for s in json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"] for l in s["lines"]]
long = [(len(l), l) for l in lines if len(l.replace("<short pause> ", "")) > 96]
assert len(lines) <= 58 and not long, (len(lines), long)

print(f"all checks pass: answer 55 (C), variant 25, {len(lines)} lines")

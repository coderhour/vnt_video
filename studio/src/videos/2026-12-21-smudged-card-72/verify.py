"""verify.py for 2026-12-21-smudged-card-72 (amc_practice_amc8_number_theory_template:c1-092).
1A2B3C divisible by 72, A,B,C digits (repeats allowed). Answer 10 (index 2). Variant 1A3B5C -> 11."""
import json

CHOICES = [5, 8, 10, 11, 12]
CORRECT_INDEX = 2

def num(a, b, c, x=1, y=2, z=3):
    return int(f"{x}{a}{y}{b}{z}{c}")

D = range(10)
sols = [(a, b, c) for a in D for b in D for c in D if num(a, b, c) % 72 == 0]
assert len(sols) == CHOICES[CORRECT_INDEX] == 10

# 72 = 8 x 9, coprime
from math import gcd
assert 8 * 9 == 72 and gcd(8, 9) == 1
assert 1000 == 8 * 125

# eight test on B3C: even B -> C=2, odd B -> C=6, exactly one C per B
for b in D:
    cs = [c for c in D if (100 * b + 30 + c) % 8 == 0]
    assert cs == ([2] if b % 2 == 0 else [6]), (b, cs)
assert 32 % 8 == 0 and [c for c in D if (30 + c) % 8 == 0] == [2]  # "only thirty-two in the thirties"
assert 136 == 8 * 17 and 200 == 8 * 25

def cfor(b): return 2 if b % 2 == 0 else 6

# digit total 1+2+3 = 6
assert 1 + 2 + 3 == 6
fixed = [6 + b + cfor(b) for b in D]
assert fixed == [8, 13, 10, 15, 12, 17, 14, 19, 16, 21]
assert min(fixed) == 8 and max(fixed) == 21
assert all(f % 9 != 0 for f in fixed)  # no row allows A = 0 or 9 both
# row B0: 6+0+2 = 8, A = 1 -> 9; row B1: 6+1+6 = 13, A = 5 -> 18
assert 6 + 0 + 2 == 8 and [a for a in D if (8 + a) % 9 == 0] == [1] and 8 + 1 == 9
assert 6 + 1 + 6 == 13 and [a for a in D if (13 + a) % 9 == 0] == [5] and 13 + 5 == 18
for b in D:
    assert len([a for a in D if (fixed[b] + a) % 9 == 0]) == 1
assert sorted(b for a, b, c in sols) == list(D)  # one number per row
assert num(1, 0, 2) == 112032 == 72 * 1556

# Solution 2: totals
totals = [6 + a + b + c for a, b, c in sols]
assert min(6 + 0 + 0 + 2, 6 + 0 + 1 + 6) == 8 and 6 + 9 + 9 + 6 == 30 - 0 and max(6 + 9 + b + cfor(b) for b in D) == 30
assert set(totals) == {9, 18, 27}
assert [t for t in range(8, 31) if t % 9 == 0] == [9, 18, 27]
assert 6 + 2 == 8 and 6 + 6 == 12
even = [(a, b) for a, b, c in sols if b % 2 == 0]
odd = [(a, b) for a, b, c in sols if b % 2 == 1]
assert sorted(a + b for a, b in even) == [1, 10, 10, 10, 10]  # one or ten, never nineteen
assert [(a, b) for a, b in even if a + b == 1] == [(1, 0)]
assert sorted(b for a, b in even if a + b == 10) == [2, 4, 6, 8]
assert sorted(b for a, b in odd if a + b == 6) == [1, 3, 5]
assert sorted(b for a, b in odd if a + b == 15) == [7, 9]
assert all(a + b in (6, 15) for a, b in odd)
assert len(even) == 5 and len(odd) == 5 and 5 + 5 == 10

# Traps (as spoken)
# 11: eight test on the last two digits only -> C = 2 for every B; 132 not a multiple of 8;
#     five fake odd rows, row B=1 counts twice (A = 0 or 9)
t11 = [(a, b, c) for a in D for b in D for c in D if (30 + c) % 8 == 0 and (6 + a + b + c) % 9 == 0]
assert len(t11) == 11
assert 132 % 8 != 0 and all((100 * b + 32) % 8 != 0 for b in D if b % 2)
fake = [(a, b) for a, b, c in t11 if b % 2]
assert sorted(set(b for a, b in fake)) == [1, 3, 5, 7, 9]
assert sorted(a for a, b in fake if b == 1) == [0, 9] and 6 + 1 + 2 == 9
# 5: only C = 2 (even rows)
assert len([s for s in sols if s[2] == 2]) == 5
# 8: aim only at totals 9 and 18, miss 27
assert len([s for s in sols if 6 + sum(s) in (9, 18)]) == 8
# 12: would need two rows with A = 0 or 9 -- none exist
assert sum(1 for f in fixed if f % 9 == 0) == 0

# Variant 1A3B5C
vs = [(a, b, c) for a in D for b in D for c in D if num(a, b, c, 1, 3, 5) % 72 == 0]
assert len(vs) == 11
for b in D:
    assert [c for c in D if (100 * b + 50 + c) % 8 == 0] == ([6] if b % 2 == 0 else [2])
assert 56 == 8 * 7 and 152 == 8 * 19
assert 1 + 3 + 5 == 9 and 9 + 7 + 2 == 18
vfixed = {b: 9 + b + (6 if b % 2 == 0 else 2) for b in D}
assert [b for b in D if vfixed[b] % 9 == 0] == [7]
assert sorted(a for a, b, c in vs if b == 7) == [0, 9]
assert all(len([a for a, bb, c in vs if bb == b]) == 1 for b in D if b != 7)

print("OK: answer", CHOICES[CORRECT_INDEX], "variant", len(vs), "solutions", sols)

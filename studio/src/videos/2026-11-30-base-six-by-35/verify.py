"""Verification for 2026-11-30-base-six-by-35
(amc_practice_amc10_number_theory_template:c3-005). Run: python3 verify.py"""
from itertools import permutations, combinations

def val(digits, base):
    n = 0
    for d in digits:
        n = n * base + d
    return n

# ---- Main question: brute force ----
shuffles = [p for p in permutations(range(6)) if p[0] != 0]
assert len(shuffles) == 600
good = [p for p in shuffles if val(p, 6) % 35 == 0]
assert len(good) == 60
choices = [12, 24, 36, 60, 72]
assert choices.index(len(good)) == 3  # bank correct_index

# Every shuffle divides by 5 (digit sum 15)
assert all(val(p, 6) % 5 == 0 for p in shuffles)

# Place values (base 10) and their remainders
places = [6**k for k in range(6)]  # 1, 6, 36, 216, 1296, 7776 (right to left)
assert places == [1, 6, 36, 216, 1296, 7776]
assert all(pv % 5 == 1 for pv in places)               # all "end in 1 or 6" -> one more than multiple of 5
assert all(str(pv)[-1] in "16" for pv in places)
assert [pv % 7 for pv in places] == [1, 6, 1, 6, 1, 6]  # over, short, over, short...
assert 216 == 217 - 1 and 217 % 7 == 0
assert 1296 == 1295 + 1 and 1295 == 35 * 37
assert 7776 == 7777 - 1 and 7777 == 7 * 1111

# Solution 1: alternating rule, S = a + c + e
for p in shuffles:
    a, b, c, d, e, f = p
    S = a + c + e
    assert (b + d + f) - S == 15 - 2 * S
    assert (val(p, 6) % 7 == 0) == ((15 - 2 * S) % 7 == 0)
gaps = {S: 15 - 2 * S for S in range(3, 13)}
assert [S for S, g in gaps.items() if g % 7 == 0] == [4, 11]
assert gaps[4] == 7 and gaps[11] == -7
sets4 = [set(t) for t in combinations(range(6), 3) if sum(t) == 4]
sets11 = [set(t) for t in combinations(range(6), 3) if sum(t) == 11]
assert sets4 == [{0, 1, 3}] and sets11 == [{2, 4, 5}]
assert sum(t for t in range(3)) == 3 and 3 + 4 + 5 == 12  # odd-sum range 3..12

case1 = [p for p in good if {p[0], p[2], p[4]} == {2, 4, 5}]
case2 = [p for p in good if {p[0], p[2], p[4]} == {0, 1, 3}]
assert len(case1) == 6 * 6 == 36
assert len(case2) == 2 * 2 * 6 == 24
assert len(case1) + len(case2) == 60
# trap E: allowing a = 0 in case 2
case2_with_zero = [p for p in permutations(range(6)) if {p[0], p[2], p[4]} == {0, 1, 3}]
assert len(case2_with_zero) == 36 and 36 + 36 == 72

# Example shown on screen
assert val((2, 0, 4, 1, 5, 3), 6) == 16485 == 35 * 471

# Solution 2: pairs (36 = 35 + 1)
for p in shuffles:
    a, b, c, d, e, f = p
    S = a + c + e
    pairs = (6 * a + b) + (6 * c + d) + (6 * e + f)
    assert pairs == 5 * S + 15
    assert (val(p, 6) - pairs) % 35 == 0
assert {S: 5 * S + 15 for S in (4, 11)} == {4: 35, 11: 70}
assert [m for m in range(30, 76) if m % 35 == 0] == [35, 70]
assert 5 * 3 + 15 == 30 and 5 * 12 + 15 == 75

# ---- Variant: base 4, digits 0-3 once, a != 0, divisible by 15 ----
v = [p for p in permutations(range(4)) if p[0] != 0 and val(p, 4) % 15 == 0]
assert len(v) == 6
assert [4**k % 3 for k in range(4)] == [1, 1, 1, 1]
assert [4**k % 5 for k in range(4)] == [1, 4, 1, 4]
assert all(val(p, 4) % 3 == 0 for p in permutations(range(4)))  # digit sum 6
for p in permutations(range(4)):
    a, b, c, d = p
    S = a + c
    assert (val(p, 4) % 5 == 0) == ((6 - 2 * S) % 5 == 0)
assert [S for S in range(1, 6) if (6 - 2 * S) % 5 == 0] == [3]
assert [6 - 2 * S for S in range(1, 6)] == [4, 2, 0, -2, -4]
vc1 = [p for p in v if {p[0], p[2]} == {1, 2}]
vc2 = [p for p in v if {p[0], p[2]} == {0, 3}]
assert len(vc1) == 4 and len(vc2) == 2
assert all(p[0] == 3 for p in vc2)
for p in permutations(range(4)):
    a, b, c, d = p
    assert ((4 * a + b) + (4 * c + d)) == 3 * (a + c) + 6

print("all checks pass: answer 60 (choice D); variant answer 6")
print("examples:", ["".join(map(str, p)) for p in v])

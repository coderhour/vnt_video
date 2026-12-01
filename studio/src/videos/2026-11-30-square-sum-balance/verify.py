"""Verify amc_practice_amc10_number_theory_template:c3-017 and its variant.
a^2 + b^2 = 25(a + b), positive integers a <= b; sum of a + b over all pairs. Answer 216 (choice D, index 3)."""
from math import isqrt

def pairs(k, positive=True):
    lo = 1 if positive else 0
    # a^2 + b^2 = k(a+b) forces a, b <= k+ k/2 roughly; search generously
    return [(a, b) for a in range(lo, 4 * k) for b in range(a, 4 * k) if a * a + b * b == k * (a + b)]

# --- main question (brute force) ---
P = pairs(25)
assert P == [(4, 28), (10, 30), (15, 30), (21, 28), (25, 25)], P
total = sum(a + b for a, b in P)
assert total == 216
choices = [125, 166, 176, 216, 241]
assert choices.index(total) == 3  # bank correct_index

# search bound is safe: b <= 30 proven below; also check far beyond
assert [(a, b) for a in range(1, 400) for b in range(a, 400) if a*a + b*b == 25*(a+b)] == P

# --- Solution 1: balancing sides  a(a-25) + b(b-25) = 0 ---
for a, b in P:
    assert a * (a - 25) + b * (b - 25) == 0
    assert (a == b == 25) or (a < 25 < b)
# a side a(25-a), a = 1..12 (mirror 13..24 gives same values)
a_side = [a * (25 - a) for a in range(1, 13)]
assert a_side == [24, 46, 66, 84, 100, 114, 126, 136, 144, 150, 154, 156]
assert max(a * (25 - a) for a in range(1, 25)) == 156 == 12 * 13
for a in range(1, 25):
    assert a * (25 - a) == (25 - a) * a  # mirror twin
b_side = {b: b * (b - 25) for b in range(26, 32)}
assert b_side == {26: 26, 27: 54, 28: 84, 29: 116, 30: 150, 31: 186}
assert b_side[31] > 156  # b stops at 30
common = sorted(set(b_side.values()) & set(a_side))
assert common == [84, 150]
assert 84 == 4 * 21 and 150 == 10 * 15
assert all(v not in a_side for v in (26, 54, 116))
# smart sum
assert 4 + 21 + 2 * 28 == 81 and 10 + 15 + 2 * 30 == 85 and 81 + 85 + 50 == 216
assert 625 + 625 == 1250 == 25 * 50

# --- Solution 2: complete the square ---
for a in range(-50, 80):
    assert 4 * a * a - 100 * a == (2 * a - 25) ** 2 - 625
    for b in range(-50, 80):
        assert (a*a + b*b == 25*(a+b)) == ((2*a-25)**2 + (2*b-25)**2 == 1250)
odd_reps = sorted({tuple(sorted((x, isqrt(1250 - x*x)))) for x in range(1, 36, 2)
                   if isqrt(1250 - x*x) ** 2 == 1250 - x*x})
assert odd_reps == [(5, 35), (17, 31), (25, 25)], odd_reps
sol2 = []
for small, big in odd_reps:
    for sx in (small, -small):
        for x, y in ((sx, big), (big, sx), (-big, sx), (sx, -big)):
            a, b = (x + 25) // 2, (y + 25) // 2
            if a >= 1 and b >= 1 and a <= b:
                sol2.append((a, b))
assert sorted(set(sol2)) == P
assert (-25 + 25) // 2 == 0  # minus 25 -> a = 0, excluded
# circle: centre (12.5, 12.5), radius^2 = 312.5, through (0,0),(25,0),(0,25),(25,25)
for a, b in P + [(0, 0), (25, 0), (0, 25)]:
    assert (a - 12.5) ** 2 + (b - 12.5) ** 2 == 312.5

# --- traps ---
assert 216 + 25 == 241           # E: includes (0, 25)
assert 0**2 + 25**2 == 25 * (0 + 25)
assert 216 - 40 == 176           # C: misses twin (10, 30)
assert 216 - 50 == 166           # B: forgets tie (25, 25)
assert 45 + 49 + 50 == 144 > 125 # A: too small

# --- variant: a^2 + b^2 = 13(a + b) ---
V = [(a, b) for a in range(1, 400) for b in range(a, 400) if a*a + b*b == 13*(a+b)]
assert V == [(3, 15), (10, 15), (13, 13)], V
assert sum(a + b for a, b in V) == 69
va = [a * (13 - a) for a in range(1, 7)]
assert va == [12, 22, 30, 36, 40, 42] and max(va) == 42 == 6 * 7
assert {b: b * (b - 13) for b in (14, 15, 16)} == {14: 14, 15: 30, 16: 48}
assert 14 not in va and 30 in va and 30 == 3 * 10 and 48 > 42
assert 3 + 10 + 2 * 15 == 43 and 43 + 26 == 69
print("all checks pass: answer 216, variant 69")

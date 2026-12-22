"""Verify every number in 2026-12-21-average-lands-on-dot.

Question amc_practice_amc10_counting_template:c5-062:
25 points (x, y), x, y in {0..4}. How many ways to choose 3 different points so the
average x and the average y are both integers?  Choices 200, 232, 248, 264, 296; correct_index 2 -> 248.
"""
from itertools import combinations, product, permutations
from math import comb

V = range(5)
P = [(x, y) for x in V for y in V]


def good(t):
    return sum(p[0] for p in t) % 3 == 0 and sum(p[1] for p in t) % 3 == 0


# --- brute force -------------------------------------------------------------
brute = sum(good(t) for t in combinations(P, 3))
assert brute == 248
choices = [200, 232, 248, 264, 296]
assert choices.index(brute) == 2

# average of three integers is an integer <=> sum divisible by 3
assert all((s % 3 == 0) == (s / 3 == s // 3) for s in range(0, 13))

# --- intro / asked example: friends at (0,0), (4,1), (2,2) -> average (2,1) ---
ex = [(0, 0), (4, 1), (2, 2)]
assert sum(p[0] for p in ex) == 6 and sum(p[1] for p in ex) == 3 and good(ex)
assert (6 // 3, 3 // 3) == (2, 1)
bad = [(0, 0), (4, 1), (2, 3)]  # moved friend: y sum 4, 4/3 not whole
assert sum(p[1] for p in bad) == 4 and not good(bad)
# not collinear (so the "triangle" drawn is a real triangle)
(a, b, c) = ex
assert (b[0]-a[0])*(c[1]-a[1]) != (b[1]-a[1])*(c[0]-a[0])

# --- sol1: remainders --------------------------------------------------------
assert [v % 3 for v in V] == [0, 1, 2, 0, 1]
cnt = {r: sum(v % 3 == r for v in V) for r in range(3)}
assert cnt == {0: 2, 1: 2, 2: 1}
# rule: three remainders sum to a multiple of 3 <=> all same or all different
for t in product(range(3), repeat=3):
    assert (sum(t) % 3 == 0) == (len(set(t)) in (1, 3))
# the six "two alike, one different" sums shown in red
two_alike = sorted(2*a + b for a in range(3) for b in range(3) if a != b)
assert two_alike == [1, 2, 2, 4, 4, 5] and all(s % 3 for s in two_alike)
assert 1 + 1 + 2 == 4 and 0 + 1 + 2 == 3

# --- sol1: fold into a 3x3 table of boxes, box (x rem, y rem) ----------------
box = {(rx, ry): [p for p in P if p[0] % 3 == rx and p[1] % 3 == ry]
       for rx in range(3) for ry in range(3)}
size = {k: len(v) for k, v in box.items()}
assert size == {(rx, ry): cnt[rx] * cnt[ry] for rx in range(3) for ry in range(3)}
assert box[(0, 0)] == [(0, 0), (0, 3), (3, 0), (3, 3)]
assert sorted(size.values()) == [1, 2, 2, 2, 2, 4, 4, 4, 4]
assert 4*4 + 4*2 + 1 == 25

# case 1: same box
same = sum(comb(s, 3) for s in size.values())
assert comb(4, 3) == 4 and same == 16

# a good triple with two in one box has the third in that box too
for t in combinations(P, 3):
    if good(t):
        ks = [(p[0] % 3, p[1] % 3) for p in t]
        assert len(set(ks)) in (1, 3)

# case 2: lines of boxes
rows = [[(rx, ry) for rx in range(3)] for ry in range(3)]      # same y remainder
cols = [[(rx, ry) for ry in range(3)] for rx in range(3)]      # same x remainder
spread = [[(rx, s[rx]) for rx in range(3)] for s in permutations(range(3))]
assert len(spread) == 3 * 2 * 1 == 6


def prod(line):
    r = 1
    for k in line:
        r *= size[k]
    return r


assert [prod(r) for r in rows] == [32, 32, 4] and 4*4*2 == 32 and 2*2*1 == 4
assert sum(prod(r) for r in rows) == 68
assert sum(prod(c) for c in cols) == 68
assert all(prod(s) == (2*2*1) * (2*2*1) == 16 for s in spread)
assert sum(prod(s) for s in spread) == 96
# every good set of 3 different boxes is a row, column or spread pattern (12 lines)
lines = [frozenset(l) for l in rows + cols + spread]
assert len(set(lines)) == 12
for t in combinations(sorted(size), 3):
    ok = all(len({k[i] for k in t}) in (1, 3) for i in (0, 1))
    assert ok == (frozenset(t) in set(lines))
three_boxes = 68 + 68 + 96
assert three_boxes == 232
assert 16 + 68 + 68 + 96 == 248 == brute
# brute check of the case split
assert sum(good(t) for t in combinations(P, 3)
           if len({(p[0] % 3, p[1] % 3) for p in t}) == 1) == 16
assert sum(good(t) for t in combinations(P, 3)
           if len({(p[0] % 3, p[1] % 3) for p in t}) == 3) == 232

# --- sol2: ordered lists with repeats, x and y separately ---------------------
xl = sum((a + b + c) % 3 == 0 for a, b, c in product(V, repeat=3))
assert 2**3 + 2**3 + 1**3 == 17 and 6 * 2 * 2 * 1 == 24 and 17 + 24 == 41 == xl
pl = sum(good(t) for t in product(P, repeat=3))
assert pl == 41 ** 2 == 1681
all_eq = sum(good(t) for t in product(P, repeat=3) if t[0] == t[1] == t[2])
assert all_eq == 25
pairs = sum(size[(p[0] % 3, p[1] % 3)] - 1 for p in P)
assert pairs == 16 * 3 + 8 * 1 == 56
exactly_two = sum(good(t) for t in product(P, repeat=3) if len(set(t)) == 2)
assert exactly_two == 3 * 56 == 168
distinct = sum(good(t) for t in product(P, repeat=3) if len(set(t)) == 3)
assert 1681 - 25 - 168 == 1488 == distinct
assert 1488 // 6 == 248 and 1488 % 6 == 0

# --- traps -------------------------------------------------------------------
assert 68 + 68 + 96 == 232            # B: forgot same box
assert 248 + 16 == 264                # D: same box twice
assert 16 + 68 + 68 + 3 * 16 == 200   # A: only 3 of the 6 spread patterns
assert 16 + 68 + 68 + 9 * 16 == 296   # E: nine spread patterns
# the 3 "one slant" spread patterns are y = x + c (mod 3), the other 3 are y = -x + c
up = [s for s in spread if len({(k[1] - k[0]) % 3 for k in s}) == 1]
down = [s for s in spread if len({(k[1] + k[0]) % 3 for k in s}) == 1]
assert len(up) == 3 and len(down) == 3

# --- variant: x, y in {0..5}, 36 points -> 804 --------------------------------
V6 = range(6)
P6 = [(x, y) for x in V6 for y in V6]
var = sum(sum(p[0] for p in t) % 3 == 0 and sum(p[1] for p in t) % 3 == 0
          for t in combinations(P6, 3))
assert var == 804
assert 9 * 4 == 36 and 4 ** 3 == 64 and 12 * 64 == 768 and 36 + 768 == 804
print("all checks pass: 248, variant 804")

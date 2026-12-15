"""Verify amc_practice_amc10_counting_template:c2-067 (right triangles on y = x^2/4, -20 <= x <= 20)."""
from fractions import Fraction as F
from itertools import combinations

CHOICES = [15, 30, 45, 49, 90]
CORRECT_INDEX = 2


def points(xmax):
    return [(x, F(x * x, 4)) for x in range(-xmax, xmax + 1) if (x * x) % 4 == 0]


def right_at(c, p, q):
    return (p[0] - c[0]) * (q[0] - c[0]) + (p[1] - c[1]) * (q[1] - c[1]) == 0


def brute(xmax):
    pts = points(xmax)
    n = 0
    for t in combinations(pts, 3):
        k = sum(right_at(t[i], t[(i + 1) % 3], t[(i + 2) % 3]) for i in range(3))
        assert k <= 1
        n += k
    return len(pts), n


# --- main question
npts, ans = brute(20)
assert npts == 21
assert ans == 45 == CHOICES[CORRECT_INDEX], ans

# points are (2a, a^2), a = -10..10
assert points(20) == [(2 * a, a * a) for a in range(-10, 11)]

# slope between a and b is (a+b)/2: spoken example a=1 (2,1), b=3 (6,9): slope 8/4 = 2
assert F(9 - 1, 6 - 2) == 2 == F(1 + 3, 2)
for a in range(-10, 11):
    for b in range(-10, 11):
        if a != b:
            assert F(b * b - a * a, 2 * b - 2 * a) == F(a + b, 2)

# right angle at c  <=>  (a+c)(b+c) = -4
for a in range(-10, 11):
    for b in range(-10, 11):
        for c in range(-10, 11):
            if len({a, b, c}) == 3:
                assert right_at((2 * c, c * c), (2 * a, a * a), (2 * b, b * b)) == ((a + c) * (b + c) == -4)

# spoken example triangles: c=0 -> (4,4),(-4,4),(0,0); c=1 -> (2,1),(0,0),(-10,25)
assert right_at((0, 0), (4, 4), (-4, 4))
assert right_at((2, 1), (0, 0), (-10, 25))
assert F(1 - 0, 2 - 0) == F(1, 2) and F(25 - 1, -10 - 2) == -2 and F(1, 2) * -2 == -1

# splits of -4 into two different whole-number factors (unordered)
splits = sorted({tuple(sorted((u, -4 // u))) for u in range(-4, 5) if u != 0 and -4 % u == 0 and u != -4 // u})
assert splits == [(-4, 1), (-2, 2), (-1, 4)], splits


def per_split(lo, hi):
    out = {}
    for u, v in splits:
        cs = [c for c in range(lo, hi + 1) if lo <= u - c <= hi and lo <= v - c <= hi]
        bad = [c for c in cs if u - c == c or v - c == c]
        out[(u, v)] = (len(cs), bad, len(cs) - len(bad))
    return out


ps = per_split(-10, 10)
assert ps[(-4, 1)] == (16, [-2], 15)
assert ps[(-1, 4)] == (16, [2], 15)
assert ps[(-2, 2)] == (17, [-1, 1], 15)
# c ranges spoken: {1,-4}: c from -9 to 6; {-1,4}: -6 to 9; {2,-2}: -8 to 8
assert [c for c in range(-10, 11) if -10 <= 1 - c <= 10 and -10 <= -4 - c <= 10] == list(range(-9, 7))
assert [c for c in range(-10, 11) if -10 <= -1 - c <= 10 and -10 <= 4 - c <= 10] == list(range(-6, 10))
assert [c for c in range(-10, 11) if -10 <= 2 - c <= 10 and -10 <= -2 - c <= 10] == list(range(-8, 9))
# spoken collisions: c=-2 in {1,-4} gives b = -4-(-2) = -2 = c; c=1 in {2,-2} gives a = 2-1 = 1 = c
assert -4 - (-2) == -2 and 2 - 1 == 1 and -2 - (-1) == -1 and 4 - 2 == 2
assert 15 + 15 + 15 == 45

# --- Solution 2: the two far corners sit a fixed gap apart (5, 5, 4 steps); slide the pair
for (u, v), gap, pairs in [((-4, 1), 5, 16), ((-1, 4), 5, 16), ((-2, 2), 4, 17)]:
    assert v - u == gap
    assert 21 - gap == pairs
    # every pair with that gap gives c in range
    for lo_a in range(-10, 11 - gap):
        b_lo, b_hi = lo_a, lo_a + gap  # b values: u-c and v-c
        c = u - b_lo
        assert v - c == b_hi and -10 <= c <= 10
assert 16 + 16 + 17 == 49 and 49 - 4 == 45

# a triangle has at most one right angle (checked in brute), so no double count across corners

# --- traps (AS SPOKEN)
assert 15 == ps[(-4, 1)][2]                     # A: one split only
assert 30 == 15 + 15                            # B: two splits only (that's what you'd get if...)
assert 49 == sum(v[0] for v in ps.values())     # D: collisions not removed
assert 90 == 45 * 2                             # E: each triangle once per order of other two corners
ordered = 0
for c in range(-10, 11):
    for a in range(-10, 11):
        for b in range(-10, 11):
            if len({a, b, c}) == 3 and (a + c) * (b + c) == -4:
                ordered += 1
assert ordered == 90

# --- variant: -16 <= x <= 16 -> 17 points, a = -8..8
vn, vans = brute(16)
assert vn == 17 and vans == 33, (vn, vans)
pv = per_split(-8, 8)
assert [v[0] for v in pv.values()] == [12, 13, 12] or sorted(v[0] for v in pv.values()) == [12, 12, 13]
assert all(v[2] == 11 for v in pv.values())
assert 11 * 3 == 33
# variant c ranges: {1,-4}: -7..4 (12); {-1,4}: -4..7 (12); {2,-2}: -6..6 (13)
assert [c for c in range(-8, 9) if -8 <= 1 - c <= 8 and -8 <= -4 - c <= 8] == list(range(-7, 5))
assert [c for c in range(-8, 9) if -8 <= 2 - c <= 8 and -8 <= -2 - c <= 8] == list(range(-6, 7))
assert 17 - 5 == 12 and 17 - 4 == 13 and 12 - 1 == 11 and 13 - 2 == 11

# general pattern spoken? (n points -> n - 6 per split) only checked here, not narrated
for xm, n in [(16, 17), (20, 21)]:
    assert all(v[2] == n - 6 for v in per_split(-(n // 2), n // 2).values())

print("all checks pass: answer 45 (C), variant 33")

# sol1-right on-screen example: c=-1 (-2,1), a=-3 (-6,9), b=2 (4,4): (a+c)(b+c) = (-4)(1) = -4, true right angle
assert (-3 + -1) * (2 + -1) == -4
assert right_at((-2, 1), (-6, 9), (4, 4))
print("sol1-right example ok")

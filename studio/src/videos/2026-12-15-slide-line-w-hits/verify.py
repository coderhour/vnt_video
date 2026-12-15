"""Checks for 2026-12-15-slide-line-w-hits.

Question (amc_practice_amc10_algebra_template:c2-039):
For how many integers k does ||x-2|-3| = (x+k)/2 have at least three real solutions?
Choices 2, 3, 4, 5, 6; bank correct_index 2 -> 4.
"""
from fractions import Fraction as F


def W(x, a=2, b=3):
    return abs(abs(x - a) - b)


def line(x, k, d=2):
    return F(x + k, d) if isinstance(x, int) else (x + k) / d


# ---------- method A: exact piece-by-piece solve (Solution 2) ----------
def pieces(k, a=2, b=3, d=2):
    """Each linear piece of the W as (lo, hi, slope, intercept); returns the solutions that land."""
    L, P, R = a - b, a, a + b  # corners: (L,0), (P,b), (R,0)
    segs = [
        (None, F(L), -1, F(L)),    # left arm:   y = L - x  (= -x - 1)
        (F(L), F(P), 1, F(-L)),    # rising:     y = x - L  (= x + 1)
        (F(P), F(R), -1, F(R)),    # falling:    y = R - x  (= 5 - x)
        (F(R), None, 1, F(-R)),    # right arm:  y = x - R  (= x - 5)
    ]
    sols = []
    for lo, hi, m, c in segs:
        # m x + c = (x + k)/d  ->  x (m - 1/d) = k/d - c
        x = (F(k, d) - c) / (m - F(1, d))
        if (lo is None or x >= lo) and (hi is None or x <= hi):
            sols.append(x)
    for x in sols:  # every kept x really solves the equation
        assert W(x, a, b) == (x + k) / F(d)
    return sols


def count_exact(k, **kw):
    return len(set(pieces(k, **kw)))


# ---------- method B: brute-force scan (independent) ----------
def count_scan(k, a=2, b=3, d=2, lo=-200, hi=200, step=F(1, 6)):
    """All solutions here are multiples of 1/3, so a 1/6 grid hits zeros exactly;
    sign changes between grid points also count (piecewise linear -> one root each)."""
    n, prev, x, roots = 0, None, F(lo), 0
    while x <= hi:
        v = W(x, a, b) - (x + k) / F(d)
        if v == 0:
            roots += 1
        elif prev is not None and prev != 0 and (prev < 0) != (v < 0):
            roots += 1
        prev = v
        x += step
    return roots


for k in range(-20, 21):
    assert count_exact(k) == count_scan(k), k

good = [k for k in range(-100, 101) if count_exact(k) >= 3]
assert good == [1, 2, 3, 4], good
choices = [2, 3, 4, 5, 6]
assert choices.index(len(good)) == 2  # bank correct_index 2
print("answer:", len(good), "values:", good)

# hook: sliding up, the count goes 0,1,2,3,4,3,2 (more hits, then fewer)
seq = []
for k in [F(-7), F(-5), F(-2), F(1), F(5, 2), F(4), F(6), F(50)]:
    # pieces() takes integer or Fraction k
    seq.append(len(set(pieces(k))))
assert seq == [0, 1, 2, 3, 4, 3, 2, 2], seq
# and the count is never 5 or more for any k (checked on a fine grid of k)
assert max(len(set(pieces(F(j, 4)))) for j in range(-80, 81)) == 4

# corners and their k: through (x0,y0): y0 = (x0+k)/2 -> k = 2*y0 - x0
corners = [(-1, 0), (2, 3), (5, 0)]
for x0, y0 in corners:
    assert W(x0) == y0
assert [2 * y0 - x0 for x0, y0 in corners] == [1, 4, -5]
# W's V before the outer flip: |x-2|-3 has tip (2,-3) and zeros -1, 5
assert abs(2 - 2) - 3 == -3 and abs(-1 - 2) - 3 == 0 and abs(5 - 2) - 3 == 0

# exact counts per k for the sweep scene
assert count_exact(-6) == 0 and count_exact(-5) == 1 and count_exact(-3) == 2
assert count_exact(1) == 3 and count_exact(2) == 4 and count_exact(3) == 4
assert count_exact(4) == 3 and count_exact(5) == 2 and count_exact(100) == 2
# k = 1: solutions -1 (shared corner), 3, 11 ; k = 4: -2, 2 (peak), 14
assert sorted(set(pieces(1))) == [-1, 3, 11]
assert sorted(set(pieces(4))) == [-2, 2, 14]
assert sorted(set(pieces(2))) == [F(-4, 3), 0, F(8, 3), 12]

# Solution 2: each piece's formula and its "lands" range of k
for k in range(-30, 31):
    s_left = F(-(k + 2), 3)
    s_rise = F(k - 2)
    s_fall = F(10 - k, 3)
    s_right = F(k + 10)
    assert (s_left <= -1) == (k >= 1)
    assert (-1 <= s_rise <= 2) == (1 <= k <= 4)
    assert (2 <= s_fall <= 5) == (-5 <= k <= 4)
    assert (s_right >= 5) == (k >= -5)
    # these are the solutions of each piece's equation
    assert -s_left - 1 == (s_left + k) / F(2)
    assert s_rise + 1 == (s_rise + k) / F(2)
    assert 5 - s_fall == (s_fall + k) / F(2)
    assert s_right - 5 == (s_right + k) / F(2)
# shared ends: k=1 left & rising both give x=-1; k=4 rising & falling both give x=2
assert F(-(1 + 2), 3) == F(1 - 2) == -1
assert F(4 - 2) == F(10 - 4, 3) == 2

# ---------- traps ----------
four = [k for k in range(-100, 101) if count_exact(k) == 4]
assert four == [2, 3] and len(four) == 2           # choice A: only the 4-solution k's
exactly3 = [k for k in range(-100, 101) if count_exact(k) == 3]
assert exactly3 == [1, 4]


def count_no_left_arm(k):
    """Forgetting the left arm (x < -1): only x >= -1 counts."""
    return len({x for x in pieces(k) if x >= -1})


no_left = [k for k in range(-100, 101) if count_no_left_arm(k) >= 3]
assert no_left == [1, 2, 3] and len(no_left) == 3   # choice B story
assert count_no_left_arm(4) == 2
# choices D, E would need more k; the neighbours k=0 and k=5 give only 2 solutions
assert sorted(set(pieces(0))) == [F(10, 3), 10]
assert sorted(set(pieces(5))) == [F(-7, 3), 15]

# ---------- variant: ||x-1|-4| = (x+k)/2 ----------
vgood = [k for k in range(-100, 101) if count_exact(k, a=1, b=4) >= 3]
assert vgood == [3, 4, 5, 6, 7] and len(vgood) == 5
for k in range(-20, 21):
    assert count_exact(k, a=1, b=4) == count_scan(k, a=1, b=4), k
vcorners = [(-3, 0), (1, 4), (5, 0)]
for x0, y0 in vcorners:
    assert W(x0, 1, 4) == y0
assert [2 * y0 - x0 for x0, y0 in vcorners] == [3, 7, -5]
print("variant answer:", len(vgood), "values:", vgood)
print("all checks passed")

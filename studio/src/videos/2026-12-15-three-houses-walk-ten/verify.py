"""Checks for 2026-12-15-three-houses-walk-ten.

Question (amc_practice_amc10_mock_test_template:c1-707):
For how many integers k does |x - 1| + |x - 5| + |x - k| = 10 have exactly two real solutions?
Choices 11, 13, 14, 15, 16; bank correct_index 3 -> 15.
Run: python3 verify.py  (asserts everything the narration and the brief say)
"""
from fractions import Fraction as F
import json, os

CHOICES = [11, 13, 14, 15, 16]
CORRECT_INDEX = 3


def f(x, pts):
    return sum(abs(x - p) for p in pts)


def solutions(pts, T):
    """Exact solutions of sum |x - p| = T: solve on every linear piece (Fractions)."""
    bps = sorted(set(F(p) for p in pts))
    edges = [None] + bps + [None]
    sols = set()
    for lo, hi in zip(edges, edges[1:]):
        # pick a sample point inside the piece to read the slope / sign pattern
        if lo is None and hi is None:
            continue
        if lo is None:
            s = hi - 1
        elif hi is None:
            s = lo + 1
        else:
            s = (lo + hi) / 2
        slope = sum(1 if s > p else -1 for p in pts)
        c = f(s, pts) - slope * s  # f = slope*x + c on this piece
        if slope == 0:
            assert f(s, pts) != T, "flat piece at level T (never happens with 3 points)"
            continue
        x = (F(T) - c) / slope
        if (lo is None or x >= lo) and (hi is None or x <= hi):
            sols.add(x)
    for x in sols:
        assert f(x, pts) == T
    return sorted(sols)


def count_two(a, b, T, krange=range(-60, 61)):
    return [k for k in krange if len(solutions([a, b, k], T)) == 2]


# ---------- brute force over k (exact piece solver) ----------
good = count_two(1, 5, 10)
assert good == list(range(-4, 11)), good
assert len(good) == 15
assert CHOICES[CORRECT_INDEX] == 15

# also a grid scan sanity check (sign changes of f - 10 on a fine grid)
def grid_count(k, T=10, step=F(1, 8)):
    xs = [F(-40) + i * step for i in range(int(F(100) / step))]
    hits = set()
    for x0, x1 in zip(xs, xs[1:]):
        g0, g1 = f(x0, [1, 5, k]) - T, f(x1, [1, 5, k]) - T
        if g0 == 0:
            hits.add(x0)
        elif g0 * g1 < 0:
            hits.add((x0, x1))
    return len(hits)

for k in range(-12, 19):
    assert grid_count(k) == len(solutions([1, 5, k], 10)), k

# ---------- Solution 1 facts ----------
# floor = value at the middle point = outer gap
for k in range(-30, 31):
    pts = sorted([1, 5, k])
    assert min(f(F(x, 4), [1, 5, k]) for x in range(-200, 201)) == pts[2] - pts[0]
    assert f(pts[1], [1, 5, k]) == pts[2] - pts[0]
    n = len(solutions([1, 5, k], 10))
    gap = pts[2] - pts[0]
    assert n == (2 if gap < 10 else 1 if gap == 10 else 0), (k, n)

# slopes walking right for k = 10 (the Solution 1 example): -3, -1, +1, +3
pts = [1, 5, 10]
for (a, b), m in zip([(-5, 0), (1, 4), (5, 9), (10, 14)], [-3, -1, 1, 3]):
    assert f(b, pts) - f(a, pts) == m * (b - a)
assert f(5, pts) == 4 + 0 + 5 == 9          # floor at the middle house = gap 10 - 1
assert solutions(pts, 10) == [4, 6]         # level 10 crosses at x = 4 and x = 6 (not at a corner)
assert f(4, pts) == 3 + 1 + 6 == 10 and f(6, pts) == 5 + 1 + 4 == 10
assert F(1 + 10, 2) != 5                    # middle house is not the midpoint of the outer two (no symmetry illusion)
# figure values for the valley graph (k = 10)
assert [f(x, pts) for x in (-2, 1, 5, 10, 12)] == [22, 13, 9, 14, 20]

# the three cases: 1..5 (gap 4), 6..10 (k - 1 < 10), -4..0 (5 - k < 10)
assert [k for k in good if 1 <= k <= 5] == [1, 2, 3, 4, 5]
assert [k for k in good if k > 5] == [6, 7, 8, 9, 10]
assert [k for k in good if k < 1] == [-4, -3, -2, -1, 0]
assert 5 + 5 + 5 == 15

# ---------- Solution 2: window count ----------
lo, hi = 5 - 10, 1 + 10  # k strictly between -5 and 11
assert (lo, hi) == (-5, 11)
assert [k for k in range(-60, 61) if lo < k < hi] == good
assert 10 - (-4) + 1 == 15
# edges: exactly one solution at k = 11 and k = -5 (floor = 10)
assert solutions([1, 5, 11], 10) == [5]
assert solutions([1, 5, -5], 10) == [1]
assert f(5, [1, 5, 11]) == 10 and f(1, [1, 5, -5]) == 10
# just outside: none
assert solutions([1, 5, 12], 10) == [] and solutions([1, 5, -6], 10) == []

# ---------- traps ----------
# B 13: skip k = 1 and k = 5 -> 13; but both give two solutions (shared house, gap 4)
assert len([k for k in good if k not in (1, 5)]) == 13
assert solutions([1, 5, 1], 10) == [-1, F(17, 3)]
assert solutions([1, 5, 5], 10) == [F(1, 3), 7]
# C 14: k < 10 instead of k < 11 -> 14; k = 10 has floor 9 < 10, two solutions
assert len([k for k in range(-4, 10)]) == 14
assert f(5, [1, 5, 10]) == 9 and len(solutions([1, 5, 10], 10)) == 2
assert solutions([1, 5, 10], 10) == [4, 6]  # the two spots shown in the trap card
# E 16: count k = -5 too -> 16; one solution there
assert len(range(-5, 11)) == 16
assert len(solutions([1, 5, -5], 10)) == 1
# A 11: low point wrongly at x = 3 (midpoint of 1 and 5): 4 + |3 - k| < 10 -> -2..8
mid_trap = [k for k in range(-60, 61) if 4 + abs(3 - k) < 10]
assert mid_trap == list(range(-2, 9)) and len(mid_trap) == 11
assert f(3, [1, 5, 10]) == 2 + 2 + 7 == 11 and f(5, [1, 5, 10]) == 9  # x = 3 is NOT the floor for k = 10
# 11 misses real answers, e.g. k = 10 and k = -4
assert 10 in good and -4 in good and 10 not in mid_trap and -4 not in mid_trap

# ---------- Variant: |x + 3| + |x - 4| + |x - k| = 15, exactly two solutions ----------
vgood = count_two(-3, 4, 15)
assert vgood == list(range(-10, 12)), vgood
assert len(vgood) == 22
assert (4 - 15, -3 + 15) == (-11, 12)  # k strictly between -11 and 12
assert 11 - (-10) + 1 == 22
assert len(solutions([-3, 4, 12], 15)) == 1 and len(solutions([-3, 4, -11], 15)) == 1
assert 4 - (-3) == 7  # fixed gap between the two given houses, under 15

# Narration sanity: <= 60 lines
here = os.path.dirname(os.path.abspath(__file__))
nj = os.path.join(here, "narration.json")
if os.path.exists(nj):
    n = json.load(open(nj))
    total = sum(len(s["lines"]) for s in n["scenes"])
    assert total <= 60, total
    print("narration lines:", total)

print("answer:", len(good), "(choice D) | variant:", len(vgood), "| all checks passed")

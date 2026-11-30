"""Verify amc_practice_amc8_mock_test_template:c1-024 (circle in the gap) and every number the narration says."""
from fractions import Fraction as F
from math import sqrt, isclose

CHOICES = [F(25, 36), F(6, 5), F(36, 25), F(36, 13), F(144, 25)]
CORRECT_INDEX = 2


def gap_radius(R1, R2):
    """Brute force: put the line at y=0, circle R1 at x=0, circle R2 at x=d (touching).
    Find the small circle (center (x, r)) between them tangent to the line and both circles, by bisection on r
    of: (x from tangency to R1) + (x from tangency to R2) - d = 0."""
    d = sqrt((R1 + R2) ** 2 - (R2 - R1) ** 2)
    def f(r):
        x1 = sqrt((R1 + r) ** 2 - (R1 - r) ** 2)
        x2 = sqrt((R2 + r) ** 2 - (R2 - r) ** 2)
        return x1 + x2 - d
    lo, hi = 1e-12, min(R1, R2)
    assert f(lo) < 0 < f(hi)
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) < 0 else (lo, mid)
    r = (lo + hi) / 2
    # independent check of tangency with real distances
    x = sqrt((R1 + r) ** 2 - (R1 - r) ** 2)
    assert isclose(sqrt(x ** 2 + (R1 - r) ** 2), R1 + r)
    assert isclose(sqrt((d - x) ** 2 + (R2 - r) ** 2), R2 + r, rel_tol=1e-9)
    assert 0 < x < d
    return r, d

r, d = gap_radius(4, 9)
assert isclose(r, float(CHOICES[CORRECT_INDEX]), rel_tol=1e-9), r
assert [i for i, c in enumerate(CHOICES) if isclose(float(c), r, rel_tol=1e-9)] == [CORRECT_INDEX]
print("answer r =", r, "= 36/25, choice index", CORRECT_INDEX)

# sol1-big: 4 + 9 = 13, 9 - 4 = 5, 169 - 25 = 144, root 12
assert 4 + 9 == 13 and 9 - 4 == 5 and 13**2 == 169 and 5**2 == 25 and 169 - 25 == 144 and 12**2 == 144
assert isclose(d, 12)
# sol1-left: (4+r)^2 - (4-r)^2 = 16r (sixteens cancel, r^2 cancel, 8r + 8r)  -> flat side 4 root r
for t in [0.3, 1.0, 1.44, 2.7]:
    assert isclose((4 + t) ** 2 - (4 - t) ** 2, 16 * t)
    assert isclose((9 + t) ** 2 - (9 - t) ** 2, 36 * t)
    assert isclose(sqrt(16 * t), 4 * sqrt(t)) and isclose(sqrt(36 * t), 6 * sqrt(t))
assert 8 + 8 == 16
# sol1-solve: 4 root r + 6 root r = 10 root r = 12 -> root r = 12/10 = 6/5 -> r = 36/25, a bit less than 1.5
sr = F(12, 10)
assert sr == F(6, 5) and sr ** 2 == F(36, 25) == F(6 * 6, 5 * 5)
assert 4 * sqrt(r) + 6 * sqrt(r) - 12 < 1e-9
assert 1.4 < float(F(36, 25)) < 1.5
# sol2: 12 = 2*2*3; 4 root r = 2*2*root r; 6 root r = 2*3*root r; divide by 2*2*3*root r -> 1/3 + 1/2 = 1/root r
assert 2 * 2 * 3 == 12 and 2 * 2 == 4 and 2 * 3 == 6
assert F(2 * 2, 2 * 2 * 3) == F(1, 3) and F(2 * 3, 2 * 2 * 3) == F(1, 2)
assert F(1, 2) + F(1, 3) == F(5, 6) and 1 / F(5, 6) == F(6, 5)
assert isclose(1 / sqrt(r), 1 / sqrt(4) + 1 / sqrt(9))
# flip rule holds in general (check several pairs)
for R1, R2 in [(1, 4), (2, 7), (4, 9), (9, 16), (3, 3)]:
    rr, _ = gap_radius(R1, R2)
    assert isclose(1 / sqrt(rr), 1 / sqrt(R1) + 1 / sqrt(R2), rel_tol=1e-9)
    assert rr < min(R1, R2)  # a circle in the gap is smaller than both circles

# traps
assert 1 / F(36, 25) == F(25, 36) == CHOICES[0]                     # A: upside down (bank note)
assert F(6, 5) == CHOICES[1]                                          # B: stop at root r (bank note)
assert F(1, 4) + F(1, 9) == F(13, 36) and 1 / F(13, 36) == F(36, 13) == CHOICES[3]  # D: flip rule without roots
# E: small gaps written as 2 root r and 3 root r (no 2 in front): 5 root r = 12 -> root r = 12/5 -> 144/25 > 4
assert 2 + 3 == 5 and F(12, 5) ** 2 == F(144, 25) == CHOICES[4] and F(144, 25) > 4
assert all(float(c) < 4 for c in CHOICES[:4])

# variant: radii 1 and 4 -> 1/root r = 1 + 1/2 = 3/2 -> root r = 2/3 -> r = 4/9
rv, dv = gap_radius(1, 4)
assert isclose(rv, 4 / 9, rel_tol=1e-9)
assert F(1) + F(1, 2) == F(3, 2) and 1 / F(3, 2) == F(2, 3) and F(2, 3) ** 2 == F(4, 9)
assert isclose(dv, 4)  # (check: 2 root r + 4 root r = 6 root r = 4)
print("variant r =", rv, "= 4/9")

# Off-scale pre-pause figure: drawn radii a (label 4), b (label 9), true tangency in the drawing.
# Measuring the drawn small circle with either labelled radius must land NEAREST a wrong choice.
vals = sorted(float(c) for c in CHOICES)
def nearest(x):
    return min(CHOICES, key=lambda c: abs(float(c) - x))
a, b = 170, 180
s, dd = gap_radius(a, b)
m1, m2 = s * 4 / a, s * 9 / b
print(f"off-scale figure a={a} b={b}: small drawn radius {s:.2f}px, touch-point gap {dd:.2f}px; "
      f"ruler 4 -> {m1:.3f} (nearest {nearest(m1)}), ruler 9 -> {m2:.3f} (nearest {nearest(m2)})")
assert nearest(m1) != CHOICES[CORRECT_INDEX] and nearest(m2) != CHOICES[CORRECT_INDEX]
# the true-scale picture (after the pause) would measure exactly 36/25:
s_true, _ = gap_radius(4 * 30, 9 * 30)
assert isclose(s_true / 30, 1.44)
# layout for the off-scale figure (line y = 800, left touch point x = 560)
X0, Y = 560, 800
xs = X0 + sqrt((a + s) ** 2 - (a - s) ** 2)
print(f"  left  circle center ({X0}, {Y - a}) r {a}")
print(f"  right circle center ({X0 + dd:.1f}, {Y - b}) r {b}")
print(f"  small circle center ({xs:.1f}, {Y - s:.1f}) r {s:.1f}")
# true-scale layout, unit 30 px
u = 30
print(f"true scale (u={u}): left ({X0},{Y-4*u}) r {4*u}; right ({X0+12*u},{Y-9*u}) r {9*u}; "
      f"small ({X0+4*1.2*u:.1f},{Y-1.44*u:.1f}) r {1.44*u:.1f}")
# off-scale variant figure: drawn radii 120 (label 1), 170 (label 4)
sv, dvv = gap_radius(120, 170)
mv1, mv2 = sv * 1 / 120, sv * 4 / 170
print(f"variant figure: small r {sv:.1f}px at x {600 + sqrt((120 + sv) ** 2 - (120 - sv) ** 2):.1f}, "
      f"right center x {600 + dvv:.1f}; rulers -> {mv1:.3f}, {mv2:.3f} (true 0.444)")
assert abs(mv1 - 4 / 9) > 0.1 and abs(mv2 - 4 / 9) > 0.1
# E trap ghost circle in px at unit 30
assert isclose(float(F(144, 25)) * 30, 172.8)
print("all checks pass")

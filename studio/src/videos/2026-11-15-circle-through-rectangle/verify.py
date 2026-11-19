"""Verify 2026-11-15-circle-through-rectangle (amc_practice_amc8_geometry_template:c1-442).

Rectangle ABCD, A=(0,0), B=(30,0), C=(30,25), D=(0,25) (maths y up).
A circle passes through A and B and touches DC (y = 25) at exactly one point. Radius?
Choices: 8, 15, 17, 25, 30; correct_index = 2 (17).
"""
from fractions import Fraction as F
from math import hypot, isclose, sqrt

CHOICES = [8, 15, 17, 25, 30]
CORRECT_INDEX = 2


def solve(w, h):
    """Exact radius of the circle through (0,0), (w,0) tangent to y = h."""
    # r^2 = (w/2)^2 + (h - r)^2  ->  r = ((w/2)^2 + h^2) / (2h)
    return (F(w, 2) ** 2 + F(h) ** 2) / (2 * h)


def brute(w, h, steps=200000):
    """Numeric search: centre (w/2, k); find k where dist to A == dist to line y=h."""
    best = None
    lo, hi = -2 * h, h
    for i in range(steps + 1):
        k = lo + (hi - lo) * i / steps
        err = abs(hypot(w / 2, k) - (h - k))
        if best is None or err < best[0]:
            best = (err, k)
    k = best[1]
    return h - k, k


# --- main question ---------------------------------------------------------
W, H = 30, 25
r = solve(W, H)
assert r == 17, r
rb, kb = brute(W, H)
assert isclose(rb, 17, abs_tol=1e-3) and isclose(kb, 8, abs_tol=1e-3), (rb, kb)
assert CHOICES.index(int(r)) == CORRECT_INDEX
cx, cy = 15, 8
# centre is the midpoint's perpendicular: equal distance to A and B
assert hypot(cx - 0, cy) == hypot(cx - 30, cy) == 17
# touches DC at exactly one point (15, 25): distance from centre to y=25 equals r
assert H - cy == 17
# highest point of the circle is exactly y = 25 (touches, does not cross)
assert cy + 17 == 25
# where it crosses the left/right sides (useful for the drawing): y = 8 +- sqrt(289 - 225) = 16 or 0
assert sqrt(17**2 - 15**2) == 8 and cy + 8 == 16
# lowest point of the circle: 9 below AB (used by the crossing-chords solution)
assert cy - 17 == -9
print("main: r = 17, centre (15, 8), touch point T (15, 25), crosses AD/BC at height 16, bottom point (15, -9)")

# --- solution 1: Pythagoras with r -----------------------------------------
# r^2 = 15^2 + (25 - r)^2 -> r^2 = 225 + 625 - 50r + r^2 -> 50 r = 850 -> r = 17
assert 15**2 == 225 and 25**2 == 625 and 225 + 625 == 850 and F(850, 50) == 17
# expanding (25 - r)^2 = 625 - 50 r + r^2 (check at a few r values)
for t in range(-5, 40):
    assert (25 - t) ** 2 == 625 - 50 * t + t * t
assert 17**2 == 15**2 + 8**2  # 289 = 225 + 64: the 8-15-17 triangle
print("sol1: r^2 = 225 + (25-r)^2 -> 50r = 850 -> r = 17; check 8^2 + 15^2 = 64 + 225 = 289 = 17^2")

# --- solution 2: test the choices --------------------------------------------
# guess r -> centre height 25 - r above AB -> distance to A = sqrt(15^2 + (25-r)^2); must equal r
print("sol2: test each choice (centre height, distance to A):")
for c in CHOICES:
    k = 25 - c
    d = hypot(15, k)
    ok = isclose(d, c)
    print(f"   r={c:2d}: centre height {k:3d}, distance to A = sqrt({15**2}+{k*k}) = {d:.2f}  {'MATCH' if ok else 'no'}")
    assert ok == (c == 17)
# rounded values spoken in narration
assert round(hypot(15, 17)) == 23   # r=8   -> about 23 (too long)
assert round(hypot(15, 10)) == 18   # r=15  -> about 18
assert hypot(15, 0) == 15           # r=25  -> 15 (centre on AB)
assert round(hypot(15, -5)) == 16   # r=30  -> about 16 (centre 5 below AB)

# --- solution 3: crossing chords ---------------------------------------------
# diameter through T(15,25) and M(15,0) meets the circle again at P(15,-9).
# AM * MB = TM * MP -> 15*15 = 25*MP -> MP = 9 -> diameter = 34 -> r = 17
MP = F(15 * 15, 25)
assert MP == 9 and 25 + MP == 34 and (25 + MP) / 2 == 17
# check against coordinates
assert 0 - (cy - 17) == 9
# similar triangles reason: AM/PM == TM/BM
assert F(15, 9) == F(25, 15)
print("sol3: 15 x 15 = 25 x MP -> MP = 9, diameter 34, r = 17")

# --- traps -------------------------------------------------------------------
assert 25 - 17 == 8     # A: 8 = the centre's height above AB (stopped early)
assert 30 // 2 == 15    # B: 15 = half of AB (centre's sideways distance)
AD, AB = 25, 30         # D: 25 = height AD used as radius; E: 30 = AB used as radius
# each wrong r fails the check "distance from centre (15, 25 - r) to A equals r" (see sol2 table)
for wrong in (8, 15, 25, 30):
    assert not isclose(hypot(15, 25 - wrong), wrong)
# r = 15 centred at AB's midpoint (15, 0) passes A and B but tops out at height 15 < 25
assert 0 + 15 < AD
# r = 25 puts the centre on AB (height 0): A is only 15 away, not 25.  25 = r + centre height = 17 + 8
assert hypot(15, 25 - 25) == 15 != 25 and 17 + 8 == 25
# r = 30 puts the centre 5 BELOW AB: A is only about 16 away
assert round(hypot(15, 25 - 30)) == 16
print("traps: 8 = centre height, 15 = half of AB, 25 = AD, 30 = AB")

# --- variant: AB = 24, AD = 18 ----------------------------------------------
rv = solve(24, 18)
assert rv == 13, rv
rvb, kvb = brute(24, 18)
assert isclose(rvb, 13, abs_tol=1e-3) and isclose(kvb, 5, abs_tol=1e-3)
# r^2 = 12^2 + (18-r)^2 -> 144 + 324 = 468 = 36 r -> 13 ; 5-12-13 check
assert 144 + 324 == 468 and F(468, 36) == 13 and 5**2 + 12**2 == 13**2
# chords: 12*12 = 18*MP -> MP = 8 -> diameter 26 -> 13
assert F(144, 18) == 8 and (18 + 8) / 2 == 13
# variant figure: crosses AD/BC at height 10, bottom point (12, -8)
assert 5 + sqrt(13**2 - 12**2) == 10 and 5 - 13 == -8
# tempting variant slips: half of AB = 12, height = 18, centre height = 5
print("variant: AB=24, AD=18 -> r = 13 (centre 5 above AB, 5-12-13; chords 12x12 = 18x8)")

print("ALL CHECKS PASS")

"""Verify 2026-11-17-half-circles-right-triangle (amc_practice_amc8_geometry_template:c1-759).

Right triangle, legs 9 (vertical) and 12 (horizontal), right angle at C = (0, 0).
Half circles drawn outward on the legs, half circle on the hypotenuse toward C.
Shaded = parts of the two small half discs outside the big half disc (two lunes).
"""
from fractions import Fraction as F
import math

CHOICES = [27, 36, 54, 72, 108]
CORRECT_INDEX = 2


def pyth(a, b):
    c = math.isqrt(a * a + b * b)
    assert c * c == a * a + b * b
    return c


def half_circle_eighths(side):
    """Half circle area on a side = (pi/8) * side^2; return the coefficient of pi/8."""
    return side * side


def shaded_numeric(a, b, n=2400):
    """Grid count of the shaded area. Legs: a on the y axis (0..a), b on the x axis (0..b), y up.
    Leg-a half circle bulges to x < 0, leg-b half circle bulges to y < 0, big one toward C."""
    c = math.hypot(a, b)
    big_c = (b / 2, a / 2)  # midpoint of the hypotenuse
    lo_x, hi_x = -a / 2, b
    lo_y, hi_y = -b / 2, a
    dx = (hi_x - lo_x) / n
    dy = (hi_y - lo_y) / n
    side_sign = lambda x, y: x / b + y / a - 1  # < 0 on C's side of the hypotenuse
    shaded = union = big = 0
    for i in range(n):
        x = lo_x + (i + 0.5) * dx
        for j in range(n):
            y = lo_y + (j + 0.5) * dy
            in_sa = x <= 0 and x * x + (y - a / 2) ** 2 <= (a / 2) ** 2
            in_sb = y <= 0 and (x - b / 2) ** 2 + y * y <= (b / 2) ** 2
            in_big = side_sign(x, y) <= 0 and (x - big_c[0]) ** 2 + (y - big_c[1]) ** 2 <= (c / 2) ** 2
            in_tri = x >= 0 and y >= 0 and side_sign(x, y) <= 0
            if (in_sa or in_sb) and not in_big:
                shaded += 1
            if in_big and not (in_sa or in_sb or in_tri):
                big += 1  # part of the big half disc OUTSIDE triangle + small halves (must be ~0)
            if in_sa and in_sb:
                union += 1  # small halves overlapping (must be ~0)
    cell = dx * dy
    return shaded * cell, big * cell, union * cell


def lune_areas(a, b):
    """Exact-ish lune areas: small half circle minus the big circle's cap past that leg."""
    R = math.hypot(a, b) / 2
    out = []
    for leg in (a, b):
        theta = 2 * math.asin(leg / (2 * R))  # central angle of the chord in the big circle
        cap = R * R / 2 * (theta - math.sin(theta))
        out.append(math.pi * leg * leg / 8 - cap)
    return out


# --- main question ---
a, b = 9, 12
c = pyth(a, b)
assert (a * a, b * b, c * c) == (81, 144, 225) and c == 15
tri = F(a * b, 2)
assert tri == 54

# Solution 1: half circles in eighths of pi
s9, s12, s15 = (half_circle_eighths(s) for s in (a, b, c))
assert (s9, s12, s15) == (81, 144, 225)
assert F(144, 8) == 18  # side 12: radius 6, 36 pi, half = 18 pi
assert s9 + s12 == s15
# caps = big half - triangle; shaded = small halves - caps = s15/8 pi - (s15/8 pi - 54) = 54
pi = math.pi
caps = s15 / 8 * pi - 54
shaded_sol1 = (s9 + s12) / 8 * pi - caps
assert abs(shaded_sol1 - 54) < 1e-9

# Solution 2: tri + small halves = big half + moons  =>  moons = tri
moons = float(tri) + (s9 + s12) / 8 * pi - s15 / 8 * pi
assert abs(moons - 54) < 1e-9

# Numeric (grid) check of the actual figure
num, big_outside, overlap = shaded_numeric(a, b)
print(f"grid shaded area ~ {num:.3f} (big half disc outside the outline ~ {big_outside:.4f}, small-halves overlap ~ {overlap:.4f})")
assert abs(num - 54) < 0.3 and big_outside < 0.05 and overlap < 0.05

L = lune_areas(a, b)
print(f"lunes: {L[0]:.3f} (on 9) + {L[1]:.3f} (on 12) = {sum(L):.6f}")
assert abs(sum(L) - 54) < 1e-9
assert abs(L[0] - L[1]) > 5  # the two moons are NOT the same size (trap A)

assert CHOICES[CORRECT_INDEX] == 54

# --- traps ---
traps = {
    108: a * b,                 # E: forgot the one half
    27: F(a * b, 2) / 2,        # A: one moon as half of 54 (moons are unequal; total asked)
    36: a + b + c,              # B: perimeter 9 + 12 + 15
    72: F(b * b, 2),            # D: one half times 12 times 12 (long leg twice)
}
for v, got in traps.items():
    assert got == v, (v, got)
assert set(traps) | {54} == set(CHOICES)

# --- variant: one leg 5, longest side 13 ---
va, vc = 5, 13
vb2 = vc * vc - va * va
assert (vc * vc, va * va, vb2) == (169, 25, 144)
vb = math.isqrt(vb2)
assert vb * vb == vb2 and vb == 12
assert 25 + 144 == 169
v_ans = F(va * vb, 2)
assert v_ans == 30
vnum, _, _ = shaded_numeric(va, vb, n=1600)
print(f"variant grid shaded ~ {vnum:.3f}")
assert abs(vnum - 30) < 0.3
assert abs(sum(lune_areas(va, vb)) - 30) < 1e-9

print("answer: 54 (choice C) -- all checks pass; variant: 30")

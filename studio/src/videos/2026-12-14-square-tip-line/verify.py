"""Verify 2026-12-14-square-tip-line (amc_practice_amc8_geometry_template:c1-540).

Square ABCD, side 4. E inside with ABE equilateral. Line DE meets side BC at F. What is BF?
Choices: 4-2r3, 8-4r3, 2r3-2, 4r3-4, 2r3; correct_index 3 (4r3 - 4).
Coordinates: A(0,0), B(4,0), C(4,4), D(0,4) (y up here; the screen flips it).
"""
import math
from sympy import sqrt, Rational, simplify, symbols, solve, nsimplify

r3 = sqrt(3)
CHOICES = [4 - 2 * r3, 8 - 4 * r3, 2 * r3 - 2, 4 * r3 - 4, 2 * r3]
CORRECT_INDEX = 3

# --- numeric "brute force": E = intersection of circles |EA| = |EB| = 4 inside the square ---
def numeric_bf(s):
    # bisect on E's x for |EA| = |EB|, then on y for |EA| = s (y in (0, s))
    ex = s / 2
    lo, hi = 0.0, float(s)
    for _ in range(200):
        mid = (lo + hi) / 2
        if math.hypot(ex, mid) < s:
            lo = mid
        else:
            hi = mid
    ey = lo
    assert 0 < ey < s                       # E is inside the square
    assert abs(math.hypot(ex - s, ey) - s) < 1e-9 and abs(math.hypot(ex, ey) - s) < 1e-9
    # line through D(0, s) and E(ex, ey), evaluated at x = s
    fy = s + (ey - s) / ex * s
    assert 0 < fy < s                       # F really is on side BC
    return ex, ey, fy

ex, ey, fy = numeric_bf(4)
vals = [float(c) for c in CHOICES]
best = min(range(5), key=lambda i: abs(vals[i] - fy))
assert best == CORRECT_INDEX and abs(vals[best] - fy) < 1e-9, (fy, vals)
print("numeric BF =", fy, "-> choice", "ABCDE"[best])

# --- exact Solution 1: height, drop, double the drop -------------------------
assert 4**2 - 2**2 == 16 - 4 == 12
h = sqrt(12)
assert simplify(h - 2 * r3) == 0                          # root 12 = root 4 * root 3 = 2 root 3
assert abs(float(h) - ey) < 1e-9
drop_E = 4 - h                                            # E sits 4 - 2r3 below D
assert simplify(drop_E - (4 - 2 * r3)) == 0
assert 4 == 2 * 2                                         # D to F is twice D to E across
drop_F = 2 * drop_E
assert simplify(drop_F - (8 - 4 * r3)) == 0               # = CF
BF = 4 - drop_F
assert simplify(BF - CHOICES[CORRECT_INDEX]) == 0
assert simplify(BF - (4 - 8 + 4 * r3)) == 0               # "four, minus eight minus four root three"
# sanity check line: 4r3 = root 48, a bit less than 7; minus 4 -> a bit less than 3
assert simplify((4 * r3) ** 2 - 48) == 0 and 6**2 < 48 < 7**2
assert 2.5 < float(BF) < 3 and float(BF) < 4
print("Solution 1: h = 2r3, drop to E = 4-2r3, drop to F = 8-4r3, BF =", BF, "=", float(BF))

# --- exact Solution 2: area split of trapezoid ABFD at E ----------------------
x = symbols("x")
trap = (4 + x) / 2 * 4
assert simplify(trap - (8 + 2 * x)) == 0
area_ADE = Rational(1, 2) * 4 * 2          # base AD = 4, E is 2 across from AD
area_ABE = Rational(1, 2) * 4 * (2 * r3)   # base AB = 4, height 2r3
area_BFE = Rational(1, 2) * x * 2          # base BF = x, E is 2 across from BC
assert area_ADE == 4 and simplify(area_ABE - 4 * r3) == 0 and simplify(area_BFE - x) == 0
sol = solve(8 + 2 * x - (4 + 4 * r3 + x), x)
assert len(sol) == 1 and simplify(sol[0] - (4 * r3 - 4)) == 0
# E really lies on DF (so the 3 triangles tile the trapezoid): shoelace check numerically
def shoelace(pts):
    return abs(sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1]
                   for i in range(len(pts)))) / 2
A, B, D = (0, 0), (4, 0), (0, 4)
E, F = (ex, ey), (4, fy)
assert abs(shoelace([A, B, F, D]) - (shoelace([A, D, E]) + shoelace([A, B, E]) + shoelace([B, F, E]))) < 1e-9
assert abs(shoelace([D, E, F])) < 1e-9     # D, E, F collinear
print("Solution 2: 8 + 2x = 4 + 4r3 + x  ->  x =", sol[0])

# --- traps (as spoken) ---------------------------------------------------------
assert simplify(CHOICES[1] - drop_F) == 0          # B: the drop = CF (Marco)
assert abs(float(4 - BF) - float(CHOICES[1])) < 1e-12
assert simplify(CHOICES[0] - drop_E) == 0          # A: how far E sits below D
assert simplify(CHOICES[4] - h) == 0               # E: E's height (= BF if the line ran flat from E)
# C: "from E's height, take away the two steps across instead of the drop"
assert simplify(CHOICES[2] - (h - 2)) == 0
assert simplify(drop_E - 2) != 0                   # "the drop isn't two"
# correct path for contrast: E's height minus the drop from E to F
assert simplify(h - drop_E - BF) == 0
print("traps: A = drop to E, B = CF, C = h - 2, E = h")

# --- variant: side 6, find CF ----------------------------------------------------
_, ey6, fy6 = numeric_bf(6)
assert 6**2 - 3**2 == 27
h6 = sqrt(27)
assert simplify(h6 - 3 * r3) == 0 and abs(float(h6) - ey6) < 1e-9
drop6 = 6 - h6
assert simplify(drop6 - (6 - 3 * r3)) == 0
CF6 = 2 * drop6
assert simplify(CF6 - (12 - 6 * r3)) == 0
assert abs(float(CF6) - (6 - fy6)) < 1e-9
print("variant: side 6, CF =", CF6, "=", float(CF6))

# --- off-scale figure check (pre-pause) ------------------------------------------
# Drawn: E at height 3.65 (of side 4), at x = 2.  F then lands at 4 + 2*(3.65 - 4) = 3.3.
DRAWN_H = 3.65
drawn_F = 4 + 2 * (DRAWN_H - 4)
drawn_CF = 4 - drawn_F
def nearest(v):
    return min(range(5), key=lambda i: abs(vals[i] - v))
for name, v in [("BF", drawn_F), ("CF", drawn_CF), ("E height", DRAWN_H), ("E below D", 4 - DRAWN_H)]:
    n = nearest(v)
    print(f"drawn {name} = {v:.2f} reads nearest choice {'ABCDE'[n]} ({vals[n]:.3f})")
    assert n != CORRECT_INDEX, name
# the drawn triangle still looks equilateral (base angles near 60)
base_angle = math.degrees(math.atan2(DRAWN_H, 2))
assert 58 < base_angle < 63, base_angle
print("drawn base angle", round(base_angle, 1), "deg; true F height", round(fy, 3))
print("ALL CHECKS PASS")

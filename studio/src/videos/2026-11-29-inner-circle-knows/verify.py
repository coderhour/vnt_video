"""verify.py for 2026-11-29-inner-circle-knows (amc_practice_amc8_geometry_template:c1-817).
Right triangle, legs add to 23, inradius 3. Diameter of the circumcircle? Choices 14, 17, 20, 26, 29; correct_index 1."""
from math import hypot, isclose, sqrt

CHOICES = [14, 17, 20, 26, 29]
CORRECT_INDEX = 1

def inradius(a, b):
    c = hypot(a, b)
    return (a * b / 2) / ((a + b + c) / 2)  # area / semi-perimeter

def solve(total, r, steps=2_000_000):
    """Brute force: sweep leg a over (0, total), b = total - a; collect hypotenuses where the inradius hits r."""
    found = []
    prev = None
    for i in range(1, steps):
        a = total * i / steps
        f = inradius(a, total - a) - r
        if prev is not None and (prev[1] <= 0 < f or prev[1] >= 0 > f or f == 0):
            found.append((round(a, 4), round(total - a, 4), round(hypot(a, total - a), 4)))
        prev = (a, f)
    return found

# --- main question -------------------------------------------------------
sols = solve(23, 3)
print("legs/hyp with legs sum 23, r = 3:", sols)
assert sols and all(isclose(h, 17, abs_tol=1e-3) for _, _, h in sols)
assert {round(x) for s in sols for x in s[:2]} == {8, 15}
# circumcircle of a right triangle: hypotenuse is a diameter (circumcenter = hypotenuse midpoint)
A, B, C = (0, 8), (15, 0), (0, 0)
M = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
dists = [hypot(P[0] - M[0], P[1] - M[1]) for P in (A, B, C)]
assert all(isclose(d, 8.5) for d in dists)
diameter = 2 * dists[0]
assert diameter == 17 == CHOICES[CORRECT_INDEX]
# 8-15-17 checks spoken: 8 + 15 = 23, 8 + 15 - 17 = 6 = two radii of 3
assert 8 + 15 == 23 and 8**2 + 15**2 == 17**2 and 8 + 15 - 17 == 6 == 2 * 3
assert inradius(8, 15) == 3

# --- solution 1 (tangent pieces) -----------------------------------------
# corner square 3 by 3; top corner pieces x, right corner pieces y; long side = x + y; legs = (3+x)+(3+y)
x, y = 8 - 3, 15 - 3
assert x + y == 17 and (3 + x) + (3 + y) == 23 and 23 - 6 == 17
# inscribed angle 90 = half of 180
assert 90 * 2 == 180

# --- solution 2 (big square + slices, test the choices) ------------------
assert 23 * 23 == 529
# triangle area = 1/2 * 3 * perimeter; four triangles = 4 * 3/2 * perimeter = 6 * perimeter
assert 4 * 3 / 2 == 6
def lhs(c): return c * c + 6 * (23 + c)
assert 17 * 17 == 289 and 23 + 17 == 40 and 6 * 40 == 240 and 289 + 240 == 529 and lhs(17) == 529
assert 20 * 20 == 400 and 23 + 20 == 43 and lhs(20) == 658 > 529      # "way over"
assert lhs(14) == 418 < 529                                             # "comes up short"
assert all(lhs(c) < lhs(c + 1) for c in range(0, 40))                    # grows with c: only one fit
assert 60 == 8 * 15 / 2 and 60 == 0.5 * 3 * 40                          # slices agree on the real triangle

# --- traps (as spoken) -----------------------------------------------------
assert 23 - 3 == 20    # C: bank note, subtract one radius
assert 23 + 6 == 29    # E: bank note, add both radii
assert 23 + 3 == 26    # D: "what you'd get if you added one radius"
assert 23 - 9 == 14    # A: "what you'd get if you took away a radius for all three sides"
# long side < legs together (triangle inequality) -> 26 and 29 impossible
for c in (26, 29):
    assert c > 23
# every valid configuration has c < 23 (and > 23/sqrt2)
assert all(23 / sqrt(2) - 1e-9 <= hypot(a, 23 - a) < 23 for a in [i / 100 for i in range(1, 2300)])
print("traps ok")

# --- variant: legs add to 47, r = 5 -> 37 (12-35-37) ----------------------
vs = solve(47, 5)
print("variant:", vs)
assert vs and all(isclose(h, 37, abs_tol=1e-3) for _, _, h in vs)
assert {round(v) for s in vs for v in s[:2]} == {12, 35}
assert 2 * 5 == 10 and 47 - 10 == 37 and 12 + 35 - 37 == 10 and 12**2 + 35**2 == 37**2
assert 37 not in CHOICES

# --- figure: drawn OFF-scale (pre-pause) ----------------------------------
# px, y down. C = right-angle corner bottom-left, A top, B right. Legs CA = 150 (vertical), CB = 600 (horizontal).
Cx, Cy, LA, LB = 200, 620, 150, 600
c_px = hypot(LA, LB)
r_px = (LA + LB - c_px) / 2
R_px = c_px / 2
print(f"figure: hyp {c_px:.1f}px, r {r_px:.1f}px, incenter ({Cx + r_px:.1f},{Cy - r_px:.1f}), "
      f"circumcenter ({Cx + LB/2:.1f},{Cy - LA/2:.1f}) R {R_px:.1f}px, circle y {Cy - LA/2 - R_px:.1f}..{Cy - LA/2 + R_px:.1f}")
def nearest(v): return min(CHOICES, key=lambda ch: abs(ch - v))
est_r = 3 * (2 * R_px) / r_px            # ruler: labelled radius 3
est_sum = 23 * (2 * R_px) / (LA + LB)    # ruler: labelled legs total 23
est_d = 6 * (2 * R_px) / (2 * r_px)      # ruler: inner diameter 6
for name, v in [("r=3 ruler", est_r), ("legs-23 ruler", est_sum), ("inner-diameter ruler", est_d)]:
    print(f"  {name}: estimate {v:.2f} -> nearest {nearest(v)}")
    assert nearest(v) != 17
# true shape would mislead toward 17 (that's why we go off-scale)
assert nearest(23 * 17 / 23) == 17
print("ALL OK: answer 17 (choice B), variant 37")

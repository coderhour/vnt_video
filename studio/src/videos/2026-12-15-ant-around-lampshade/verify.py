"""Checks for 2026-12-15-ant-around-lampshade
(amc_practice_amc10_mock_test_template:c2-121).

Lampshade = frustum, bottom radius 2, top radius 1, slant height 2.
Shortest closed walk on the curved side that goes once around, from a point on
the bottom circle back to itself. Answer 4*sqrt(3) + 2*pi/3 (choice C).
"""
import math
import numpy as np
from scipy.optimize import minimize

pi, sqrt = math.pi, math.sqrt
CHOICES = [4 * sqrt(3), 8, 4 * sqrt(3) + 2 * pi / 3, 4 + 2 * pi, 4 * pi]
CORRECT_INDEX = 2


# ---------- 1. brute force on the real 3D surface (no unrolling) ----------
def shortest_loop_3d(R, r, slant, N=720):
    """Polyline with N steps in the angle theta (0..2pi); each vertex sits on the
    surface at slant position s in [0, slant] (s = 0 bottom circle). Start and end
    are the same bottom point. Minimise the total 3D length."""
    drop = R - r
    h = sqrt(slant ** 2 - drop ** 2)
    th = np.linspace(0, 2 * pi, N + 1)

    def pts(s_inner):
        s = np.concatenate([[0.0], s_inner, [0.0]])
        rho = R - drop * s / slant
        z = h * s / slant
        return np.stack([rho * np.cos(th), rho * np.sin(th), z], axis=1), s

    def length(s_inner):
        p, _ = pts(s_inner)
        return np.linalg.norm(np.diff(p, axis=0), axis=1).sum()

    x0 = np.full(N - 1, slant / 2)
    res = minimize(length, x0, method="L-BFGS-B",
                   bounds=[(0, slant)] * (N - 1), options={"maxiter": 20000, "maxfun": 10 ** 7})
    _, s = pts(res.x)
    return res.fun, s, th


L3d, s, th = shortest_loop_3d(2, 1, 2)
exact = 4 * sqrt(3) + 2 * pi / 3
print("3D brute force:", L3d, " exact:", exact)
# chords of a polyline cut very slightly inside the curved surface -> a hair below
assert abs(L3d - exact) < 2e-3
# the best walk rides ON the top rim for 1/3 of the way around (120 deg of the real shade)
on_rim = th[s > 2 - 1e-3]
span = math.degrees(on_rim.max() - on_rim.min())
print("rides the top rim from", math.degrees(on_rim.min()), "to", math.degrees(on_rim.max()), "deg")
# (the polyline leaves the rim gently, so a 1e-3 tolerance widens the span a few degrees)
assert abs(span - 120) < 8 and abs(math.degrees(on_rim.min() + on_rim.max()) / 2 - 180) < 1

# ---------- 2. the unrolled picture ----------
# full cone: radii 2 and 1 shrink in step with slant, top circle sits halfway -> slant 4
Lfull = 2 * 2 / (2 - 1)
assert Lfull == 4 and Lfull - 2 == 2            # outer radius 4, inner radius 2
sector = 2 * pi * 2 / Lfull                      # bottom circle 4*pi becomes an arc of radius 4
assert abs(sector - pi) < 1e-12                  # half a ring
assert abs(2 * pi * 2 / 2 - 2 * pi * 1) < 1e-12  # inner arc 2*pi = top circle length (radius 1)
P, Q = np.array([4.0, 0]), np.array([-4.0, 0])   # the start appears at both ends
# straight segment P->Q goes through the apex (distance 0 < 2): through the hole
assert np.linalg.norm(P - Q) == 8
# tangent from P to the radius-2 circle
tan_len = sqrt(4 ** 2 - 2 ** 2)
assert abs(tan_len - 2 * sqrt(3)) < 1e-12
ang = math.degrees(math.acos(2 / 4))
assert abs(ang - 60) < 1e-9                       # tangent point T1 at 60 deg, T2 at 120 deg
T1 = np.array([2 * math.cos(pi / 3), 2 * math.sin(pi / 3)])   # (1, sqrt3)
assert abs(np.dot(T1 - P, T1)) < 1e-12           # radius perpendicular to tangent
assert abs(np.linalg.norm(T1 - P) - 2 * sqrt(3)) < 1e-12
arc = 2 * (pi / 3)                                # 60 deg of a radius-2 circle = 1/6 of 4*pi
assert abs(arc - 2 * pi / 3) < 1e-12
assert abs(2 * tan_len + arc - exact) < 1e-12
# 30-60-90 triangle O, T1, P: hypotenuse 4, short leg 2, long leg 2*sqrt3
assert abs(2 ** 2 + (2 * sqrt(3)) ** 2 - 4 ** 2) < 1e-12

# ---------- 3. choices ----------
best = min(range(5), key=lambda i: abs(CHOICES[i] - exact))
assert best == CORRECT_INDEX and abs(CHOICES[best] - exact) < 1e-12
print("choices:", [round(c, 3) for c in CHOICES])
# A: 4 sqrt3 = the two tangents only (arc left out) -> not even a closed walk
assert abs(CHOICES[0] - 2 * tan_len) < 1e-12
# B: 8 = straight line through the hole
# D: up 2, once around the top circle (2*pi*1), down 2 -> a real walk
assert abs(CHOICES[3] - (2 + 2 * pi * 1 + 2)) < 1e-12
# E: once around the bottom circle -> a real walk
assert abs(CHOICES[4] - 2 * pi * 2) < 1e-12
# order: A < B < C < D < E
assert CHOICES == sorted(CHOICES)

# ---------- 4. Solution 2: squeeze the choices ----------
# any walk unrolls to a path between P and Q, so it is at least 8; exactly 8 only for the
# straight line, which is blocked -> answer > 8: A (6.93) and B (8) are out.
assert CHOICES[0] < 8 and CHOICES[1] == 8
# D and E are real walks; E is longer than D -> out.
assert CHOICES[4] > CHOICES[3]
# D's path has a sharp corner where it meets the top rim (radial line meets arc at 90 deg):
# cut that corner and it gets shorter, so D is not the shortest. Show one concrete shortcut:
# from P go straight to the rim point at angle a, then the rim, then mirror. a = 0 is D.
def corner_cut(a):
    T = np.array([2 * math.cos(a), 2 * math.sin(a)])
    seg = np.linalg.norm(T - P)
    # segment P->T must stay outside the hole: true when a <= 60 deg (tangent point)
    return 2 * seg + 2 * (pi - 2 * a)
assert abs(corner_cut(0) - CHOICES[3]) < 1e-12
assert corner_cut(math.radians(30)) < CHOICES[3]
vals = [corner_cut(math.radians(d)) for d in range(0, 61)]
assert all(vals[i] > vals[i + 1] for i in range(60))      # keeps shrinking up to 60 deg
assert abs(vals[60] - exact) < 1e-12                       # the tangent point is the best
# so the answer is in (8, 4+2pi): only C = 9.02 is left
cands = [c for c in CHOICES if 8 < c < CHOICES[3]]
assert len(cands) == 1 and cands[0] == CHOICES[2]
print("C approx", round(exact, 3), " D approx", round(CHOICES[3], 3))

# the 60-degree arc is a sixth of the HOLE's circle (radius 2, 4*pi around), not of the outer arc
assert abs(2 * pi * 2 - 4 * pi) < 1e-12 and abs((60 / 360) * 4 * pi - 2 * pi / 3) < 1e-12

# ---------- 5. variant: same radii 2 and 1, slant 4 ----------
Lv = 2 * 4                          # full cone slant 8, top circle at 4
assert Lv == 8
sector_v = 2 * pi * 2 / Lv
assert abs(sector_v - pi / 2) < 1e-12           # a quarter ring, radii 8 and 4
chord = sqrt(8 ** 2 + 8 ** 2)                   # right angle at the tip
assert abs(chord - 8 * sqrt(2)) < 1e-12
closest = 8 * math.cos(pi / 4)                  # midpoint of the chord: half the diagonal of an 8x8 square
assert abs(closest - 4 * sqrt(2)) < 1e-12 and closest > 4    # about 5.66 > 4: misses the hole
assert abs(closest - chord / 2) < 1e-12                 # tip, middle, end = a half-square: legs are half of 8*sqrt2
Lv3d, sv, _ = shortest_loop_3d(2, 1, 4)
print("variant 3D:", Lv3d, " exact 8*sqrt2:", 8 * sqrt(2), " max s:", sv.max())
assert abs(Lv3d - 8 * sqrt(2)) < 2e-3 and sv.max() < 4 - 0.5   # never reaches the top rim
# compare with the other walks of the variant
assert 8 * sqrt(2) < 4 * pi < 4 + 2 * pi + 4
# boundary: the straight line just touches the rim at slant 3 (radius ratio 1/2, 120 deg sector)
assert abs(6 * math.cos(pi / 3) - 3) < 1e-12
print("all checks pass")

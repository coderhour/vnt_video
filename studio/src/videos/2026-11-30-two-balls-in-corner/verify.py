"""Verify 2026-11-30-two-balls-in-corner (amc_practice_amc10_geometry_template:c5-071).

Tetrahedron OABC, OA=OB=OC=6, right angles at O. Inside ball touches all four faces,
outside ball touches face ABC (the triangle itself) and the three planes through O.
Distance between centers? Bank: choice C = 6.
"""
import itertools, math
import sympy as sp

s3 = sp.sqrt(3)

# ---------- 1. Brute force: every ball tangent to all four planes ----------
# Planes: x=0, y=0, z=0, x+y+z=6. A ball of radius r>0 with center P is tangent to all
# four planes iff |x|=|y|=|z|=r and |x+y+z-6|/sqrt3 = r. Enumerate every sign pattern.
def tangent_balls(a=6):
    out = []
    for sx, sy, sz, sw in itertools.product([1, -1], repeat=4):
        r = sp.symbols('r', positive=True)
        x, y, z = sx * r, sy * r, sz * r
        # signed distance to x+y+z=a has sign sw
        sol = sp.solve(sp.Eq((a - (x + y + z)) / s3, sw * r), r)
        for rv in sol:
            rv = sp.nsimplify(sp.simplify(rv))
            if rv.is_positive:
                c = (sx * rv, sy * rv, sz * rv)
                out.append((sp.simplify(rv), c, sw))
    return out

def inside_tetra(c, a=6):
    return all(v > 0 for v in c) and sum(c) < a

def touch_point_on_ABC(rv, c, a=6):
    # foot of perpendicular from c to plane x+y+z=a
    t = (a - sum(c)) / 3
    return tuple(sp.simplify(v + t) for v in c)

balls = tangent_balls()
inside = [(r, c) for r, c, _ in balls if inside_tetra([float(v) for v in c])]
assert len(inside) == 1
r_in, c_in = inside[0]
assert sp.simplify(r_in - (3 - s3)) == 0

# outside ball must touch the FACE ABC: foot of perpendicular inside the triangle
outside = []
for r, c, _ in balls:
    fc = [float(v) for v in c]
    if inside_tetra(fc):
        continue
    foot = [float(v) for v in touch_point_on_ABC(r, c)]
    if all(v >= -1e-12 for v in foot):  # on plane, all coords >= 0 -> inside triangle ABC
        outside.append((r, c))
assert len(outside) == 1, outside  # the outside ball is unique -> question is unambiguous
R_out, c_out = outside[0]
assert sp.simplify(R_out - (3 + s3)) == 0
assert all(sp.simplify(v - R_out) == 0 for v in c_out)  # center (R,R,R)
foot = touch_point_on_ABC(R_out, c_out)
assert all(sp.simplify(v - 2) == 0 for v in foot)  # touches ABC at its centroid (2,2,2)

D = sp.sqrt(sum((p - q) ** 2 for p, q in zip(c_in, c_out)))
D = sp.simplify(D)
assert D == 6
choices = [2 * s3, 3 * sp.sqrt(2), 6, 4 * s3, 6 * s3]
assert [sp.simplify(ch - D) == 0 for ch in choices].index(True) == 2  # correct_index 2

# ---------- 2. Solution 1: diagonal + height ----------
# cube diagonal: corner-ball center is r*sqrt3 from O (Pythagoras twice)
r = sp.symbols('r', positive=True)
assert sp.sqrt(sp.sqrt(2 * r**2) ** 2 + r**2) == s3 * r
V = sp.Rational(1, 3) * 18 * 6
assert V == 36 and sp.Rational(1, 6) * 6**3 == 36
side_ABC = sp.sqrt(6**2 + 6**2)
assert side_ABC == 6 * sp.sqrt(2)
area_ABC = s3 / 4 * side_ABC**2
assert sp.simplify(area_ABC - 18 * s3) == 0 and side_ABC**2 == 72
h = sp.simplify(3 * V / area_ABC)
assert sp.simplify(h - 2 * s3) == 0
# centroid G=(2,2,2) is 2*sqrt3 from O, and OG is perpendicular to AB, BC (dot products 0)
assert sp.sqrt(12) == 2 * s3
G = (2, 2, 2); A = (6, 0, 0); B = (0, 6, 0); C = (0, 0, 6)
for P, Q in [(A, B), (B, C), (C, A)]:
    assert sum(g * (p - q) for g, p, q in zip(G, P, Q)) == 0
# inside: sqrt3 r + r = h
r1 = sp.solve(sp.Eq(s3 * r + r, h), r)[0]
assert sp.simplify(r1 - 2 * s3 / (s3 + 1)) == 0
assert sp.simplify(2 * s3 * (s3 - 1) / ((s3 + 1) * (s3 - 1)) - (3 - s3)) == 0
assert sp.expand((s3 + 1) * (s3 - 1)) == 2 and sp.expand(2 * s3 * (s3 - 1)) == 6 - 2 * s3
assert sp.simplify(r1 - (3 - s3)) == 0
# outside: sqrt3 R - R = h
R = sp.symbols('R', positive=True)
R1 = sp.solve(sp.Eq(s3 * R - R, h), R)[0]
assert sp.simplify(R1 - (3 + s3)) == 0
assert sp.expand(2 * s3 * (s3 + 1)) == 6 + 2 * s3
assert sp.simplify(R1 - r1 - 2 * s3) == 0
assert sp.simplify(s3 * (R1 - r1)) == 6
# both distances from O
assert sp.simplify(s3 * r1 - (3 * s3 - 3)) == 0 and sp.simplify(s3 * R1 - (3 * s3 + 3)) == 0

# ---------- 3. Solution 2: volume split ----------
S_total = 3 * 18 + 18 * s3
r2 = sp.simplify(3 * V / S_total)
assert sp.simplify(r2 - 6 / (3 + s3)) == 0 and sp.simplify(108 / S_total - 6 / (3 + s3)) == 0
# outside center E: [EOAB]+[EOBC]+[EOCA] = [OABC] + [EABC]
R2 = sp.simplify(3 * V / (3 * 18 - 18 * s3))
assert sp.simplify(R2 - 6 / (3 - s3)) == 0
# check the pyramid identity numerically with the real center
E = [float(v) for v in c_out]
def tet_vol(p, q, s, t):
    import numpy as np
    return abs(np.linalg.det(np.array([np.subtract(q, p), np.subtract(s, p), np.subtract(t, p)]))) / 6
O = (0, 0, 0)
lhs = tet_vol(E, O, A, B) + tet_vol(E, O, B, C) + tet_vol(E, O, C, A)
rhs = tet_vol(O, A, B, C) + tet_vol(E, A, B, C)
assert abs(lhs - rhs) < 1e-9
# R - r without rationalizing
assert (3 + s3) * (3 - s3) == 6 or sp.expand((3 + s3) * (3 - s3)) == 6
assert sp.simplify(6 / (3 - s3) - 6 / (3 + s3) - 6 * 2 * s3 / 6) == 0
assert sp.simplify(s3 * 2 * s3) == 6
# fun fact: for any edge a the distance equals a
a = sp.symbols('a', positive=True)
ha = a / s3
assert sp.simplify(s3 * (ha / (s3 - 1) - ha / (s3 + 1)) - a) == 0
for aa in [1, 4, 6, 10]:
    bl = tangent_balls(aa)
    rin = [r for r, c, _ in bl if inside_tetra([float(v) for v in c], aa)][0]
    rout = [r for r, c, _ in bl if not inside_tetra([float(v) for v in c], aa)
            and all(float(v) >= -1e-12 for v in touch_point_on_ABC(r, c, aa))][0]
    assert sp.simplify(s3 * (rout - rin) - aa) == 0

# ---------- 4. Traps ----------
assert sp.simplify((R1 - r1) - choices[0]) == 0               # A: R - r, forgot the sqrt3
assert sp.simplify(s3 * r1 + s3 * R1 - choices[4]) == 0        # E: added the two distances from O
assert sp.simplify(sp.sqrt(3**2 + 3**2) - choices[1]) == 0    # B: O to midpoint (3,3,0) of AB
assert sp.simplify(2 * h - choices[3]) == 0                   # D: twice the height
# R + r = 6 is NOT a coincidence: both balls touch face ABC at G from opposite sides, so they
# touch each other there and the centre distance really is r + R (sol1-answer line 3 says so).
assert all(sp.simplify(v - 2) == 0 for v in touch_point_on_ABC(r_in, c_in))  # small ball also touches at G
assert sp.simplify(R1 + r1 - 6) == 0 and sp.simplify(R1 + r1 - D) == 0
# D: twice h = |O O'| where O' = mirror of O across plane ABC = 2G = (4,4,4)
assert sp.sqrt(3 * 4**2) == 2 * h
for ch in choices:
    print(ch, float(ch))

# ---------- 5. Variant (flat version) ----------
# Right triangle OAB, OA=OB=6, right angle at O. Inside circle touches all 3 sides; outside circle
# touches segment AB and both leg lines. Distance between centers?
s2 = sp.sqrt(2)
circles = []
for sx, sy, sw in itertools.product([1, -1], repeat=3):
    rr = sp.symbols('rr', positive=True)
    sol = sp.solve(sp.Eq((6 - sx * rr - sy * rr) / s2, sw * rr), rr)
    for rv in sol:
        if rv.is_positive:
            circles.append((sp.simplify(rv), (sx * rv, sy * rv)))
cin = [(r_, c) for r_, c in circles if float(c[0]) > 0 and float(c[1]) > 0 and float(sum(c)) < 6]
assert len(cin) == 1
cout = []
for r_, c in circles:
    if (r_, c) in cin:
        continue
    t = (6 - sum(c)) / 2
    f = [float(v + t) for v in c]
    if all(v >= -1e-12 for v in f):
        cout.append((r_, c))
assert len(cout) == 1
vr, vc = cin[0]; VR, VC = cout[0]
assert sp.simplify(vr - (6 - 3 * s2)) == 0 and sp.simplify(VR - (6 + 3 * s2)) == 0
# method: center r*sqrt2 from O, height to AB = 6/sqrt2 = 3 sqrt2
hv = sp.simplify(sp.Rational(1, 2) * 6 * 6 * 2 / (6 * s2))
assert sp.simplify(hv - 3 * s2) == 0
assert sp.simplify(sp.solve(sp.Eq(s2 * r + r, hv), r)[0] - (6 - 3 * s2)) == 0
assert sp.simplify(sp.solve(sp.Eq(s2 * R - R, hv), R)[0] - (6 + 3 * s2)) == 0
DV = sp.simplify(sp.sqrt(sum((p - q) ** 2 for p, q in zip(vc, VC))))
assert DV == 12 and sp.simplify(s2 * 6 * s2) == 12
# numeric sanity: inside circle radius = (6+6-6sqrt2)/2, outside = semiperimeter
assert sp.simplify(vr - (12 - 6 * s2) / 2) == 0 and sp.simplify(VR - (12 + 6 * s2) / 2) == 0
print("main:", r_in, R_out, D, " variant:", vr, VR, DV)
print("all checks passed")

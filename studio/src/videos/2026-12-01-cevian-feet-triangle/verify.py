"""Verification for 2026-12-01-cevian-feet-triangle (amc_practice_amc10_geometry_template:c1-251)."""
from fractions import Fraction as F
import random

def area(p, q, r):
    return abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1])) / 2

def meet(p1, p2, p3, p4):
    """Intersection of line p1p2 with line p3p4 (exact fractions)."""
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    d = (x1-x2)*(y3-y4) - (y1-y2)*(x3-x4)
    t = ((x1-x3)*(y3-y4) - (y1-y3)*(x3-x4)) / d
    return (x1 + t*(x2-x1), y1 + t*(y2-y1))

def solve(A, B, C, pab, pbc, pca, total):
    """Place P with [PAB]:[PBC]:[PCA] = pab:pbc:pca, build D, E, F, return everything scaled to `total`."""
    s = pab + pbc + pca
    # barycentric weights: weight of A = [PBC], of B = [PCA], of C = [PAB]
    P = tuple((pbc*A[i] + pca*B[i] + pab*C[i]) / s for i in range(2))
    k = F(total) / area(A, B, C)
    # check the area ratios really hold
    assert area(P, A, B) * k == F(total*pab, s)
    assert area(P, B, C) * k == F(total*pbc, s)
    assert area(P, C, A) * k == F(total*pca, s)
    D = meet(A, P, B, C); E = meet(B, P, C, A); Fp = meet(C, P, A, B)
    return dict(P=P, D=D, E=E, F=Fp, k=k,
                DEF=area(D, E, Fp)*k,
                cA=area(A, Fp, E)*k, cB=area(B, D, Fp)*k, cC=area(C, E, D)*k)

def ratio(X, Y, Z):
    """XY / XZ along a segment (Y on XZ)."""
    i = 0 if X[0] != Z[0] else 1
    return (Y[i]-X[i]) / (Z[i]-X[i])

# ---------- main question: 2:3:4, area 70 ----------
A, B, C = (F(90), F(30)), (F(30), F(230)), (F(270), F(230))   # the bank figure's corners
r = solve(A, B, C, 2, 3, 4, 70)
assert r["DEF"] == 16
assert (r["cA"], r["cB"], r["cC"]) == (16, 10, 28)
# side ratios
assert ratio(B, r["D"], C) == F(1, 3)          # BD:DC = 1:2
assert ratio(C, r["E"], A) == F(3, 5)          # CE:EA = 3:2
assert ratio(A, r["F"], B) == F(4, 7)          # AF:FB = 4:3
# Solution 1 steps: ABE = 2/5 of 70 = 28, AFE = 4/7 of 28 = 16
assert 70 * F(2, 5) == 28 and 28 * F(4, 7) == 16
assert 70 * F(3, 7) * F(1, 3) == 10 and 70 * F(2, 3) * F(3, 5) == 28
assert 16 + 10 + 28 == 54 and 70 - 54 == 16
# lemma pieces: ABD:ACD = BD:DC and PBD:PCD = BD:DC, leftovers PAB:PCA = 2:4
k = r["k"]; P, D = r["P"], r["D"]
assert area(A, B, D) / area(A, C, D) == F(1, 2) == area(P, B, D) / area(P, C, D)
assert (area(A, B, D) - area(P, B, D)) * k == F(140, 9)   # = [PAB]
# Solution 2: common denominator 210
assert F(4, 7)*F(2, 5) == F(48, 210) and F(3, 7)*F(2, 6) == F(30, 210) and F(4, 6)*F(3, 5) == F(84, 210)
assert 48 + 30 + 84 == 162 and 210 - 162 == 48 == 2*2*3*4 and 5*6*7 == 210
assert F(48, 210) * 70 == 16

def formula(x, y, z):
    return F(2*x*y*z, (x+y)*(y+z)*(z+x))

assert formula(1, 1, 1) == F(1, 4)
# the pattern holds for random inside points / random triangles
rnd = random.Random(1)
for _ in range(300):
    x, y, z = (rnd.randint(1, 30) for _ in range(3))
    pts = [(F(rnd.randint(-50, 50)), F(rnd.randint(-50, 50))) for _ in range(3)]
    if area(*pts) == 0:
        continue
    rr = solve(*pts, x, y, z, 1)
    assert rr["DEF"] == formula(x, y, z) == formula(y, z, x)   # ...and symmetric

# ---------- traps ----------
def from_ratios(bd, ce, af, total=70):   # fractions BD/BC, CE/CA, AF/AB
    cA = af*(1-ce); cB = (1-af)*bd; cC = (1-bd)*ce
    return [total*c for c in (cA, cB, cC)], total*(1-cA-cB-cC)
corners, ans = from_ratios(F(1, 3), F(3, 5), F(4, 7))
assert corners == [16, 10, 28] and ans == 16
# 20 (choice E): BD:DC flipped to 2:1 -> corners 16, 20, 14 (sum 50)
corners, ans = from_ratios(F(2, 3), F(3, 5), F(4, 7))
assert corners == [16, 20, 14] and ans == 20
# 18 (choice D): near 70/4 = 17.5, the centroid (midpoint triangle) answer
assert 70 * formula(1, 1, 1) == F(35, 2)
# 14, 15 (choices A, B): corners would need to total 56 / 55
assert 70 - 56 == 14 and 70 - 55 == 15
choices = [14, 15, 16, 18, 20]
assert choices.index(16) == 2   # correct_index 2 -> choice C

# ---------- variant: 1:2:3, area 60 ----------
v = solve(A, B, C, 1, 2, 3, 60)
assert v["DEF"] == 12
assert (v["cA"], v["cB"], v["cC"]) == (12, 6, 30) and 12 + 6 + 30 == 48
assert ratio(B, v["D"], C) == F(1, 4)    # BD:DC = 1:3
assert ratio(C, v["E"], A) == F(2, 3)    # CE:EA = 2:1
assert ratio(A, v["F"], B) == F(3, 5)    # AF:FB = 3:2
assert formula(1, 2, 3) == F(12, 60) == F(1, 5) and 60 * F(1, 5) == 12

# ---------- figure (screen coords = 120 + 3x, 60 + 3y) ----------
S = lambda p: (120 + 3*p[0], 60 + 3*p[1])
fig = {n: S(p) for n, p in dict(A=A, B=B, C=C, P=r["P"], D=r["D"], E=r["E"], F=r["F"]).items()}
for n, p in fig.items():
    print(n, tuple(round(float(c), 1) for c in p))
    assert p[1] < 860
# DEF has no right angle / no side parallel to a side of ABC (nothing misleading)
import math
def ang(p, q, s):
    v1 = (float(q[0]-p[0]), float(q[1]-p[1])); v2 = (float(s[0]-p[0]), float(s[1]-p[1]))
    return math.degrees(math.acos((v1[0]*v2[0]+v1[1]*v2[1]) / math.hypot(*v1) / math.hypot(*v2)))
Dd, Ee, Ff = fig["D"], fig["E"], fig["F"]
angles = [ang(Dd, Ee, Ff), ang(Ee, Ff, Dd), ang(Ff, Dd, Ee)]
print("DEF angles", [round(a, 1) for a in angles])
assert all(abs(a - 90) > 5 for a in angles)
print("all checks passed: answer 16, variant 12")

# video-only figure: B nudged to screen (150, 750) so the height from B visibly separates from cevian BE
_A, _C, _B = (390, 150), (930, 750), (150, 750)
_E = (_A[0] + 0.4*(_C[0]-_A[0]), _A[1] + 0.4*(_C[1]-_A[1]))
_d = (_C[0]-_A[0], _C[1]-_A[1]); _t = ((_B[0]-_A[0])*_d[0] + (_B[1]-_A[1])*_d[1]) / (_d[0]**2 + _d[1]**2)
_ft = (_A[0] + _t*_d[0], _A[1] + _t*_d[1])
assert math.hypot(_ft[0]-_E[0], _ft[1]-_E[1]) > 15

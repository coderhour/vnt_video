"""verify.py: 2026-12-15-tucked-circle-chain (amc_practice_amc10_mock_test_template:c2-021).
Big circle O radius 2 at origin; A (-1,0) r1, B (1,0) r1; D touches A, B, big; E (not B) touches A, D, big.
Answer: E radius 1/3 = choice index 1. Variant: F (not D) touches A, E, big -> radius 2/11.
Run: python3 verify.py
"""
from fractions import Fraction as Fr
from itertools import product
import math, cmath

CHOICES = [Fr(1, 4), Fr(1, 3), Fr(2, 5), Fr(1, 2), Fr(2, 3)]
CORRECT_INDEX = 1


def touching(c1, r1, c2, r2, inside=False, tol=1e-9):
    d = abs(c1 - c2)
    return abs(d - (abs(r1 - r2) if inside else r1 + r2)) < tol


def descartes_all(circles):
    """All circles tangent to three mutually tangent circles (curvature k, signed; centers via complex Descartes).
    circles: list of (k, center complex). Returns list of (k4, center)."""
    (k1, z1), (k2, z2), (k3, z3) = circles
    out = []
    root = math.sqrt(k1 * k2 + k2 * k3 + k3 * k1)
    for s in (1, -1):
        k4 = k1 + k2 + k3 + s * 2 * root
        w = k1 * z1 + k2 * z2 + k3 * z3
        rz = cmath.sqrt(k1 * k2 * z1 * z2 + k2 * k3 * z2 * z3 + k3 * k1 * z3 * z1)
        for t in (1, -1):
            z4 = (w + t * 2 * rz) / k4
            out.append((k4, z4))
    return out


O, R = 0j, 2.0
A, rA = -1 + 0j, 1.0
B, rB = 1 + 0j, 1.0
assert touching(A, rA, B, rB) and touching(O, R, A, rA, True) and touching(O, R, B, rB, True)

# ---- circle D: exact, by Pythagoras on O, A-center, D-center: 1 + (2-d)^2 = (1+d)^2 -> 4 = 6d
d = Fr(2, 3); h = 2 - d
assert 1 + (2 - d) ** 2 == (1 + d) ** 2 and h == Fr(4, 3)
assert 1 + (2 - d) ** 2 == 5 - 4 * d + d * d and (1 + d) ** 2 == 1 + 2 * d + d * d  # expansions as spoken
assert 6 * d == 4
Dc, rD = complex(0, float(h)), float(d)
assert touching(Dc, rD, A, rA) and touching(Dc, rD, B, rB) and touching(O, R, Dc, rD, True)

# ---- brute-force numeric search for E: grid over centers in the big disk, radius from the big circle, check A and D
best = []
N = 1200
for i, j in product(range(-N, N + 1), repeat=2):
    x, y = 2 * i / N, 2 * j / N
    z = complex(x, y)
    if abs(z) >= 2:
        continue
    s = 2 - abs(z)  # internally tangent to big
    e1 = abs(abs(z - A) - (1 + s))
    e2 = abs(abs(z - Dc) - (rD + s))
    if e1 < 4e-3 and e2 < 4e-3:
        best.append((round(s, 2), round(x, 2), round(y, 2)))
sols = sorted(set(best))
radii = sorted(set(s for s, _, _ in sols))
# clusters: radius ~0.33 (E) and ~1.0 (B)
assert any(abs(s - 1 / 3) < 0.02 for s in radii) and any(abs(s - 1) < 0.02 for s in radii), radii
assert all(abs(s - 1 / 3) < 0.02 or abs(s - 1) < 0.02 for s in radii), radii

# ---- exact solution 1 (coordinates): x = 3r-2, y = 2-2r, 3r^2-4r+1 = 0
for r in (Fr(1, 3), Fr(1)):
    x, y = 3 * r - 2, 2 - 2 * r
    assert x * x + y * y == (2 - r) ** 2
    assert (x + 1) ** 2 + y * y == (1 + r) ** 2
    assert x * x + (y - h) ** 2 == (d + r) ** 2
# subtraction steps as spoken: eq2 - eq1: 2x + 1 = 6r - 3; eq3 - eq1: -8/3 y + 16/9 = 16/3 r - 32/9
import sympy as sp
xs, ys, rs = sp.symbols('x y r')
e1 = sp.Eq(xs**2 + ys**2, (2 - rs)**2)
e2 = sp.Eq((xs + 1)**2 + ys**2, (1 + rs)**2)
e3 = sp.Eq(xs**2 + (ys - sp.Rational(4, 3))**2, (sp.Rational(2, 3) + rs)**2)
L21 = sp.expand(e2.lhs - e1.lhs); R21 = sp.expand(e2.rhs - e1.rhs)
assert L21 == 2 * xs + 1 and R21 == 6 * rs - 3
L31 = sp.expand(e3.lhs - e1.lhs); R31 = sp.expand(e3.rhs - e1.rhs)
assert L31 == -sp.Rational(8, 3) * ys + sp.Rational(16, 9) and R31 == sp.Rational(16, 3) * rs - sp.Rational(32, 9)
# times -3/8: y - 2/3 = -2r + 4/3  -> y = 2 - 2r
assert sp.expand(L31 * -sp.Rational(3, 8)) == ys - sp.Rational(2, 3)
assert sp.expand(R31 * -sp.Rational(3, 8)) == -2 * rs + sp.Rational(4, 3)
lhs = sp.expand((3 * rs - 2)**2 + (2 - 2 * rs)**2); rhs = sp.expand((2 - rs)**2)
assert sp.expand((3 * rs - 2)**2) == 9 * rs**2 - 12 * rs + 4
assert sp.expand((2 - 2 * rs)**2) == 4 * rs**2 - 8 * rs + 4
assert lhs == 13 * rs**2 - 20 * rs + 8 and rhs == rs**2 - 4 * rs + 4
assert sp.expand(lhs - rhs) == 12 * rs**2 - 16 * rs + 4
assert sp.expand((3 * rs - 1) * (rs - 1)) == 3 * rs**2 - 4 * rs + 1
ans = Fr(1, 3)
assert CHOICES[CORRECT_INDEX] == ans
# r = 1 is circle B: x = 1, y = 0
assert (3 * 1 - 2, 2 - 2 * 1) == (1, 0)
# check line: E center (-1, 4/3): straight above A's center, same height as D's center
Ex, Ey = 3 * ans - 2, 2 - 2 * ans
assert (Ex, Ey) == (-1, Fr(4, 3)) and Ey == h
assert Ey - 0 == 1 + ans            # A to E: 4/3 = 1 + 1/3
assert abs(Fr(0) - Ex) == d + ans   # D to E: 1 = 2/3 + 1/3
assert Ex**2 + Ey**2 == Fr(25, 9) and Fr(5, 3) == 2 - ans  # O to E: 5/3 (3-4-5 over 3)

# ---- solution 2: Descartes, bends -1/2, 1, 3/2
k = [Fr(-1, 2), Fr(1), Fr(3, 2)]
S = sum(k); P = k[0] * k[1] + k[1] * k[2] + k[2] * k[0]
assert S == 2 and P == Fr(1, 4)
assert k[0] * k[1] == Fr(-1, 2) and k[1] * k[2] == Fr(3, 2) and k[2] * k[0] == Fr(-3, 4)
root = Fr(1, 2); assert root * root == P
new = sorted([S - 2 * root, S + 2 * root]); assert new == [1, 3]
assert 1 / new[1] == ans and 1 / new[0] == 1  # bend 1 = circle B (radius 1)
# numeric Descartes with centers confirms the circle of bend 3 is centered at (-1, 4/3)
cands = descartes_all([(-0.5, O), (1.0, A), (1.5, Dc)])
okE = [z for kk, z in cands if abs(kk - 3) < 1e-9 and touching(z, 1 / 3, A, 1) and touching(z, 1 / 3, Dc, rD) and touching(O, 2, z, 1 / 3, True)]
assert okE and abs(okE[0] - complex(-1, 4 / 3)) < 1e-9

# ---- traps
assert 1 / S == CHOICES[3]                # D: 1/2 = flip of the plain bend sum (bank note)
assert d == CHOICES[4]                    # E: 2/3 = radius of D (bank note)
assert P == CHOICES[0]                    # A: 1/4 = "that's what you'd get if you stopped at the pair products"
assert k[1] + k[2] == Fr(5, 2) and 1 / (k[1] + k[2]) == CHOICES[2]  # C: 2/5 = flip of A's bend + D's bend, big circle dropped

# ---- variant: F (not D) touches A, E and the big circle
kv = [Fr(-1, 2), Fr(1), Fr(3)]
Sv = sum(kv); Pv = kv[0] * kv[1] + kv[1] * kv[2] + kv[2] * kv[0]
assert Sv == Fr(7, 2) and Pv == 1
assert kv[0] * kv[1] == Fr(-1, 2) and kv[1] * kv[2] == 3 and kv[2] * kv[0] == Fr(-3, 2)
newv = sorted([Sv - 2, Sv + 2]); assert newv == [Fr(3, 2), Fr(11, 2)]
assert newv[0] == 1 / d  # bend 3/2 = circle D again
var_ans = 1 / newv[1]; assert var_ans == Fr(2, 11)
Ec = complex(-1, 4 / 3)
cv = descartes_all([(-0.5, O), (1.0, A), (3.0, Ec)])
okF = [z for kk, z in cv if abs(kk - 5.5) < 1e-9 and touching(z, 2 / 11, A, 1) and touching(z, 2 / 11, Ec, 1 / 3) and touching(O, 2, z, 2 / 11, True)]
assert okF, cv
Fz = okF[0]
# F is a different circle from D, and lies outside A and E (touching, not overlapping)
assert abs(Fz - Dc) > 0.1

# brute force F: grid search over the big disk (radius from big circle), must touch A and E
fs = set()
for i, j in product(range(-N, N + 1), repeat=2):
    z = complex(2 * i / N, 2 * j / N)
    if abs(z) >= 2:
        continue
    s = 2 - abs(z)
    if abs(abs(z - A) - (1 + s)) < 4e-3 and abs(abs(z - Ec) - (1 / 3 + s)) < 4e-3:
        fs.add(round(s, 2))
assert all(abs(s - 2 / 11) < 0.02 or abs(s - 2 / 3) < 0.02 for s in fs) and any(abs(s - 2 / 11) < 0.02 for s in fs), fs

# ---- off-scale pre-pause figure (see brief.md): A drawn smaller than B so no ruler gives 1/3 for E
def drawn(rA_, rB_):
    R_ = rA_ + rB_; Oc = 0j; Ac = complex(-R_ + rA_, 0); Bc = complex(R_ - rB_, 0)
    Dd = [(kk, z) for kk, z in descartes_all([(-1 / R_, Oc), (1 / rA_, Ac), (1 / rB_, Bc)]) if z.imag > 0
          and touching(z, 1 / kk, Ac, rA_, tol=1e-6) and touching(z, 1 / kk, Bc, rB_, tol=1e-6) and touching(Oc, R_, z, 1 / kk, True, 1e-6)]
    kD, zD = min(Dd, key=lambda t: t[0])
    Ee = [(kk, z) for kk, z in descartes_all([(-1 / R_, Oc), (1 / rA_, Ac), (kD, zD)])
          if touching(z, 1 / kk, Ac, rA_, tol=1e-6) and touching(z, 1 / kk, zD, 1 / kD, tol=1e-6)
          and touching(Oc, R_, z, 1 / kk, True, 1e-6) and abs(z - Bc) > 1e-3]
    kE, zE = max(Ee, key=lambda t: t[0])
    return R_, Ac, Bc, zD, 1 / kD, zE, 1 / kE

def nearest(v):
    return min(range(5), key=lambda i: abs(float(CHOICES[i]) - v))

# Any drawing of E that keeps the tangencies gives E/A close to 1/3 (A, B unequal: E/A stays 0.30-0.33 for
# rA in 0.55..1.35; inflating E to 0.36 opens a 0.19-unit gap between D and A). So the pre-pause figure must NOT
# draw circle E at all: big, A, B, D only, with a "?" marker in the A-D-big corner gap (see brief.md).
for t in (0.75, 0.9, 1.1, 1.25):
    R_d, Ac_d, Bc_d, zD_d, rD_d, zE_d, rE_d = drawn(t, 2 - t)
    assert nearest(rE_d / t) == CORRECT_INDEX   # why distorting A/B can't hide it
# pre-pause figure: D drawn to scale has radius 2/3 = choice E, a wrong choice (OK, D is not asked)
assert nearest(float(d)) == 4
print("all checks passed: answer", ans, "(index", CORRECT_INDEX, ") variant", var_ans, "F center", Fz)

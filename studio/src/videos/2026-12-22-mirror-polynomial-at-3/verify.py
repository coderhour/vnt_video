"""Verify 2026-12-22-mirror-polynomial-at-3 (amc_practice_amc10_algebra_template:c3-001).
P has degree <= 4 and P(k) = 1/(k^2+1) for k in {-2,-1,0,1,2}. Find P(3). Answer 37/10 (choice A)."""
from fractions import Fraction as F
import itertools

def interp(points, x):
    """Lagrange interpolation with exact fractions (unique poly of degree <= n-1)."""
    tot = F(0)
    for i, (xi, yi) in enumerate(points):
        term = F(yi)
        for j, (xj, _) in enumerate(points):
            if j != i:
                term *= F(x - xj, xi - xj)
        tot += term
    return tot

def solve(A, b):
    """Gaussian elimination over fractions."""
    n = len(A); M = [list(map(F, r)) + [F(v)] for r, v in zip(A, b)]
    for c in range(n):
        p = next(r for r in range(c, n) if M[r][c] != 0); M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c and M[r][c] != 0:
                f = M[r][c] / M[c][c]; M[r] = [a - f * bb for a, bb in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]

ks = [-2, -1, 0, 1, 2]
pts = [(k, F(1, k * k + 1)) for k in ks]
P3 = interp(pts, 3)
assert P3 == F(37, 10), P3

# bank
choices = [F(37, 10), F(19, 5), F(39, 10), F(37, 9), F(23, 5)]
correct_index = 0
assert choices.index(P3) == correct_index
assert len(set(choices)) == 5

# full coefficients: P(x) = e x^4 + d x^3 + c x^2 + b x + a
coef = solve([[k**4, k**3, k**2, k, 1] for k in ks], [F(1, k*k+1) for k in ks])
e, d, c, b, a = coef
assert (e, d, c, b, a) == (F(1, 10), 0, F(-3, 5), 0, 1), coef
P = lambda x: e*x**4 + d*x**3 + c*x**2 + b*x + a
assert all(P(k) == F(1, k*k+1) for k in ks)
assert P(3) == F(37, 10)

# ---- Solution 1: the mirror (only even powers) ----
# P(0)=1 -> constant 1.  P(x)= A x^4 + B x^3 + C x^2 + D x + 1
# P(1)=P(-1): (A+B+C+D) = (A-B+C-D) -> B + D = 0
# P(2)=P(-2): (16A+8B+4C+2D) = (16A-8B+4C-2D) -> 8B + 2D = 0 -> with D=-B: 6B=0 -> B=D=0
B_, D_ = solve([[1, 1], [8, 2]], [0, 0])
assert B_ == 0 and D_ == 0
# now P(x)= A x^4 + C x^2 + 1
# P(1)=1/2:  A + C = -1/2
# P(2)=1/5:  16A + 4C = -4/5  -> divide by 4: 4A + C = -1/5
assert F(1, 2) - 1 == F(-1, 2) and F(1, 5) - 1 == F(-4, 5) and F(-4, 5) / 4 == F(-1, 5)
# subtract: 3A = -1/5 + 1/2 = 3/10 -> A = 1/10
assert F(-1, 5) - F(-1, 2) == F(3, 10)
A_ = F(3, 10) / 3; assert A_ == F(1, 10)
C_ = F(-1, 2) - A_; assert C_ == F(-3, 5) == F(-6, 10)
# P(3) = 81/10 - 54/10 + 10/10 = 37/10
assert 81 * A_ == F(81, 10) and 9 * C_ == F(-54, 10)
assert F(81, 10) - F(54, 10) + 1 == F(37, 10)
# sanity check at x=1 and x=2 in tenths: 1 - 6 + 10 = 5 tenths; 16 - 24 + 10 = 2 tenths
assert F(1 - 6 + 10, 10) == F(1, 2) and F(16 - 24 + 10, 10) == F(1, 5)

# ---- Solution 2: the multiply-out trick with u = x^2 ----
# P(x) = R(x^2), R(u) = A u^2 + C u + 1 (degree <= 2 in u)
R = lambda u: A_ * u**2 + C_ * u + 1
# Q(u) = (u+1) R(u) - 1 has degree <= 3, zero at u = 0, 1, 4
Q = lambda u: (u + 1) * R(u) - 1
assert all(Q(u) == 0 for u in (0, 1, 4))
# so Q(u) = c u (u-1)(u-4); at u = -1: Q(-1) = -1, and (-1)(-2)(-5) = -10
assert (-1) * (-1 - 1) * (-1 - 4) == -10
cc = F(-1, -10); assert cc == F(1, 10)
assert all(Q(u) == cc * u * (u - 1) * (u - 4) for u in range(-10, 11))
# at u = 9: 9*8*5 = 360, /10 = 36 -> 10 R(9) - 1 = 36 -> R(9) = 37/10
assert 9 * 8 * 5 == 360 and cc * 360 == 36
assert (36 + 1) / F(10) == F(37, 10) == R(9) == P3

# ---- Traps ----
# hook trap: plug 3 into 1/(k^2+1) -> 1/10 (not even a choice; P is not that function)
assert F(1, 10) not in choices and F(1, 10) != P3
# B 19/5 = 38/10: add the 1 twice (36 + 1 + 1 = 38)
assert F(36 + 2, 10) == choices[1]
# C 39/10: 360/10 slipped to 38 -> 38 + 1 = 39
assert F(38 + 1, 10) == choices[2]
# D 37/9: divide 37 by 3^2 = 9 instead of 3^2 + 1 = 10
assert F(37, 9) == choices[3]
# E 23/5: at u=-1 read (u-4) as -4: (-1)(-2)(-4) = -8 -> c = 1/8; 360/8 = 45; 46/10
cbad = F(-1, (-1) * (-2) * (-4)); assert cbad == F(1, 8)
assert cbad * 360 == 45 and F(45 + 1, 10) == choices[4]

# brute-force sanity: no other degree<=4 poly (unique interpolant), and check difference table in tenths
vals = [int(P(k) * 10) for k in range(-2, 4)]
assert vals == [2, 5, 10, 5, 2, 37]
row = vals
for _ in range(4):
    row = [y - x for x, y in zip(row, row[1:])]
assert row == [24, 24]  # 4th difference constant (24 * 1/10 = 4! * A)

# ---- Variant: degree <= 4, P(k) = 1/(k^2+2) for k in {-2..2}. Find P(3). ----
vpts = [(k, F(1, k * k + 2)) for k in ks]
V3 = interp(vpts, 3)
assert V3 == 1, V3
# method: (u+2) R(u) - 1 = c u (u-1)(u-4); u = -2: -1 = c(-2)(-3)(-6) = -36 c -> c = 1/36
assert (-2) * (-3) * (-6) == -36
cv = F(1, 36)
# u = 9: 11 R(9) - 1 = 360/36 = 10 -> R(9) = 11/11 = 1
assert cv * 360 == 10 and F(10 + 1, 11) == 1 == V3
# symmetry route for variant: P = A x^4 + C x^2 + 1/2; A + C = 1/3 - 1/2 = -1/6; 16A + 4C = 1/6 - 1/2 = -1/3
vA, vC = solve([[1, 1], [16, 4]], [F(1, 3) - F(1, 2), F(1, 6) - F(1, 2)])
assert (vA, vC) == (F(1, 36), F(-7, 36))
assert 81 * vA + 9 * vC + F(1, 2) == 1
# variant trap: plugging in gives 1/11
assert F(1, 11) != V3
print("all checks pass: P(3) = 37/10 (A); variant P(3) = 1")

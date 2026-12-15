"""Checks for 2026-12-15-factor-x4-plus-36 (amc_practice_amc10_algebra_template:c2-025).
For how many integers k, -100 <= k <= 100, does x^4 + k x^2 + 36 factor over the integers?
Answer 25 (choice D, correct_index 3). Run: python3 verify.py
"""
from itertools import product
from sympy import symbols, factor_list, expand, Poly

x = symbols('x')


def reducible(poly):
    _, facs = factor_list(poly)
    return sum(m for _, m in facs) >= 2


def brute(c, lo, hi):
    return [k for k in range(lo, hi + 1) if reducible(x**4 + k * x**2 + c)]


# ---- main question: brute force with sympy --------------------------------
ans = brute(36, -100, 100)
assert len(ans) == 25, ans
CHOICES = [10, 17, 18, 25, 29]
assert CHOICES.index(len(ans)) == 3

# ---- Solution 1: match coefficients --------------------------------------
# (x^2+px+c)(x^2+qx+d): x^3: p+q ; x: pd+qc ; const: cd ; x^2: c+d+pq
# p+q=0 and pd+qc=0 -> p(d-c)=0 -> p=0 or c=d (=> c^2=36, c=+-6)
# brute check over small p,q,c,d that every product of the form x^4+kx^2+36 is one of the families
for p, q in product(range(-12, 13), repeat=2):
    for c in range(-36, 37):
        if c == 0 or 36 % c:
            continue
        d = 36 // c
        P = Poly(expand((x**2 + p*x + c) * (x**2 + q*x + d)), x)
        co = P.all_coeffs()
        if co[1] == 0 and co[3] == 0:
            assert p == q == 0 or (q == -p and c == d), (p, q, c, d)

# linear x cubic: an integer root r gives -r too, so (x^2 - r^2) divides: family A
for k in range(-100, 101):
    for r in range(1, 37):
        if r**4 + k * r**2 + 36 == 0:
            assert 36 % (r * r) == 0
            assert (-r**2) * (-36 // r**2) == 36  # a=-r^2, b=-36/r^2 in family A

# family A: (x^2+a)(x^2+b), ab=36
A = sorted({a + 36 // a for a in range(-36, 37) if a and 36 % a == 0})
assert A == [-37, -20, -15, -13, -12, 12, 13, 15, 20, 37], A
pairs = [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert [a + b for a, b in pairs] == [37, 20, 15, 13, 12]
# family B: (x^2+px+6)(x^2-px+6) = x^4 + (12-p^2) x^2 + 36, p >= 1
for p in range(1, 12):
    assert expand((x**2 + p*x + 6) * (x**2 - p*x + 6)) == x**4 + (12 - p*p) * x**2 + 36
B = [12 - p*p for p in range(1, 11)]
assert B == [11, 8, 3, -4, -13, -24, -37, -52, -69, -88]
assert 12 - 11**2 == -109 < -100
# family C: (x^2+px-6)(x^2-px-6) = x^4 + (-12-p^2) x^2 + 36
for p in range(1, 12):
    assert expand((x**2 + p*x - 6) * (x**2 - p*x - 6)) == x**4 + (-12 - p*p) * x**2 + 36
C = [-12 - p*p for p in range(1, 10)]
assert C == [-13, -16, -21, -28, -37, -48, -61, -76, -93]
assert -12 - 10**2 == -112 < -100
assert sorted(set(A) | set(B) | set(C)) == ans

# the repeats: -13 and -37, each in all three families
assert set(A) & set(B) == set(A) & set(C) == set(B) & set(C) == {-13, -37}
assert len(B) - 2 == 8 and len(C) - 2 == 7 and 10 + 8 + 7 == 25
assert len(A) + len(B) + len(C) == 29  # trap: no repeats removed

# the -13 story: roots +-2, +-3 paired three ways
assert expand((x - 2)*(x + 2)*(x - 3)*(x + 3)) == x**4 - 13*x**2 + 36
assert expand((x - 2)*(x - 3)) == x**2 - 5*x + 6 and expand((x + 2)*(x + 3)) == x**2 + 5*x + 6
assert expand((x - 2)*(x + 3)) == x**2 + x - 6 and expand((x + 2)*(x - 3)) == x**2 - x - 6
# the -37 story: roots +-1, +-6
assert expand((x - 1)*(x - 6)) == x**2 - 7*x + 6
assert expand((x - 1)*(x + 6)) == x**2 + 5*x - 6
assert expand((x**2 - 1)*(x**2 - 36)) == x**4 - 37*x**2 + 36

# ---- Solution 2: difference of squares ------------------------------------
# x^4+kx^2+36 = (x^2+6)^2 - (12-k)x^2 = (x^2-6)^2 - (-12-k)x^2
for k in range(-100, 101):
    assert expand((x**2 + 6)**2 - (12 - k)*x**2) == x**4 + k*x**2 + 36
    assert expand((x**2 - 6)**2 - (-12 - k)*x**2) == x**4 + k*x**2 + 36
import math
def sq(n): return n > 0 and math.isqrt(n)**2 == n
Bsq = [k for k in range(-100, 101) if sq(12 - k)]
Csq = [k for k in range(-100, 101) if sq(-12 - k)]
assert Bsq == sorted(B) and Csq == sorted(C)
# 12-k in 1..112 -> squares 1..100 -> 10 ; -12-k in 1..88 -> squares 1..81 -> 9
assert sum(1 for p in range(1, 20) if 1 <= p*p <= 112) == 10
assert sum(1 for p in range(1, 20) if 1 <= p*p <= 88) == 9

# trap choices
assert len(set(A)) == 10                    # A only -> 10
assert len(set(A) | set(C)) == 17           # A + C (forgot +6) -> 17
assert len(set(A) | set(B)) == 18           # A + B (forgot -6) -> 18

# ---- spot checks used on screen ------------------------------------------
assert expand((x**2 + x + 6)*(x**2 - x + 6)) == x**4 + 11*x**2 + 36
assert not reducible(x**4 + 10*x**2 + 36)   # k=10 does not work
assert not reducible(x**4 + 14*x**2 + 36)

# ---- variant: x^4 + k x^2 + 4, -30 <= k <= 30 -> 12 ------------------------
v = brute(4, -30, 30)
assert len(v) == 12, v
VA = sorted({a + 4 // a for a in (-4, -2, -1, 1, 2, 4)})
assert VA == [-5, -4, 4, 5]
VB = [4 - p*p for p in range(1, 6)]
assert VB == [3, 0, -5, -12, -21] and 4 - 36 < -30
VC = [-4 - p*p for p in range(1, 6)]
assert VC == [-5, -8, -13, -20, -29] and -4 - 36 < -30
assert sorted(set(VA) | set(VB) | set(VC)) == v
assert len(VA) + len(VB) + len(VC) == 14 == 12 + 2   # raw 14, -5 three times
assert set(VA) & set(VB) == set(VA) & set(VC) == set(VB) & set(VC) == {-5}
assert expand((x**2 + 2*x + 2)*(x**2 - 2*x + 2)) == x**4 + 4   # k = 0 works
assert expand((x - 1)*(x + 1)*(x - 2)*(x + 2)) == x**4 - 5*x**2 + 4
assert expand((x - 1)*(x - 2)) == x**2 - 3*x + 2 and expand((x - 1)*(x + 2)) == x**2 + x - 2
print("all checks pass: answer 25, variant 12", ans, v)

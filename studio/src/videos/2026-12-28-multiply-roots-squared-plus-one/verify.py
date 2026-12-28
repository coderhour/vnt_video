"""Checks for 2026-12-28-multiply-roots-squared-plus-one (amc_practice_amc10_algebra_template:c3-023).

r1, r2, r3 = roots of P(x) = x^3 - 2x^2 + 3x - 5. Find (r1^2+1)(r2^2+1)(r3^2+1) = 13 (choice A, index 0).
Variant: x^3 - x^2 + 2x - 3 -> 5.
Run from anywhere: python3 verify.py
"""
import json
from pathlib import Path

import sympy as sp

HERE = Path(__file__).resolve().parent
x, a, b, c = sp.symbols("x a b c")
I = sp.I
CHOICES, CORRECT_INDEX = [13, 17, 18, 25, 29], 0


def near(u, v):
    return abs(complex(u) - complex(v)) < 1e-12


def solve(P, e1, e2, e3):
    """Check Vieta, the squared facts and the product against the numeric roots and a resultant."""
    r = sp.Poly(P, x).nroots(n=40)
    assert near(sum(r), e1) and near(r[0]*r[1] + r[1]*r[2] + r[2]*r[0], e2) and near(r[0]*r[1]*r[2], e3)
    q = [t**2 for t in r]
    s1, s2, s3 = e1**2 - 2*e2, e2**2 - 2*e3*e1, e3**2
    assert near(sum(q), s1) and near(q[0]*q[1] + q[1]*q[2] + q[2]*q[0], s2) and near(q[0]*q[1]*q[2], s3)
    ans = s3 + s2 + s1 + 1
    assert near((q[0] + 1)*(q[1] + 1)*(q[2] + 1), ans)
    assert sp.resultant(P, x**2 + 1, x) == ans
    # the i way: minus brackets = -P(i), plus brackets = -P(-i)
    assert near(sp.prod([t - I for t in r]), sp.expand(-P.subs(x, I)))
    assert near(sp.prod([t + I for t in r]), sp.expand(-P.subs(x, -I)))
    assert sp.expand(P.subs(x, I) * P.subs(x, -I)) == ans
    return r, (s1, s2, s3), ans


# ---------- main question ----------
P = x**3 - 2*x**2 + 3*x - 5
roots, squares, ans = solve(P, 2, 3, 5)
assert squares == (-2, -11, 25) and ans == 13 == CHOICES[CORRECT_INDEX]
assert 2**2 == 4 == -2 + 6 and 9 == -11 + 2*5*2 and 2*5*2 == 20 and 9 - 20 == -11
assert 25 - 11 - 2 + 1 == 13
# one messy (irrational) real root, two complex ones
real = [t for t in roots if abs(sp.im(t)) < 1e-25]
assert len(real) == 1 and sp.Poly(P, x).is_irreducible and 1.84 < real[0] < 1.85

# identities on screen
assert sp.expand((a+b+c)**2 - (a**2+b**2+c**2) - 2*(a*b+b*c+c*a)) == 0
assert sp.expand((a*b+b*c+c*a)**2 - (a**2*b**2+b**2*c**2+c**2*a**2) - 2*a*b*c*(a+b+c)) == 0
assert sp.expand((a**2+1)*(b**2+1)*(c**2+1) - (a**2*b**2*c**2 + a**2*b**2+b**2*c**2+c**2*a**2 + a**2+b**2+c**2 + 1)) == 0
assert sp.expand((a - I)*(a + I)) == a**2 + 1

# solution 2, term by term
assert [sp.expand(t.subs(x, I)) for t in (x**3, -2*x**2, 3*x)] == [-I, 2, 3*I]
assert [sp.expand(t.subs(x, -I)) for t in (x**3, -2*x**2, 3*x)] == [I, 2, -3*I]
assert sp.expand(P.subs(x, I)) == -3 + 2*I and sp.expand(P.subs(x, -I)) == -3 - 2*I
assert (-3)**2 == 9 and (2*I)**2 == -4 and 9 + 4 == 13


# ---------- traps ----------
def size2(z):
    return sp.expand(z * sp.conjugate(z))


assert 25 - 11 + 2 + 1 == CHOICES[1]                                           # B: squares add to +2
z = sp.expand((P - x**3).subs(x, I)); assert z == -3 + 3*I and size2(z) == 9 + 9 == CHOICES[2]     # C: no x^3
z = I + 2 + 3*I - 5; assert z == -3 + 4*I and size2(z) == 9 + 16 == CHOICES[3]                      # D: i^3 = +i
z = sp.expand((P + 2*x**2).subs(x, I)); assert z == -5 + 2*I and size2(z) == 25 + 4 == CHOICES[4]  # E: no -2x^2

# ---------- variant ----------
V = x**3 - x**2 + 2*x - 3
_, vs, vans = solve(V, 1, 2, 3)
assert vs == (-3, -2, 9) and vans == 9 - 2 - 3 + 1 == 5
assert 1 - 4 == -3 and 4 - 2*3*1 == 4 - 6 == -2 and sp.expand(V.subs(x, I)) == -2 + I
assert vans != ans and V != x**3 - 2*x**2 + x - 1                               # not the parent's variant

# ---------- script format ----------
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(t, t)) <= 95 for t in lines)

print(f"all checks pass: answer 13 (choice A); variant 5; {len(lines)} lines")

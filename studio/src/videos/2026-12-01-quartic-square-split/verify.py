"""Verify 2026-12-01-quartic-square-split (amc_practice_amc10_mock_test_template:c4-107).

The sum of the real roots of x^4 - 12x + 3 = 0 is sqrt(k). Find k.
Choices 3, 6, 12, 24, 36. Answer k = 6 (choice B, index 1).
Variant: x^4 - 4x - 1 = 0 -> real roots add to sqrt(2), k = 2.
"""
from fractions import Fraction as F
import numpy as np
import sympy as sp

x = sp.symbols("x")
P = x**4 - 12 * x + 3

# --- numeric ground truth --------------------------------------------------
roots = np.roots([1, 0, 0, -12, 3])
real = sorted(r.real for r in roots if abs(r.imag) < 1e-9)
assert len(real) == 2, real
s = sum(real)
assert abs(s * s - 6) < 1e-9, s
choices = [3, 6, 12, 24, 36]
assert [abs(s * s - c) < 1e-9 for c in choices] == [False, True, False, False, False]
correct_index = 1
assert choices[correct_index] == 6
assert all(r > 0 for r in real)                     # both real roots positive
assert 0 < real[0] < F(1, 2) and 2 < real[1] < F(5, 2)
assert abs(sum(roots).real) < 1e-9                  # all four roots add to 0 (no x^3 term)

# --- exact: same via sympy -------------------------------------------------
rr = [r for r in sp.Poly(P, x).nroots(n=50) if abs(sp.im(r)) < 1e-40]
assert len(rr) == 2 and abs(sum(rr) - sp.sqrt(6)) < 1e-40

# --- Solution 1: bowl  y = x^4 + 3  vs line  y = 12x ------------------------
bowl = lambda t: t**4 + 3
line = lambda t: 12 * t
f = lambda t: bowl(t) - line(t)
# checkpoints (exact fractions); bowl above line -> f > 0
assert f(F(0)) == 3 and bowl(0) == 3 and line(0) == 0
assert bowl(F(1, 2)) == F(49, 16) and line(F(1, 2)) == 6 and f(F(1, 2)) < 0   # 3 1/16 < 6
assert bowl(F(2)) == 19 and line(F(2)) == 24 and f(F(2)) < 0
assert bowl(F(5, 2)) == F(673, 16) and line(F(5, 2)) == 30 and f(F(5, 2)) > 0  # 42 1/16 > 30
assert F(673, 16) - 42 == F(1, 16) and F(5, 2) ** 4 == F(625, 16)            # 39 1/16 + 3
# negative x: bowl >= 3 > 0 > line  -> no negative roots; x = 0 not a root
for t in np.linspace(-10, 0, 2001):
    assert bowl(t) > line(t)
# bowl bends upward everywhere (second derivative 12x^2 >= 0, zero only at 0) -> a line meets it at most twice
assert sp.diff(P, x, 2) == 12 * x**2
# squeeze: sum in (2, 3) -> k = sum^2 in (4, 9) -> only 6 among choices
assert [4 < c < 9 for c in choices] == [False, True, False, False, False]
assert 2 < s < 3

# --- Solution 2: square minus square ---------------------------------------
# (x^2 + a)^2 - P = 2a x^2 + 12x + (a^2 - 3): need a perfect square
def leftover(a):
    return sp.expand((x**2 + a) ** 2 - P)

assert leftover(1) == 2 * x**2 + 12 * x - 2          # negative constant: not a square
assert leftover(2) == 4 * x**2 + 12 * x + 1          # (2x+3)^2 = 4x^2+12x+9, not 1
assert sp.expand((2 * x + 3) ** 2) == 4 * x**2 + 12 * x + 9
assert leftover(3) == 6 * x**2 + 12 * x + 6
assert sp.expand(6 * (x + 1) ** 2) == 6 * x**2 + 12 * x + 6
for a in (1, 2):  # not a constant times a perfect square: discriminant nonzero
    c2, c1, c0 = sp.Poly(leftover(a), x).all_coeffs()
    assert c1**2 - 4 * c2 * c0 != 0
assert sp.expand((x**2 + 3) ** 2) == x**4 + 6 * x**2 + 9
assert sp.expand((x**2 + 3) ** 2 - 6 * (x + 1) ** 2 - P) == 0
r6 = sp.sqrt(6)
A = x**2 - r6 * x + (3 - r6)
B = x**2 + r6 * x + (3 + r6)
assert sp.expand(A * B - P) == 0
assert sp.expand((x**2 + 3 - r6 * (x + 1)) - A) == 0
assert sp.expand((x**2 + 3 + r6 * (x + 1)) - B) == 0
dA = sp.expand(6 - 4 * (3 - r6))   # 4 root 6 - 6
dB = sp.expand(6 - 4 * (3 + r6))   # -6 - 4 root 6
assert sp.simplify(dA - (4 * r6 - 6)) == 0 and dA > 0
assert sp.simplify(dB - (-6 - 4 * r6)) == 0 and dB < 0
assert (4 * r6) ** 2 == 96 and 96 > 36           # 4 root 6 = root 96 > root 36 = 6
# B > 0 for every x > 0 (all terms positive) -- matches "real roots are positive"
# sum of A's roots = minus middle coefficient = root 6
rootsA = sp.solve(A, x)
assert sp.simplify(sum(rootsA) - r6) == 0
assert sorted(float(r) for r in rootsA) == sorted(real) or all(
    abs(float(a) - b) < 1e-9 for a, b in zip(sorted(float(r) for r in rootsA), real))
# B's (complex) roots add to -root 6; together 0
assert sp.simplify(sum(sp.solve(B, x)) + r6) == 0

# --- traps -----------------------------------------------------------------
assert sp.sqrt(24) == 2 * r6                      # E/D: root6 + root6 (counting B's roots by size)
assert sp.sqrt(36) == 6                           # E: 6 instead of root 6 as the middle coefficient
# with 6 instead of root 6: x^2 - 6x + ... roots add to 6 = root 36
assert 3 < 4 and sp.sqrt(3) < 2                   # A: root 3 < 2, below the squeeze
assert sp.sqrt(12) > 3                            # C: root 12 > 3 (since 12 > 9), above the squeeze
assert sp.sqrt(12) == 2 * sp.sqrt(3)

# --- variant: x^4 - 4x - 1 = 0 ----------------------------------------------
V = x**4 - 4 * x - 1
assert sp.expand((x**2 + 1) ** 2 - V) == 2 * x**2 + 4 * x + 2
assert sp.expand(2 * (x + 1) ** 2) == 2 * x**2 + 4 * x + 2
r2 = sp.sqrt(2)
VA = x**2 - r2 * x + (1 - r2)
VB = x**2 + r2 * x + (1 + r2)
assert sp.expand(VA * VB - V) == 0
assert sp.expand(2 - 4 * (1 - r2)) == 4 * r2 - 2 and (4 * r2) ** 2 == 32 and 32 > 4   # > 0
assert sp.expand(2 - 4 * (1 + r2)) == -2 - 4 * r2                                     # < 0
vr = [r.real for r in np.roots([1, 0, 0, -4, -1]) if abs(r.imag) < 1e-9]
assert len(vr) == 2 and abs(sum(vr) ** 2 - 2) < 1e-9
print("real roots", real, "sum", s, "sum^2", s * s)
print("variant real roots", sorted(vr), "sum^2", sum(vr) ** 2)
print("all checks pass")

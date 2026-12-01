"""verify.py for 2026-11-30-two-remainder-clues (amc_practice_amc10_algebra_template:c6-099).
Every number and identity the narration states is checked here. Run: python3 verify.py"""
from itertools import product
import sympy as sp

x = sp.symbols('x')
D1 = x**2 + 1
D2 = x**2 + x + 1


def rem(p, d):
    return sp.expand(sp.rem(sp.expand(p), d, x))


# --- main question: brute force over small integer cubics -------------------
hits = []
for a, b, c, d in product(range(-6, 7), repeat=4):
    R = a*x**3 + b*x**2 + c*x + d
    if rem(R, D1) == 1 and rem(R, D2) == x:
        hits.append((a, b, c, d))
assert hits == [(-1, -2, -1, -1)], hits

# exact solve over the rationals (no integer assumption): the cubic is unique
a, b, c, d = sp.symbols('a b c d')
R = a*x**3 + b*x**2 + c*x + d
eqs = sp.Poly(rem(R, D1) - 1, x).all_coeffs() + sp.Poly(rem(R, D2) - x, x).all_coeffs()
sol = sp.solve(eqs, [a, b, c, d], dict=True)
assert sol == [{a: -1, b: -2, c: -1, d: -1}], sol
Rx = -x**3 - 2*x**2 - x - 1
assert Rx.subs(x, 2) == -19
assert [(-8), -8, -2, -1] == [-(2**3), -2*2**2, -2, -1] and -8 - 8 - 2 - 1 == -19

# any P with those remainders gives this R (P = R + D1*D2*S)
for S in [0, 1, x, x**5 - 3, 7*x**2 + x]:
    P = sp.expand(Rx + D1*D2*S)
    assert rem(P, D1) == 1 and rem(P, D2) == x and rem(P, D1*D2) == sp.expand(Rx)

choices = [-29, -19, -11, 5, 21]
assert choices[1] == -19  # correct_index 1 = choice B

# --- Solution 1: swap rules ---------------------------------------------------
# mod x^2+1: x^2 -> -1, x^3 -> -x
assert rem(x**2, D1) == -1 and rem(x**3, D1) == -x
assert rem(R, D1) == sp.expand((c - a)*x + (d - b))
# mod x^2+x+1: x^2 -> -x-1, x^3 -> 1 because x^3 - 1 = (x-1)(x^2+x+1)
assert sp.expand((x - 1)*D2) == x**3 - 1
assert rem(x**2, D2) == -x - 1 and rem(x**3, D2) == 1
assert rem(R, D2) == sp.expand((c - b)*x + (a - b + d))
# facts: c = a, d = b + 1, c - b = 1, a - b + d = 0  ->  a = -1, c = -1, b = -2, d = -1
A, B, C, Dd = -1, -2, -1, -1
assert C == A and Dd == B + 1 and C - B == 1 and A - B + Dd == 0
assert A - B + (B + 1) == A + 1  # the b's cancel

# --- Solution 2: build in the first remainder ---------------------------------
m, n = sp.symbols('m n')
R2 = 1 + D1*(m*x + n)
assert sp.expand(D1 - (D2 - x)) == 0          # x^2+1 = (x^2+x+1) - x  -> swaps for -x
assert rem(D1, D2) == -x
step = 1 - x*(m*x + n)
assert sp.expand(step) == sp.expand(1 - m*x**2 - n*x)
step2 = sp.expand(1 - m*(-x - 1) - n*x)
assert step2 == sp.expand(1 + m*x + m - n*x)
assert rem(R2, D2) == sp.expand((1 + m) + (m - n)*x)
s2 = sp.solve([1 + m, m - n - 1], [m, n], dict=True)
assert s2 == [{m: -1, n: -2}]
assert sp.expand(R2.subs({m: -1, n: -2})) == sp.expand(Rx)
assert 1 + 5*(-2 - 2) == -19 and 2**2 + 1 == 5

# --- Traps ---------------------------------------------------------------------
# E 21: swap x^2+1 for +x  ->  1 + x(mx+n) -> (1 - m) + (n - m)x = x -> m = 1, n = 2
assert sp.expand(sp.expand(1 + m*(-x - 1) + n*x)) == sp.expand((1 - m) + (n - m)*x)
sw = sp.solve([1 - m, n - m - 1], [m, n], dict=True)
assert sw == [{m: 1, n: 2}]
assert 1 + 5*(2*1 + 2) == 21
# filter: R(2) = 1 + 5*(2m+n) with m, n whole here; also R = x + (x^2+x+1)(-x-1)
assert sp.expand(x + D2*(-x - 1)) == sp.expand(Rx)
assert 2 + 7*(-2 - 1) == -19 and 2**2 + 2 + 1 == 7
five_ok = [v for v in choices if (v - 1) % 5 == 0]
seven_ok = [v for v in choices if (v - 2) % 7 == 0]
assert five_ok == [-29, -19, 21]            # C -11 and D 5 fail the five test
assert seven_ok == [-19]                    # A -29 (−31) and E 21 (19) fail the seven test
assert -29 - 2 == -31 and -31 % 7 != 0
assert 5 == 2**2 + 1                        # D: the divisor's value at 2, not a remainder
assert -11 - 1 == -12 and 5 - 1 == 4

# --- Variant: x^2+1 and x^2-x+1 -------------------------------------------------
E2 = x**2 - x + 1
assert sp.expand(D1 - (E2 + x)) == 0         # x^2+1 = (x^2-x+1) + x -> swaps for +x
assert rem(x**2, E2) == x - 1
Rv = 1 + D1*(m*x + n)
assert rem(Rv, E2) == sp.expand((1 - m) + (m + n)*x)
sv = sp.solve([1 - m, m + n - 1], [m, n], dict=True)
assert sv == [{m: 1, n: 0}]
Rvx = sp.expand(Rv.subs({m: 1, n: 0}))
assert Rvx == x**3 + x + 1
assert rem(Rvx, D1) == 1 and rem(Rvx, E2) == x
assert Rvx.subs(x, 2) == 11 and 1 + 5*2 == 11
# brute force the variant too
vh = [(p, q, r, s) for p, q, r, s in product(range(-4, 5), repeat=4)
      if rem(p*x**3 + q*x**2 + r*x + s, D1) == 1 and rem(p*x**3 + q*x**2 + r*x + s, E2) == x]
assert vh == [(1, 0, 1, 1)], vh

print("all checks pass: R(2) = -19 (choice B); variant R(2) = 11")

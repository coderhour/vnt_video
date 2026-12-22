"""Checks for 2026-12-21-loop-sum-lopsided (amc_practice_amc10_algebra_template:c2-030).

a, b, c >= 0, a + b + c = 6, maximise S = a^2 b + b^2 c + c^2 a. Answer 32 (choice C, index 2), at (4, 2, 0)
and its rotations (0, 4, 2), (2, 0, 4).
Variant: a + b + c = 9 -> max 108 at (6, 3, 0).
"""
from fractions import Fraction as F
from itertools import product
import random
import sympy as sp


def S(a, b, c):
    return a * a * b + b * b * c + c * c * a


# --- brute force: exact rational grid (step 1/60) ----------------------------
N = 360  # a = i/60, b = j/60, c = 6 - a - b
best, args = F(-1), []
for i in range(N + 1):
    for j in range(N + 1 - i):
        a, b = F(i, 60), F(j, 60)
        c = 6 - a - b
        v = S(a, b, c)
        if v > best:
            best, args = v, [(a, b, c)]
        elif v == best:
            args.append((a, b, c))
assert best == 32, best
assert set(args) == {(4, 2, 0), (0, 4, 2), (2, 0, 4)}, args
print("grid max", best, "at", [tuple(map(str, t)) for t in args])

# random real points never beat 32
random.seed(1)
for _ in range(300_000):
    u, v = sorted((random.random(), random.random()))
    a, b, c = 6 * u, 6 * (v - u), 6 * (1 - v)
    assert S(a, b, c) <= 32 + 1e-9

choices = [24, 27, 32, 36, 48]
assert choices.index(best) == 2  # correct_index 2
assert choices[3] > 32 and choices[4] > 32  # D, E never reached

# --- trap / explore values ---------------------------------------------------
assert S(2, 2, 2) == 24 and 2 * 2 * 2 == 8  # all equal: each term 4*2 = 8, total 24 (choice A)
assert S(3, 3, 0) == 27  # choice B: 9 * 3
table = {a: S(a, 6 - a, 0) for a in range(1, 6)}
assert table == {1: 5, 2: 16, 3: 27, 4: 32, 5: 25}, table
assert S(2, 4, 0) == 16  # order matters
assert S(0, 4, 2) == 32  # shifted one seat: (4,2,0) -> (0,4,2), same total
# rotate scene example: (1,3,2) -> (2,1,3) -> (3,2,1); seat b holds 3, 1, 2
assert S(1, 3, 2) == 3 + 18 + 4 == 25 and S(2, 1, 3) == 4 + 3 + 18 == 25 and S(3, 2, 1) == 25

# --- solution 1: rotation + squeeze ---------------------------------------
a, b, c, x = sp.symbols('a b c x', real=True)
Ss = a**2 * b + b**2 * c + c**2 * a
# rotation invariance: shifting the numbers one seat (a,b,c) -> (c,a,b)
assert sp.expand(Ss.subs({a: c, b: a, c: b}, simultaneous=True) - Ss) == 0
# every value can be put in seat b: rotations (a,b,c), (c,a,b), (b,c,a) put b, a, c in seat b
assert {t[1] for t in [(a, b, c), (c, a, b), (b, c, a)]} == {a, b, c}
# b(a+c)^2 = a^2 b + 2abc + b c^2
assert sp.expand(b * (a + c)**2 - (a**2 * b + 2 * a * b * c + b * c**2)) == 0
D = b * (a + c)**2 - Ss
assert sp.expand(D - (2 * a * b * c + b * c**2 - b**2 * c - c**2 * a)) == 0
assert sp.expand(D - (a * b * c + c * (a - b) * (b - c))) == 0
# on-screen check row: c(a-b)(b-c) = abc - ac^2 - b^2c + bc^2
assert sp.expand(c * (a - b) * (b - c) - (a * b * c - a * c**2 - b**2 * c + b * c**2)) == 0
# numeric: when b is the middle value, D >= 0
random.seed(2)
for _ in range(100_000):
    t = sorted(random.random() * 6 for _ in range(3))
    for (A, B, C) in [(t[2], t[1], t[0]), (t[0], t[1], t[2])]:
        assert (A - B) * (B - C) >= 0
        assert B * (A + C)**2 - S(A, B, C) >= -1e-9
# one-variable bound: 32 - x^2(6 - x) = (x - 4)^2 (x + 2)
assert sp.expand(32 - x**2 * (6 - x) - (x - 4)**2 * (x + 2)) == 0
assert max(x0 * x0 * (6 - x0) for x0 in [F(k, 100) for k in range(601)]) == 32
# equality: x = a + c = 4, y = b = 2, and D = 0 with b in the middle -> c = 0, a = 4
sols = []
for k in range(0, 401):
    C = F(k, 100)
    A = 4 - C
    if min(A, C) <= 2 <= max(A, C) and A * 2 * C + C * (A - 2) * (2 - C) == 0:
        sols.append((A, C))
assert sols == [(4, 0)], sols

# --- solution 2: AM-GM -----------------------------------------------------
y = sp.symbols('y')
assert sp.expand(x**2 * y - 4 * (x / 2) * (x / 2) * y) == 0
# x/2 + x/2 + y = x + y = 6 -> each 2 -> product <= 8 -> x^2 y <= 32
assert 4 * 2 * 2 * 2 == 32 and 2 + 2 + 2 == 6
for (p, q) in product(range(0, 61), repeat=2):  # AM-GM spot-check for 3 parts summing to 6
    r = 60 - p - q
    if r >= 0:
        assert F(p, 10) * F(q, 10) * F(r, 10) <= 8

# --- variant: a + b + c = 9 --------------------------------------------------
bestv, argv = F(-1), []
for i in range(0, 271):
    for j in range(0, 271 - i):
        A, B = F(i, 30), F(j, 30)
        C = 9 - A - B
        v = S(A, B, C)
        if v > bestv:
            bestv, argv = v, [(A, B, C)]
        elif v == bestv:
            argv.append((A, B, C))
assert bestv == 108, bestv
assert (6, 3, 0) in argv
assert S(6, 3, 0) == 36 * 3 == 108 and 4 * 27 == 108 and 3 * 3 * 3 == 27 and 3 + 3 + 3 == 9
assert sp.expand(108 - x**2 * (9 - x) - (x - 6)**2 * (x + 3)) == 0
print("variant max", bestv, "at", [tuple(map(str, t)) for t in argv])
print("all checks passed")

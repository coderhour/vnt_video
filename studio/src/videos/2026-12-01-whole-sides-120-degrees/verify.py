"""Verification for 2026-12-01-whole-sides-120-degrees
(amc_practice_amc10_geometry_template:c2-036).

How many triangles have positive integer sides, longest side at most 50, and an angle of exactly 120 degrees?
Answer 16 (choice D, index 3).  Variant: longest side at most 60 -> 19.
Run: python3 verify.py  (asserts everything the narration claims)
"""
from math import gcd, isqrt, cos, radians, sqrt
from fractions import Fraction as F

CHOICES = [7, 12, 15, 16, 19]
CORRECT_INDEX = 3


def brute(N):
    """All (a<=b, c) integer triangles with a 120-degree angle and longest side <= N.
    Law of cosines with cos 120 = -1/2: c^2 = a^2 + ab + b^2 (independent of the rule derivation below)."""
    out = set()
    for a in range(1, N + 1):
        for b in range(a, N + 1):
            c2 = a * a + a * b + b * b
            c = isqrt(c2)
            if c * c == c2 and c <= N:
                assert a + b > c  # real triangle
                # angle opposite c really is 120 degrees (float check of the law of cosines)
                cosC = (a * a + b * b - c * c) / (2 * a * b)
                assert abs(cosC - cos(radians(120))) < 1e-12
                out.add((a, b, c))
    return out


def prim(t):
    return gcd(gcd(t[0], t[1]), t[2]) == 1


S50 = brute(50)
assert len(S50) == 16 == CHOICES[CORRECT_INDEX]
# exhaustive over all triangles too (not only c^2 = a^2+ab+b^2): any integer triangle with sides <= 50
# whose some angle is exactly 120 deg  <=>  (2*x*y*cos = x^2+y^2-z^2 = -x*y)
alt = set()
for x in range(1, 51):
    for y in range(x, 51):
        for z in range(y, 51):
            if x + y > z:
                for (p, q, r) in ((x, y, z), (x, z, y), (y, z, x)):
                    if p * p + q * q - r * r == -p * q:
                        alt.add(tuple(sorted((p, q))) + (r,))
assert alt == S50
# 120 deg angle is opposite the longest side
assert all(c > b >= a for a, b, c in S50)

P50 = sorted((t for t in S50 if prim(t)), key=lambda t: t[2])
assert [t[2] for t in P50] == [7, 13, 19, 31, 37, 43, 49]
assert P50 == [(3, 5, 7), (7, 8, 13), (5, 16, 19), (11, 24, 31), (7, 33, 37), (13, 35, 43), (16, 39, 49)]

# --- the 120-degree rule, from the 30-60-90 picture (exact, symbolic in b with sqrt3 handled as 3/4 b^2)
for a in range(1, 30):
    for b in range(1, 30):
        h2 = F(b * b) - F(b, 2) ** 2          # height^2 = b^2 - (b/2)^2
        assert h2 == F(3, 4) * b * b
        c2 = (a + F(b, 2)) ** 2 + h2          # big right triangle
        assert c2 == a * a + a * b + b * b
assert 9 + 15 + 25 == 49

# figure for the rule (a=5, b=3, c=7): C=(0,0), P=(5,0), Q=(-1.5, 1.5*sqrt3), foot F=(-1.5,0)
C, P, Q, Fo = (0, 0), (5, 0), (-1.5, 1.5 * sqrt(3)), (-1.5, 0)
d = lambda u, v: sqrt((u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2)
assert abs(d(C, P) - 5) < 1e-9 and abs(d(C, Q) - 3) < 1e-9 and abs(d(P, Q) - 7) < 1e-9
assert abs(d(Fo, C) - 1.5) < 1e-9 and abs(Q[0] - Fo[0]) < 1e-12  # FQ vertical, FC = b/2

# --- the recipe a = m^2-n^2, b = 2mn+n^2, c = m^2+mn+n^2
def recipe(m, n):
    return m * m - n * n, 2 * m * n + n * n, m * m + m * n + n * n


for m in range(2, 60):
    for n in range(1, m):
        a, b, c = recipe(m, n)
        assert a * a + a * b + b * b == c * c   # identity holds for every m>n
        g = gcd(m, n)
        if g > 1:  # common factor -> g^2 times a smaller recipe triangle
            assert (a, b, c) == tuple(g * g * v for v in recipe(m // g, n // g))
        elif (m - n) % 3 == 0:  # -> 3 times a smaller primitive triangle
            assert all(v % 3 == 0 for v in (a, b, c)) and prim((a // 3, b // 3, c // 3))
            assert c // 3 < c
        else:
            assert prim((a, b, c))

# every primitive triangle (c <= 500) comes from the recipe with gcd 1, m-n not multiple of 3
gen = set()
for m in range(2, 40):
    for n in range(1, m):
        if gcd(m, n) == 1 and (m - n) % 3:
            a, b, c = recipe(m, n)
            if c <= 500:
                gen.add((min(a, b), max(a, b), c))
assert gen == {t for t in brute(500) if prim(t)}

# the on-screen table of pairs (m<=6 suffices: m=7 gives c>=57)
assert min(recipe(7, n)[2] for n in range(1, 7)) == 57
assert recipe(6, 2)[2] == 52 and recipe(5, 4)[2] == 61
table = {(m, n): recipe(m, n) for m in range(2, 7) for n in range(1, m) if recipe(m, n)[2] <= 50}
assert table == {(2, 1): (3, 5, 7), (3, 1): (8, 7, 13), (3, 2): (5, 16, 19), (4, 1): (15, 9, 21), (4, 2): (12, 20, 28),
                 (4, 3): (7, 33, 37), (5, 1): (24, 11, 31), (5, 2): (21, 24, 39), (5, 3): (16, 39, 49), (6, 1): (35, 13, 43)}
assert recipe(4, 1) == (15, 9, 21)  # = 3 x (5,3,7)
kept = [k for k in table if gcd(*k) == 1 and (k[0] - k[1]) % 3]
assert kept == [(2, 1), (3, 1), (3, 2), (4, 3), (5, 1), (5, 3), (6, 1)]

# --- count copies
def count(N, fam):
    return sum(N // t[2] for t in fam)


per = [50 // t[2] for t in P50]
assert per == [7, 3, 2, 1, 1, 1, 1] and sum(per) == 16 == count(50, P50)
assert 2 * 31 > 50  # other four can't double

# --- check by longest side
cs = sorted(t[2] for t in S50)
distinct = sorted(set(cs))
assert distinct == [7, 13, 14, 19, 21, 26, 28, 31, 35, 37, 38, 39, 42, 43, 49] and len(distinct) == 15
assert sorted(t for t in S50 if t[2] == 49) == [(16, 39, 49), (21, 35, 49)]

# --- traps
assert len(P50) == 7                                     # A: families only
assert len(P50) + sum(1 for t in P50 if 2 * t[2] <= 50) + sum(1 for t in P50 if 3 * t[2] <= 50) == 12  # B
assert len(distinct) == 15                               # C
# E: keep (4,1) and (5,2) (m-n multiple of 3) as extra families -> their copies double-counted
extra_fams = [(9, 15, 21), (21, 24, 39)]
assert sum(50 // t[2] for t in extra_fams) == 3 and 16 + 3 == 19
assert {(9, 15, 21), (18, 30, 42), (21, 24, 39)} <= S50  # the three counted twice are real triangles already counted

# --- variant: longest side at most 60 -> 19
S60 = brute(60)
assert len(S60) == 19
P60 = sorted((t for t in S60 if prim(t)), key=lambda t: t[2])
assert P60 == P50
assert recipe(7, 1) == (48, 15, 57) and (48 // 3, 15 // 3, 57 // 3) == (16, 5, 19)
assert [60 // t[2] for t in P60] == [8, 4, 3, 1, 1, 1, 1] and 8 + 4 + 3 + 4 == 19
assert 2 * 31 > 60

print("all checks pass: answer", CHOICES[CORRECT_INDEX], "| variant (<=60):", len(S60))
print("S50:", sorted(S50, key=lambda t: t[2]))

"""Verify amc_practice_amc10_mixed_template:c1-816: right triangles with integer sides and altitude 60 to the hypotenuse."""
from fractions import Fraction
from math import gcd, isqrt


def triangles_with_altitude(h):
    """Brute force: legs a <= b, integer hypotenuse, a*b == h*c.
    1/h^2 = 1/a^2 + 1/b^2 forces a > h and b <= h*a/sqrt(a^2-h^2) <= h*(h+1)/sqrt(2h+1) (at a = h+1)."""
    bmax = h * (h + 1) // isqrt(2 * h + 1) + 2
    out = []
    for a in range(h + 1, bmax + 1):
        for b in range(a, bmax + 1):
            c2 = a * a + b * b
            c = isqrt(c2)
            if c * c == c2 and a * b == h * c:
                out.append((a, b, c))
    return out


def primitive_triples(limit):
    res = []
    for z in range(1, limit):
        for x in range(1, z):
            y2 = z * z - x * x
            y = isqrt(y2)
            if y * y == y2 and x < y and gcd(x, y) == 1:
                res.append((x, y, z))
    return res


# ---- main question ----
main = triangles_with_altitude(60)
print("altitude 60:", main)
assert main == [(75, 100, 125), (65, 156, 169)] or sorted(main) == sorted([(75, 100, 125), (65, 156, 169)])
assert len(main) == 2
choices = [1, 2, 3, 4, 6]
correct_index = 1
assert choices[correct_index] == len(main)

# ---- hook: which basic triangle stands taller on its long side ----
alt = lambda x, y, z: Fraction(x * y, z)
assert alt(3, 4, 5) == Fraction(12, 5)        # 2.4
assert alt(5, 12, 13) == Fraction(60, 13)     # about 4.6
assert alt(5, 12, 13) > alt(3, 4, 5)

# ---- solution 1: k * basic triple, altitude = k*x*y/z, z shares no factor with x*y => z | k, k = z*j, j*x*y = 60 ----
prims = primitive_triples(400)
for x, y, z in prims:
    assert gcd(x * y, z) == 1  # the key fact
small = [(x, y, z) for x, y, z in prims if x * y <= 60]
assert small == [(3, 4, 5), (5, 12, 13)], small  # only basic triangles with leg product <= 60
# leg products of the next basic triangles are already too big
assert (8 * 15, 7 * 24, 20 * 21) == (120, 168, 420)
sol1 = []
for x, y, z in small:
    if 60 % (x * y) == 0:
        j = 60 // (x * y)
        k = z * j
        sol1.append((k * x, k * y, k * z))
        print(f"({x},{y},{z}): j={j}, k={k} ->", (k * x, k * y, k * z))
assert sorted(sol1) == sorted(main)
# the scale factors spoken: 3-4-5 needs 25, 5-12-13 needs 13; 8-15-17 would need 8.5
assert Fraction(60) / alt(3, 4, 5) == 25
assert Fraction(60) / alt(5, 12, 13) == 13
assert Fraction(60) / alt(8, 15, 17) == Fraction(17, 2)
assert Fraction(60) / alt(7, 24, 25) == Fraction(125, 14)  # not whole either
# area two ways on the answers
for a, b, c in main:
    assert a * b == 60 * c

# ---- solution 2: hypotenuse pieces p, q: p*q = 60^2, a^2 = p*c, b^2 = q*c ----
for a, b, c in main:
    p, q = Fraction(a * a, c), Fraction(b * b, c)
    assert p.denominator == 1 and q.denominator == 1 and p * q == 3600 and p + q == c
pairs = [(p, 3600 // p) for p in range(1, 61) if 3600 % p == 0 and p < 3600 // p]
print("factor pairs p<q of 3600:", len(pairs), pairs)
assert len(pairs) == 22
hits = []
for p, q in pairs:
    c = p + q
    if isqrt(p * c) ** 2 == p * c and isqrt(q * c) ** 2 == q * c:
        hits.append((p, q, isqrt(p * c), isqrt(q * c), c))
print("pairs giving whole legs:", hits)
assert hits == [(25, 144, 65, 156, 169), (45, 80, 75, 100, 125)]
# one square check is enough: if p*c is a square, q*c is too
for p, q in pairs:
    c = p + q
    assert (isqrt(p * c) ** 2 == p * c) == (isqrt(q * c) ** 2 == q * c)
# p = q = 60 would be isosceles: legs 60*sqrt2, not whole
assert isqrt(60 * 120) ** 2 != 60 * 120
# "two fractions with whole sum and whole product are whole": exhaustive small check
for n1 in range(-30, 31):
    for d1 in range(1, 13):
        for n2 in range(-30, 31):
            for d2 in range(1, 13):
                f1, f2 = Fraction(n1, d1), Fraction(n2, d2)
                if (f1 + f2).denominator == 1 and (f1 * f2).denominator == 1:
                    assert f1.denominator == 1 and f2.denominator == 1
# spoken examples in sol2: (45, 80): c=125, 45*125=5625=75^2; (25,144): 25*169=65^2; (36,100): 36*136=4896 not square
assert 45 * 125 == 75 ** 2 and 80 * 125 == 100 ** 2
assert 25 * 169 == 65 ** 2 and 144 * 169 == 156 ** 2
assert 36 * 136 == 4896 and isqrt(4896) ** 2 != 4896

# ---- traps ----
# A 1: stop after scaling 3-4-5. B... D 4: count both leg orders: 2*2. C 3: let 8-15-17 times 8.5 in.
assert (8 * 8.5, 15 * 8.5, 17 * 8.5) == (68.0, 127.5, 144.5)
assert 2 * len(main) == 4
# E 6: every factor pair x*y = 60 taken as legs, without the Pythagoras check
fp = [(x, 60 // x) for x in range(1, 61) if 60 % x == 0 and x < 60 // x]
assert len(fp) == 6 and fp == [(1, 60), (2, 30), (3, 20), (4, 15), (5, 12), (6, 10)]
ok = [(x, y) for x, y in fp if isqrt(x * x + y * y) ** 2 == x * x + y * y]
assert ok == [(5, 12)]

# ---- hook extra: altitude 61 would give none ----
assert triangles_with_altitude(61) == []

# ---- variant: altitude 120 -> 3 ----
var = triangles_with_altitude(120)
print("altitude 120:", var)
assert sorted(var) == sorted([(150, 200, 250), (130, 312, 338), (136, 255, 289)])
assert len(var) == 3
vs = []
for x, y, z in primitive_triples(400):
    if x * y <= 120 and 120 % (x * y) == 0:
        j = 120 // (x * y)
        vs.append((z * j * x, z * j * y, z * j * z))
assert sorted(vs) == sorted(var)
assert [(x, y, z) for x, y, z in primitive_triples(400) if x * y <= 120] == [(3, 4, 5), (5, 12, 13), (8, 15, 17)]
# ---- hook: 6-8-10 vs 15-20-25 (both 3-4-5 scaled) ----
assert alt(6, 8, 10) == Fraction(48, 10) and alt(6, 8, 10).denominator != 1
assert alt(15, 20, 25) == 12 and Fraction(300, 25) == 12
# scaling 3-4-5 by k: altitude k*12/5 is whole iff 5 | k
for k in range(1, 200):
    assert (Fraction(12 * k, 5).denominator == 1) == (k % 5 == 0)
    assert (Fraction(60 * k, 13).denominator == 1) == (k % 13 == 0)
    assert (Fraction(120 * k, 17).denominator == 1) == (k % 17 == 0)
assert Fraction(12 * 25, 5) == 60 and Fraction(60 * 13, 13) == 60
# 8-15-17: k a multiple of 17 gives altitude 120, 240, ... never 60
assert all(Fraction(120 * k, 17) != 60 for k in range(17, 2000, 17))
# short-leg bound: x < y, x^2 < x*y <= 60 => x <= 7; basic triangles with short leg <= 7
short7 = sorted({(min(x, y), max(x, y), z) for x, y, z in primitive_triples(2000) if min(x, y) <= 7})
assert short7 == [(3, 4, 5), (5, 12, 13), (7, 24, 25)], short7
assert 7 * 24 == 168
# variant: x^2 < 120 => x <= 10; basic triangles with short leg <= 10
short10 = sorted({(min(x, y), max(x, y), z) for x, y, z in primitive_triples(2000) if min(x, y) <= 10})
assert short10 == [(3, 4, 5), (5, 12, 13), (7, 24, 25), (8, 15, 17), (9, 40, 41)], short10
assert [x * y for x, y, z in short10] == [12, 60, 168, 120, 360]
assert [x * y for x, y, z in short10 if 120 % (x * y) == 0] == [12, 60, 120]
# trap E: 6^2 + 10^2 = 136, not a square
assert 36 + 100 == 136 and isqrt(136) ** 2 != 136
# recap rule: h is whole for k*(x,y,z) iff ... and h = j*x*y; for altitude h a triangle exists per basic triple with xy | h
for h in (12, 24, 60, 120, 180):
    cnt = sum(1 for x, y, z in primitive_triples(400) if h % (x * y) == 0)
    assert cnt == len(triangles_with_altitude(h)), h
print("all checks passed")

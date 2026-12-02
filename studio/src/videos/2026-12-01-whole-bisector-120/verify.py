"""Checks for 2026-12-01-whole-bisector-120 (amc_practice_amc10_geometry_template:c2-069).

Triangle, whole sides, one 120 degree angle, whole bisector of that angle: smallest perimeter = 120.
a, b = sides beside the 120 degree angle, c = far side, L = bisector.
"""
from fractions import Fraction as F
from math import gcd, isqrt, sqrt, cos, sin, radians, hypot, isclose

LIM = 3000  # brute-force range for a, b


def tri120(limit):
    """All whole triangles (a <= b) with a 120 degree angle between a and b."""
    out = []
    for a in range(1, limit):
        for b in range(a, limit):
            c2 = a * a + a * b + b * b
            c = isqrt(c2)
            if c * c == c2:
                out.append((a, b, c))
    return out


def bisector(a, b):
    return F(a * b, a + b)


# --- 0. formula checks with real coordinates (C at origin, CB on the x-axis) ---
for a, b in [(3, 5), (7, 8), (24, 40), (2.5, 9.1)]:
    C = (0.0, 0.0)
    B = (b, 0.0)
    A = (a * cos(radians(120)), a * sin(radians(120)))
    # foot of the bisector: divides AB in ratio a:b (angle bisector theorem) -> check it lies on the 60 deg ray
    t = a / (a + b)
    D = (A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1]))
    L = hypot(*D)
    assert isclose(D[1] / D[0], sqrt(3)), "D on the 60 degree ray"
    assert isclose(L, a * b / (a + b))
    # area method: whole = left + right, each 1/2 * side * side * (root3/2)
    k = 0.5 * sqrt(3) / 2
    assert isclose(k * a * b, k * a * L + k * b * L)
    # law of cosines via helper 30-60-90 triangle: foot F at (-a/2, 0), height a*root3/2
    c = hypot(B[0] - A[0], B[1] - A[1])
    assert isclose(A[0], -a / 2) and isclose(A[1], a * sqrt(3) / 2)
    assert isclose(c * c, a * a + a * b + b * b)
    # Solution 2: extend BC past C to E with CE = a; ACE equilateral, AE parallel to CD
    E = (-a, 0.0)
    assert isclose(hypot(A[0] - E[0], A[1] - E[1]), a)
    ae = (A[0] - E[0], A[1] - E[1])
    assert isclose(ae[0] * D[1] - ae[1] * D[0], 0, abs_tol=1e-9), "AE parallel to CD"
    assert isclose(L / a, b / (a + b))  # triangles BCD ~ BEA

# --- 1. brute force the question ---
T = tri120(LIM)
good = sorted((a + b + c, a, b, c) for a, b, c in T if bisector(a, b).denominator == 1)
best = good[0]
print("smallest:", best, "bisector", bisector(best[1], best[2]))
assert best == (120, 24, 40, 56)
assert bisector(24, 40) == 15 and 24 * 40 == 15 * 64 == 960
assert 24 * 24 + 24 * 40 + 40 * 40 == 56 * 56
choices = [15, 60, 105, 120, 420]
assert choices.index(best[0]) == 3  # correct_index 3
# no other triangle with perimeter <= 120 works (completeness within the range: perimeter <= 120 needs a, b < 120)
assert [g for g in good if g[0] <= 120] == [(120, 24, 40, 56)]

# --- 2. the primitive-family argument ---
prims = [(a, b, c) for a, b, c in T if gcd(a, b) == 1]
assert prims[:0] == []
small = sorted(prims, key=lambda t: sum(t))[:3]
assert small == [(3, 5, 7), (7, 8, 13), (5, 16, 19)], small
assert 9 + 15 + 25 == 49 and 49 + 56 + 64 == 169 and 25 + 80 + 256 == 361
for a, b, c in prims:
    assert gcd(a * b, a + b) == 1  # so the scale k must be a multiple of a + b
    # every whole 120-triangle is k * primitive
for a, b, c in T:
    g = gcd(a, b)
    assert (a // g, b // g, c // g) in set(prims) and c % g == 0
# min perimeter in each family = (a+b)(a+b+c); only 3-5-7 gives <= 120, next is 7-8-13 -> 420
fam = sorted(((a + b) * (a + b + c), (a, b, c)) for a, b, c in prims)
assert fam[0] == (120, (3, 5, 7)) and fam[1] == (420, (7, 8, 13)), fam[:3]
# "every other family is bigger in both": a+b >= 15 and perimeter >= 28 (checked for all prims with perimeter <= 2000;
# any prim with perimeter > 120 already gives (a+b)*perimeter > 120)
for a, b, c in prims:
    if (a, b, c) != (3, 5, 7) and a + b + c <= 2000:
        assert a + b >= 15 and a + b + c >= 28
# 3-5-7: L = 15/8, scale by k -> 15k/8 whole first at k = 8
assert bisector(3, 5) == F(15, 8)
assert min(k for k in range(1, 50) if (bisector(3, 5) * k).denominator == 1) == 8
assert bisector(7, 8) == F(56, 15) and 15 * 28 == 420 and bisector(105, 120) == 56
assert F(1, 3) + F(1, 5) == F(8, 15)  # solution 2: 1/L = 1/a + 1/b

# --- 3. traps ---
assert 3 + 5 + 7 == 15                                           # A: the 3-5-7 itself, L = 15/8
assert 2 * F(15, 8) == F(15, 4) and 4 * 15 == 60                  # B: L = 2ab/(a+b) -> scale 4
assert bisector(12, 20) == F(15, 2)                               #    its real bisector
assert F(15, 7) * 7 == 15 and 7 * 15 == 105                        # C: dividing by far side 7 -> scale 7
assert bisector(21, 35) == F(105, 8)                              #    real bisector, not whole
assert 15 * (7 + 8 + 13) == 420 and bisector(105, 120) == 56      # E: works, but larger

# --- 4. variant: bisector exactly 45 -> perimeter? ---
var = sorted((a + b + c, a, b, c) for a, b, c in T if bisector(a, b) == 45)
print("variant:", var)
assert var == [(360, 72, 120, 168)]
assert F(15, 8) * 24 == 45 and (72, 120, 168) == (3 * 24, 5 * 24, 7 * 24) and 72 + 120 + 168 == 360
# other families: bisector = m * a * b (since k is a multiple of a + b); every other primitive has ab >= 56 > 45
assert min(a * b for a, b, c in prims if (a, b) != (3, 5)) == 56
for a, b, c in prims:
    for k in range(1, 200):
        Lk = bisector(a, b) * k
        if Lk.denominator == 1:
            assert Lk % (a * b) == 0
print("all checks pass")

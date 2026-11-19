"""Verify every number and claim in the AM-GM formula video (run: python3 verify.py)."""
from fractions import Fraction as F
import itertools
import math

# --- Hook: 20 m of fence. 6 x 4 vs 5 x 5. Sides add to 10, AM = 5, so sqrt(ab) <= 5, area <= 25. ---
assert 2 * (6 + 4) == 20 and 2 * (5 + 5) == 20
assert 6 * 4 == 24 and 5 * 5 == 25
best = max((F(k, 100) * (10 - F(k, 100)), F(k, 100)) for k in range(1, 1000))   # every side 0.01 .. 9.99
assert best == (25, 5)                                                             # only the 5 x 5 square reaches 25
for k in range(1, 1000):
    a = F(k, 100); b = 10 - a
    assert a * b <= 25 and (a * b == 25) == (a == b)

# --- The formula, checked on a grid of nonnegative pairs: (a+b)/2 >= sqrt(ab), equal iff a = b ---
for i in range(0, 121):
    for j in range(0, 121):
        a, b = F(i, 4), F(j, 4)
        am = (a + b) / 2
        assert am >= 0 and am * am >= a * b              # AM >= GM  <=>  AM^2 >= ab (both sides >= 0)
        assert (am * am == a * b) == (a == b)

# --- Check: 4 and 9 -> AM 13/2 = 6.5, GM sqrt(36) = 6; 5 and 5 -> both 5 ---
assert F(4 + 9, 2) == F(13, 2) == F(65, 10) and 4 * 9 == 36 and math.isqrt(36) == 6 and F(13, 2) > 6
assert F(5 + 5, 2) == 5 and math.isqrt(25) == 5

# --- Proof (pinwheel): a = 3, b = 1.8 drawn; big square side a + b, hole side a - b ---
a, b = F(3), F(18, 10)
rects = [((0, 0), (a, b)), ((a, 0), (a + b, a)), ((b, a), (a + b, a + b)), ((0, b), (b, a + b))]
hole = ((b, b), (a, a))
def area(r):
    (x0, y0), (x1, y1) = r
    return (x1 - x0) * (y1 - y0)
assert all(area(r) == a * b for r in rects) and area(hole) == (a - b) ** 2
assert sum(area(r) for r in rects) + area(hole) == (a + b) ** 2
# no two pieces overlap (open interiors), checked on a fine sample grid of cell centres
N = 96
step = (a + b) / N
for i in range(N):
    for j in range(N):
        px, py = (i + F(1, 2)) * step, (j + F(1, 2)) * step
        inside = sum(1 for r in rects + [hole] if r[0][0] < px < r[1][0] and r[0][1] < py < r[1][1])
        assert inside == 1, (px, py, inside)
# identity used on screen, symbolically on a grid
for i in range(0, 60):
    for j in range(0, 60):
        p, q = F(i, 3), F(j, 3)
        assert (p + q) ** 2 == 4 * p * q + (p - q) ** 2
# Equality animation: keep a + b = 4.8 fixed, slide a, b to 2.4 each; hole side a - b shrinks to 0, 4ab grows to 23.04
for k in range(0, 13):
    aa = F(3) - F(k, 20); bb = F(48, 10) - aa
    assert aa + bb == F(48, 10) and aa >= bb
    assert 4 * aa * bb + (aa - bb) ** 2 == F(48, 10) ** 2
assert F(3) - F(12, 20) == F(24, 10)

# --- Algebra proof: (sqrt a - sqrt b)^2 = a - 2 sqrt(ab) + b >= 0 ---
for a_ in [0.0, 0.5, 2.0, 4.0, 9.0, 13.7]:
    for b_ in [0.0, 1.0, 3.0, 9.0, 25.0]:
        lhs = (math.sqrt(a_) - math.sqrt(b_)) ** 2
        assert abs(lhs - (a_ - 2 * math.sqrt(a_ * b_) + b_)) < 1e-9 and lhs >= -1e-12

# --- Example 1 (bank amc_practice_amc10_mixed_template:c1-820, d1; shown without choices): area 64, min perimeter 32 ---
perims = [(2 * (F(k, 100) + F(64) / F(k, 100)), F(k, 100)) for k in range(100, 6401)]   # side 1 .. 64
assert min(perims) == (32, 8)
assert 2 * math.isqrt(64) == 16 and 2 * 16 == 32 and 8 * 8 == 64
assert 16 * 4 == 64 and 2 * (16 + 4) == 40
# bank key: choices 16, 32, 34, 40, 68 with correct_index 1 -> 32  (only used as a no-choice example)

# --- Example 2 (bank amc_practice_amc10_mixed_template:c1-718, d3; choices 1, sqrt2, 2, 2sqrt2, 4; key 2) ---
# Tangent to x^2 + y^2 = 1 at T = (cos t, sin t), first quadrant: the line x cos t + y sin t = 1
# meets the axes at A = (1/cos t, 0), B = (0, 1/sin t). Radius OT = 1 is perpendicular to AB (height of right triangle AOB).
def ex2(t):
    c, s_ = math.cos(t), math.sin(t)
    A, B, T = (1 / c, 0.0), (0.0, 1 / s_), (c, s_)
    d = lambda P, Q: math.hypot(P[0] - Q[0], P[1] - Q[1])
    return A, B, T, d(A, B), d(A, T), d(T, B), d((0, 0), A), d((0, 0), B)
ts = [k / 100000 * math.pi / 2 for k in range(1, 100000)]
best_ab = min(ex2(t)[3] for t in ts)
assert abs(best_ab - 2) < 1e-8
for t in [0.2, 0.5, math.pi / 6, 0.9, 1.3]:
    A, B, T, AB, AT, TB, OA, OB = ex2(t)
    assert abs(T[0] * (A[0] - B[0]) + T[1] * (A[1] - B[1])) < 1e-9          # OT perpendicular to AB
    assert abs(AT * TB - 1) < 1e-9 and abs(AT + TB - AB) < 1e-9             # similar triangles: AT * TB = OT^2 = 1
    assert AB >= 2 * math.sqrt(AT * TB) - 1e-12
# equality: AT = TB = 1, T at 45 degrees, AB = 2; there OA = OB = sqrt2 and OA + OB = 2 sqrt2
A, B, T, AB, AT, TB, OA, OB = ex2(math.pi / 4)
assert abs(AT - 1) < 1e-12 and abs(TB - 1) < 1e-12 and abs(AB - 2) < 1e-12
assert abs(OA - math.sqrt(2)) < 1e-12 and abs(OA + OB - 2 * math.sqrt(2)) < 1e-12
# wrong choices: 1 = the radius; sqrt2 = OA in the best case; 2sqrt2 = OA + OB there;
# 4 = what the diameter 2 as the height would give: AT * TB = 4 -> AB >= 2 sqrt4 = 4
assert 2 * math.sqrt(2 * 2) == 4
# the off-scale pre-pause figure uses T at 30 degrees: AB = 1/(sin cos) = 4/sqrt3 (about 2.31), not the answer
assert abs(ex2(math.pi / 6)[3] - 4 / math.sqrt(3)) < 1e-12 and ex2(math.pi / 6)[3] > 2.2

# --- Example 3 (bank amc_practice_amc10_algebra_template:c6-112, d4; choices 1, 4, 6, 8, 12; key 4) ---
# (x^2+1)(y^2+9)(z^2+4) = 48xyz. AM-GM: x^2+1 >= 2|x|, y^2+9 >= 6|y|, z^2+4 >= 4|z|; 2*6*4 = 48.
assert 2 * 6 * 4 == 48 and 2 * math.isqrt(9) == 6 and 2 * math.isqrt(4) == 4
for v in [k / 7 for k in range(-70, 71)]:
    assert v * v + 1 >= 2 * abs(v) - 1e-12 and v * v + 9 >= 6 * abs(v) - 1e-12 and v * v + 4 >= 4 * abs(v) - 1e-12
# exact solutions: equality in each step -> |x| = 1, |y| = 3, |z| = 2 and xyz > 0
sols = []
for sx, sy, sz in itertools.product([1, -1], repeat=3):
    x, y, z = sx, 3 * sy, 2 * sz
    if (x * x + 1) * (y * y + 9) * (z * z + 4) == 48 * x * y * z:
        sols.append((x, y, z))
assert len(sols) == 4 and (1, 3, 2) in sols
assert all(sum(1 for s in t if s < 0) % 2 == 0 for t in sols)     # 0 or 2 minus signs: 1 + 3 = 4
assert 1 + math.comb(3, 2) == 4
# brute force: search a rational grid (step 1/2, |v| <= 6) -> exactly those 4 triples; LHS > 0 so xyz = 0 never works
vals = [F(k, 2) for k in range(-12, 13)]
found = [(x, y, z) for x in vals for y in vals for z in vals
         if (x * x + 1) * (y * y + 9) * (z * z + 4) == 48 * x * y * z]
assert sorted(found) == sorted((F(x), F(y), F(z)) for x, y, z in sols)
# numeric check that LHS - 48xyz > 0 away from the 4 points (random-free fine grid)
mn = min((x*x+1)*(y*y+9)*(z*z+4) - 48*x*y*z
         for x in [k/4 for k in range(-16, 17)] for y in [k/4 for k in range(-24, 25)] for z in [k/4 for k in range(-16, 17)])
assert abs(mn) < 1e-9
# wrong choices: 1 = all positive only; 8 = all 2^3 sign choices; 6 and 12 exceed the... 6 <= 8 but signs only give 4
assert 2 ** 3 == 8 and len(sols) == 8 // 2

# --- Traps ---
# 1. negatives: x + 1/x at x = -1 is -2 < 2
assert -1 + 1 / -1 == -2
# 2. product not fixed: x + 9/(x-1), x > 1 -> (x-1) + 9/(x-1) + 1 >= 2*3 + 1 = 7, equality x = 4
g = lambda x: x + 9 / (x - 1)
assert abs(min(g(1 + k / 10000) for k in range(1, 200000)) - 7) < 1e-6 and g(4) == 7
assert 2 * math.isqrt(9) + 1 == 7 and (4 - 1) == 3 and 9 / 3 == 3
# bank amc_practice_amc10_algebra_template:c6-042 (d2) asks exactly this; key 7
# 3. unreachable equal case: t + 4/t with t >= 3 never equals 4 (equality needs t = 2)
assert all(t + 4 / t > 4 for t in [3 + k / 100 for k in range(0, 1000)])

# --- Pro tip: three numbers, (a+b+c)/3 >= cube root(abc), equal iff a = b = c (grid check) ---
for i in range(0, 25):
    for j in range(0, 25):
        for k in range(0, 25):
            p, q, r = F(i, 2), F(j, 2), F(k, 2)
            assert ((p + q + r) / 3) ** 3 >= p * q * r
            assert (((p + q + r) / 3) ** 3 == p * q * r) == (p == q == r)

print("all checks passed")

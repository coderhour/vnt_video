"""Checks for 2026-12-22-incircle-ratio-area (amc_practice_amc10_mock_test_template:c2-135).

Right triangle ABC, angle C = 90, AB = 29, incircle touches BC, CA, AB at D, E, F;
AD, BE, CF meet at G with CG:GF = 29:35. Area? Choices 105, 174, 210, 240, 420 -> 210 (index 2).
"""
from fractions import Fraction as Fr
import math


def geometry(a, b):
    """C=(0,0), B=(a,0), A=(0,b). Returns (r, D, E, F, G, CG/GF) with floats."""
    c = math.hypot(a, b)
    r = (a + b - c) / 2
    x, y = b - r, a - r              # tangent lengths from A, B
    C, B, A = (0.0, 0.0), (a, 0.0), (0.0, b)
    D, E = (r, 0.0), (0.0, r)
    F = (A[0] + x / c * (B[0] - A[0]), A[1] + x / c * (B[1] - A[1]))

    def meet(P, Q, R, S):            # intersection of lines PQ and RS
        d = (Q[0]-P[0])*(S[1]-R[1]) - (Q[1]-P[1])*(S[0]-R[0])
        t = ((R[0]-P[0])*(S[1]-R[1]) - (R[1]-P[1])*(S[0]-R[0])) / d
        return (P[0] + t*(Q[0]-P[0]), P[1] + t*(Q[1]-P[1]))
    G1, G2 = meet(A, D, B, E), meet(C, F, A, D)
    assert math.dist(G1, G2) < 1e-9          # the three lines really are concurrent
    return r, x, y, D, E, F, G1, math.dist(C, G1) / math.dist(G1, F)


# --- 1. Brute force: sweep every right triangle with hypotenuse 29, find the one with CG:GF = 29:35.
hits = []
N = 200000
prev = None
for k in range(1, N):
    th = k / N * math.pi / 2
    a, b = 29 * math.cos(th), 29 * math.sin(th)
    val = geometry(a, b)[-1] - 29 / 35
    if prev is not None and (val > 0) != (prev[1] > 0):
        hits.append((a, b))
    prev = (th, val)
print("crossings:", [(round(a, 4), round(b, 4)) for a, b in hits])
assert len(hits) == 2                          # (20, 21) and its mirror (21, 20)
for a, b in hits:
    area = a * b / 2
    assert abs(area - 210) < 0.05, area
    assert sorted([round(a), round(b)]) == [20, 21]

# exact triangle used on screen: BC = 20, CA = 21
r, x, y, D, E, F, G, ratio = geometry(20, 21)
assert abs(r - 6) < 1e-12 and abs(x - 15) < 1e-12 and abs(y - 14) < 1e-12
assert abs(ratio - 29 / 35) < 1e-12
print("figure: r", r, "x", x, "y", y, "D", D, "E", E, "F", F, "G", G)

# --- 2. Solution 1 (weights / mass points), exact fractions.
r, x, y = Fr(6), Fr(15), Fr(14)
wA, wB, wC = 1 / x, 1 / y, 1 / r
assert wA * x == wB * y == 1              # balance at F (AF = x, FB = y)
assert wB * y == wC * r                   # balance at D (BD = y, DC = r)
assert wA * x == wC * r                   # balance at E (AE = x, EC = r)
assert (wA + wB) / wC == r * (x + y) / (x * y) == Fr(29, 35)
assert [w * 210 for w in (wA, wB, wC)] == [14, 15, 35]   # whole-number weights
# xy = 35 r ; Pythagoras: (r+x)^2 + (r+y)^2 = (x+y)^2  <=>  xy = r^2 + 29 r
assert x * y == 35 * r and x * y == r * r + 29 * r
assert [rr for rr in range(1, 100) if 35 * rr == rr * rr + 29 * rr] == [6]
# x + y = 29, xy = 210 -> {14, 15}
assert [(p, 29 - p) for p in range(1, 29) if p * (29 - p) == 210] == [(14, 15), (15, 14)]
legs = (r + x, r + y)
assert legs == (21, 20) and legs[0] ** 2 + legs[1] ** 2 == 29 ** 2 == 841
area = legs[0] * legs[1] / 2
assert area == 210

# --- 3. Solution 2: area two ways, T = xy (no Pythagoras).
import itertools
for rr, xx, yy in itertools.product(range(1, 15), repeat=3):
    T_legs = Fr((rr + xx) * (rr + yy), 2)
    T_in = rr * (rr + xx + yy)
    # the two formulas agree exactly for a genuine right triangle; when they do, T = xy
    if T_legs == T_in:
        assert T_in == xx * yy
        assert (rr + xx) ** 2 + (rr + yy) ** 2 == (xx + yy) ** 2
assert r * (r + 29) == 35 * r == 210
assert 2 * area == r * r + r * x + r * y + x * y        # 2T = (r+x)(r+y)
assert area == r * r + r * x + r * y                     # T = r * (half perimeter)
assert (r + x + r + y + x + y) / 2 == 35                 # half perimeter

# --- 4. Traps.
assert x * y / 2 == 105                  # A: halving xy
assert r * 29 == 174                     # B: r * AB instead of r * s
assert 20 * 21 == 420                    # E: legs multiplied, not halved
# D 240 (and E 420): too big. a^2 + b^2 = 841, (a-b)^2 >= 0 -> ab <= 841/2 -> area <= 210.25
assert Fr(841, 4) == Fr(21025, 100) and 240 > Fr(841, 4) and 420 > Fr(841, 4) and 210 <= Fr(841, 4)
best = max(29 * math.cos(t / 1e4) * 29 * math.sin(t / 1e4) / 2 for t in range(1, 15708))
assert abs(best - 210.25) < 1e-3
choices = [105, 174, 210, 240, 420]
assert choices.index(210) == 2           # correct_index 2 -> C

# --- 5. Hidden pattern: CG:GF = c : (c + r) in every right triangle.
for a, b in [(3, 4), (5, 12), (8, 15), (20, 21), (7, 24), (12, 16), (1, 2)]:
    rr, *_, ratio = geometry(a, b)
    c = math.hypot(a, b)
    assert abs(ratio - c / (c + rr)) < 1e-9
assert Fr(29, 29 + 6) == Fr(29, 35)

# --- 6. Variant: right triangle, AB = 20, CG:GF = 5:6. Area?  -> 96 (legs 12, 16, r = 4).
# CG/GF = 20 r / xy = 5/6 -> xy = 24 r ; T = xy = r (r + 20) -> r = 4 -> T = 96
assert [rr for rr in range(1, 100) if 24 * rr == rr * (rr + 20)] == [4]
assert Fr(5, 6) == Fr(20, 24)
rv, xv, yv, *_, ratio_v = geometry(12, 16)
assert abs(rv - 4) < 1e-12 and abs(ratio_v - 5 / 6) < 1e-12
assert sorted([round(xv), round(yv)]) == [8, 12] and 8 * 12 == 96 == 12 * 16 // 2
hv = []
prev = None
for k in range(1, N):
    th = k / N * math.pi / 2
    val = geometry(20 * math.cos(th), 20 * math.sin(th))[-1] - 5 / 6
    if prev is not None and (val > 0) != (prev > 0):
        hv.append(round(20 * math.cos(th) * 20 * math.sin(th) / 2, 2))
    prev = val
print("variant areas:", hv)
assert len(hv) == 2 and all(abs(h - 96) < 0.05 for h in hv)
print("all checks pass: answer C = 210, variant = 96")

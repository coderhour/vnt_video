"""verify.py for 2026-12-14-closer-to-center (amc_practice_amc8_mixed_template:c1-587).

Square ABCD, side 4: A(0,0) B(4,0) C(4,4) D(0,4), center O(2,2), M = midpoint of CD = (2,4).
P(closer to O than to each of A, B, C, D, M) = ?   Bank: correct_index 1 = 7/16.
Exact polygon clipping with Fractions + a grid / Monte Carlo cross-check.
"""
from fractions import Fraction as F
import random

A, B, C, D = (0, 0), (4, 0), (4, 4), (0, 4)
O, M = (2, 2), (2, 4)
SQ = [A, B, C, D]
CHOICES = [F(3, 8), F(7, 16), F(1, 2), F(9, 16), F(5, 8)]
CORRECT_INDEX = 1


def clip(poly, X):
    """Keep the part of poly closer to O than to X (half-plane 2(X-O).P <= |X|^2 - |O|^2)."""
    a, b = 2 * (X[0] - O[0]), 2 * (X[1] - O[1])
    c = X[0] ** 2 + X[1] ** 2 - O[0] ** 2 - O[1] ** 2
    f = lambda P: c - (a * P[0] + b * P[1])  # >= 0 inside
    out = []
    for i in range(len(poly)):
        P, Q = poly[i], poly[(i + 1) % len(poly)]
        fp, fq = f(P), f(Q)
        if fp >= 0:
            out.append(P)
        if (fp >= 0) != (fq >= 0):
            t = F(fp) / F(fp - fq)
            out.append((P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])))
    return out


def area(poly):
    s = 0
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % len(poly)]
        s += F(x1) * y2 - F(x2) * y1
    return abs(s) / 2


def region(rivals, poly=SQ):
    for X in rivals:
        poly = clip(poly, X)
    return poly


# --- main answer ---
diamond = region([A, B, C, D])
assert area(diamond) == 8, area(diamond)                       # tilted square = 8
assert set(diamond) == {(2, 0), (4, 2), (2, 4), (0, 2)}  # joins the side midpoints
assert all(area([X, (2, X[1]), (X[0], 2)]) == 2 for X in SQ)  # each corner triangle: legs 2, area 2
assert 16 - 4 * 2 == 8

# halfway line O|A: x + y = 2 passes through the midpoints of AB (2,0) and AD (0,2)
for P in [(2, 0), (0, 2)]:
    assert (P[0] - O[0]) ** 2 + (P[1] - O[1]) ** 2 == (P[0] - A[0]) ** 2 + (P[1] - A[1]) ** 2

# M is two straight above O; halfway line is y = 3, one above O
assert M[0] == O[0] and M[1] - O[1] == 2
half_OM = clip([(0, 0), (4, 0), (4, 4), (0, 4)], M)
assert max(p[1] for p in half_OM) == 3
# tip of the tilted square above y = 3: base 2 (x from 1 to 3), height 1, area 1
tip = [(1, 3), (3, 3), (2, 4)]
assert area(tip) == 1 and F(1, 2) * 2 * 1 == 1

ans_region = region([A, B, C, D, M])
ans = area(ans_region) / 16
assert area(ans_region) == 8 - 1 == 7
assert ans == F(7, 16) == CHOICES[CORRECT_INDEX], ans

# --- solution 2: start from O-vs-M strip (below y=3): 3 tall, 4 wide = 12 ---
strip = region([M])
assert area(strip) == 12 == 3 * 4
cutA = area(strip) - area(clip(strip, A))
cutB = area(strip) - area(clip(strip, B))
cutC = area(strip) - area(clip(strip, C))
cutD = area(strip) - area(clip(strip, D))
assert cutA == cutB == 2          # big corner triangles, legs 2
assert cutC == cutD == F(1, 2)    # tiny triangles, legs 1
# corner C's cut inside the strip: x + y > 6, y < 3 -> triangle (3,3),(4,3),(4,2), legs 1
assert area([(3, 3), (4, 3), (4, 2)]) == F(1, 2)
assert 12 - 4 - 1 == 7

# --- traps ---
# C: forget M -> 8/16 = 1/2 (bank note)
assert area(diamond) / 16 == F(1, 2) == CHOICES[2]
# D: add the tip back -> 9/16 (bank note)
assert (8 + 1) / F(16) == F(9, 16) == CHOICES[3]
# A: "that's what you'd get if you also sliced a tip off the bottom" (as if a midpoint on AB were a rival)
fake = region([A, B, C, D, M, (2, 0)])
assert area(fake) == 6 and area(fake) / 16 == F(3, 8) == CHOICES[0]
# E: 5/8 = 10/16, more than the whole tilted square (8/16), and O's region sits inside it
assert CHOICES[4] == F(10, 16) and F(10, 16) > F(8, 16)
assert area(ans_region) <= area(diamond)

# --- variant: rivals = 4 corners + all 4 side midpoints -> 1/4, region = square [1,3]^2 ---
mids = [(2, 0), (4, 2), (2, 4), (0, 2)]
var = region([A, B, C, D] + mids)
assert area(var) == 8 - 4 * 1 == 4
assert area(var) / 16 == F(1, 4)
assert set(var) == {(1, 1), (3, 1), (3, 3), (1, 3)}  # a plain square
assert F(1, 4) not in CHOICES[1:2]  # variant answer differs from the main answer

# --- brute-force cross-checks ---
def closest_is_O(x, y, rivals):
    dO = (x - 2) ** 2 + (y - 2) ** 2
    return all(dO < (x - X[0]) ** 2 + (y - X[1]) ** 2 for X in rivals)

N = 800  # midpoint grid
for rivals, target in [([A, B, C, D, M], F(7, 16)), ([A, B, C, D] + mids, F(1, 4)), ([A, B, C, D], F(1, 2))]:
    hits = sum(closest_is_O((i + 0.5) * 4 / N, (j + 0.5) * 4 / N, rivals) for i in range(N) for j in range(N))
    assert abs(hits / N ** 2 - float(target)) < 2e-3, (hits / N ** 2, target)

rng = random.Random(587)
T = 200000
hits = sum(closest_is_O(rng.uniform(0, 4), rng.uniform(0, 4), [A, B, C, D, M]) for _ in range(T))
assert abs(hits / T - 7 / 16) < 0.005

# --- pre-pause figure: no grid, no halfway lines, no shading (nothing to measure the answer by).
# The only labelled length is the side 4; the answer is a share, so no length can act as a ruler for it.
print("OK: answer 7/16 (choice B), variant 1/4; traps 3/8, 1/2, 9/16, 5/8 checked")

# spoken extras
assert F(1, 2) * 2 * 2 == 2 and 16 - 4 * 2 == 8 and 8 - 1 == 7
assert (8 - 4) == 4 and F(4, 16) == F(1, 4)
assert 12 - (2 + 2) - (F(1, 2) + F(1, 2)) == 7
print("spoken numbers OK")

"""Verify 2026-12-01-touch-point-triangle (amc_practice_amc10_geometry_template:c1-298).

Triangle 13-14-15; the incircle touches the sides at D (on BC), E (on CA), F (on AB).
Area of triangle DEF = 1344/65 (choice C, correct_index 2).
"""
from fractions import Fraction as Fr
import math


def shoelace2(P, Q, R):
    """Twice the signed area (the shoelace total before halving)."""
    return (P[0] * (Q[1] - R[1]) + Q[0] * (R[1] - P[1]) + R[0] * (P[1] - Q[1]))


def lerp(P, Q, t):
    return (P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1]))


def solve(B, C, A):
    a = math.dist(B, C); b = math.dist(C, A); c = math.dist(A, B)
    return a, b, c


# ---------- main problem: coordinates (exact) ----------
B, C, A = (Fr(0), Fr(0)), (Fr(14), Fr(0)), (Fr(5), Fr(12))
# A is at (5, 12): 5^2 + 12^2 = 13^2 and 9^2 + 12^2 = 15^2
assert 5**2 + 12**2 == 13**2 and 9**2 + 12**2 == 15**2
AB, BC, CA = 13, 14, 15
K = Fr(1, 2) * 14 * 12
assert K == 84
# Heron cross-check
s = Fr(AB + BC + CA, 2)
assert s == 21 and s * (s - 13) * (s - 14) * (s - 15) == 84**2

# tangent lengths x (at A), y (at B), z (at C)
x, y, z = s - BC, s - CA, s - AB
assert (x, y, z) == (7, 6, 8)
assert x + y == AB and y + z == BC and z + x == CA

# Solution 1: whole minus three corners, corner = K * (t/side1) * (t/side2)
cA = K * Fr(7, 13) * Fr(7, 15)
cB = K * Fr(6, 13) * Fr(6, 14)
cC = K * Fr(8, 14) * Fr(8, 15)
assert (cA, cB, cC) == (Fr(1372, 65), Fr(216, 13), Fr(128, 5))
assert (cA * 65, cB * 65, cC * 65) == (1372, 1080, 1664)
assert (cA + cB + cC) * 65 == 4116 and K * 65 == 5460
ans = K - cA - cB - cC
assert ans == Fr(1344, 65)
assert ans / K == Fr(16, 65)
assert 20 < ans < 21  # "just under twenty-one"

# Solution 2: coordinates + shoelace
D = lerp(B, C, Fr(6, 14)); F = lerp(B, A, Fr(6, 13)); E = lerp(C, A, Fr(8, 15))
assert D == (6, 0)
assert F == (Fr(30, 13), Fr(72, 13))
assert E == (Fr(46, 5), Fr(32, 5))
# shoelace terms as shown on screen: 6*(32/5-72/13) + 46/5*(72/13 - 0) + 30/13*(0 - 32/5)
t1 = 6 * (Fr(32, 5) - Fr(72, 13)); t2 = Fr(46, 5) * Fr(72, 13); t3 = Fr(30, 13) * (0 - Fr(32, 5))
assert Fr(32, 5) - Fr(72, 13) == Fr(56, 65)
assert (t1, t2, t3) == (Fr(336, 65), Fr(3312, 65), Fr(-960, 65))
tot = t1 + t2 + t3
assert tot == Fr(2688, 65) == shoelace2(D, E, F)
assert tot / 2 == ans

# touch points really are on the incircle: incenter (6,4), r = K/s = 4
I = (Fr(6), Fr(4)); r = K / s
assert r == 4
for P in (D, E, F):
    assert (P[0] - I[0])**2 + (P[1] - I[1])**2 == r**2
# and the radius to each touch point is perpendicular to its side
for P, (U, V) in ((D, (B, C)), (E, (C, A)), (F, (A, B))):
    assert (P[0] - I[0]) * (V[0] - U[0]) + (P[1] - I[1]) * (V[1] - U[1]) == 0

# Solution check 3 (not in video): r^2/2 * (sinA + sinB + sinC)
sinA, sinB, sinC = 2 * K / (13 * 15), 2 * K / (13 * 14), 2 * K / (14 * 15)
assert r**2 / 2 * (sinA + sinB + sinC) == ans

# independent float brute force: incircle by numeric search of the point equidistant to all sides
def dist_line(P, U, V):
    return abs((V[0]-U[0])*(U[1]-P[1]) - (U[0]-P[0])*(V[1]-U[1])) / math.dist(U, V)
fB, fC, fA = (0.0, 0.0), (14.0, 0.0), (5.0, 12.0)
best = None
for i in range(0, 1401):
    for j in range(0, 1201):
        P = (i / 100, j / 100)
        d = [dist_line(P, fB, fC), dist_line(P, fC, fA), dist_line(P, fA, fB)]
        sc = max(d) - min(d)
        if best is None or sc < best[0]:
            best = (sc, P)
assert best[1] == (6.0, 4.0)

# ---------- choices ----------
choices = [Fr(336, 65), Fr(672, 65), Fr(1344, 65), Fr(21), Fr(2688, 65)]
assert choices.index(ans) == 2  # correct_index 2
assert choices[4] == tot            # E: forgot the 1/2 in shoelace
assert choices[1] == ans / 2        # B: halved the leftover
assert choices[0] == ans / 4        # A: halved twice
# D: midpoint (medial) triangle = K/4 = 21, also the semiperimeter
M1, M2, M3 = lerp(B, C, Fr(1, 2)), lerp(C, A, Fr(1, 2)), lerp(A, B, Fr(1, 2))
assert abs(shoelace2(M1, M2, M3)) / 2 == 21 == K / 4 == s
assert D != M1 and M1 == (7, 0)

# ---------- variant: right triangle 6-8-10 ----------
# right angle at C; legs CB = 6, CA = 8, hypotenuse AB = 10
vC, vB, vA = (Fr(0), Fr(0)), (Fr(6), Fr(0)), (Fr(0), Fr(8))
vK = Fr(1, 2) * 6 * 8
assert vK == 24
vs = Fr(6 + 8 + 10, 2)
assert vs == 12
tC, tA, tB = vs - 10, vs - 6, vs - 8   # tangent piece = s minus opposite side
assert (tC, tA, tB) == (2, 6, 4)
k_C = vK * Fr(2, 6) * Fr(2, 8)
k_A = vK * Fr(6, 8) * Fr(6, 10)
k_B = vK * Fr(4, 6) * Fr(4, 10)
assert (k_C, k_A, k_B) == (2, Fr(54, 5), Fr(32, 5))
vans = vK - k_C - k_A - k_B
assert vans == Fr(24, 5)
# coordinates cross-check
vD = lerp(vC, vB, Fr(2, 6)); vE = lerp(vC, vA, Fr(2, 8)); vF = lerp(vA, vB, Fr(6, 10))
assert abs(shoelace2(vD, vE, vF)) / 2 == vans
vI = (Fr(2), Fr(2))
for P in (vD, vE, vF):
    assert (P[0] - vI[0])**2 + (P[1] - vI[1])**2 == 4

# ---------- figure sanity: DEF not secretly isosceles / right ----------
def d2(P, Q): return (P[0]-Q[0])**2 + (P[1]-Q[1])**2
sides = sorted([d2(D, E), d2(E, F), d2(F, D)])
assert len(set(sides)) == 3 and sides[0] + sides[1] != sides[2]

print("main answer", ans, "=", float(ans), "| variant", vans)
print("all checks passed")

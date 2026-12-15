"""Checks for 2026-12-15-two-centers-one-apart (amc_practice_amc10_geometry_template:c1-297).
Triangle 13-14-15: distance between incenter I and circumcenter O. Answer sqrt(65)/8 (choice A)."""
from fractions import Fraction as F
import math, random

def dist2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2

# --- Solution 1: coordinates -------------------------------------------------
B, C = (F(0), F(0)), (F(14), F(0))
# height splits 14 into 5 + 9: 5-12-13 and 9-12-15
assert 5 + 9 == 14 and 5**2 + 12**2 == 13**2 and 9**2 + 12**2 == 15**2
A = (F(5), F(12))
assert dist2(A, B) == 13**2 and dist2(A, C) == 15**2 and dist2(B, C) == 14**2
area = F(1, 2) * 14 * 12
assert area == 84
s = F(13 + 14 + 15, 2)
assert s == 21
r = area / s
assert r == 4                                   # 21 r = 84
# equal tangents: from B x, from C 14-x, from A 13-x; (13-x)+(14-x)=15
x = F(27 - 15, 2)
assert x == 6 and (13 - x) + (14 - x) == 15
I = (x, r)
# check I by the weighted-vertex formula (a*A + b*B + c*C)/(a+b+c)
a, b, c = 14, 15, 13                            # a=BC, b=CA, c=AB
Iw = ((a * A[0] + b * B[0] + c * C[0]) / (a + b + c), (a * A[1] + b * B[1] + c * C[1]) / (a + b + c))
assert Iw == I == (6, 4)
# I is distance r from all three sides (line AB: 12x - 5y = 0, line AC: 12x + 9y - 168 = 0)
assert abs(12 * I[0] - 5 * I[1]) / 13 == r and abs(12 * I[0] + 9 * I[1] - 168) / 15 == r

# circumcenter: x = 7; 7^2 + y^2 = 2^2 + (12 - y)^2  ->  49 = 148 - 24 y  ->  24 y = 99
assert 4 + 144 - 49 == 99
y = F(99, 24)
assert y == F(33, 8)
O = (F(7), y)
assert dist2(O, A) == dist2(O, B) == dist2(O, C) == F(65, 8) ** 2

d2 = dist2(O, I)
assert O[0] - I[0] == 1 and O[1] - I[1] == F(1, 8) and F(4) == F(32, 8)
assert d2 == 1 + F(1, 64) == F(65, 64)
OI = math.sqrt(65) / 8
assert abs(math.sqrt(d2) - OI) < 1e-12
assert 65 > 64 and OI > 1                       # hook: just MORE than one unit apart
print("OI = sqrt(65)/8 =", OI)

# --- Solution 2: Euler's formula OI^2 = R^2 - 2Rr ----------------------------
assert 13 * 14 * 15 == 2730 and 4 * 84 == 336
R = F(13 * 14 * 15, 4 * 84)
assert R == F(65, 8)
assert R * R == F(4225, 64) and 2 * R * r == 65 and F(65) == F(4160, 64)
assert R * R - 2 * R * r == F(65, 64) == d2

# acute triangle, so O is inside (and I always is)
assert 15**2 < 13**2 + 14**2

# --- choices -----------------------------------------------------------------
choices = [math.sqrt(65) / 8, math.sqrt(65) / 4, 3 * math.sqrt(65) / 8, math.sqrt(65) / 2, math.sqrt(65)]
correct_index = 0
assert min(range(5), key=lambda i: abs(choices[i] - OI)) == correct_index
print("choice decimals:", [round(v, 3) for v in choices])   # 1.008, 2.016, 3.023, 4.031, 8.062
assert [round(v) for v in choices] == [1, 2, 3, 4, 8]

# trap E: sqrt(2Rr) with R^2 dropped (bank's choice note)
assert 2 * R * r == 65
# trap D: O put at the midpoint of the longest side AC (only true in a right triangle)
M = ((A[0] + C[0]) / 2, (A[1] + C[1]) / 2)
assert M == (F(19, 2), 6) and dist2(M, I) == F(49, 4) + 4 == F(65, 4)   # -> sqrt(65)/2
assert dist2(M, A) != dist2(M, B)               # the midpoint is NOT equally far from B
# trap B: both diameters plugged into the shortcut: (2R)^2 - 2(2R)(2r) = 4(R^2 - 2Rr)
assert (2 * R) ** 2 - 2 * (2 * R) * (2 * r) == F(65, 16)                 # -> sqrt(65)/4
# trap C: three times the true distance, about 3 units: too far for "1 across, 1/8 up"

# brute-force numeric check: find I and O by search, independently of the algebra
random.seed(1)
def sides_dist(p):
    (px, py) = p
    return (py, abs(12 * px - 5 * py) / 13, abs(12 * px + 9 * py - 168) / 15)
best = min(((i / 200, j / 200) for i in range(0, 14 * 200 + 1, 1) for j in range(0, 12 * 200 + 1, 4)),
           key=lambda p: max(sides_dist(p)) - min(sides_dist(p)))
assert abs(best[0] - 6) < 0.02 and abs(best[1] - 4) < 0.03
bestO = min(((i / 400, j / 400) for i in range(6 * 400, 8 * 400) for j in range(3 * 400, 5 * 400, 2)),
            key=lambda p: abs(dist2(p, (5, 12)) - dist2(p, (0, 0))) + abs(dist2(p, (14, 0)) - dist2(p, (0, 0))))
assert abs(bestO[0] - 7) < 0.01 and abs(bestO[1] - 4.125) < 0.01

# --- Variant: 6-8-10 right triangle -> sqrt(5) --------------------------------
B2, A2, C2 = (F(0), F(0)), (F(0), F(6)), (F(8), F(0))
assert dist2(A2, C2) == 100
area2 = F(1, 2) * 6 * 8
s2 = F(6 + 8 + 10, 2)
assert area2 == 24 and s2 == 12
r2 = area2 / s2
assert r2 == 2
I2 = (r2, r2)                                   # legs on the axes: 2 from each leg
assert abs(6 * I2[0] + 8 * I2[1] - 48) / 10 == r2   # and 2 from the hypotenuse 6x + 8y = 48
O2 = ((A2[0] + C2[0]) / 2, (A2[1] + C2[1]) / 2)
assert O2 == (4, 3) and dist2(O2, A2) == dist2(O2, B2) == dist2(O2, C2) == 25
assert O2[0] - I2[0] == 2 and O2[1] - I2[1] == 1
assert dist2(O2, I2) == 5
R2 = F(5)
assert R2 * R2 - 2 * R2 * r2 == 5               # Euler agrees
print("variant: sqrt(5) =", math.sqrt(5))
print("all checks passed")

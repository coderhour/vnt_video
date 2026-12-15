"""Verification for amc_practice_amc10_geometry_template:c5-112.

AB = 10, AC = 12, circumradius R = 15/2. Sum of all possible BC?  Expected: 8*sqrt(5) (choice E, correct_index 4).
Run: python3 verify.py  (asserts everything, prints a summary)
"""
import math
from fractions import Fraction as F

R = 7.5
AB, AC = 10.0, 12.0


def circumradius(a, b, c):
    s = (a + b + c) / 2
    k2 = s * (s - a) * (s - b) * (s - c)
    if k2 <= 0:
        return None
    return a * b * c / (4 * math.sqrt(k2))


# ---------- 1. brute force: scan every BC, find where the circumradius is 7.5 ----------
def f(x):
    r = circumradius(x, AC, AB)
    return None if r is None else r - R


roots = []
N = 200000
lo, hi = abs(AC - AB) + 1e-9, AC + AB - 1e-9
xs = [lo + (hi - lo) * i / N for i in range(N + 1)]
for x0, x1 in zip(xs, xs[1:]):
    f0, f1 = f(x0), f(x1)
    if f0 is None or f1 is None:
        continue
    if f0 == 0 or f0 * f1 < 0:
        a, b = x0, x1
        for _ in range(200):
            m = (a + b) / 2
            if f(a) * f(m) <= 0:
                b = m
            else:
                a = m
        roots.append((a + b) / 2)
assert len(roots) == 2, roots
r5 = math.sqrt(5)
assert abs(roots[0] - (4 * r5 - 6)) < 1e-9 and abs(roots[1] - (4 * r5 + 6)) < 1e-9, roots
total = sum(roots)
assert abs(total - 8 * r5) < 1e-9

choices = {"A": 4 * r5 - 6, "B": 4 * r5, "C": 12.0, "D": 4 * r5 + 6, "E": 8 * r5}
correct_index = 4
assert min(choices, key=lambda k: abs(choices[k] - total)) == "ABCDE"[correct_index]

# ---------- 2. the steps of Solution 1 (exact) ----------
D = 2 * F(15, 2)                     # diameter 15
AH = F(10) * 12 / D                  # AB/AD = AH/AC
assert AH == 8
BH2 = 10 ** 2 - AH ** 2
CH2 = 12 ** 2 - AH ** 2
assert BH2 == 36 and CH2 == 80       # BH = 6, CH = sqrt80 = 4 sqrt5
assert 4 ** 2 * 5 == 80
BH, CH = 6.0, 4 * r5
assert CH > BH                       # so "H past C" (BC = BH - CH) is negative: impossible
assert BH - CH < 0

# ---------- 3. Solution 2: R = abc/(4K) with K = BC*AH/2  ->  R = AB*AC/(2 AH), BC cancels ----------
for bc in roots:
    K = bc * 8 / 2
    assert abs(AB * AC * bc / (4 * K) - R) < 1e-12
assert F(10 * 12, 2 * 8) == F(15, 2)

# ---------- 4. figure coordinates (math coords, y up): H = (0,0), A = (0,8), B = (-6,0), B' = (6,0), C = (4 sqrt5, 0) ----------
A = (0.0, 8.0); H = (0.0, 0.0); B1 = (-6.0, 0.0); B2 = (6.0, 0.0); C = (4 * r5, 0.0)
dist = lambda P, Q: math.hypot(P[0] - Q[0], P[1] - Q[1])


def circumcenter(P, Q, S):
    ax, ay = P; bx, by = Q; cx, cy = S
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax**2 + ay**2) * (by - cy) + (bx**2 + by**2) * (cy - ay) + (cx**2 + cy**2) * (ay - by)) / d
    uy = ((ax**2 + ay**2) * (cx - bx) + (bx**2 + by**2) * (ax - cx) + (cx**2 + cy**2) * (bx - ax)) / d
    return (ux, uy)


for Bp in (B1, B2):
    assert abs(dist(A, Bp) - 10) < 1e-12 and abs(dist(A, C) - 12) < 1e-12
    O = circumcenter(A, Bp, C)
    assert abs(dist(O, A) - 7.5) < 1e-9 and abs(dist(O, Bp) - 7.5) < 1e-9 and abs(dist(O, C) - 7.5) < 1e-9
    Dp = (2 * O[0] - A[0], 2 * O[1] - A[1])          # other end of the diameter from A
    # right angle at B (angle in a semicircle)
    v1 = (A[0] - Bp[0], A[1] - Bp[1]); v2 = (Dp[0] - Bp[0], Dp[1] - Bp[1])
    assert abs(v1[0] * v2[0] + v1[1] * v2[1]) < 1e-9
    # C and D on the same side of chord AB -> angle ADB = angle ACB (same arc AB)
    cross = lambda P: (Bp[0] - A[0]) * (P[1] - A[1]) - (Bp[1] - A[1]) * (P[0] - A[0])
    assert cross(C) * cross(Dp) > 0

    def ang(P, Q, S):  # angle at Q
        a = (P[0] - Q[0], P[1] - Q[1]); b = (S[0] - Q[0], S[1] - Q[1])
        return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))))
    assert abs(ang(A, Dp, Bp) - ang(A, C, Bp)) < 1e-9
    print("triangle B=", Bp, "O=", tuple(round(t, 3) for t in O), "D=", tuple(round(t, 3) for t in Dp),
          "angles A,B,C =", round(ang(Bp, A, C), 2), round(ang(A, Bp, C), 2), round(ang(A, C, Bp), 2))

# inside case: angle A is about 85 deg (NOT a right angle; never mark it as one)
O1 = circumcenter(A, B1, C)
assert abs(O1[0] - (4 * r5 - 6) / 2) < 1e-9

# ---------- 5. traps ----------
assert abs(choices["A"] - roots[0]) < 1e-12           # only the outside case
assert abs(choices["D"] - roots[1]) < 1e-12           # only the inside case
assert abs(choices["B"] - total / 2) < 1e-12          # average instead of sum
assert choices["C"] == 2 * BH                         # doubling BH instead of CH
assert abs(total - 2 * CH) < 1e-12                    # the sum is twice CH

# ---------- 6. variant: AB = 15, AC = 20, R = 25/2 -> sum 32 ----------
vR, vAB, vAC = 12.5, 15.0, 20.0
vroots = []
lo, hi = abs(vAC - vAB) + 1e-9, vAC + vAB - 1e-9
g = lambda x: (circumradius(x, vAC, vAB) or 0) - vR
xs = [lo + (hi - lo) * i / N for i in range(N + 1)]
for x0, x1 in zip(xs, xs[1:]):
    if g(x0) * g(x1) < 0 or g(x0) == 0:
        a, b = x0, x1
        for _ in range(200):
            m = (a + b) / 2
            if g(a) * g(m) <= 0:
                b = m
            else:
                a = m
        vroots.append((a + b) / 2)
# BC = 25 makes a right angle at A (circumradius = 25/2 exactly at the edge of the scan); check it directly
assert abs(circumradius(25.0, vAC, vAB) - vR) < 1e-9
assert abs(circumradius(7.0, vAC, vAB) - vR) < 1e-9
vals = sorted(set([round(v, 6) for v in vroots] + [25.0]))
assert vals == [7.0, 25.0], vals
vAH = F(15 * 20, 25)
assert vAH == 12 and 15**2 - 12**2 == 81 and 20**2 - 12**2 == 256   # BH = 9, CH = 16
assert 16 + 9 == 25 and 16 - 9 == 7 and 25 + 7 == 32 == 2 * 16
assert 9 - 16 < 0

print("roots:", roots, "sum:", total, "= 8 sqrt5 =", 8 * r5)
print("variant values:", vals, "sum:", sum(vals))
print("ALL CHECKS PASSED")

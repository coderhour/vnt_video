"""Verify amc_practice_amc10_mock_test_template:c2-030 (triangle 13-14-15, area of triangle O I H).

Every center is derived from its DEFINITION (not a closed formula), with exact fractions, then cross-checked
numerically. Every number the narration says is asserted below.
Run: python3 studio/src/videos/2026-12-15-sticker-three-centers/verify.py
"""
from fractions import Fraction as F
import itertools, math

def sq(v): return v * v
def d2(P, Q): return sq(P[0] - Q[0]) + sq(P[1] - Q[1])

def solve2(a1, b1, c1, a2, b2, c2):
    """a1 x + b1 y = c1, a2 x + b2 y = c2 (exact)."""
    det = a1 * b2 - a2 * b1
    assert det != 0
    return (F(c1 * b2 - c2 * b1, 1) / det, F(a1 * c2 - a2 * c1, 1) / det)

def place(AB, BC, CA):
    """B=(0,0), C=(BC,0), A from |AB|, |AC| by brute search over whole-number points (A is a lattice point here)."""
    for x in range(-50, 51):
        for y in range(1, 51):
            if x * x + y * y == AB * AB and (BC - x) ** 2 + y * y == CA * CA:
                return (F(x), F(y))
    raise AssertionError("no lattice A")

def circumcenter(A, B, C):
    # |PA|^2 = |PB|^2 and |PB|^2 = |PC|^2  -> two linear equations
    eqs = []
    for P, Q in ((A, B), (B, C)):
        eqs += [2 * (Q[0] - P[0]), 2 * (Q[1] - P[1]), sq(Q[0]) + sq(Q[1]) - sq(P[0]) - sq(P[1])]
    O = solve2(*eqs)
    assert d2(O, A) == d2(O, B) == d2(O, C)
    return O

def orthocenter(A, B, C):
    # altitude from A: (P-A).(C-B)=0 ; altitude from B: (P-B).(A-C)=0
    H = solve2(C[0] - B[0], C[1] - B[1], A[0] * (C[0] - B[0]) + A[1] * (C[1] - B[1]),
               A[0] - C[0], A[1] - C[1], B[0] * (A[0] - C[0]) + B[1] * (A[1] - C[1]))
    # third altitude passes too
    assert (H[0] - C[0]) * (B[0] - A[0]) + (H[1] - C[1]) * (B[1] - A[1]) == 0
    return H

def dist_to_line_sq(P, Q, R):
    """squared distance from P to line QR."""
    cross = (R[0] - Q[0]) * (P[1] - Q[1]) - (R[1] - Q[1]) * (P[0] - Q[0])
    return F(cross * cross) / d2(Q, R)

def incenter(A, B, C, r):
    """Brute: the point at distance r from all three side lines, inside the triangle.
    Search the grid of quarter-units, then confirm exactly."""
    hits = []
    for i in range(0, 4 * 30 + 1):
        for j in range(1, 4 * 30 + 1):
            P = (F(i, 4), F(j, 4))
            if all(dist_to_line_sq(P, Q, R) == r * r for Q, R in ((A, B), (B, C), (C, A))):
                hits.append(P)
    inside = [P for P in hits if area_signed(P, B, C) > 0 and area_signed(A, P, C) > 0 and area_signed(A, B, P) > 0] \
        or [P for P in hits if area_signed(P, B, C) < 0 and area_signed(A, P, C) < 0 and area_signed(A, B, P) < 0]
    assert len(inside) == 1, hits
    return inside[0]

def area_signed(P, Q, R):
    return F((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1]), 2)

def area(P, Q, R): return abs(area_signed(P, Q, R))

def float_check(A, B, C, O, I, H):
    """independent float check with the classic weighted incenter."""
    a = math.dist(B, C); b = math.dist(C, A); c = math.dist(A, B)
    Ix = (a * A[0] + b * B[0] + c * C[0]) / (a + b + c); Iy = (a * A[1] + b * B[1] + c * C[1]) / (a + b + c)
    assert abs(Ix - I[0]) < 1e-12 and abs(Iy - I[1]) < 1e-12
    # Euler: H = A + B + C - 2 O
    assert H == (A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1])

# ---------------- main problem ----------------
AB, BC, CA = 13, 14, 15
B, C = (F(0), F(0)), (F(BC), F(0))
A = place(AB, BC, CA)
assert A == (5, 12)                                     # "A is at five, twelve"
assert 5 ** 2 + 12 ** 2 == 13 ** 2 and 9 ** 2 + 12 ** 2 == 15 ** 2 and 5 + 9 == 14
T = area(A, B, C)
assert T == F(1, 2) * 14 * 12 == 84                     # "one half, times fourteen, times twelve: eighty-four"
per = AB + BC + CA
assert per == 42 and per / 2 == 21                      # "bases add to forty-two", "twenty-one"
r = T / 21
assert r == 4                                           # "the radius is four"
assert F(13 + 14 - 15, 2) == 6                          # touch point six from B
I = incenter(A, B, C, r)
assert I == (6, 4)                                      # "point I is at six, four"
# touch point on BC is directly below I, at x = 6
O = circumcenter(A, B, C)
assert O[0] == 7                                        # middle of BC, seven across
y = O[1]
assert 7 ** 2 + y * y == 2 ** 2 + (12 - y) ** 2          # "forty-nine plus y squared equals four plus, twelve minus y, squared"
assert 24 * y == 99 and O == (7, F(33, 8))              # "twenty-four y is ninety-nine", "seven, thirty-three over eight"
H = orthocenter(A, B, C)
assert H[0] == 5                                        # altitude from A straight down, five across
D = (F(5), F(0))                                        # foot of altitude from A
BD, DC, AD = 5, 9, 12
assert F(BD * DC, AD) == F(15, 4) and H == (5, F(15, 4))  # "H D over five equals nine over twelve", H D = 15/4
float_check(A, B, C, O, I, H)

# Solution 1: measure from H (no negatives): I = (1, 1/4), O = (2, 3/8)
Ih = (I[0] - H[0], I[1] - H[1]); Oh = (O[0] - H[0], O[1] - H[1])
assert Ih == (1, F(1, 4)) and Oh == (2, F(3, 8))
p1 = Oh[0] * Ih[1]; p2 = Ih[0] * Oh[1]
assert p1 == F(1, 2) and p2 == F(3, 8)                  # "two times one quarter is one half", "one times three eighths"
cross = p1 - p2
assert cross == F(1, 8)                                 # "one half minus three eighths is one eighth"
ans = cross / 2
assert ans == F(1, 16) == area(O, I, H)

choices = [F(1, 48), F(1, 32), F(1, 16), F(1, 8), F(1, 4)]
correct_index = 2
assert choices[correct_index] == ans
assert [c for c in choices if c == area(O, I, H)] == [F(1, 16)]

# Brute-force cross-check of the area: count fine lattice points (Pick-style Monte Carlo on a 1/N grid)
N = 960
cnt = 0
xs = [float(v) for v in (O[0], I[0], H[0])]; ys = [float(v) for v in (O[1], I[1], H[1])]
def inside(px, py):
    s1 = area_signed(O, I, (px, py)); s2 = area_signed(I, H, (px, py)); s3 = area_signed(H, O, (px, py))
    return (s1 >= 0 and s2 >= 0 and s3 >= 0) or (s1 <= 0 and s2 <= 0 and s3 <= 0)
for i in range(int(min(xs) * N), int(max(xs) * N) + 1):
    for j in range(int(min(ys) * N), int(max(ys) * N) + 1):
        if inside(F(2 * i + 1, 2 * N), F(2 * j + 1, 2 * N)):
            cnt += 1
assert abs(cnt / N ** 2 - 1 / 16) < 0.002, cnt / N ** 2

# Solution 2: centroid G, Euler line
G = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
assert G == (F(19, 3), 4)                               # "nineteen over three, four"
assert G[1] == I[1] == 4                                # same height as I
assert G[0] - I[0] == F(1, 3)                           # IG flat, one third long
assert O[1] - 4 == F(1, 8)                              # O one eighth above that line
assert area(I, G, O) == F(1, 2) * F(1, 3) * F(1, 8) == F(1, 48)
# G on OH, one third of the way from O
assert (G[0] - O[0]) * 3 == H[0] - O[0] and (G[1] - O[1]) * 3 == H[1] - O[1]
assert 3 * F(1, 48) == ans

# Bonus check of the vertical-cut picture (brief only): line OH at x = 6 is 1/16 below I
mid = ((O[0] + H[0]) / 2, (O[1] + H[1]) / 2)
assert mid[0] == I[0] and I[1] - mid[1] == F(1, 16)

# ---------------- traps as spoken ----------------
half_twice = cross / 2 / 2
assert half_twice == F(1, 32)                           # "halves one eighth twice" (bank note)
no_half = cross
assert no_half == F(1, 8)                               # "forgets the half" (bank note)
doubled = cross * 2
assert doubled == F(1, 4)                               # "doubles instead of halving" (bank note)
stop_at_IGO = area(I, G, O)
assert stop_at_IGO == F(1, 48)                          # "what you'd get if you stopped at triangle I G O"

# ---------------- variant: AB=17, BC=28, CA=25 (BC on the bottom) ----------------
vB, vC = (F(0), F(0)), (F(28), F(0))
vA = place(17, 28, 25)
assert vA == (8, 15)                                    # 8-15-17 and 20-15-25
assert 8 ** 2 + 15 ** 2 == 17 ** 2 and 20 ** 2 + 15 ** 2 == 25 ** 2 and 8 + 20 == 28
assert max(17, 25, 28) ** 2 < 17 ** 2 + 25 ** 2         # acute
vT = area(vA, vB, vC); assert vT == 210
vs = F(17 + 28 + 25, 2); assert vs == 35
vr = vT / vs; assert vr == 6
assert 35 - 25 == 10
vI = incenter(vA, vB, vC, vr); assert vI == (10, 6)
vO = circumcenter(vA, vB, vC); assert vO == (14, F(13, 6))
vH = orthocenter(vA, vB, vC); assert vH == (8, F(32, 3))
float_check(vA, vB, vC, vO, vI, vH)
oO = (vO[0] - vI[0], vO[1] - vI[1]); oH = (vH[0] - vI[0], vH[1] - vI[1])
assert oO == (4, -F(23, 6)) and oH == (-2, F(14, 3))    # "four right, twenty-three over six down", "two left, fourteen over three up"
assert 4 * F(14, 3) == F(56, 3) and 2 * F(23, 6) == F(23, 3)
vcross = 4 * F(14, 3) - 2 * F(23, 6)
assert vcross == 11 == abs(oO[0] * oH[1] - oH[0] * oO[1])
vans = vcross / 2
assert vans == F(11, 2) == area(vO, vI, vH)              # "eleven over two"

# ---------------- figures (brief) ----------------
# Pre-pause schematic bubble (NOT to scale) in px; main triangle drawn at 34 px/unit.
U = 34
bub = {"H": (1220, 650), "I": (1400, 470), "O": (1580, 600)}
implied = area(*[(F(x), F(y)) for x, y in bub.values()]) / (U * U)
nearest = min(choices, key=lambda c: abs(c - implied))
assert nearest != ans, (implied, nearest)
print("bubble implied area (units^2):", float(implied), "nearest choice:", nearest)
# shape check: bubble keeps the true orientation (H left, O right, I above line HO)
assert area_signed(H, O, I) > 0 and area_signed(*[(F(x), -F(y)) for x, y in (bub["H"], bub["O"], bub["I"])]) > 0

print("main answer:", ans, "choice index", correct_index)
print("I, O, H:", I, O, H, " G:", G)
print("variant answer:", vans)
print("all checks pass")

"""Verify c1-315 (rectangle ABCD area 72, E mid BC, F mid CD, AE/AF cross BD at P/Q; area APQ) and every spoken number."""
from fractions import Fraction as Fr
import math, random

def inter(p1, p2, p3, p4):
    """Intersection of line p1p2 with line p3p4 (exact Fractions)."""
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    a = x1 * y2 - y1 * x2
    b = x3 * y4 - y3 * x4
    return ((a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d)

def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2

def setup(w, h, f_frac=Fr(1, 2)):
    A, B, C, D = (Fr(0), Fr(0)), (w, Fr(0)), (w, h), (Fr(0), h)
    E = (w, h / 2)
    F = (w * f_frac, h)              # DF = f_frac * DC
    P = inter(A, E, B, D)
    Q = inter(A, F, B, D)
    return A, B, C, D, E, F, P, Q

def frac_on_BD(B, D, X):  # BX / BD
    return (X[0] - B[0]) / (D[0] - B[0])

# --- main question: many rectangles of area 72 (exact) ---
choices = [8, 9, 12, 16, 18]; correct_index = 2
for w in [Fr(1), Fr(2), Fr(3), Fr(6), Fr(8), Fr(9), Fr(12), Fr(24), Fr(72), Fr(7, 3)]:
    h = 72 / w
    A, B, C, D, E, F, P, Q = setup(w, h)
    assert frac_on_BD(B, D, P) == Fr(1, 3)        # BP = 1/3 BD
    assert frac_on_BD(B, D, Q) == Fr(2, 3)        # DQ = 1/3 BD
    assert area(A, P, Q) == 12
    # bowtie ratios
    dist = lambda u, v: math.dist(u, v)
    assert abs(dist(B, P) / dist(P, D) - 0.5) < 1e-12
    assert abs(dist(D, Q) / dist(Q, B) - 0.5) < 1e-12
    assert dist(B, E) * 2 == dist(A, D) or abs(dist(B, E) * 2 - dist(A, D)) < 1e-12
    assert area(A, B, D) == 36
ans = 12
assert choices[correct_index] == ans
print("answer", ans, "= choice index", correct_index)

# solution 1 spoken numbers
assert Fr(72, 2) == 36 and Fr(36, 3) == 12

# --- solution 2: 3x3 grid, box units (rectangle = 3 x 3 boxes) ---
box = Fr(72, 9); assert box == 8
A, B, C, D, E, F, P, Q = setup(Fr(3), Fr(3))
assert E == (3, Fr(3, 2)) and F == (Fr(3, 2), 3)
assert P == (2, 1) and Q == (1, 2)               # grid points
# AE: two across per one up; BD: one left per one up
assert E[0] / E[1] == 2 and P[0] / P[1] == 2
assert (P[0] - B[0]) / P[1] == -1
assert F[1] / F[0] == 2 and Q[1] / Q[0] == 2
bbox = 2 * 2 * box; assert bbox == 32
t1 = Fr(2 * 1, 2) * box   # A, P, (2,0): legs 2,1
t2 = Fr(1 * 1, 2) * box   # P, Q, (2,2): legs 1,1
t3 = Fr(1 * 2, 2) * box   # Q, A, (0,2): legs 1,2
assert (t1, t2, t3) == (8, 4, 8) and t1 + t2 + t3 == 20 and bbox - 20 == 12
assert area(A, P, Q) * box == 12 and area(A, P, Q) == Fr(3, 2)   # "one and a half" boxes

# --- traps (as spoken) ---
assert Fr(36, 2) == 18                  # half of ABD (bank note)
assert Fr(2, 3) ** 2 * 36 == 16         # squared two thirds: four ninths of 36
assert Fr(4, 9) * 36 == 16
assert Fr(36, 4) == 9                   # PQ as a quarter of BD
assert box == 8                         # one grid box ("fills one grid box. It fills one and a half")
assert Fr(32, 2) == 16                  # half of the 2x2 block, as if it had a square corner
# APQ has no side along the block: no side is horizontal or vertical -> 3 corner pieces cut away, not 1
A3, B3, C3, D3, E3, F3, P3, Q3 = setup(Fr(3), Fr(3))
for u, v in [(A3, P3), (P3, Q3), (Q3, A3)]:
    assert u[0] != v[0] and u[1] != v[1]
# grid tracing as spoken: from B one left one up -> P; from B two left two up -> Q
assert (B3[0] - 1, B3[1] + 1) == P3 and (B3[0] - 2, B3[1] + 2) == Q3
assert (A3[0] + 2, A3[1] + 1) == P3 and (A3[0] + 1, A3[1] + 2) == Q3
# all four wrong choices covered
assert sorted([18, 16, 9, 8]) == sorted(c for c in choices if c != ans)

# --- variant: area 96, E mid BC, DF = 1/3 DC ---
for w in [Fr(1), Fr(4), Fr(8), Fr(12), Fr(5, 2)]:
    h = 96 / w
    A, B, C, D, E, F, P, Q = setup(w, h, Fr(1, 3))
    assert frac_on_BD(B, D, P) == Fr(1, 3)
    assert 1 - frac_on_BD(B, D, Q) == Fr(1, 4)      # DQ = 1/4 BD
    assert abs(math.dist(D, Q) / math.dist(Q, B) - Fr(1, 3)) < 1e-12  # bowtie 1 to 3
    pq = frac_on_BD(B, D, Q) - frac_on_BD(B, D, P)
    assert pq == 1 - Fr(1, 3) - Fr(1, 4) == Fr(5, 12)
    assert area(A, B, D) == 48
    assert area(A, P, Q) == 20 == Fr(5, 12) * 48
print("variant", 20)

# brute-force check by random rectangles, float
for _ in range(1000):
    w = random.uniform(0.5, 50); h = 72 / w
    A, B, C, D = (0, 0), (w, 0), (w, h), (0, h)
    P = inter(A, (w, h / 2), B, D); Q = inter(A, (w / 2, h), B, D)
    assert abs(area(A, P, Q) - 12) < 1e-9

# --- figure checks (brief coordinates): rectangle 760 x 380 px, A bottom-left ---
W, H = 760, 380
def ang(u, v):
    return math.degrees(math.acos((u[0]*v[0] + u[1]*v[1]) / math.hypot(*u) / math.hypot(*v)))
AE, AF, BD = (W, H / 2), (W / 2, H), (-W, H)
for name, (u, v) in {"AE/BD": (AE, BD), "AF/BD": (AF, BD), "AE/AF": (AE, AF)}.items():
    a = ang(u, v); a = min(a, 180 - a)
    assert abs(a - 90) > 15, (name, a)
    print(f"angle {name}: {a:.1f} deg")
# shaded triangle on screen = exactly 1/6 of the rectangle for ANY rectangle (affine invariant), so the
# drawn figure always shows the true proportion; nothing labelled except the area 72 -> no ruler lands nearer another choice.
print("APQ / rectangle =", Fr(12, 72))
print("all checks pass")

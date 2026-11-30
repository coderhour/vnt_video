"""Verify c1-349 (parallelogram ABCD area 72, M midpoint of BC, AM meets BD at P, area PMCD) and every spoken number.
Run: python3 verify.py"""
from fractions import Fraction as F
import math, random

def area(poly):  # shoelace, exact with Fractions
    s = 0
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        s += x1 * y2 - x2 * y1
    return abs(F(s) / 2)

def inter(p1, p2, p3, p4):  # line p1p2 with line p3p4
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = F((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4), d)
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))

def setup(A, B, D, total, m_frac):
    """Parallelogram ABCD scaled to `total` area; M on BC with BM = m_frac * BC."""
    C = (B[0] + D[0] - A[0], B[1] + D[1] - A[1])
    k = F(total) / area([A, B, C, D])
    M = (B[0] + m_frac * (C[0] - B[0]), B[1] + m_frac * (C[1] - B[1]))
    P = inter(A, M, B, D)
    s = lambda poly: area(poly) * k
    return dict(A=A, B=B, C=C, D=D, M=M, P=P, s=s)

# ---- main question: many random parallelograms (affine invariance) ----
random.seed(1)
shapes = [((0, 0), (10, 0), (F(7, 2), F(11, 2)))]  # the brief's figure shape (math coords, y up)
for _ in range(200):
    A = (0, 0)
    B = (random.randint(1, 20), random.randint(-5, 5))
    D = (random.randint(-10, 10), random.randint(1, 20))
    if area([A, B, (B[0] + D[0], B[1] + D[1]), D]) == 0:
        continue
    shapes.append((A, B, D))

for A, B, D in shapes:
    g = setup(A, B, D, 72, F(1, 2))
    s, P, M, C = g['s'], g['P'], g['M'], g['C']
    BP_BD = (P[0] - B[0]) / (D[0] - B[0]) if D[0] != B[0] else (P[1] - B[1]) / (D[1] - B[1])
    assert BP_BD == F(1, 3)                               # B P one third of B D
    AP_AM = (P[0] - A[0]) / (M[0] - A[0]) if M[0] != A[0] else (P[1] - A[1]) / (M[1] - A[1])
    assert AP_AM == F(2, 3)
    assert s([B, C, D]) == 36                             # half of 72
    assert s([D, B, M]) == 18                             # half of 36
    assert s([P, B, M]) == 6                              # third of 18
    assert s([P, M, C, D]) == 30                          # 36 - 6
    # solution 2: whole minus ABM minus APD
    assert s([A, B, M]) == 18 and s([A, B, D]) == 36 and s([A, P, D]) == 24
    assert 72 - 18 - 24 == 30
    assert s([A, B, M]) + s([A, P, D]) + s([P, M, C, D]) == 72  # the three pieces tile the whole
ANS = 30
choices = [24, 27, 30, 36, 48]
assert choices[2] == ANS  # correct_index 2

# ---- traps as spoken ----
assert 72 // 2 == 36 and 36 - 30 == 6                     # 36 = all of BCD, misses corner 6
assert F(1, 2) * 18 == 9 and 36 - 9 == 27                 # P at middle of BD -> corner 9 -> 27
# (diagonals bisect each other: midpoint of BD is where AC crosses)
g = setup(*shapes[0], 72, F(1, 2)); A, B, C, D = g['A'], g['B'], g['C'], g['D']
O = inter(A, C, B, D); assert O == ((B[0] + D[0]) / 2, (B[1] + D[1]) / 2)
assert g['s']([O, B, g['M']]) == 9                         # corner if P were the middle
assert F(2, 3) * 18 == 12 and 36 - 12 == 24               # flipped bowtie -> 24
assert 72 - 24 == 48                                       # only APD cut away
assert sorted({36, 27, 24, 48}) == sorted(c for c in choices if c != ANS)

# ---- variant: area 90, BM = 2/3 BC ----
for A, B, D in shapes:
    g = setup(A, B, D, 90, F(2, 3))
    s, P = g['s'], g['P']
    BP_BD = (P[0] - B[0]) / (D[0] - B[0]) if D[0] != B[0] else (P[1] - B[1]) / (D[1] - B[1])
    assert BP_BD == F(2, 5)                                # BP : PD = 2 : 3
    assert s([g['B'], g['C'], g['D']]) == 45
    assert s([g['D'], g['B'], g['M']]) == 30               # 2/3 of 45
    assert s([P, g['B'], g['M']]) == 12                    # 2/5 of 30
    assert s([P, g['M'], g['C'], g['D']]) == 33            # 45 - 12
assert F(2, 3) * 45 == 30 and F(2, 5) * 30 == 12 and 45 - 12 == 33
VAR = 33

# ---- figure check (screen px, y down): A(200,800) B(900,800) D(440,300) C(1140,300) ----
A, B, D = (200, 800), (900, 800), (440, 300)
C = (B[0] + D[0] - A[0], B[1] + D[1] - A[1]); M = ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2)
P = (B[0] + (D[0] - B[0]) / 3, B[1] + (D[1] - B[1]) / 3)
def ang(u, v):
    return math.degrees(math.acos((u[0]*v[0] + u[1]*v[1]) / math.hypot(*u) / math.hypot(*v)))
vec = lambda p, q: (q[0] - p[0], q[1] - p[1])
angles = {
    'DAB': ang(vec(A, B), vec(A, D)),
    'AM vs BD': ang(vec(A, M), vec(B, D)),
    'AM vs BC': ang(vec(A, M), vec(B, C)),
    'BD vs AB': ang(vec(B, D), vec(B, A)),
    'BD vs BC': ang(vec(B, D), vec(B, C)),
    'AM vs AB': ang(vec(A, M), vec(A, B)),
}
for k, v in angles.items():
    a = min(v, 180 - v)
    assert a > 15 and abs(a - 90) > 15, (k, v)
print('C', C, 'M', M, 'P', (round(P[0], 1), round(P[1], 1)))
print({k: round(v, 1) for k, v in angles.items()})
print('shaded fraction of whole:', F(30, 72), '~', round(30 / 72, 3),
      '| choice fractions:', [round(c / 72, 3) for c in choices])
print(f'OK: answer {ANS} (index 2), variant {VAR}')

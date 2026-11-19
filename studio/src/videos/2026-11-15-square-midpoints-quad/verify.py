"""Verify 2026-11-15-square-midpoints-quad (amc_practice_amc8_mock_test_template:c1-020).

Square ABCD side 10, A=(0,0) B=(10,0) C=(10,10) D=(0,10) (maths coords, y up).
E = midpoint BC, F = midpoint CD, G = AE ∩ BF. Area of GECF?  Answer 20 = choice C (index 2).
"""
from fractions import Fraction as Fr

CHOICES = [15, 16, 20, 24, 25]
CORRECT_INDEX = 2


def shoelace(pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(Fr(s, 2))


def tri(p, q, r):
    return shoelace([p, q, r])


def intersect(p1, p2, p3, p4):
    """Intersection of lines p1p2 and p3p4 (exact)."""
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = Fr((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4), d)
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def setup(s):
    A, B, C, D = (0, 0), (s, 0), (s, s), (0, s)
    E, F = (s, Fr(s, 2)), (Fr(s, 2), s)
    G = intersect(A, E, B, F)
    return A, B, C, D, E, F, G


def grid_area(poly, s, n=400):
    """Brute force: count cell centres of an n x n grid inside a convex polygon (CCW)."""
    def inside(x, y):
        for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
            if (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) < 0:
                return False
        return True
    h = s / n
    cnt = sum(inside((i + .5) * h, (j + .5) * h) for i in range(n) for j in range(n))
    return cnt * h * h


# ---------- the question ----------
A, B, C, D, E, F, G = setup(10)
assert E == (10, 5) and F == (5, 10)
assert G == (8, 4), G
quad = shoelace([G, E, C, F])
assert quad == 20
assert CHOICES[CORRECT_INDEX] == quad
ga = grid_area([(8, 4), (10, 5), (10, 10), (5, 10)], 10)
assert abs(ga - 20) < 0.1, ga
print("G =", G, " area GECF =", quad, " grid brute force ≈", round(ga, 3), " -> choice C")

# ---------- solution 1: coordinates, walk along BF, split along GC ----------
# AE: height = half of across.  BF from B: one left, two up per step.
stops = [(10 - k, 2 * k) for k in range(0, 6)]
on_ae = [p for p in stops if Fr(p[0], 2) == p[1]]
assert on_ae == [(8, 4)]
assert stops[1] == (9, 2) and Fr(9, 2) == Fr(9, 2) != 2  # half of nine is 4.5, not 2
GEC = tri(G, E, C)
GCF = tri(G, C, F)
assert GEC == Fr(1, 2) * 5 * (10 - 8) == 5      # base EC = 5, height 10 - 8 = 2
assert GCF == Fr(1, 2) * 5 * (10 - 4) == 15     # base CF = 5, height 10 - 4 = 6
assert GEC + GCF == 20
print("sol1: GEC =", GEC, " GCF =", GCF, " sum =", GEC + GCF)

# ---------- solution 2: big triangle minus small, quarter turn + similar triangles ----------
BCF = tri(B, C, F)
ABE = tri(A, B, E)
assert BCF == ABE == 25
rot = lambda p: (10 - p[1], p[0])   # quarter turn (CCW) about the centre (5,5)
assert rot(A) == B and rot(B) == C and rot(E) == F
ae = (E[0] - A[0], E[1] - A[1]); bf = (F[0] - B[0], F[1] - B[1])
assert ae[0] * bf[0] + ae[1] * bf[1] == 0          # AE ⟂ BF: right angle at G
BGE = tri(B, G, E)
AGB = tri(A, G, B)
assert BGE + AGB == ABE
assert AGB == 4 * BGE                               # hypotenuses BE=5, AB=10: ratio 1:2, areas 1:4
assert BGE == Fr(25, 5) == 5
assert BGE == Fr(1, 2) * 5 * 2                      # check with coordinates: base BE 5, height 2
assert BCF - BGE == 20
assert AGB == quad == 20                            # (not narrated as a claim beyond this)
print("sol2: BCF =", BCF, " ABE =", ABE, " BGE =", BGE, " AGB =", AGB, " BCF-BGE =", BCF - BGE)

# ---------- traps ----------
assert BCF == 25                                    # E: forgot to subtract BGE
wrong_BGE = Fr(1, 2) * 5 * G[1]                     # A: used G's height above AB (4)
assert G[1] == 4 and wrong_BGE == 10 and BCF - wrong_BGE == 15
assert GCF == 15                                    # A again: GCF alone, forgot GEC
assert Fr(1, 2) * G[0] * G[1] == 16                 # B: G's two numbers, 8 and 4, used as base and height
assert 24 not in {quad, BCF, GEC, GCF, BGE, AGB, BCF - wrong_BGE}   # D: near miss, no step gives it
print("traps: 25 = BCF,  15 = 25 - 1/2*5*4 = GCF alone,  16 = 1/2*8*4,  24 near miss")

# ---------- variant: side 20, area of triangle ABG ----------
A, B, C, D, E, F, G = setup(20)
assert G == (16, 8), G
stops = [(20 - k, 2 * k) for k in range(0, 11)]
assert [p for p in stops if Fr(p[0], 2) == p[1]] == [(16, 8)]   # 4 steps from B
ABG = tri(A, B, G)
assert ABG == Fr(1, 2) * 20 * 8 == 80
ABE = tri(A, B, E); BGE = tri(B, G, E)
assert ABE == 100 and BGE == Fr(100, 5) == 20 and ABE - BGE == 80
assert abs(grid_area([(0, 0), (20, 0), (16, 8)], 20) - 80) < 0.3
print("variant: side 20, G =", G, " area ABG =", ABG, " (ABE 100 - BGE 20)")
print("all checks passed")

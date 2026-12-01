"""Verify: regular hexagon ABCDEF, each corner joined to the midpoint of the side two steps ahead
(A -> mid CD, B -> mid DE, ...). The six segments enclose a small hexagon. Fraction of the area?
Bank: amc_practice_amc10_geometry_template:c5-134, correct_index 1 = 1/13.
Run: python3 verify.py  (exact arithmetic with sympy; asserts everything the video says).

Note: the bank's explanation says the neighbours cross AM at 4/13 and 6/13 of the way from A.
They actually cross at 6/13 and 8/13 (the gap, 2/13, and so the answer, are right). Checked below.
"""
from fractions import Fraction
import random
from sympy import Rational as Q, sqrt, simplify, Matrix, nsimplify

R3 = sqrt(3)


def hexagon(side):
    # maths coordinates, y up, centre O at origin; A at the right, then counter-clockwise
    s = side
    return [(s, 0), (s / 2, s * R3 / 2), (-s / 2, s * R3 / 2), (-s, 0), (-s / 2, -s * R3 / 2), (s / 2, -s * R3 / 2)]


def mid(p, q):
    return ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def inter(p1, p2, p3, p4):
    """Intersection of segment p1p2 with p3p4: returns (t along p1p2, u along p3p4, point)."""
    d = Matrix([[p2[0] - p1[0], -(p4[0] - p3[0])], [p2[1] - p1[1], -(p4[1] - p3[1])]])
    rhs = Matrix([p3[0] - p1[0], p3[1] - p1[1]])
    t, u = d.LUsolve(rhs)
    t, u = simplify(t), simplify(u)
    return t, u, (simplify(p1[0] + t * (p2[0] - p1[0])), simplify(p1[1] + t * (p2[1] - p1[1])))


def area(poly):
    n = len(poly)
    return simplify(abs(sum(poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1] for i in range(n))) / 2)


def dist(p, q):
    return simplify(sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2))


def inner_hexagon(side, steps):
    """Corner k joined to the midpoint of the side `steps` ahead (steps=2: A -> mid CD)."""
    V = hexagon(side)
    segs = [(V[k], mid(V[(k + steps) % 6], V[(k + steps + 1) % 6])) for k in range(6)]
    pts, params = [], []
    for k in range(6):
        a, b = segs[k], segs[(k + 1) % 6]
        t, u, p = inter(a[0], a[1], b[0], b[1])
        assert 0 < t < 1 and 0 < u < 1, (steps, k, t, u)  # the crossing really is on both segments
        pts.append(p)
        params.append((t, u))
    return V, segs, pts, params


# ---------------- main question (side 2) ----------------
V, segs, P, params = inner_hexagon(Q(2), 2)
A, B, C, D, E, F = V
M = mid(C, D)
assert M == (Q(-3, 2), R3 / 2)
AM = dist(A, M)
assert simplify(AM - sqrt(13)) == 0                       # AM = root 13
# Pythagoras as said: across 7/2, up root3/2 -> 49/4 + 3/4 = 52/4 = 13
assert Q(7, 2) ** 2 + (R3 / 2) ** 2 == 13

# the inner hexagon: all sides equal, all corners equidistant from O -> regular
sides = [dist(P[i], P[(i + 1) % 6]) for i in range(6)]
radii = [dist(P[i], (0, 0)) for i in range(6)]
assert all(simplify(s - sides[0]) == 0 for s in sides)
assert all(simplify(r - radii[0]) == 0 for r in radii)
s_small = sides[0]
assert simplify(s_small - 2 / sqrt(13)) == 0               # small side = 2/root13

# where the two neighbouring segments cross AM (fractions of AM from A)
N = mid(B, C)          # F's segment goes F -> N (mid BC)
K = mid(D, E)          # B's segment goes B -> K (mid DE)
tF, uF, PF = inter(A, M, F, N)
tB, uB, PB = inter(A, M, B, K)
assert tF == Q(6, 13) and tB == Q(8, 13), (tF, tB)      # NOT 4/13 and 6/13 as the bank explanation says
assert simplify(dist(PF, PB) - s_small) == 0
assert PF == (Q(5, 13), Q(3, 26) * R3) or simplify(PF[0] - Q(5, 13)) == 0
assert simplify(PB[0] + Q(2, 13)) == 0
# x-only walk shown in Solution 1: A at x=2, M at x=-3/2 (drop of 7/2); crossings at x=5/13 and x=-2/13
assert (2 - Q(5, 13)) / Q(7, 2) == Q(6, 13) and (2 + Q(2, 13)) / Q(7, 2) == Q(8, 13)
# lines in "units of root3/2"-free form used on screen: height y = root3 * Y
# AM: Y = (2 - x)/7 ; FN: Y = 1 - 2x ; BK: Y = 1 + 3(x - 1)/5
for x in (Q(5, 13),):
    assert (2 - x) / 7 == 1 - 2 * x
for x in (Q(-2, 13),):
    assert (2 - x) / 7 == 1 + Q(3, 5) * (x - 1)
for (px, py), f in (((A[0], A[1]), lambda x: (2 - x) / 7), ((M[0], M[1]), lambda x: (2 - x) / 7),
                    ((F[0], F[1]), lambda x: 1 - 2 * x), ((N[0], N[1]), lambda x: 1 - 2 * x),
                    ((B[0], B[1]), lambda x: 1 + Q(3, 5) * (x - 1)), ((K[0], K[1]), lambda x: 1 + Q(3, 5) * (x - 1))):
    assert simplify(py - R3 * f(px)) == 0
assert Q(8, 13) - Q(6, 13) == Q(2, 13)
assert simplify(Q(2, 13) * sqrt(13) - 2 / sqrt(13)) == 0
ratio_side = simplify(s_small / 2)
assert simplify(ratio_side - 1 / sqrt(13)) == 0

big = area(V)
small = area(P)
assert simplify(big - 6 * R3) == 0
frac = simplify(small / big)
assert frac == Q(1, 13), frac
assert simplify(ratio_side ** 2 - frac) == 0              # area ratio = (side ratio)^2

# ---------------- Solution 2: the parallel strip ----------------
# A's segment and D's segment (D -> mid FA) are parallel (half-turn about O)
Mp = mid(F, A)
assert segs[3] == (D, Mp)
assert simplify(cross((0, 0), (M[0] - A[0], M[1] - A[1]), (Mp[0] - D[0], Mp[1] - D[1]))) == 0
# A M D M' is a parallelogram; its area two ways
para = area([A, M, D, Mp])
assert simplify(para - 2 * area([A, M, D])) == 0
# area = long diagonal AD (4) x height of M above AD (root3/2)
assert simplify(para - 4 * R3 / 2) == 0 and simplify(para - 2 * R3) == 0
# big hexagon height (flat to flat, BC to EF) is also 2 root3 -- the same number
big_height = B[1] - F[1]
assert simplify(big_height - 2 * R3) == 0 and simplify(big_height - para) == 0
# parallelogram = base AM x gap -> gap = 2 root3 / root13
gap = simplify(para / AM)
# distance from line DM' to line AM directly
line_dist = simplify(abs(cross(A, M, D)) / AM)
assert simplify(gap - line_dist) == 0
# small hexagon height = gap: two opposite sides of the small hexagon lie on these two lines
small_height = simplify(2 * abs(cross(A, M, (0, 0))) / AM)       # 2 x apothem
assert simplify(small_height - gap) == 0
assert simplify(small_height - R3 * s_small) == 0               # height of a hexagon = root3 x side
assert simplify(gap / big_height - 1 / sqrt(13)) == 0
assert simplify((gap / big_height) ** 2 - Q(1, 13)) == 0
# the parallelogram is one third of the hexagon (nice aside, shown on screen)
assert simplify(para / big - Q(1, 3)) == 0

# ---------------- Monte Carlo cross-check of the central region ----------------
random.seed(1)
Vf = [(float(x), float(y)) for x, y in V]
Sf = [((float(a[0]), float(a[1])), (float(b[0]), float(b[1]))) for a, b in segs]


def side_of(p, a, b):
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])


sign_O = [side_of((0.0, 0.0), a, b) > 0 for a, b in Sf]
inside_hex = lambda p: all(side_of(p, Vf[i], Vf[(i + 1) % 6]) >= 0 for i in range(6))
hits = tot = 0
for _ in range(400000):
    p = (random.uniform(-2, 2), random.uniform(-2, 2))
    if not inside_hex(p):
        continue
    tot += 1
    if all((side_of(p, a, b) > 0) == sign_O[i] for i, (a, b) in enumerate(Sf)):
        hits += 1
assert abs(hits / tot - 1 / 13) < 0.003, hits / tot

# ---------------- choices and traps ----------------
choices = [Q(4, 169), Q(1, 13), Q(1, 7), Q(2, 13), 1 / sqrt(13)]
assert choices.index(frac) == 1                              # correct_index 1 (choice B)
assert Q(2, 13) ** 2 == choices[0]                           # A: squaring the fraction of AM (AM is not a side)
assert Q(2, 13) == choices[3]                                # D: fraction of AM used as the area fraction
assert simplify(ratio_side - choices[4]) == 0                # E: side ratio, not squared
assert choices[4] == sqrt(13) / 13
# C: the "one-seventh triangle" (cevians to the points one third along each side) is 1/7 -- a triangle fact
Tri = [(Q(0), Q(0)), (Q(3), Q(0)), (Q(0), Q(3))]
def third(p, q):
    return (p[0] + (q[0] - p[0]) / 3, p[1] + (q[1] - p[1]) / 3)
cev = [(Tri[i], third(Tri[(i + 1) % 3], Tri[(i + 2) % 3])) for i in range(3)]
cp = [inter(cev[i][0], cev[i][1], cev[(i + 1) % 3][0], cev[(i + 1) % 3][1])[2] for i in range(3)]
assert simplify(area(cp) / area(Tri)) == Q(1, 7)
# decimals for the trap card / sanity: 1/13 ~ 0.077, 1/7 ~ 0.143, 1/root13 ~ 0.277, 2/13 ~ 0.154, 4/169 ~ 0.024
assert abs(float(frac) - 0.0769) < 1e-3

# ---------------- variant: corner to the midpoint of the NEXT side (one step ahead) ----------------
V2, segs2, P2, params2 = inner_hexagon(Q(2), 1)
A2, B2 = V2[0], V2[1]
N2 = mid(V2[1], V2[2])                                         # mid BC = (0, root3)
assert N2 == (0, R3)
AN = dist(A2, N2)
assert simplify(AN - sqrt(7)) == 0                             # across 2, up root3: 4 + 3 = 7
small2 = area(P2)
frac2 = simplify(small2 / area(V2))
assert frac2 == Q(4, 7), frac2
# strip method: A -> N and D -> mid EF are parallel; parallelogram A N D N' area = AD x height of N = 4 root3
N2p = mid(V2[4], V2[5])
para2 = area([A2, N2, V2[3], N2p])
assert simplify(para2 - 4 * R3) == 0
gap2 = simplify(para2 / AN)                                    # 4 root3 / root7
assert simplify(gap2 / (2 * R3) - 2 / sqrt(7)) == 0
assert simplify((gap2 / (2 * R3)) ** 2 - Q(4, 7)) == 0
small_h2 = simplify(2 * abs(cross(A2, N2, (0, 0))) / AN)
assert simplify(small_h2 - gap2) == 0
# all six crossings lie on the segments (inner_hexagon asserted 0<t,u<1), small hexagon regular
s2 = [dist(P2[i], P2[(i + 1) % 6]) for i in range(6)]
assert all(simplify(x - s2[0]) == 0 for x in s2)

print("main: AM =", AM, "| crossings at", tF, tB, "of AM | small side", s_small, "| fraction", frac)
print("strip: parallelogram", para, "= big height", big_height, "| gap", gap, "| ratio", simplify(gap / big_height))
print("Monte Carlo:", round(hits / tot, 4), "vs", round(1 / 13, 4))
print("variant (next side's midpoint): AN =", AN, "| parallelogram", para2, "| fraction", frac2)
print("all checks passed")

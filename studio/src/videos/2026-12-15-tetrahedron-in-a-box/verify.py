"""Checks for 2026-12-15-tetrahedron-in-a-box (amc_practice_amc10_geometry_template:c2-017).

Tetrahedron ABCD: AB = CD = 5, AC = BD = sqrt34, AD = BC = sqrt41. Volume? Choices 10, 20, 30, 40, 60 (correct index 1 = 20).
"""
from fractions import Fraction as F
from itertools import product, combinations
import math, random


def det3(m):
    return (m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
            - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
            + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))


def sub(p, q):
    return tuple(a - b for a, b in zip(p, q))


def d2(p, q):
    return sum((a - b) ** 2 for a, b in zip(p, q))


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def cross(u, v):
    return (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])


def tet_vol(A, B, C, D):
    return abs(F(det3([sub(B, A), sub(C, A), sub(D, A)]), 6))


def cayley_menger_vol2(ab, ac, ad, bc, bd, cd):
    """288 V^2 = Cayley-Menger determinant (squared edge lengths in), independent of any box."""
    import itertools
    M = [[0, 1, 1, 1, 1],
         [1, 0, ab, ac, ad],
         [1, ab, 0, bc, bd],
         [1, ac, bc, 0, cd],
         [1, ad, bd, cd, 0]]

    def det(m):
        if len(m) == 1:
            return m[0][0]
        return sum((-1) ** j * m[0][j] * det([r[:j] + r[j + 1:] for r in m[1:]]) for j in range(len(m)))
    return F(det(M), 288)


def solve(ab2, ac2, ad2):
    """Box: width c (x, left->right), depth a (y, front->back), height b (z, up).
    A=(0,0,0), B=(0,a,b) on the left face, C=(c,a,0) on the bottom face, D=(c,0,b) on the front face:
    AB^2=a^2+b^2, AC^2=a^2+c^2, AD^2=b^2+c^2."""
    # Solution 1: search small whole-number boxes (spot the squares)
    hits = [(a, b, c) for a, b, c in product(range(1, 20), repeat=3)
            if a * a + b * b == ab2 and a * a + c * c == ac2 and b * b + c * c == ad2]
    # Solution 2: add the equations
    s = F(ab2 + ac2 + ad2, 2)
    a2, b2, c2 = s - ad2, s - ac2, s - ab2
    return hits, s, (a2, b2, c2)


# ---------- main question ----------
hits, s, (a2, b2, c2) = solve(25, 34, 41)
assert hits == [(3, 4, 5)], hits
assert 25 + 34 + 41 == 100 and s == 50
assert (a2, b2, c2) == (9, 16, 25)
a, b, c = 3, 4, 5
A, B, C, D = (0, 0, 0), (0, a, b), (c, a, 0), (c, 0, b)   # x = width 5, y = depth 3, z = height 4
assert d2(A, B) == 25 and d2(C, D) == 25
assert d2(A, C) == 34 and d2(B, D) == 34
assert d2(A, D) == 41 and d2(B, C) == 41
# AB on the left face x=0, AC on the bottom z=0, AD on the front y=0; CD on the right x=5, BD on the top z=4, BC on the back y=3
assert A[0] == B[0] == 0 and A[2] == C[2] == 0 and A[1] == D[1] == 0
assert C[0] == D[0] == c and B[2] == D[2] == b and B[1] == C[1] == a

box = a * b * c
assert box == 60
V = tet_vol(A, B, C, D)
assert V == 20

# independent of the box: Cayley-Menger from the six edges
assert cayley_menger_vol2(25, 34, 41, 41, 34, 25) == 400  # V^2 = 400 -> V = 20

# the four cut-off corners: box corners not in the tetrahedron, each with legs 3,4,5 at right angles
tet = {A, B, C, D}
corners = [p for p in product((0, c), (0, a), (0, b)) if p not in tet]
assert sorted(corners) == sorted([(5, 0, 0), (0, 0, 4), (5, 3, 4), (0, 3, 0)])
for p in corners:
    nbrs = [q for q in tet if sum(x != y for x, y in zip(p, q)) == 1]
    assert len(nbrs) == 3, (p, nbrs)  # its 3 box-neighbours are the 3 other vertices of the corner piece
    legs = sorted(math.isqrt(d2(p, q)) for q in nbrs)
    assert legs == [3, 4, 5]
    vol = tet_vol(p, *nbrs)
    assert vol == 10 == F(1, 3) * (F(1, 2) * 3 * 4) * 5
# no two tetra vertices share a box edge
for p, q in combinations(tet, 2):
    assert sum(x != y for x, y in zip(p, q)) == 2  # face diagonal, not an edge or space diagonal
assert box - 4 * 10 == 20 == F(box, 3)
assert 1 - 4 * F(1, 6) == F(1, 3)

# Monte Carlo sanity: fraction of the box inside the tetrahedron ~ 1/3
def inside(P):
    for (p, q, r, s_) in [(A, B, C, D), (A, B, D, C), (A, C, D, B), (B, C, D, A)]:
        n = cross(sub(q, p), sub(r, p))
        if dot(n, sub(P, p)) * dot(n, sub(s_, p)) < 0:
            return False
    return True
rng = random.Random(1)
N = 200000
hit = sum(inside((rng.uniform(0, c), rng.uniform(0, a), rng.uniform(0, b))) for _ in range(N))
assert abs(hit / N * 60 - 20) < 0.3, hit / N * 60

# choices
choices = [10, 20, 30, 40, 60]
correct_index = 1
assert choices[correct_index] == V
assert choices[0] == 10            # one corner piece; also a*b*c/6
assert F(a * b * c, 6) == 10
assert choices[2] == 60 - 3 * 10 == 60 // 2   # 3 corners cut; also half the box
assert choices[3] == 60 - 2 * 10 == 4 * 10    # 2 corners cut; also the 4 corners together
assert choices[4] == box

# hook: "no right angles on any face" -> every face triangle is acute (and no right angle between edges at a vertex)
pts = {'A': A, 'B': B, 'C': C, 'D': D}
for tri in combinations('ABCD', 3):
    for i in range(3):
        P, Q, R = (pts[t] for t in (tri[i], tri[(i + 1) % 3], tri[(i + 2) % 3]))
        assert dot(sub(Q, P), sub(R, P)) > 0, tri  # acute angle at P
# no right dihedral angle either
for e in combinations('ABCD', 2):
    o = [t for t in 'ABCD' if t not in e]
    P, Q = pts[e[0]], pts[e[1]]
    n1 = cross(sub(Q, P), sub(pts[o[0]], P))
    n2 = cross(sub(Q, P), sub(pts[o[1]], P))
    assert dot(n1, n2) != 0, e

# ---------- variant: AB=CD=sqrt13, AC=BD=sqrt20, AD=BC=5 ----------
hits, s, (a2, b2, c2) = solve(13, 20, 25)
assert hits == [(2, 3, 4)], hits
assert 13 + 20 + 25 == 58 and s == 29
assert (a2, b2, c2) == (4, 9, 16)
Av, Bv, Cv, Dv = (0, 0, 0), (0, 2, 3), (4, 2, 0), (4, 0, 3)   # a=2 depth, b=3 height, c=4 width
assert [d2(Av, Bv), d2(Cv, Dv), d2(Av, Cv), d2(Bv, Dv), d2(Av, Dv), d2(Bv, Cv)] == [13, 13, 20, 20, 25, 25]
assert 2 * 3 * 4 == 24
assert tet_vol(Av, Bv, Cv, Dv) == 8 == F(24, 3)
assert cayley_menger_vol2(13, 20, 25, 25, 20, 13) == 64

# ---------- figure projection (oblique; maths coords x right, y back, z up) ----------
# X = 180 + 110x + 44y, Y = 800 - 110z - 27.5y. Hidden box corner (0,3,0) is a cut-off corner, not a vertex.
def proj(p, ox=180, oy=800, k=110, dx=0.4, dy=0.25):
    x, y, z = p
    return (ox + k * x + dx * k * y, oy - k * z - dy * k * y)
for name, p in pts.items():
    print(name, p, '->', proj(p))
for p in product((0, 5), (0, 3), (0, 4)):
    print('box', p, '->', proj(p))
# on screen AD and BC cross; the crossing must sit well away from every vertex (BC is behind: dashed)
(x1, y1), (x2, y2) = proj(A), proj(D)
(x3, y3), (x4, y4) = proj(B), proj(C)
den = (x2 - x1) * (y3 - y4) - (y2 - y1) * (x3 - x4)
t = ((x3 - x1) * (y3 - y4) - (y3 - y1) * (x3 - x4)) / den
u = ((x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1)) / den
assert 0.25 < t < 0.75 and 0.25 < u < 0.75, (t, u)
print('AD x BC on screen at', (round(x1 + t * (x2 - x1), 1), round(y1 + t * (y2 - y1), 1)))
print('all checks passed: answer 20 (B); variant 8')

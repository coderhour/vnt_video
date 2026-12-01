"""Verify amc_practice_amc10_mixed_template:c2-056.
Cube edge 6; at each corner cut the plane through the 3 edge points 4 from the corner.
Volume left = 404/3 (choice C, index 2).
Checks: brute-force grid volume, inclusion-exclusion (sol 1), octahedron minus 6 caps (sol 2),
the overlap tetrahedron, no triple overlaps, every trap value, and the variant
(edge 8, cut 6 -> 256)."""
import itertools
from fractions import Fraction as F

import numpy as np


def grid_volume(a, d, n_per_unit):
    """Midpoint grid: count cells of [0,a]^3 not in any corner piece.
    Corner piece at corner c = points whose L1 distance to c is <= d."""
    n = a * n_per_unit
    h = a / n
    xs = (np.arange(n) + 0.5) * h
    X, Y = np.meshgrid(xs, xs, indexing="ij")
    kept = 0
    for z in xs:
        keep = np.ones_like(X, dtype=bool)
        for cx, cy, cz in itertools.product([0, a], repeat=3):
            dist = np.abs(X - cx) + np.abs(Y - cy) + abs(z - cz)
            keep &= dist > d
        kept += keep.sum()
    return kept * h ** 3


def corner(d):
    return F(d ** 3, 6)  # right-corner pyramid: (1/3) * (d*d/2) * d


def overlap(a, d):
    """Two pieces at the ends of one edge: tetrahedron with gap g = 2d - a.
    Base triangle on the edge: length g, height g/2 -> area g^2/4; apex height g/2."""
    g = 2 * d - a
    if g <= 0:
        return F(0)
    return F(1, 3) * F(g * g, 4) * F(g, 2)


def inclusion_exclusion(a, d):
    assert d < a  # then no point is in 3 pieces and opposite pieces never meet (checked below)
    return a ** 3 - 8 * corner(d) + 12 * overlap(a, d)


def octahedron_method(a, d):
    """Centre the cube at 0. Cut planes are |u|+|v|+|w| = R with R = 3a/2 - d.
    Octahedron volume (4/3) R^3, minus 6 caps poking out of the faces by p = R - a/2,
    each a square pyramid of volume (2/3) p^3."""
    R = F(3 * a, 2) - d
    p = R - F(a, 2)
    caps = 6 * F(2, 3) * p ** 3 if p > 0 else 0
    return F(4, 3) * R ** 3 - caps


# ---------- main question ----------
a, d = 6, 4
ans = inclusion_exclusion(a, d)
assert ans == F(404, 3), ans
assert octahedron_method(a, d) == ans
assert corner(4) == F(32, 3)
assert overlap(6, 4) == F(1, 3)

# brute force grid
g = grid_volume(6, 4, 40)
assert abs(g - 404 / 3) < 0.5, g
print("grid volume", g, "exact", float(ans))

# overlap tetrahedron: vertices (2,0,0),(4,0,0),(3,1,0),(3,0,1); base area 1, height 1
def tet_vol(p0, p1, p2, p3):
    m = np.array([np.subtract(p1, p0), np.subtract(p2, p0), np.subtract(p3, p0)], float)
    return abs(np.linalg.det(m)) / 6
assert abs(tet_vol((2, 0, 0), (4, 0, 0), (3, 1, 0), (3, 0, 1)) - 1 / 3) < 1e-12
# brute-force the overlap of the pieces at (0,0,0) and (6,0,0)
n = 400
xs = (np.arange(n) + 0.5) * (6 / n)
cnt = 0
for z in xs[: n // 3]:
    X, Y = np.meshgrid(xs, xs[: n // 3], indexing="ij")
    cnt += ((X + Y + z <= 4) & ((6 - X) + Y + z <= 4)).sum()
assert abs(cnt * (6 / n) ** 3 - 1 / 3) < 0.01

# no point in 3 pieces; pieces at face-diagonal / space-diagonal corners never meet
corners = list(itertools.product([0, 6], repeat=3))
pts = np.random.default_rng(1).uniform(0, 6, size=(400000, 3))
inside = np.array([np.abs(pts - np.array(c)).sum(axis=1) <= 4 for c in corners])
assert inside.sum(axis=0).max() == 2
for i, j in itertools.combinations(range(8), 2):
    diff = sum(x != y for x, y in zip(corners[i], corners[j]))
    both = (inside[i] & inside[j]).any()
    assert both == (diff == 1), (corners[i], corners[j])
# so exactly 12 overlapping pairs (one per edge)

# octahedron pieces for the narration
assert F(4, 3) * 5 ** 3 == F(500, 3)         # octahedron radius 5
assert 2 * F(1, 3) * 50 * 5 == F(500, 3)      # two square pyramids, base area 10*10/2 = 50, height 5
assert F(1, 3) * 8 * 2 == F(16, 3)            # cap: base diagonal 4 -> area 8, height 2
assert 6 * F(16, 3) == 32
assert F(500, 3) - 32 == F(404, 3)
# the cut at corner (0,0,0) is the plane x+y+z=4. Walking from the centre (3,3,3) toward the
# face x=0 (y=z=3), it is reached at x=-2: the octahedron tip is 5 from the centre, 2 past the face.
assert -2 + 3 + 3 == 4
# the face x=0 keeps the tilted square |y-3|+|z-3|<=2 (diagonals 4); its corner (0,1,3) lies on two cuts
assert 0 + 1 + 3 == 4 and 0 + 1 + (6 - 3) == 4

# ---------- choices / traps ----------
choices = [F(136, 3), F(392, 3), F(404, 3), F(416, 3), F(500, 3)]
assert choices.index(ans) == 2
sq_pyr = F(1, 3) * 16 * 4                     # square base 4x4 instead of triangle
assert 216 - 8 * sq_pyr == choices[0]
assert 216 - 8 * corner(4) == choices[1]      # no add-back
assert 216 - 8 * corner(4) + 2 * 12 * overlap(6, 4) == choices[3]  # add back twice
assert F(4, 3) * 5 ** 3 == choices[4]         # octahedron alone
assert 8 * corner(4) - 12 * overlap(6, 4) == F(244, 3)  # removed volume

# ---------- variant: edge 8, cut 6 ----------
va = inclusion_exclusion(8, 6)
assert va == 256 == octahedron_method(8, 6)
assert corner(6) == 36 and overlap(8, 6) == F(8, 3)
assert 8 * 36 - 12 * F(8, 3) == 256  # removed 256, left 256: exactly half
gv = grid_volume(8, 6, 30)
assert abs(gv - 256) < 0.5, gv
# overlap tetrahedron (2,0,0),(6,0,0),(4,2,0),(4,0,2): base area 4, height 2
assert abs(tet_vol((2, 0, 0), (6, 0, 0), (4, 2, 0), (4, 0, 2)) - 8 / 3) < 1e-12
print("variant grid", gv)
print("all checks passed: answer 404/3, variant 256")

# ---------- extra facts used in the narration / figure ----------
assert F(648 - 256 + 12, 3) == F(404, 3)
assert F(1, 2) * 6 * 6 == 18 and F(1, 3) * 18 * 6 == 36   # variant corner piece
# the kept solid's 24 corners: one coordinate 0 or 6, one 3, one 1 or 5 (each on the boundary)
verts = set()
for perm in itertools.permutations(range(3)):
    for p in (0, 6):
        for q in (1, 5):
            v = [0, 0, 0]
            v[perm[0]], v[perm[1]], v[perm[2]] = p, 3, q
            verts.add(tuple(v))
assert len(verts) == 24
for v in verts:
    dmin = min(sum(abs(v[i] - c[i]) for i in range(3)) for c in corners)
    assert dmin == 4  # on a cut plane, not inside any piece
print("extra checks passed")

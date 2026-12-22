"""Checks for amc_practice_amc10_mock_test_template:c2-115 (cube center vs 12 edge midpoints).
Cube [-1,1]^3 (side 2, volume 8), center O = origin."""
import itertools
from fractions import Fraction as F
import numpy as np
from scipy.spatial import ConvexHull, HalfspaceIntersection

S = [-1, 1]
mids = [p for p in itertools.product([-1, 0, 1], repeat=3) if sorted(map(abs, p)) == [0, 1, 1]]
corners = list(itertools.product(S, repeat=3))
faces = [p for p in itertools.product([-1, 0, 1], repeat=3) if sorted(map(abs, p)) == [0, 0, 1]]
assert len(mids) == 12 and len(corners) == 8 and len(faces) == 6

def vol(rivals):
    """Exact-ish volume of {p in cube : |p| < |p - r| for all r} via half-space intersection."""
    hs = []
    for r in rivals:  # p.r < |r|^2/2  ->  r.p - |r|^2/2 <= 0
        r = np.array(r, float); hs.append([*r, -r.dot(r) / 2])
    for i in range(3):
        for s in S:
            e = np.zeros(3); e[i] = s; hs.append([*e, -1.0])
    h = HalfspaceIntersection(np.array(hs), np.zeros(3))
    return ConvexHull(h.intersections).volume

def mc(rivals, n=400_000, seed=1):
    rng = np.random.default_rng(seed)
    p = rng.uniform(-1, 1, (n, 3))
    d0 = (p ** 2).sum(1)
    ok = np.ones(n, bool)
    for r in rivals:
        ok &= d0 < ((p - np.array(r)) ** 2).sum(1)
    return ok.mean()

def close(a, b, tol=1e-9): return abs(a - b) < tol

# --- main answer -------------------------------------------------------
V = vol(mids)
assert close(V, 2), V
assert abs(mc(mids) - 0.25) < 0.005
choices = [F(1, 8), F(1, 6), F(1, 4), F(1, 3), F(1, 2)]
assert choices.index(F(2, 8)) == 2  # correct_index 2 (C)

# halfway wall to M=(1,1,0) is x+y=1 (vertical); side midpoints of top view (1,0),(0,1) are equidistant
for q in [(1, 0, 0), (0, 1, 0), (1, 0, 0.7), (0.3, 0.7, -0.4), (0.5, 0.5, 0.9)]:
    q = np.array(q, float); assert close(q[0] + q[1], 1)
    assert close(np.linalg.norm(q), np.linalg.norm(q - np.array([1, 1, 0])))  # every point of x+y=1 ties
assert close(np.linalg.norm([1, 0]), np.linalg.norm(np.array([1, 0]) - np.array([1, 1])))  # both 1

# region == three diamond tubes |x|+|y|<1, |y|+|z|<1, |z|+|x|<1  (grid check)
g = np.linspace(-0.99, 0.99, 45)
for x, y, z in itertools.product(g, g, g):
    p = np.array([x, y, z])
    a = all(p.dot(p) < ((p - np.array(m)) ** 2).sum() for m in mids)
    b = abs(x) + abs(y) < 1 and abs(y) + abs(z) < 1 and abs(z) + abs(x) < 1
    if abs(abs(x) + abs(y) - 1) > 1e-9 and abs(abs(y) + abs(z) - 1) > 1e-9 and abs(abs(z) + abs(x) - 1) > 1e-9:
        assert a == b

# little cube [-1/2,1/2]^3 inside; its corner (1/2,1/2,1/2) is ON the walls (tie)
c = np.array([.5, .5, .5]); assert close(c.dot(c), ((c - np.array([1, 1, 0])) ** 2).sum())
# slice past the right face at x = 1/2 + t is the square |y|,|z| < 1/2 - t
for t in [0.1, 0.25, 0.4]:
    x = 0.5 + t
    for y, z in itertools.product(np.linspace(-0.6, 0.6, 61), repeat=2):
        inside = abs(x) + abs(y) < 1 and abs(y) + abs(z) < 1 and abs(z) + abs(x) < 1
        if abs(abs(y) - (0.5 - t)) > 1e-6 and abs(abs(z) - (0.5 - t)) > 1e-6:
            assert inside == (abs(y) < 0.5 - t and abs(z) < 0.5 - t)
# past two faces at once is impossible: x>1/2 and y>1/2 -> x+y>1
# face center (1,0,0): tie between O and midpoint (1,1,0) (pyramid apex on the boundary)
assert close(1.0, np.linalg.norm(np.array([1, 0, 0]) - np.array([1, 1, 0])))
pyr = F(1, 3) * 1 * F(1, 2)
assert pyr == F(1, 6) and 1 + 6 * pyr == 2
# Solution 2: little cube cut from its center = 6 pyramids, base 1x1, height 1/2 (same as outside ones)
assert 6 * pyr == 1
# gem faces are rhombi: face on x+y=1 has vertices (1,0,0),(1/2,1/2,1/2),(0,1,0),(1/2,1/2,-1/2)
fv = [np.array(v) for v in [(1, 0, 0), (.5, .5, .5), (0, 1, 0), (.5, .5, -.5)]]
assert all(close(v[0] + v[1], 1) for v in fv)
sides = [np.linalg.norm(fv[i] - fv[(i + 1) % 4]) for i in range(4)]
assert max(sides) - min(sides) < 1e-12
hull = ConvexHull(HalfspaceIntersection(np.array([[*np.array(m, float), -1.0] for m in mids]), np.zeros(3)).intersections)
# 12 planes, each a face (rhombic dodecahedron): 14 vertices
assert len(hull.vertices) == 14

# --- traps -------------------------------------------------------------
assert close(vol(faces), 1)                                   # A 1/8: little cube only (= rivals at face centers)
# B 1/6: octahedron |x|+|y|+|z|<1 joining the six tips = 2 pyramids, base area 2, height 1
octa = 2 * F(1, 3) * 2 * 1
assert octa == F(4, 3) and octa / 8 == F(1, 6)
assert close(ConvexHull(np.array(faces, float)).volume, 4 / 3)
assert sum(c) == 1.5 and c.dot(c) < 2  # little-cube corner (1/2,1/2,1/2): |x|+|y|+|z| = 3/2 > 1, so outside the octahedron
# D 1/3: only 8 midpoints (two tubes) -> 2 pyramids, 2x2 base, height 1 -> 8/3
eight = [m for m in mids if m[2] != 0 or m[0] == 0]  # drop the 4 standing-edge midpoints (z=0, x,y != 0)
assert len(eight) == 8
assert close(vol(eight), 8 / 3) and 2 * F(1, 3) * 4 * 1 == F(8, 3) and F(8, 3) / 8 == F(1, 3)
assert close(vol(corners), 4) and F(4, 8) == choices[4]       # E 1/2: corners instead
assert close(vol(mids[:0] + [m for m in mids if m[2] == 0]), 4)  # one tube alone: 1/2 (not used on screen)

# --- variant: only the 4 midpoints of the top face's edges --------------
top = [(1, 0, 1), (-1, 0, 1), (0, 1, 1), (0, -1, 1)]
assert all(m in mids for m in top)
Vv = vol(top)
assert close(Vv, 16 / 3), Vv
assert 4 + F(1, 3) * 4 * 1 == F(16, 3) and F(16, 3) / 8 == F(2, 3)
assert abs(mc(top) - 2 / 3) < 0.005
# front view: halfway line to (1,_,1) is x+z=1 through (1,0) (side middle) and (0,1) (top middle)
assert F(2, 3) not in choices

# --- projection used on screen: no two key points overlap --------------
def proj(p): x, y, z = p; return np.array([x + 0.5 * y, -(z + 0.35 * y)])
pts = mids + corners + faces + [(0, 0, 0)]
P = [proj(p) for p in pts]
dmin = min(np.linalg.norm(P[i] - P[j]) for i in range(len(P)) for j in range(i))
assert dmin > 0.15, dmin
print("all checks pass: answer 1/4 (C); variant 2/3; min projected gap", round(dmin, 3))

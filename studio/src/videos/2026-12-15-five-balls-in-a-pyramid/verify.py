"""Verify amc_practice_amc10_geometry_template:c2-020 (five balls in a regular tetrahedron, edge 12).
Answer: 12*sqrt(6)*pi (choice C, correct_index 2). Run: python3 verify.py"""
import itertools, math, random
import sympy as sp

# ---------- exact chain used in the narration ----------
a = sp.Integer(12)
median = a * sp.sqrt(3) / 2                      # 6 root 3
foot = sp.Rational(2, 3) * median                 # vertex of base -> base center = 4 root 3
assert sp.simplify(foot - 4 * sp.sqrt(3)) == 0
assert foot**2 == 48
h2 = a**2 - foot**2                               # 144 - 48 = 96
assert h2 == 96
h = sp.sqrt(h2)
assert sp.simplify(h - 4 * sp.sqrt(6)) == 0
r = h / 4                                          # four-pyramid argument
assert sp.simplify(r - sp.sqrt(6)) == 0
# four-pyramid argument: 4 * (1/3) F r = (1/3) F h
F = sp.sqrt(3) / 4 * a**2                          # face area 36 root 3
V = F * h / 3
assert sp.simplify(V - 144 * sp.sqrt(2)) == 0
assert sp.simplify(4 * F * r / 3 - V) == 0
# also r = 3V / surface
assert sp.simplify(3 * V / (4 * F) - r) == 0
# tangent plane at height 2r = h/2 -> top copy half size
assert sp.simplify(2 * r - h / 2) == 0
s = r / 2
# solution 2: vertex->center is 3 radii
assert sp.simplify((h - r) - 3 * r) == 0
ss = sp.symbols('s', positive=True)
sol = sp.solve(sp.Eq(3 * r - 3 * ss, r + ss), ss)
assert len(sol) == 1 and sp.simplify(sol[0] - s) == 0
assert sp.simplify(r**3 - 6 * sp.sqrt(6)) == 0
vol = lambda rad: sp.Rational(4, 3) * sp.pi * rad**3
big = sp.simplify(vol(r))
small = sp.simplify(vol(s))
assert sp.simplify(big - 8 * sp.sqrt(6) * sp.pi) == 0
assert sp.simplify(small - sp.sqrt(6) * sp.pi) == 0
total = sp.simplify(big + 4 * small)
assert sp.simplify(total - 12 * sp.sqrt(6) * sp.pi) == 0

# ---------- independent numeric 3D check ----------
A = (0.0, 0.0, 0.0); B = (12.0, 0.0, 0.0); C = (6.0, 6 * math.sqrt(3), 0.0)
cx, cy = 6.0, 2 * math.sqrt(3)
D = (cx, cy, math.sqrt(144 - (cx**2 + cy**2)))
P = [A, B, C, D]
for p, q in itertools.combinations(P, 2):
    assert abs(math.dist(p, q) - 12) < 1e-9
def sub(u, v): return tuple(x - y for x, y in zip(u, v))
def cross(u, v): return (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
def dot(u, v): return sum(x*y for x, y in zip(u, v))
planes = []  # (unit normal pointing inward, offset): signed dist = dot(n,x) - d
for i in range(4):
    f = [P[j] for j in range(4) if j != i]
    n = cross(sub(f[1], f[0]), sub(f[2], f[0]))
    L = math.sqrt(dot(n, n)); n = tuple(x / L for x in n)
    d = dot(n, f[0])
    if dot(n, P[i]) - d < 0:
        n = tuple(-x for x in n); d = -d
    planes.append((n, d))
def dists(x): return [dot(n, x) - d for n, d in planes]
G = tuple(sum(p[k] for p in P) / 4 for k in range(3))
dg = dists(G)
R = dg[0]
assert all(abs(x - R) < 1e-9 for x in dg) and abs(R - math.sqrt(6)) < 1e-12
assert abs(D[2] - 4 * math.sqrt(6)) < 1e-12
# corner ball at vertex i: search the whole interior (random + refine) for a ball that
# touches the 3 faces at vertex i and the big ball; must be unique with radius sqrt(6)/2
def corner_ball(i):
    best = None
    # tangent to the three faces meeting at P[i] (all faces except face i) => center on the
    # bisector line; scan along the line from vertex to G and beyond
    for k in range(1, 200001):
        t = k / 200000 * 1.0
        x = tuple(P[i][m] + t * (G[m] - P[i][m]) for m in range(3))
        dd = [dists(x)[j] for j in range(4) if j != i]
        rad = dd[0]
        assert all(abs(y - rad) < 1e-9 for y in dd)
        gap = math.dist(x, G) - (R + rad)     # >0 separate, =0 touching (outside)
        if best is None or abs(gap) < abs(best[0]):
            best = (gap, rad, x)
    return best
for i in range(4):
    gap, rad, x = corner_ball(i)
    assert abs(gap) < 1e-3, gap
    assert abs(rad - math.sqrt(6) / 2) < 1e-3, rad
    # vertex -> center is 3 radii
    assert abs(math.dist(P[i], x) - 3 * rad) < 1e-6
# the corner balls don't overlap each other and are inside the tetrahedron
cs = [corner_ball(i)[2] for i in range(4)]
for p, q in itertools.combinations(cs, 2):
    assert math.dist(p, q) > 2 * math.sqrt(6) / 2
# tangent plane touching top of big ball is z = 2r and cuts a top copy of height h/2
assert abs(2 * R - D[2] / 2) < 1e-12
# Monte Carlo: volume fraction of tetra filled by the 5 balls matches 12 root6 pi / (144 root2)
random.seed(1)
inside = filled = 0
for _ in range(400000):
    x = (random.uniform(0, 12), random.uniform(0, 12), random.uniform(0, 10))
    if min(dists(x)) < 0: continue
    inside += 1
    if math.dist(x, G) < R or any(math.dist(x, c) < math.sqrt(6) / 2 for c in cs):
        filled += 1
frac = filled / inside
exact = float(total / V)
assert abs(frac - exact) < 0.01, (frac, exact)
print(f"filled fraction MC {frac:.4f} exact {exact:.4f}")

# ---------- choices ----------
k = sp.sqrt(6) * sp.pi
choices = [8 * k, 9 * k, 12 * k, 16 * k, 40 * k]
assert [i for i, c in enumerate(choices) if sp.simplify(c - total) == 0] == [2]
# traps
assert sp.simplify(big - choices[0]) == 0                       # A: big ball only
assert sp.simplify(big + small - choices[1]) == 0               # B: one corner ball
assert sp.simplify(big + 4 * big / 4 - choices[3]) == 0         # D: each corner = 1/4 of big
assert sp.simplify(5 * big - choices[4]) == 0                   # E: five equal balls
# a near-miss: halving the radius but halving the volume would give 8+16=24 (not a choice)
assert sp.simplify(big + 4 * big / 2 - 24 * k) == 0

# ---------- variant: edge 6 root 2 ----------
a2 = 6 * sp.sqrt(2)
foot2 = a2 * sp.sqrt(3) / 2 * sp.Rational(2, 3)
assert sp.simplify(foot2**2 - 24) == 0
h2v = a2**2 - foot2**2
assert sp.simplify(h2v - 48) == 0
hv = sp.sqrt(h2v)
assert sp.simplify(hv - 4 * sp.sqrt(3)) == 0
rv = hv / 4
assert sp.simplify(rv - sp.sqrt(3)) == 0
bigv = sp.simplify(vol(rv))
assert sp.simplify(bigv - 4 * sp.sqrt(3) * sp.pi) == 0
totv = sp.simplify(bigv * sp.Rational(3, 2))
assert sp.simplify(totv - 6 * sp.sqrt(3) * sp.pi) == 0
assert sp.simplify(vol(rv / 2) - sp.sqrt(3) * sp.pi / 2) == 0
# total = 1.5 x big ball, any edge
assert sp.simplify(total / big - sp.Rational(3, 2)) == 0
print("all checks pass: answer 12*sqrt(6)*pi (C); variant 6*sqrt(3)*pi")

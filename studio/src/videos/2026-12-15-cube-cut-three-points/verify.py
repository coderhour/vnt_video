"""verify.py for 2026-12-15-cube-cut-three-points (amc_practice_amc10_mock_test_template:c2-052).

Cube edge s, A=(0,0,0) B=(s,0,0) C=(s,s,0) D=(0,s,0), E..H = A..D + (0,0,s).
M on AB, N on BC, P on CG. The plane through M, N, P cuts the cube; volumes are computed
EXACTLY (Fractions) by clipping each horizontal cross-section polygon and integrating the
piecewise-quadratic area with Simpson's rule between breakpoints (exact for quadratics).
A grid count double-checks.
"""
from fractions import Fraction as F
import json, subprocess, itertools

def cross(u, v):
    return (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])

def plane(M, N, P):
    u = tuple(N[i]-M[i] for i in range(3)); v = tuple(P[i]-M[i] for i in range(3))
    n = cross(u, v); d = sum(n[i]*M[i] for i in range(3))
    return n, d

def clip_area(poly, a, b, c):
    """area of polygon ∩ {a x + b y <= c} (Sutherland-Hodgman, exact)."""
    out = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i+1) % len(poly)]
        fp, fq = a*p[0]+b*p[1]-c, a*q[0]+b*q[1]-c
        if fp <= 0: out.append(p)
        if (fp < 0 < fq) or (fq < 0 < fp):
            t = fp/(fp-fq); out.append((p[0]+t*(q[0]-p[0]), p[1]+t*(q[1]-p[1])))
    if len(out) < 3: return F(0)
    return abs(sum(out[i][0]*out[(i+1) % len(out)][1]-out[(i+1) % len(out)][0]*out[i][1] for i in range(len(out))))/2

def side_volume(s, n, d, sign):
    """volume of cube part where sign*(n.x) <= sign*d."""
    a, b, cz = n
    sq = [(F(0), F(0)), (F(s), F(0)), (F(s), F(s)), (F(0), F(s))]
    area = lambda z: clip_area(sq, sign*a, sign*b, sign*(d - cz*z))
    bps = {F(0), F(s)}
    if cz != 0:
        for (x, y) in sq:
            z = F(d - a*x - b*y, cz)
            if 0 < z < s: bps.add(z)
    bps = sorted(bps); V = F(0)
    for z0, z1 in zip(bps, bps[1:]):
        V += (z1-z0)/6*(area(z0)+4*area((z0+z1)/2)+area(z1))
    return V

def solids(s, M, N, P):
    n, d = plane(M, N, P)
    v1 = side_volume(s, n, d, 1); v2 = side_volume(s, n, d, -1)
    assert v1 + v2 == s**3
    return n, d, v1, v2

def grid(s, n, d, k=60):
    h = F(s, k); cnt = 0
    for i, j, l in itertools.product(range(k), repeat=3):
        x, y, z = (i+F(1, 2))*h, (j+F(1, 2))*h, (l+F(1, 2))*h
        cnt += n[0]*x+n[1]*y+n[2]*z <= d
    return float(cnt*h**3)

# ---------------- the question ----------------
s = 6
A, B, C, D = (0,0,0), (6,0,0), (6,6,0), (0,6,0)
E, Fp, G, H = (0,0,6), (6,0,6), (6,6,6), (0,6,6)
M, N, P = (3,0,0), (6,3,0), (6,6,2)
n, d, vA, vB = solids(s, M, N, P)
print("plane", n, d, "A-side", vA, "B-side", vB)
assert (n, d) == ((6, -6, 9), 18)            # 2x - 2y + 3z = 6
on = lambda X: sum(n[i]*X[i] for i in range(3)) == d
assert on(H)                                   # the hook: the cut hits far top corner H
assert not any(on(X) for X in (A, B, C, D, E, Fp, G))   # only H among the 8 corners
side = lambda X: (sum(n[i]*X[i] for i in range(3)) > d) - (sum(n[i]*X[i] for i in range(3)) < d)
assert [side(X) for X in (A, C, D)] == [-1]*3 and [side(X) for X in (B, E, Fp, G)] == [1]*4
assert on((0, 0, 2))                           # Q on AE with AQ = 2
smaller = min(vA, vB)
assert smaller == vA == 75 and vB == 141
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
    "amc_practice_amc10_mock_test_template:c2-052"], capture_output=True, text=True,
    cwd=__import__("pathlib").Path(__file__).resolve().parents[4]).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [69, 72, 75, 78, 81] and choices[q["correct_index"]] == smaller
print("grid check A-side ~", grid(s, n, d))
assert abs(grid(s, n, d) - 75) < 0.5

# Solution 1 numbers (as spoken): X 3 past C, Y 3 past A; DX = DY = 9
# floor line through M, N: x - y = 3; meets y=6 (line DC) at x=9, meets x=0 (line DA) at y=-3
assert 2*9 - 2*6 + 0 == 6 and 0 - 2*(-3) + 0 == 6
DX = 9 - 0; DY = 6 - (-3); assert DX == DY == 9
# back face y=6: line from X=(9,6,0) through P=(6,6,2): 3 across, climbs 2; 6 more across -> climbs 4 -> height 6 at D's edge
rise_per = F(2, 3); assert 2 + 6*rise_per == 6
base = F(9*9, 2); assert base == F(81, 2)
big = F(1, 3)*base*6; assert big == 81
corner = F(3*3*2, 6); assert corner == 3 and F(1, 3)*F(3*3, 2)*2 == 3
assert big - corner - corner == 75
assert 75 < F(216, 2) and 216 - 75 == 141

# Solution 2 (slice at height 2): top pyramid legs 6,6, height 4; slab 6x6x2; wedge = frustum
top = F(1, 3)*F(6*6, 2)*4; assert top == 24
slab = 6*6*2; assert slab == 72
big_w = F(1, 3)*F(6*6, 2)*4; tip = F(1, 3)*F(3*3, 2)*2
wedge = big_w - tip; assert (big_w, tip, wedge) == (24, 3, 21)
assert slab - wedge == 51 and 51 + top == 75
# check the slab/top split against the exact clipper
# A-side above z=2: region x - y <= 3 - 1.5z for z in [2,6] is a triangle with legs 9 - 1.5z
z0, z1 = F(2), F(6); fa = lambda z: F(1, 2)*(9-F(3, 2)*z)**2
assert (z1-z0)/6*(fa(z0)+4*fa((z0+z1)/2)+fa(z1)) == 24
fb = lambda z: 36 - F(1, 2)*(3+F(3, 2)*z)**2   # A-side area below z=2 (B corner triangle legs 3+1.5z)
assert F(2)/6*(fb(0)+4*fb(1)+fb(2)) == 51

# Traps (choice_notes), worded "what you'd get if you..."
assert 81 - 4*3 == 69 and 81 - 3*3 == 72 and 81 - 3 == 78 and big == 81
# why only two corners poke out: the big pyramid's height is exactly 6 (apex H), nothing passes the top
assert F(18, 3) == 6  # z-intercept of 2x + 2y' + 3z = 18

# ---------------- the variant ----------------
s2 = 12
M2, N2, P2 = (6, 0, 0), (12, 6, 0), (12, 12, 2)
n2, d2, vA2, vB2 = solids(s2, M2, N2, P2)
print("variant plane", n2, d2, vA2, vB2)
assert min(vA2, vB2) == vA2 == 300 and vB2 == 1728 - 300
# spoken numbers: DX = DY = 18; line from X climbs 2 over 6 -> at D's edge height 2 + 12*(1/3) = 6 (not H)
assert 6 + 12 == 18 and 2 + 12*F(1, 3) == 6
assert sum(n2[i]*(0, 12, 6)[i] for i in range(3)) == d2  # hits DH at height 6
bigv = F(1, 3)*F(18*18, 2)*6; assert bigv == 324
cv = F(6*6*2, 6); assert cv == 12
assert bigv - 2*cv == 300 and 300 < 864
assert abs(grid(s2, n2, d2, 48) - 300) < 3

# Off-scale check: the drawing can't be used as a volume ruler; choices as fractions of the cube
print("fractions of cube:", [round(c/216, 3) for c in choices], "half =", 108)
print("ALL OK")

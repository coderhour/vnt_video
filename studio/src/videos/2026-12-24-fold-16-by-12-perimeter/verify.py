"""Verify amc_practice_amc8_geometry_template:c1-966: fold rectangle ABCD (AB=16, BC=12) so A lands on C; perimeter of the folded shape.
Maths coords, y up: A(0,0) B(W,0) C(W,H) D(0,H)."""
import json
from fractions import Fraction as Fr
from math import hypot, isclose

q = next(x for x in (lambda d: d if isinstance(d, list) else d["questions"])(
    json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"))) if x["id"] == "c1-966")
CH = [int(c.strip("\\()")) for c in q["choices"]]
assert CH == [31, 41, 46, 51, 56]

def reflect(p, W, H):
    """Mirror p over the crease 2Wx + 2Hy = W^2 + H^2 (points as far from A as from C)."""
    a, b, c = Fr(2 * W), Fr(2 * H), Fr(W * W + H * H)
    d = (a * p[0] + b * p[1] - c) / (a * a + b * b)
    return (p[0] - 2 * a * d, p[1] - 2 * b * d)

dist = lambda p, r: hypot(float(p[0] - r[0]), float(p[1] - r[1]))

def fold(W, H):
    A, B, C, D = [(Fr(x), Fr(y)) for x, y in ((0, 0), (W, 0), (W, H), (0, H))]
    s = Fr(W * W + H * H)
    E, F = (s / (2 * W), Fr(0)), ((s - 2 * H * H) / (2 * W), Fr(H))
    assert reflect(A, W, H) == C and dist(E, A) == dist(E, C) and isclose(dist(F, A), dist(F, C))
    assert 0 < E[0] < W and 0 < F[0] < W
    return A, B, C, D, E, F, reflect(D, W, H)

def inside(p, poly, eps=1e-9):
    """p in the closed convex polygon (counter-clockwise)."""
    return all((b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0]) >= -eps for a, b in zip(poly, poly[1:] + poly[:1]))

def outline(W, H, N=4000):
    """Brute force: length of the boundary of (part that stays) U (flap turned over), by tiny edge pieces."""
    A, B, C, D, E, F, D2 = fold(W, H)
    fl = lambda P: [(float(x), float(y)) for x, y in P]
    stay, flap = fl([E, B, C, F]), fl([E, C, D2, F])
    tot = 0
    for poly, other, first in ((stay, flap, True), (flap, stay, False)):
        for a, b in zip(poly, poly[1:] + poly[:1]):
            L = hypot(b[0]-a[0], b[1]-a[1]); nx, ny = (b[1]-a[1])/L, -(b[0]-a[0])/L
            for i in range(N):
                t = (i + .5) / N; m = (a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1]))
                if inside((m[0]+1e-6*nx, m[1]+1e-6*ny), other): continue       # covered by the other layer
                if not first and inside(m, other): continue                   # shared crease, count once
                tot += L / N
    return tot

W, H = 16, 12
A, B, C, D, E, F, D2 = fold(W, H)
per = outline(W, H)
print("outline", per, "E", E, "F", F, "D'", tuple(map(float, D2)))
assert isclose(per, 46, abs_tol=.02) and CH[q["correct_index"]] == 46 and q["correct_index"] == 2

# Solution 1
x = E[0]
assert x == Fr(25, 2) and (16 - x) ** 2 + 144 == x * x and W - x == Fr(7, 2)
assert 16 ** 2 == 256 and 2 * 16 == 32 and 12 ** 2 == 144 and 256 + 144 == 400 and Fr(400, 32) == x
assert (W - E[0], H - E[1]) == F and W - F[0] == Fr(25, 2) and F[0] == Fr(7, 2)      # half turn: E -> F
assert E[0] - F[0] == 9 and 81 + 144 == 225 == 15 ** 2 and isclose(dist(E, F), 15)
assert dist(E, B) == 3.5 and dist(B, C) == 12 and isclose(dist(C, D2), 12) and isclose(dist(D2, F), 3.5)
assert 3.5 + 12 + 12 + 3.5 == 31 and 31 + 15 == 46
# Solution 2
assert 2 * (16 + 12) == 56 and 20 ** 2 == 400
M = (Fr(8), Fr(6)); assert isclose(dist(A, M), 10) and Fr(10, 16) == Fr(5, 8)
assert isclose(dist(M, E), 7.5) and 7.5 == 12 * 5 / 8 and 12.5 == 20 * 5 / 8 and isclose(dist(M, F), 7.5)
assert (E[0]-M[0])*M[0] + (E[1]-M[1])*M[1] == 0                                       # right angle at M
assert 12.5 * 2 == 25 and 56 - 25 + 15 == 46
# Traps: A no crease, B half diagonal as crease, D whole diagonal as crease, E flat paper
assert (31, 31 + 10, 31 + 20, 56) == (CH[0], CH[1], CH[3], CH[4])
# Variant: 18 by 12, AE
vE = fold(18, 12)[4]
assert vE == (13, 0) and 324 + 144 == 468 == 36 * 13 and (18 - 13) ** 2 + 144 == 13 ** 2
# Off-scale figure before the pause: draw 20 by 12, label 16 and 12. Neither label as a ruler lands nearest 46.
DW, DH = 20, 12
p = outline(DW, DH)
for label, drawn in ((16, DW), (12, DH)):
    r = p * label / drawn
    print("ruler", label, round(r, 1)); assert min(CH, key=lambda c: abs(c - r)) != 46
f = fold(DW, DH); print("off-scale E", float(f[4][0]), "F", float(f[5][0]), "D'", tuple(map(float, f[6])))
print("variant D'", tuple(map(float, fold(18, 12)[6])), "F", fold(18, 12)[5])
# Half turn about the centre: A <-> C, E <-> F, so AE lands on CF and EB on FD
half = lambda p, W=16, H=12: (W - p[0], H - p[1])
assert half(A) == C and half(E) == F and dist(A, E) == dist(C, F) == 12.5 and dist(E, B) == dist(F, D) == 3.5
# The folded-in pieces: AE lands on CE, inside the part that stays; CF lies inside the flap
P = lambda L: [(float(x), float(y)) for x, y in L]
assert inside((float(C[0]+E[0])/2 - .01, 6), P([E, B, C, F])) and inside((float(C[0]+F[0])/2, 12), P([E, C, D2, F]))
# Off-scale variant figure (20 by 12 drawn, labelled 18 and 12): AE by either ruler is not 13
assert all(round(float(fold(20, 12)[4][0]) * l / w) != 13 for l, w in ((18, 20), (12, 12)))
print("ok: 46 (C), variant 13")

"""Verify amc_practice_amc10_geometry_template:c2-058 (paper disk folded along two chords).

Disk: center O = (0, 0), radius R. B = (0, R) on top; A and C are the two points at distance R*sqrt(3)
from B (120 degrees around the circle each way), so ABC is an equilateral triangle.
Brute force: simulate the folds on a fine grid and count layers at every point.
"""
import math
import numpy as np


def setup(R):
    B = np.array([0.0, R])
    A = np.array([R * math.cos(math.radians(210)), R * math.sin(math.radians(210))])
    C = np.array([R * math.cos(math.radians(-30)), R * math.sin(math.radians(-30))])
    return A, B, C


def reflect(P, U, V):
    """Reflect points P (N x 2) across line UV."""
    d = (V - U) / np.linalg.norm(V - U)
    w = P - U
    proj = np.outer(w @ d, d)
    return U + 2 * proj - w


def side(P, U, V):
    """Signed side of line UV (sign of the cross product)."""
    return (V[0] - U[0]) * (P[:, 1] - U[1]) - (V[1] - U[1]) * (P[:, 0] - U[0])


def three_layer_area(R, n=4000):
    A, B, C = setup(R)
    O = np.zeros(2)
    xs = (np.arange(n) + 0.5) / n * 2 * R - R
    X, Y = np.meshgrid(xs, xs)
    P = np.stack([X.ravel(), Y.ravel()], axis=1)
    cell = (2 * R / n) ** 2
    in_disk = lambda Q: (Q ** 2).sum(1) <= R * R
    sO_ab = np.sign(side(O[None], A, B))[0]
    sO_bc = np.sign(side(O[None], B, C))[0]
    # the cut-off pieces (segments) = in disk, on the far side of the chord from O
    seg_ab = lambda Q: in_disk(Q) & (np.sign(side(Q, A, B)) == -sO_ab)
    seg_bc = lambda Q: in_disk(Q) & (np.sign(side(Q, B, C)) == -sO_bc)
    base = in_disk(P) & ~seg_ab(P) & ~seg_bc(P)
    flap_ab = seg_ab(reflect(P, A, B))   # a point is under flap AB if its mirror image was in segment AB
    flap_bc = seg_bc(reflect(P, B, C))
    layers = base.astype(int) + flap_ab + flap_bc
    # every flap lands entirely on the base (nothing hangs off or lands on the other flap's old spot)
    assert not (flap_ab & ~base).any() and not (flap_bc & ~base).any()
    assert layers.max() == 3
    three = layers == 3
    # the three-layer points lie between O and B (inside the lens of the two mirror circles)
    O1 = reflect(O[None], A, B)[0]
    O2 = reflect(O[None], B, C)[0]
    lens = (((P - O1) ** 2).sum(1) <= R * R) & (((P - O2) ** 2).sum(1) <= R * R)
    mismatch = (three ^ lens).sum() * cell
    return three.sum() * cell, mismatch, O1, O2


R = 4
A, B, C = setup(R)
s3 = math.sqrt(3)
# chord length 4 root 3, triangle ABC equilateral
assert abs(np.linalg.norm(A - B) - 4 * s3) < 1e-9 and abs(np.linalg.norm(B - C) - 4 * s3) < 1e-9
assert abs(np.linalg.norm(A - C) - 4 * s3) < 1e-9
# distance from O to chord AB = 2 (half-chord 2 root 3, radius 4: 30-60-90 triangle)
M = (A + B) / 2
assert abs(np.linalg.norm(M) - 2) < 1e-9
# the arc's highest point (distance 4 from O, across the chord) folds exactly onto O
top = M / np.linalg.norm(M) * R
assert np.allclose(reflect(top[None], A, B)[0], [0, 0])

area, mismatch, O1, O2 = three_layer_area(R)
assert np.allclose(O1, [-2 * s3, 2]) and np.allclose(O2, [2 * s3, 2])
# mirror circles pass through O and B; triangles O1-O-B and O2-O-B are equilateral (side 4)
for Q in (O1, O2):
    assert abs(np.linalg.norm(Q) - 4) < 1e-9 and abs(np.linalg.norm(Q - B) - 4) < 1e-9
assert abs(np.linalg.norm(B) - 4) < 1e-9

seg60 = 8 * math.pi / 3 - 4 * s3            # 60 degree segment, radius 4
answer = 16 * math.pi / 3 - 8 * s3
assert abs(2 * seg60 - answer) < 1e-12
# Solution 2: two 60-degree sectors cover the rhombus O1-B-O2-O plus the lens once more
sectors = 2 * (16 * math.pi / 6)
rhombus = 2 * (s3 / 4 * 16)
assert abs(sectors - rhombus - answer) < 1e-12
print(f"brute-force three-layer area = {area:.4f}, formula = {answer:.4f}, lens mismatch = {mismatch:.4f}")
assert abs(area - answer) < 0.01 and mismatch < 0.01

choices = [8 * math.pi / 3 - 4 * s3, 16 * math.pi / 3 - 8 * s3, 32 * math.pi / 3 - 16 * s3,
           16 * math.pi / 3 - 4 * s3, 32 * math.pi / 3 - 8 * s3]
best = min(range(5), key=lambda i: abs(choices[i] - area))
assert best == 1, best  # bank correct_index = 1
print("choices:", [round(c, 3) for c in choices])
# trap stories
flap = 16 * math.pi / 3 - 4 * s3            # one flap = a 120 degree segment
assert abs(choices[0] - seg60) < 1e-12       # A: only one of the two segments
assert abs(choices[2] - 2 * answer) < 1e-12  # C: the lens counted twice
assert abs(choices[3] - flap) < 1e-12        # D: one whole flap
assert abs(choices[4] - 2 * flap) < 1e-12    # E: two 120 degree segments
assert choices[4] > flap                     # E is bigger than one flap: an overlap can't be
print(f"one flap = {flap:.3f}; E = {choices[4]:.3f} > flap")

# Variant: radius 6, chords AB = BC = 6 root 3 (A != C)
R = 6
area6, mismatch6, _, _ = three_layer_area(R)
var = 12 * math.pi - 18 * s3                  # 2 * (60/360 * 36 pi - root3/4 * 36)
assert abs(2 * (6 * math.pi - 9 * s3) - var) < 1e-12
print(f"variant brute force = {area6:.4f}, formula 12pi - 18 root3 = {var:.4f}")
assert abs(area6 - var) < 0.02 and mismatch6 < 0.02
# scaling check: (6/4)^2 times the original
assert abs(var - answer * 9 / 4) < 1e-12
print("all checks pass")

# Solution 2 picture check (R = 4): the 60-degree sectors around P (= O1) and Q (= O2), spanning O to B,
# overlap exactly in the lens, and their union is the rhombus P-B-Q-O (the lens lies inside it).
R = 4
_, _, P_, Q_ = three_layer_area(R, n=10)
n = 3000
xs = (np.arange(n) + 0.5) / n * 8 - 4
X, Y = np.meshgrid(xs, xs + 2)
Pt = np.stack([X.ravel(), Y.ravel()], axis=1)
cell = (8 / n) ** 2
Bv, Ov = np.array([0.0, 4.0]), np.zeros(2)


def in_sector(Pt, Cc):
    # inside the circle around Cc and inside the angle O-Cc-B (60 degrees)
    r = ((Pt - Cc) ** 2).sum(1) <= 16
    a, b = Ov - Cc, Bv - Cc
    cross = lambda u, v: u[0] * v[:, 1] - u[1] * v[:, 0]
    w = Pt - Cc
    s = np.sign(a[0] * b[1] - a[1] * b[0])
    return r & (np.sign(cross(a, w)) == s) & (np.sign(-cross(b, w)) == s)


def in_rhombus(Pt):
    poly = [P_, Bv, Q_, Ov]
    ok = np.ones(len(Pt), bool)
    for i in range(4):
        U, V = poly[i], poly[(i + 1) % 4]
        ok &= side(Pt, U, V) <= 0
    return ok if ok.sum() > 0 else None


sP, sQ = in_sector(Pt, P_), in_sector(Pt, Q_)
lens = (((Pt - P_) ** 2).sum(1) <= 16) & (((Pt - Q_) ** 2).sum(1) <= 16)
rh = in_rhombus(Pt)
if rh is None or rh.sum() * cell < 1:
    rh = np.ones(len(Pt), bool)
    poly = [P_, Bv, Q_, Ov]
    for i in range(4):
        rh &= side(Pt, poly[i], poly[(i + 1) % 4]) >= 0
assert abs(rh.sum() * cell - 8 * s3) < 0.02
assert ((sP & sQ) ^ lens).sum() * cell < 0.01          # overlap of the slices = the lens
assert ((sP | sQ) ^ rh).sum() * cell < 0.01            # union of the slices = the rhombus
assert (lens & ~rh).sum() * cell < 0.01                # the lens sits inside the rhombus
print("solution 2 picture checks pass")

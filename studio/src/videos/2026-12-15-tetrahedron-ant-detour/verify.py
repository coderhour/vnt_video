"""Verify 2026-12-15-tetrahedron-ant-detour (amc_practice_amc10_mock_test_template:c3-016).
Regular tetrahedron ABCD, edge 12. M = midpoint AB, G = centroid of ACD. Ant goes M -> crosses BC -> crosses CD -> G.
Answer L^2 = 228 (choice index 3). Variant: M -> midpoint of AD, same edges: L = 18.
Checks: (1) true 3D brute force over crossing points, (2) unfolded-net coordinates, (3) Law of Cosines,
(4) every trap number as spoken, (5) pre-pause 3D drawing is off-scale.
"""
import itertools, math
import numpy as np

S = 12.0
r3 = math.sqrt(3)
CHOICES = [76, 84, 156, 228, 324]
CORRECT_INDEX = 3

# ---- (1) 3D brute force: path M -> P on BC -> Q on CD -> G, each piece straight inside one face
A = np.array([0, 0, 0.0]); B = np.array([S, 0, 0.0]); C = np.array([S/2, S*r3/2, 0.0])
D = np.array([S/2, S*r3/6, S*math.sqrt(2/3)])
for X, Y in itertools.combinations([A, B, C, D], 2):
    assert abs(np.linalg.norm(X - Y) - S) < 1e-9
M3 = (A + B) / 2; G3 = (A + C + D) / 3
def plen(s, t):  # P = C + s(B-C), Q = C + t(D-C)
    P = C + s * (B - C); Q = C + t * (D - C)
    return np.linalg.norm(M3 - P) + np.linalg.norm(P - Q) + np.linalg.norm(Q - G3)
best = min((plen(i / 400, j / 400), i, j) for i in range(401) for j in range(401))
# refine around the grid minimum
from itertools import product
s0, t0 = best[1] / 400, best[2] / 400
step = 1 / 400
for _ in range(40):
    cands = [(plen(s0 + a * step, t0 + b * step), s0 + a * step, t0 + b * step) for a, b in product([-1, 0, 1], repeat=2)
             if 0 <= s0 + a * step <= 1 and 0 <= t0 + b * step <= 1]
    v, s0, t0 = min(cands)
    step /= 2
print("3D brute force L^2 =", v * v, " crossing BC at", s0 * S, "from C, CD at", t0 * S, "from C")
assert abs(v * v - 228) < 1e-6
assert abs(s0 * S - 36 / 7) < 1e-4 and abs(t0 * S - 4.5) < 1e-4
assert CHOICES[CORRECT_INDEX] == 228

# ---- (2) unfolded net around C: C origin, A at 0 deg, B 60, D 120, A(copy) 180
def pol(r, deg): return np.array([r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg))])
nA, nB, nD, nA2 = pol(S, 0), pol(S, 60), pol(S, 120), pol(S, 180)
nC = np.zeros(2)
assert np.allclose(nB, [6, 6 * r3]) and np.allclose(nD, [-6, 6 * r3]) and np.allclose(nA2, [-12, 0])
height = 6 * r3; assert abs(height - S * r3 / 2) < 1e-12           # "height six root three"
nM = (nA + nB) / 2; assert np.allclose(nM, [9, 3 * r3])           # "nine, three root three"
nG = (nC + nD + nA2) / 3; assert np.allclose(nG, [-6, 2 * r3])    # "negative six, two root three"
dx = nM[0] - nG[0]; dy = nM[1] - nG[1]
assert abs(dx - 15) < 1e-12 and abs(dy - r3) < 1e-12             # "fifteen", "root three"
assert 15**2 == 225 and abs(dy**2 - 3) < 1e-12 and 225 + 3 == 228
assert abs(np.dot(nM - nG, nM - nG) - 228) < 1e-9
assert 60 * 3 == 180                                               # three 60-degree corners make a straight line
# segment really crosses ray CB and ray CD inside the net (within 0..12 from C)
def cross_ray(P, Q, U):  # P + t(Q-P) = k U
    Mx = np.array([Q - P, -U]).T; t, k = np.linalg.solve(Mx, -P); return t, k
t1, k1 = cross_ray(nM, nG, nB / S); t2, k2 = cross_ray(nM, nG, nD / S)
assert 0 < t1 < t2 < 1 and 0 < k1 < S and 0 < k2 < S
assert abs(k1 - 36 / 7) < 1e-9 and abs(k2 - 4.5) < 1e-9
# net is half a regular hexagon: consecutive outer vertices 12 apart
for X, Y in [(nA, nB), (nB, nD), (nD, nA2)]:
    assert abs(np.linalg.norm(X - Y) - S) < 1e-9

# ---- (3) Law of Cosines
CM = 6 * r3; CG = 4 * r3
assert abs(np.linalg.norm(nM) - CM) < 1e-9 and abs(np.linalg.norm(nG) - CG) < 1e-9
assert abs(CG - 2 / 3 * CM) < 1e-12                                # two thirds of the median
assert abs(math.degrees(math.atan2(nM[1], nM[0])) - 30) < 1e-9     # 30 deg from CA, so 30 from CB
assert abs((180 - math.degrees(math.atan2(nG[1], nG[0]))) - 30) < 1e-9  # 30 deg from CA(copy) -> 30 from CD
ang = 30 + 60 + 30; assert ang == 120
assert round(CM**2) == 108 and round(CG**2) == 48
assert abs(2 * CM * CG - 144) < 1e-9 and abs(2 * CM * CG * 0.5 - 72) < 1e-9
assert abs(math.cos(math.radians(120)) + 0.5) < 1e-12
assert 108 + 48 + 72 == 228 and 144 * -0.5 == -72 and 108 + 48 - (-72) == 228
L2 = CM**2 + CG**2 - 2 * CM * CG * math.cos(math.radians(ang)); assert abs(L2 - 228) < 1e-9

# ---- (4) traps, as spoken
assert 108 + 48 - 72 == 84                       # cos 120 taken as +1/2 (bank note)
assert 108 + 48 == 156                           # angle MCG taken as 90 (bank note)
assert 6**2 + 4**2 + 2 * 6 * 4 * 0.5 == 76 and 36 + 16 + 24 == 76   # CM=6, CG=4, no root three (bank note)
assert 6 == S / 2                                # "six is half a side"
# 324: "that's what you'd get if you used the full height for CG too": 108 three times
full = CM**2 + CM**2 - 2 * CM * CM * math.cos(math.radians(120)); assert abs(full - 324) < 1e-9 and 108 * 3 == 324
# the straight-through-C detour M -> C -> G is longer (not a choice; not spoken)
assert (CM + CG)**2 > 228

# ---- variant: same start M, end at N = midpoint of AD, same edges (BC then CD). L = 18
nN = (nA2 + nD) / 2; assert np.allclose(nN, [-9, 3 * r3])          # "negative nine, three root three"
assert abs(nM[1] - nN[1]) < 1e-12                                    # same height as M
Lv = np.linalg.norm(nM - nN); assert abs(Lv - 18) < 1e-9 and 9 - (-9) == 18
t1, k1 = cross_ray(nM, nN, nB / S); t2, k2 = cross_ray(nM, nN, nD / S)
assert 0 < t1 < t2 < 1 and 0 < k1 < S and 0 < k2 < S               # crosses CB then CD inside the net
N3 = (A + D) / 2
def plen2(s, t):
    P = C + s * (B - C); Q = C + t * (D - C)
    return np.linalg.norm(M3 - P) + np.linalg.norm(P - Q) + np.linalg.norm(Q - N3)
vb = min(plen2(i / 600, j / 600) for i in range(601) for j in range(601))
assert abs(vb - 18) < 1e-3, vb
# Law of Cosines check: CN = 6 root 3 at 30 deg from CD, angle MCN = 120: 108 + 108 + 108 = 324 = 18^2
assert abs(np.linalg.norm(nN) - 6 * r3) < 1e-9 and 108 * 3 == 324 == 18**2
assert 18 != 12  # variant answer is not the given edge
# ---- (5) pre-pause 3D drawing (brief coordinates, parallel projection, C nearest the viewer)
P2 = {"A": np.array([600.0, 780]), "B": np.array([1320.0, 760]), "C": np.array([930.0, 560]), "D": np.array([1010.0, 230])}
def proj(w):  # w = barycentric weights over A,B,C,D
    return sum(w[k] * P2[k] for k in w)
pM = proj({"A": .5, "B": .5}); pG = proj({"A": 1/3, "C": 1/3, "D": 1/3})
pP = proj({"C": 1 - s0, "B": s0}); pQ = proj({"C": 1 - t0, "D": t0})
drawn = sum(np.linalg.norm(X - Y) for X, Y in [(pM, pP), (pP, pQ), (pQ, pG)])
ab = np.linalg.norm(P2["A"] - P2["B"])
est = drawn / ab * S
nearest = min(CHOICES, key=lambda c: abs(math.sqrt(c) - est))
print(f"drawn path / drawn AB * 12 = {est:.2f}  (sqrt choices {[round(math.sqrt(c),2) for c in CHOICES]}) nearest {nearest}")
assert nearest != 228
# straight chord M-G in the drawing (kid's ruler) also must not land nearest 228
est2 = np.linalg.norm(pM - pG) / ab * S
n2 = min(CHOICES, key=lambda c: abs(math.sqrt(c) - est2)); print(f"drawn chord MG / AB * 12 = {est2:.2f} nearest {n2}"); assert n2 != 228
# C must sit inside triangle ABD so the three faces at C are the visible ones
def inside(p, a, b, c):
    s = lambda u, v, w: (u[0]-w[0])*(v[1]-w[1]) - (v[0]-w[0])*(u[1]-w[1])
    d1, d2, d3 = s(p, a, b), s(p, b, c), s(p, c, a)
    return (d1 > 0 and d2 > 0 and d3 > 0) or (d1 < 0 and d2 < 0 and d3 < 0)
assert inside(P2["C"], P2["A"], P2["B"], P2["D"])
# the dashed pre-pause route the brief draws (crosses at the MIDPOINTS of BC and CD, not the true crossings)
pP2 = (P2["B"] + P2["C"]) / 2; pQ2 = (P2["C"] + P2["D"]) / 2
est3 = sum(np.linalg.norm(X - Y) for X, Y in [(pM, pP2), (pP2, pQ2), (pQ2, pG)]) / ab * S
n3 = min(CHOICES, key=lambda c: abs(math.sqrt(c) - est3)); print(f"dashed route / AB * 12 = {est3:.2f} nearest {n3}"); assert n3 != 228
print("all checks pass: L^2 = 228, variant L = 18")

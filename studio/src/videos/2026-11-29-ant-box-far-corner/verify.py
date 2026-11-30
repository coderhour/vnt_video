"""Verify 2026-11-29-ant-box-far-corner (amc_practice_amc8_mock_test_template:c2-478).
Ant on the outside of a closed 4 x 5 x 12 box, corner to farthest corner: shortest path = 15 (choice B, index 1).
Run: python3 studio/src/videos/2026-11-29-ant-box-far-corner/verify.py"""
import heapq, itertools, json, math, pathlib, re, subprocess

CHOICES = [13, 15, 16, 17, 21]
CORRECT_INDEX = 1


def unfoldings(a, b, c):
    """Each 2-face route: pair two sides side by side (sum), the third side is the shared edge."""
    out = {}
    for x, y in itertools.combinations((a, b, c), 2):
        z = a + b + c - x - y
        out[(x, y)] = (x + y, z, math.hypot(x + y, z))
    return out


def box_geodesic(dims, step=0.25):
    """Brute force: points along all 12 edges (spacing `step`), straight segments between any two points on a
    common face (exact inside a flat face), Dijkstra corner (0,0,0) -> (L,W,H). Upper bound on the true geodesic."""
    L, W, H = dims
    pts = set()
    for corner in itertools.product((0, L), (0, W), (0, H)):
        pts.add(corner)
    for axis in range(3):
        n = round(dims[axis] / step)
        others = [i for i in range(3) if i != axis]
        for u in (0, dims[others[0]]):
            for v in (0, dims[others[1]]):
                for k in range(n + 1):
                    p = [0, 0, 0]
                    p[axis] = k * step
                    p[others[0]] = u
                    p[others[1]] = v
                    pts.add(tuple(p))
    pts = list(pts)
    faces = {}
    for i, p in enumerate(pts):
        for ax in range(3):
            for val in (0, dims[ax]):
                if abs(p[ax] - val) < 1e-9:
                    faces.setdefault((ax, val), []).append(i)
    adj = {i: [] for i in range(len(pts))}
    for members in faces.values():
        for i, j in itertools.combinations(members, 2):
            d = math.dist(pts[i], pts[j])
            adj[i].append((j, d))
            adj[j].append((i, d))
    s, t = pts.index((0, 0, 0)), pts.index(tuple(dims))
    dist = {s: 0.0}
    pq = [(0.0, s)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == t:
            return d
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist.get(v, 1e18):
                dist[v] = nd
                heapq.heappush(pq, (nd, v))


# ---- main question ----
a, b, c = 4, 5, 12
U = unfoldings(a, b, c)
best = min(U.values(), key=lambda r: r[2])
assert best[:2] == (9, 12) and best[2] == 15
assert CHOICES[CORRECT_INDEX] == 15
g = box_geodesic((12, 5, 4))
assert 15 - 1e-9 <= g < 15.05, g          # brute force agrees (grid upper bound)
# the 9 x 12 diagonal crosses the shared 12-edge inside it: at 12*4/9 along it
cross = 12 * 4 / 9
assert 0 < cross < 12
# spoken numbers, solution 1
assert 4 + 5 == 9 and 9**2 == 81 and 12**2 == 144 and 81 + 144 == 225 and 15 * 15 == 225
assert U[(4, 12)][:2] == (16, 5) and 16**2 == 256 and 5**2 == 25 and 256 + 25 == 281 and 17**2 == 289
assert 16 < math.sqrt(281) < 17
assert U[(5, 12)][:2] == (17, 4) and 17**2 + 4**2 == 305 and 18**2 == 324 and 17 < math.sqrt(305) < 18
# solution 2: every route = 185 + 2 * (product of the paired sides)
assert 4**2 + 5**2 + 12**2 == 185 == 16 + 25 + 144
assert 2 * 4 * 5 == 40 and 4 * 5 == 20 and 185 + 40 == 225
assert 2 * 4 * 12 == 96 and 185 + 96 == 281
assert 2 * 5 * 12 == 120 and 185 + 120 == 305
for (x, y), (p, z, d) in U.items():
    assert p**2 + z**2 == 185 + 2 * x * y
# traps
assert 4 + 5 + 12 == 21            # E: three edges
assert 5 + 12 == 17                # D: leave out the 4
assert 4 + 12 == 16 and math.sqrt(281) > 16   # C: leave out the 5; that strip's diagonal is longer than 16
assert 25 + 144 == 169 and 13 * 13 == 169      # A: bottom-face diagonal 5 x 12
assert 13 + 4 == 17                # ...then climb 4: seventeen in all
assert math.sqrt(185) < 15         # a tunnel through the box would beat 15
assert all(v > 15 for v in (21, 17, 16, math.sqrt(281), math.sqrt(305)))

# ---- variant: 3 x 5 x 6 box -> 10 ----
V = unfoldings(3, 5, 6)
vb = min(V.values(), key=lambda r: r[2])
assert vb[:2] == (8, 6) and vb[2] == 10
assert 3 + 5 == 8 and 8**2 == 64 and 6**2 == 36 and 64 + 36 == 100 and 10 * 10 == 100
assert V[(5, 6)][:2] == (11, 3) and 11**2 + 3**2 == 130   # "pair five and six: eleven by three, 130"
assert 10 - 1e-9 <= box_geodesic((6, 5, 3)) < 10.05

# ---- off-scale figure check (pre-pause box drawing, oblique projection, px) ----
A = (200, 780)
LEN = (740, 0)      # the 12 edge
HGT = (0, -200)     # the 4 edge
DEP = (280, -100)   # the 5 edge
B = (A[0] + LEN[0] + HGT[0] + DEP[0], A[1] + LEN[1] + HGT[1] + DEP[1])
ab = math.dist(A, B)
n = lambda v: math.hypot(*v)
rulers = {"12 edge": (n(LEN), 12), "4 edge": (n(HGT), 4), "5 edge": (n(DEP), 5),
          "4+5": (n(HGT) + n(DEP), 9), "4+12": (n(HGT) + n(LEN), 16), "5+12": (n(DEP) + n(LEN), 17),
          "4+5+12": (n(HGT) + n(DEP) + n(LEN), 21),
          "front diag (4,12)": (n((LEN[0], HGT[1])), math.hypot(4, 12)),
          "top diag (5,12)": (n((LEN[0] + DEP[0], DEP[1])), 13),
          "end diag (4,5)": (n((DEP[0], HGT[1] + DEP[1])), math.hypot(4, 5))}
for name, (px, units) in rulers.items():
    est = ab / px * units
    nearest = min(CHOICES, key=lambda ch: abs(ch - est))
    assert nearest != 15 and abs(est - 15) > 1, (name, est)
    print(f"ruler {name:18s}: A-B reads {est:5.2f} -> nearest choice {nearest}")
# no accidental right angle at A between the depth edge and the 12 edge on screen
assert abs(DEP[0] * LEN[0] + DEP[1] * LEN[1]) > 1

# 9 x 9 square picture: (4 + 5)^2 = 4^2 + 5^2 + 2 * (4 x 5)
assert (4 + 5)**2 == 4**2 + 5**2 + 2 * 4 * 5 == 81

# ---- variant box on screen (OBV in Composition.tsx), answer 10 ----
vL, vH, vD = (360, 0), (0, -200), (260, -210)       # 6, 3, 5 edges
vab = math.dist((0, 0), (vL[0] + vH[0] + vD[0], vL[1] + vH[1] + vD[1]))
vr = {"6": (n(vL), 6), "3": (n(vH), 3), "5": (n(vD), 5), "3+5": (n(vH) + n(vD), 8), "6+3": (n(vL) + n(vH), 9),
      "6+5": (n(vL) + n(vD), 11), "6+3+5": (n(vL) + n(vH) + n(vD), 14),
      "front diag (3,6)": (n((vL[0], vH[1])), math.hypot(3, 6)),
      "top diag (5,6)": (n((vL[0] + vD[0], vD[1])), math.hypot(5, 6)),
      "end diag (3,5)": (n((vD[0], vH[1] + vD[1])), math.hypot(3, 5))}
for name, (px, units) in vr.items():
    est = vab / px * units
    nearest = min([8, 10, 11, 12, 14], key=lambda ch: abs(ch - est))
    assert nearest != 10 and abs(est - 10) > 1, (name, est)

# ---- summary ----
print("brute-force geodesic 4x5x12:", round(g, 4), " variant 3x5x6:", round(box_geodesic((6, 5, 3)), 4))
print("unfoldings:", {k: (v[0], v[1], round(v[2], 3)) for k, v in U.items()})
print("ALL CHECKS PASS: answer 15 (choice B), variant 10")

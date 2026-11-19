"""Verify: regions made by all 9 diagonals of a convex hexagon (no three meeting at a point).

Brute force: build the actual drawing from coordinates, find every crossing point, and count the
inside regions of the planar drawing (regions = edges - points + 1, Euler for one connected
drawing), then check against the step-by-step rule, the shortcut, every trap and the variant.
"""
from fractions import Fraction as Fr
from itertools import combinations
from math import comb, cos, sin, pi, isclose

CHOICES = [16, 21, 24, 25, 31]
CORRECT_INDEX = 3


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def seg_point(p, q, r, s):
    """Proper crossing point of open segments pq and rs, or None."""
    d1, d2 = cross(p, q, r), cross(p, q, s)
    d3, d4 = cross(r, s, p), cross(r, s, q)
    if d1 * d2 < 0 and d3 * d4 < 0:
        t = d3 / (d3 - d4)
        return (p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]))
    return None


def is_convex(P):
    n = len(P)
    signs = {cross(P[i], P[(i + 1) % n], P[(i + 2) % n]) > 0 for i in range(n)}
    return len(signs) == 1


def regions(P, tol=1e-6):
    """Count inside regions of polygon P with all diagonals, from the real geometry."""
    n = len(P)
    diags = [(i, j) for i, j in combinations(range(n), 2) if (j - i) % n not in (1, n - 1)]
    sides = [(i, (i + 1) % n) for i in range(n)]
    pts = [tuple(map(float, v)) for v in P]

    def key(p):
        for k, q in enumerate(pts):
            if abs(p[0] - q[0]) < tol and abs(p[1] - q[1]) < tol:
                return k
        pts.append(p)
        return len(pts) - 1

    on = {d: {d[0], d[1]} for d in diags}
    pairs = 0
    for d, e in combinations(diags, 2):
        x = seg_point(P[d[0]], P[d[1]], P[e[0]], P[e[1]])
        if x is not None:
            pairs += 1
            k = key(tuple(map(float, x)))
            on[d].add(k)
            on[e].add(k)
    V = len(pts)
    E = len(sides) + sum(len(s) - 1 for s in on.values())
    return {"diagonals": len(diags), "crossing_pairs": pairs, "points": V,
            "crossing_points": V - n, "edges": E, "regions": E - V + 1, "diags": diags, "on": on}


def incremental(P, order):
    """Step-by-step rule: each new diagonal adds 1 + (crossings with earlier ones)."""
    total, steps, drawn = 1, [], []
    for d in order:
        k = sum(1 for e in drawn if seg_point(P[d[0]], P[d[1]], P[e[0]], P[e[1]]) is not None)
        steps.append((d, k, k + 1))
        total += k + 1
        drawn.append(d)
    return total, steps


L = "ABCDEF"
def name(d):
    return L[d[0]] + L[d[1]]

# ---------- the figure (screen coords, y down) ----------
# Regular hexagon, A on top; then the nudged one used for all solution scenes (A moved right/down).
cx, cy, R = 560, 450, 330
REG = [(cx + R * sin(k * pi / 3), cy - R * cos(k * pi / 3)) for k in range(6)]
FIG = [(700, 150)] + [(round(x), round(y)) for x, y in REG[1:]]
print("regular  :", [(round(x), round(y)) for x, y in REG])
print("figure   :", FIG)
assert is_convex(REG) and is_convex(FIG)

reg = regions(REG)
fig = regions(FIG)
print(f"regular hexagon: {reg['crossing_pairs']} crossing pairs, {reg['crossing_points']} crossing points, regions = {reg['regions']}")
print(f"nudged figure  : {fig['crossing_pairs']} crossing pairs, {fig['crossing_points']} crossing points, "
      f"points {fig['points']}, edges {fig['edges']}, regions = {fig['regions']}")
assert reg["regions"] == 24 and reg["crossing_points"] == 13  # three long diagonals meet at the centre
assert fig["regions"] == 25 and fig["crossing_points"] == 15
assert CHOICES[CORRECT_INDEX] == fig["regions"] == 25

# no near-concurrency in the figure: every crossing point at least 12 px from every other diagonal it isn't on
xs = {}
for d, e in combinations(fig["diags"], 2):
    x = seg_point(FIG[d[0]], FIG[d[1]], FIG[e[0]], FIG[e[1]])
    if x: xs[(d, e)] = x
def dist_line(p, a, b):
    return abs(cross(a, b, p)) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** 0.5
mind = min(dist_line(x, FIG[f[0]], FIG[f[1]]) for (d, e), x in xs.items() for f in fig["diags"] if f not in (d, e))
mins = min(((a[0]-b[0])**2+(a[1]-b[1])**2)**0.5 for a, b in combinations(xs.values(), 2))
print(f"figure: min crossing-to-other-diagonal distance {mind:.1f} px, min crossing separation {mins:.1f} px")
assert mind > 12
# the middle triangle made by AD, BE, CF
AD, BE, CF = (0, 3), (1, 4), (2, 5)
tri = [xs[(AD, BE)], xs[(AD, CF)], xs[(BE, CF)]]
print("middle triangle (AD∩BE, AD∩CF, BE∩CF):", [(round(x), round(y)) for x, y in tri])

# the nudge animation: every frame of a straight tween from REG to FIG (t>0) is a valid convex hexagon with 25 regions
for i in range(1, 41):
    t = i / 40
    P = [(r[0] + t * (f[0] - r[0]), r[1] + t * (f[1] - r[1])) for r, f in zip(REG, FIG)]
    assert is_convex(P) and regions(P)["regions"] == 25, t
print("nudge tween: all 40 in-between hexagons convex with 25 regions")

# ---------- Solution 1: one diagonal at a time ----------
ORDER = [(0, 3), (1, 4), (2, 5), (0, 2), (2, 4), (0, 4), (1, 3), (3, 5), (1, 5)]  # AD BE CF, AC CE EA, BD DF FB
total, steps = incremental(FIG, ORDER)
for d, k, add in steps:
    print(f"  draw {name(d)}: crosses {k} earlier -> +{add}")
assert [s[2] for s in steps] == [1, 2, 3, 2, 2, 2, 4, 4, 4]
assert 1 + 1 + 2 + 3 == 7          # after the three long diagonals (middle triangle is region 7)
assert 7 + 2 + 2 + 2 == 13         # after the inner triangle ACE
assert 13 + 4 + 4 + 4 == 25 == total
# regular hexagon: CF goes through the same point as AD and BE, so it is cut into 2 pieces, not 3
# pieces of each diagonal when drawn in order, regular case: count distinct crossing points with earlier diagonals
reg_add = []
for idx, d in enumerate(ORDER):
    ptsd = []
    for e in ORDER[:idx]:
        x = seg_point(REG[d[0]], REG[d[1]], REG[e[0]], REG[e[1]])
        if x and not any(isclose(x[0], p[0], abs_tol=1e-6) and isclose(x[1], p[1], abs_tol=1e-6) for p in ptsd):
            ptsd.append(x)
    reg_add.append(len(ptsd) + 1)
print("regular hexagon, pieces added per diagonal:", reg_add, "->", 1 + sum(reg_add))
assert reg_add[2] == 2 and 1 + sum(reg_add) == 24

# each diagonal kind: short diagonal (skips one corner) crosses 3, long diagonal crosses 4, in the finished drawing
for d in fig["diags"]:
    k = len(fig["on"][d]) - 2
    assert k == (4 if (d[1] - d[0]) == 3 else 3), (name(d), k)
assert (6 * 3 + 3 * 4) // 2 == 15

# ---------- Solution 2: the shortcut  regions = 1 + diagonals + crossings ----------
assert 6 * 3 // 2 == 9 == fig["diagonals"]       # each corner to 3 non-neighbours, each diagonal counted twice
assert 6 * 5 // 2 == 15 == comb(6, 4) == fig["crossing_pairs"]  # 4 corners = leave 2 out
# every group of 4 corners gives exactly one crossing, and every crossing comes from one group of 4
groups = {}
for (d, e) in xs:
    groups.setdefault(frozenset(d + e), 0)
    groups[frozenset(d + e)] += 1
assert len(groups) == 15 and set(groups.values()) == {1}
assert 1 + 9 + 15 == 25
# a crossing piece-count check: 9 diagonals cut into 9 + 2*15 = 39 pieces
assert sum(len(s) - 1 for s in fig["on"].values()) == 39

# general check of the shortcut on random convex polygons (n = 4..9)
import random
rng = random.Random(1)
for n in range(4, 10):
    for _ in range(5):
        angs = sorted(rng.uniform(0, 2 * pi) for _ in range(n))
        P = [(cos(a) * rng.uniform(0.9, 1.1) * 1000, sin(a) * rng.uniform(0.9, 1.1) * 1000) for a in angs]
        if not is_convex(P):
            continue
        r = regions(P)
        if r["crossing_points"] != comb(n, 4):
            continue  # accidental near-concurrency; skip
        assert r["regions"] == 1 + n * (n - 3) // 2 + comb(n, 4), (n, r["regions"])
print("shortcut 1 + diagonals + groups-of-4 matches brute force for n = 4..9")

# ---------- traps ----------
trap = {
    16: 1 + 15,          # A: one for the start + one per crossing, nothing per diagonal (bank note)
    21: 6 + 15,          # B: counted the points (6 corners + 15 crossings) instead of regions
    24: 9 + 15,          # C: forgot the starting region (bank note); also the regular-hexagon count
    31: 1 + 6 + 9 + 15,  # E: also added one per side; sides don't cut the inside
}
assert trap[16] == 16 and trap[21] == 21 and trap[24] == 24 and trap[31] == 31
assert fig["points"] == 21          # B's story is the real number of points
assert reg["regions"] == 24         # C's second story
assert sorted(list(trap) + [25]) == sorted(CHOICES)
print("traps:", trap)

# ---------- variant: convex heptagon, no three diagonals at one point ----------
assert 7 * 4 // 2 == 14
assert 7 * 6 * 5 // (3 * 2 * 1) == 35 == comb(7, 4)   # choose 4 = leave 3 out
HEP_ANG = [0.0, 0.95, 1.75, 2.70, 3.60, 4.45, 5.40]  # uneven corners on a circle: convex, no three diagonals concurrent
HEP = [(cos(a) * 1000, sin(a) * 1000) for a in HEP_ANG]
hep = regions(HEP)
print(f"heptagon brute force: {hep['diagonals']} diagonals, {hep['crossing_points']} crossing points, regions = {hep['regions']}")
assert is_convex(HEP) and hep["crossing_points"] == 35 and hep["regions"] == 1 + 14 + 35 == 50
HEP_SCREEN = [(round(560 + 320 * cos(a - pi / 2)), round(450 + 320 * sin(a - pi / 2))) for a in HEP_ANG]
hs = regions(HEP_SCREEN)
print("heptagon screen coords:", HEP_SCREEN, "regions", hs["regions"])
assert is_convex(HEP_SCREEN) and hs["crossing_points"] == 35 and hs["regions"] == 50
# sign-off pentagon: 1 + 5 + 5 = 11
assert 5 * 2 // 2 == 5 and comb(5, 4) == 5 and regions([(cos(2*pi*k/5), sin(2*pi*k/5)) for k in range(5)])["regions"] == 11
print("ALL CHECKS PASS: answer 25 (choice D), variant 50")

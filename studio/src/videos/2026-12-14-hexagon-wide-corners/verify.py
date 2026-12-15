"""Verify 2026-12-14-hexagon-wide-corners (amc_practice_amc8_counting_template:c1-547).
Triangles from the 6 corners of a regular hexagon with an angle > 90 deg. Answer 6 (choice B, index 1).
Variant: regular octagon -> 24.
Corner labels on screen: P Q R S T U (clockwise), so P=0, Q=1, R=2, S=3, T=4, U=5."""
from itertools import combinations
from math import cos, sin, pi, acos, degrees, comb

EPS = 1e-9

def pts(n):
    return [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]

def angle(P, A, B):  # angle at P
    ax, ay = A[0] - P[0], A[1] - P[1]
    bx, by = B[0] - P[0], B[1] - P[1]
    c = (ax * bx + ay * by) / ((ax * ax + ay * ay) ** .5 * (bx * bx + by * by) ** .5)
    return degrees(acos(max(-1, min(1, c))))

def classify(n):
    """integer method: angle at v = 180*k/n, k = steps of the arc between the other two not containing v"""
    out = {"obtuse": [], "right": [], "acute": []}
    P = pts(n)
    for t in combinations(range(n), 3):
        ks = []
        for v in t:
            a, b = [x for x in t if x != v]
            # arc from a to b not containing v
            d = (b - a) % n
            k = d if not ((v - a) % n < d) else n - d
            ks.append(k)
        assert sum(ks) == n
        angs = [180 * k / n for k in ks]
        # float cross-check
        for v, ang in zip(t, angs):
            a, b = [P[x] for x in t if x != v]
            assert abs(angle(P[v], a, b) - ang) < 1e-6
        m = max(ks) * 2  # compare 180k/n with 90 using integers: 2k vs n
        kind = "obtuse" if m > n else "right" if m == n else "acute"
        out[kind].append(t)
    return out

hexa = classify(6)
assert len(hexa["obtuse"]) + len(hexa["right"]) + len(hexa["acute"]) == comb(6, 3) == 20
assert len(hexa["obtuse"]) == 6 and len(hexa["right"]) == 12 and len(hexa["acute"]) == 2
ANSWER = len(hexa["obtuse"])

# bank: choices 2, 6, 8, 12, 14; correct_index 1
CHOICES = [2, 6, 8, 12, 14]
assert CHOICES[1] == ANSWER == 6  # correct_index 1

# --- Solution 1: slices at corner P (=0)
P6 = pts(6)
assert abs(angle(P6[0], P6[1], P6[5]) - 120) < 1e-9          # hexagon corner 120
# triangle PQR isosceles, apex 120 at Q -> base angles (180-120)/2 = 30
assert abs(angle(P6[1], P6[0], P6[2]) - 120) < 1e-9
assert (180 - 120) / 2 == 30 and abs(angle(P6[0], P6[1], P6[2]) - 30) < 1e-9
assert abs(angle(P6[0], P6[5], P6[4]) - 30) < 1e-9            # triangle PUT gives 30 at the other edge
assert 120 - 30 - 30 == 60
slices = [angle(P6[0], P6[k], P6[k + 1]) for k in range(1, 5)]  # between PQ,PR,PS,PT,PU
assert all(abs(s - 30) < 1e-9 for s in slices)                 # four slices of 30, PS halves the middle 60
assert 2 * 30 == 60 and 3 * 30 == 90 and 4 * 30 == 120
# only 4 slices (> 90) = both neighbours: wide angle at P only in UPQ
wide_at_P = [t for t in hexa["obtuse"] if 0 in t and abs(angle(P6[0], *[P6[x] for x in t if x != 0]) - 120) < 1e-9]
assert wide_at_P == [(0, 1, 5)]
# each corner is the wide corner of exactly one triangle; no triangle has 2 wide angles
wide_corner = {}
for t in hexa["obtuse"]:
    wides = [v for v in t if angle(P6[v], *[P6[x] for x in t if x != v]) > 90 + EPS]
    assert len(wides) == 1
    wide_corner.setdefault(wides[0], []).append(t)
    assert abs(angle(P6[wides[0]], *[P6[x] for x in t if x != wides[0]]) - 120) < 1e-9
assert sorted(wide_corner) == list(range(6)) and all(len(v) == 1 for v in wide_corner.values())
assert 91 + 91 > 180  # two wide angles would pass 180

# --- Solution 2: sort by hexagon sides used
assert 6 * 5 * 4 == 120 and 120 // 6 == 20 and 3 * 2 * 1 == 6
def sides_used(t, n=6):
    return sum(1 for a, b in combinations(t, 2) if (a - b) % n in (1, n - 1))
by = {}
for kind, ts in hexa.items():
    for t in ts:
        by.setdefault(sides_used(t), set()).add(kind)
groups = {s: [t for ts in hexa.values() for t in ts if sides_used(t) == s] for s in range(4)}
assert len(groups[2]) == 6 and len(groups[1]) == 12 and len(groups[0]) == 2 and len(groups[3]) == 0
assert set(groups[2]) == set(hexa["obtuse"]) and set(groups[1]) == set(hexa["right"]) and set(groups[0]) == set(hexa["acute"])
# two-side triangles = three in a row, one per middle corner
assert sorted(tuple(sorted(((m - 1) % 6, m, (m + 1) % 6))) for m in range(6)) == sorted(groups[2])
# PRT (0,2,4) and QSU equilateral
for t in groups[0]:
    for v in t:
        assert abs(angle(P6[v], *[P6[x] for x in t if x != v]) - 60) < 1e-9
# rectangle PQST (0,1,3,4): diagonals PS, QT equal, share midpoint; all corners 90
def dist(a, b): return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** .5
rects = [(0, 1, 3, 4), (1, 2, 4, 5), (2, 3, 5, 0)]
for a, b, c, d in rects:
    assert abs(dist(P6[a], P6[c]) - dist(P6[b], P6[d])) < 1e-9
    assert abs(P6[a][0] + P6[c][0] - P6[b][0] - P6[d][0]) < 1e-9 and abs(P6[a][1] + P6[c][1] - P6[b][1] - P6[d][1]) < 1e-9
    quad = [a, b, c, d]
    for i in range(4):
        assert abs(angle(P6[quad[i]], P6[quad[i - 1]], P6[quad[(i + 1) % 4]]) - 90) < 1e-9
assert abs(angle(P6[1], P6[0], P6[3]) - 90) < 1e-9   # triangle PQS right angle at Q
rect_tris = set()
for r in rects:
    for t in combinations(r, 3):
        rect_tris.add(tuple(sorted(t)))
assert len(rect_tris) == 12 and rect_tris == set(groups[1]) and 3 * 4 == 12
assert 6 + 12 + 2 == 20

# --- Traps (none in bank choice_notes; all worded "That's what you'd get if you...")
right, acute = len(hexa["right"]), len(hexa["acute"])
assert right == 12                       # 12: counted the right triangles as wide
assert right + acute == 14 == 20 - 6     # 14: counted triangles with NO angle over 90
assert 20 - right == 8                   # 8: 20 minus right, forgot the 2 equilateral
assert acute == 2                        # 2: triangles with every angle under 90

# --- Variant: regular octagon
octa = classify(8)
assert len(octa["obtuse"]) == 24 and len(octa["right"]) == 24 and len(octa["acute"]) == 8 and comb(8, 3) == 56
assert 8 - 3 == 5                        # five diagonals from a corner -> six slices
P8 = pts(8)
assert abs(angle(P8[0], P8[1], P8[7]) - 135) < 1e-9
sl8 = [angle(P8[0], P8[k], P8[k + 1]) for k in range(1, 7)]
assert len(sl8) == 6 and all(abs(s - 22.5) < 1e-9 for s in sl8) and 135 / 6 == 22.5
assert 4 * 22.5 == 90 and 5 * 22.5 > 90 and 6 * 22.5 == 135
wide8 = {}
for t in octa["obtuse"]:
    wides = [v for v in t if angle(P8[v], *[P8[x] for x in t if x != v]) > 90 + EPS]
    assert len(wides) == 1
    wide8.setdefault(wides[0], []).append(t)
assert all(len(v) == 3 for v in wide8.values()) and len(wide8) == 8
# at corner 0: six slices = (1,7) both neighbours; five slices = (1,6) and (2,7): neighbour + corner two steps away
assert sorted(wide8[0]) == sorted([(0, 1, 7), (0, 1, 6), (0, 2, 7)])
assert 1 + 2 == 3 and 8 * 3 == 24
print("hexagon: obtuse", ANSWER, "right", right, "acute", acute, "| octagon obtuse", len(octa["obtuse"]))
print("all checks pass")

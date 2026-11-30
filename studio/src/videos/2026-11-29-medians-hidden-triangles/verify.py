"""Verify c1-909: triangle ABC with its three medians. Brute force over the drawn segments."""
from fractions import Fraction as Fr
from itertools import combinations

# Off-scale scalene coordinates used in the video (px, y down); exact fractions.
A, B, C = (Fr(700), Fr(140)), (Fr(260), Fr(800)), (Fr(1340), Fr(800))
mid = lambda P, Q: ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
D, E, F = mid(B, C), mid(C, A), mid(A, B)          # D on BC, E on CA, F on AB


def cross(o, p, q):
    return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])


def inter(s, t):
    """Intersection point of segments s, t (None if they don't meet / are collinear)."""
    (p, p2), (q, q2) = s, t
    r = (p2[0] - p[0], p2[1] - p[1]); u = (q2[0] - q[0], q2[1] - q[1])
    den = r[0] * u[1] - r[1] * u[0]
    if den == 0:
        return None
    w = (q[0] - p[0], q[1] - p[1])
    a = (w[0] * u[1] - w[1] * u[0]) / den
    b = (w[0] * r[1] - w[1] * r[0]) / den
    if 0 <= a <= 1 and 0 <= b <= 1:
        return (p[0] + a * r[0], p[1] + a * r[1])
    return None


def count(segs):
    """Triangles whose 3 sides lie on 3 drawn segments: pick 3 segments, 3 distinct pairwise crossings on the segments."""
    tris = set()
    for s1, s2, s3 in combinations(segs, 3):
        pts = [inter(s1, s2), inter(s2, s3), inter(s1, s3)]
        if None in pts or len(set(pts)) < 3 or cross(*pts) == 0:
            continue
        tris.add(frozenset(pts))
    return tris


def area(t):
    p, q, r = list(t)
    return abs(cross(p, q, r)) / 2


sides = [(A, B), (B, C), (C, A)]
meds = [(A, D), (B, E), (C, F)]

# --- the three medians meet at one point G (centroid)
G = inter(meds[0], meds[1])
assert G == inter(meds[1], meds[2]) == inter(meds[0], meds[2])

# --- main count
tris = count(sides + meds)
piece = area((A, B, C)) / 6
sizes = {}
for t in tris:
    sizes.setdefault(area(t) / piece, []).append(t)
sz = {k: len(v) for k, v in sizes.items()}
print("main:", len(tris), "by pieces:", dict(sorted(sz.items())))
assert len(tris) == 16
assert sz == {1: 6, 2: 3, 3: 6, 6: 1}        # no 4- or 5-piece triangle
# all 6 small pieces have equal area (so "pieces" = area units is fair)
for P in (A, B, C):
    pass
smalls = sizes[1]
assert len({area(t) for t in smalls}) == 1
# two-piece triangles are exactly BGC, CGA, AGB
assert set(sizes[2]) == {frozenset((B, G, C)), frozenset((C, G, A)), frozenset((A, G, B))}
# three-piece = halves cut by a median: ABD, ADC, BCE, BEA, CAF, CFB
halves = {frozenset((A, B, D)), frozenset((A, D, C)), frozenset((B, C, E)), frozenset((B, E, A)),
          frozenset((C, A, F)), frozenset((C, F, B))}
assert set(sizes[3]) == halves
# gluing the two pieces that share GA (AFG + AGE) is a quadrilateral, not a triangle (AFGE not in list)
assert frozenset((A, F, E)) not in tris and cross(A, F, G) != 0 and cross(A, G, E) != 0

# bank: correct_index 3 -> 16
choices = [6, 10, 13, 16, 18]
assert choices[3] == len(tris) == 6 + 3 + 6 + 1
print("answer 16 = choice index 3 ok")

# --- solution 2: line-triple classes
cls = {"3 sides": 0, "3 medians": 0, "2 sides+1 median": 0, "1 side+2 medians": 0}
triples = {"3 sides": 0, "3 medians": 0, "2 sides+1 median": 0, "1 side+2 medians": 0}
for trip in combinations(sides + meds, 3):
    ns = sum(1 for s in trip if s in sides)
    key = {3: "3 sides", 0: "3 medians", 2: "2 sides+1 median", 1: "1 side+2 medians"}[ns]
    triples[key] += 1
    if count(list(trip)):
        cls[key] += 1
    # every pair of drawn segments meets ON the segments (so 'three different crossing points' is enough)
    for s, t in combinations(trip, 2):
        assert inter(s, t) is not None
print("sol2:", cls, "triples:", triples)
assert cls == {"3 sides": 1, "3 medians": 0, "2 sides+1 median": 6, "1 side+2 medians": 9}
assert triples["1 side+2 medians"] == 9  # 3 sides x 3 pairs, all work
assert 1 + 0 + 6 + 9 == 16
# sides AB, AC meet at A; BE and CF miss A and each make a triangle; AD passes through A
assert count([(A, B), (C, A), (B, E)]) and count([(A, B), (C, A), (C, F)]) and not count([(A, B), (C, A), (A, D)])

# --- traps as spoken
assert 6 == sz[1]                          # only smallest
assert 6 + 3 + 1 == 10                     # skip the six halves (bank note)
assert 6 + 6 + 1 == 13                     # skip the three two-piece triangles
assert 3 * 3 == 9 and 9 + 6 + 3 == 18      # whole triangle counted once per median: (2 halves + whole) x 3 + 6 + 3
assert 18 - 2 == 16                        # count ABC once -> back to 16

# --- variant: only medians AD and BE
vt = count(sides + meds[:2])
vsz = {}
for t in vt:
    vsz[area(t) / piece] = vsz.get(area(t) / piece, 0) + 1
print("variant:", len(vt), dict(sorted(vsz.items())))
assert len(vt) == 8
# regions: ABG, AGE, BGD (triangles) + quadrilateral GDCE
assert {frozenset((A, B, G)), frozenset((A, G, E)), frozenset((B, G, D))} <= vt
two = {frozenset((A, B, D)), frozenset((A, B, E)), frozenset((A, D, C)), frozenset((B, E, C))}
assert two <= vt and frozenset((A, B, C)) in vt
assert vt == {frozenset((A, B, G)), frozenset((A, G, E)), frozenset((B, G, D))} | two | {frozenset((A, B, C))}
assert 3 + 4 + 1 == 8
# variant line-triple check: a 3-piece union ABG+AGE+BGD is not a triangle (no triangle of that area made of those)
assert not any(t for t in vt if area(t) == area((A, B, G)) + area((A, G, E)) + area((B, G, D)))

# --- figure sanity: no accidental right angle at D (median AD not perpendicular to BC), scalene
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
assert dot((D[0] - A[0], D[1] - A[1]), (C[0] - B[0], C[1] - B[1])) != 0
for m, s in ((meds[1], (C, A)), (meds[2], (A, B))):
    assert dot((m[1][0] - m[0][0], m[1][1] - m[0][1]), (s[1][0] - s[0][0], s[1][1] - s[0][1])) != 0
L = lambda P, Q: ((P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2)
assert len({L(A, B), L(B, C), L(C, A)}) == 3
print("D", D, "E", E, "F", F, "G", tuple(float(x) for x in G))
print("all checks pass")

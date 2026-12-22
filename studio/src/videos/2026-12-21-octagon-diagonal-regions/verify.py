"""Verify: all diagonals of a regular octagon -> 80 regions (choice B).

Counts regions by building the planar graph (corners + every meeting point,
segments between them) and listing its faces; checks Euler's formula, the
slice count (8 x 10), the formula 1 + diagonals + sum(m-1), every trap value,
the hook claim (a slightly wobbly octagon gets 91) and the variant (regular
hexagon -> 24, 6 slices x 4).
"""
import itertools, math, random
from collections import defaultdict, Counter

EPS = 1e-7


def regular(n, start=112.5):
    # clockwise on screen from the top-left corner (A top-left, B top-right, ...)
    return [(math.cos(math.radians(start - 360 / n * k)), math.sin(math.radians(start - 360 / n * k))) for k in range(n)]


def cross_pt(a, b, c, d):
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = a, b, c, d
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    if abs(den) < 1e-12:
        return None
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
    u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den
    if 1e-9 < t < 1 - 1e-9 and 1e-9 < u < 1 - 1e-9:
        return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))
    return None


def analyse(P):
    n = len(P)
    diags = [(i, j) for i, j in itertools.combinations(range(n), 2) if (j - i) % n not in (1, n - 1)]
    meet = []  # list of [point, set of diagonals]
    for d1, d2 in itertools.combinations(diags, 2):
        if set(d1) & set(d2):
            continue
        q = cross_pt(P[d1[0]], P[d1[1]], P[d2[0]], P[d2[1]])
        if q is None:
            continue
        for m in meet:
            if abs(m[0][0] - q[0]) < EPS and abs(m[0][1] - q[1]) < EPS:
                m[1] |= {d1, d2}
                break
        else:
            meet.append([q, {d1, d2}])
    V = list(P) + [m[0] for m in meet]
    adj = defaultdict(set)
    for a, b in diags + [(i, (i + 1) % n) for i in range(n)]:
        A, B = P[a], P[b]
        on = []
        for i, q in enumerate(V):
            cr = (B[0] - A[0]) * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0])
            if abs(cr) < EPS:
                t = ((q[0] - A[0]) * (B[0] - A[0]) + (q[1] - A[1]) * (B[1] - A[1])) / ((B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2)
                if -1e-9 <= t <= 1 + 1e-9:
                    on.append((t, i))
        on.sort()
        for (_, i), (_, j) in zip(on, on[1:]):
            adj[i].add(j); adj[j].add(i)
    # faces by walking the planar graph
    nb = {i: sorted(adj[i], key=lambda j: math.atan2(V[j][1] - V[i][1], V[j][0] - V[i][0])) for i in adj}
    used, faces = set(), []
    for i in adj:
        for j in adj[i]:
            if (i, j) in used:
                continue
            f, a, b = [], i, j
            while (a, b) not in used:
                used.add((a, b)); f.append(a)
                lst = nb[b]; c = lst[(lst.index(a) - 1) % len(lst)]; a, b = b, c
            faces.append(f)

    def area(f):
        return sum(V[f[k]][0] * V[f[(k + 1) % len(f)]][1] - V[f[(k + 1) % len(f)]][0] * V[f[k]][1] for k in range(len(f))) / 2

    inner = [[V[i] for i in f] for f in faces if area(f) > 1e-12]
    E = sum(len(s) for s in adj.values()) // 2
    assert len(inner) == E - len(V) + 1, "Euler check"
    return diags, meet, inner


def count_in_slice(P, inner):
    # slice = triangle O A B (A = P[0], B = P[1]); count faces whose centroid lies in it
    a0 = math.atan2(P[0][1], P[0][0]); a1 = math.atan2(P[1][1], P[1][0])
    lo, hi = min(a0, a1), max(a0, a1)
    c = 0
    for f in inner:
        cx = sum(p[0] for p in f) / len(f); cy = sum(p[1] for p in f) / len(f)
        if lo < math.atan2(cy, cx) < hi:
            c += 1
    return c


L = "ABCDEFGH"
choices = [72, 80, 86, 91, 99]
correct_index = 1

# ---- main question
P = regular(8)
diags, meet, inner = analyse(P)
assert len(diags) == 20 == 8 * 5 // 2
mult = Counter(len(m[1]) for m in meet)
assert len(meet) == 49 and mult == {2: 40, 3: 8, 4: 1}, mult
regions = len(inner)
assert regions == 80
assert choices[correct_index] == regions
# formula: 1 + diagonals + sum over meeting points of (lines there - 1)
assert regions == 1 + 20 + sum(len(m[1]) - 1 for m in meet) == 1 + 20 + 3 + 8 * 2 + 40
# generic count and corrections (solution 2)
assert math.comb(8, 4) == 70 == 8 * 7 * 6 * 5 // 24 and 8 * 7 * 6 * 5 == 1680
assert 1 + 20 + 70 == 91 and 91 - 3 - 8 == 80
assert math.comb(4, 2) == 6 and math.comb(3, 2) == 3   # pairs the 91-count gave the center / a triple point
assert 6 + 8 * 3 + 40 == 70                            # every pair of crossing diagonals accounted for
# the triple points: each = one long diagonal + a mirror pair of diagonals across it; 2 per long diagonal
longs = {(0, 4), (1, 5), (2, 6), (3, 7)}
triples = [m for m in meet if len(m[1]) == 3]
per_long = Counter()
for q, ds in triples:
    lg = [d for d in ds if d in longs]
    assert len(lg) == 1
    k = lg[0][0]                                   # reflection across the long diagonal through corner k: i -> 2k - i
    refl = lambda i: (2 * k - i) % 8
    others = [d for d in ds if d not in longs]
    a, b = others
    assert tuple(sorted(map(refl, a))) == b, (a, b)
    assert abs(math.hypot(*q) - (math.sqrt(2) - 1)) < 1e-9
    per_long[lg[0]] += 1
assert all(per_long[l] == 2 for l in longs)
# the triple point named in the video: A D, B E and C G
ex = [m for m in triples if m[1] == {(0, 3), (1, 4), (2, 6)}]
assert ex and abs(ex[0][0][0] - math.cos(math.radians(22.5)) * 0 - P[1][0]) < 1e-9   # on B E (x = x_B)
print("triple point AD/BE/CG at", tuple(round(c, 4) for c in ex[0][0]))
# brief's example group of four corners A, C, D, F: AD x CF is an ordinary crossing at (0.5412, 0)
acdf = [m for m in meet if {(0, 3), (2, 5)} <= m[1]]
assert len(acdf) == 1 and len(acdf[0][1]) == 2 and abs(acdf[0][0][0] - 0.5411961) < 1e-6 and abs(acdf[0][0][1]) < 1e-9
# center: 4 long diagonals, added one at a time give 0 + 1 + 1 + 1 = 3
center = [m for m in meet if len(m[1]) == 4][0]
assert abs(center[0][0]) < 1e-9 and abs(center[0][1]) < 1e-9 and center[1] == longs

# solution 1: 8 slices O A B, 10 pieces each, no piece crosses a slice wall
assert count_in_slice(P, inner) == 10 and 8 * 10 == 80
for f in inner:  # every piece lies inside a single slice (walls are the 4 long diagonals)
    angs = [math.atan2(p[1], p[0]) for p in f if math.hypot(*p) > 1e-9]
    cx = sum(p[0] for p in f) / len(f); cy = sum(p[1] for p in f) / len(f)
    s = math.floor((math.degrees(math.atan2(cy, cx)) - 22.5) / 45)
    for a in angs:
        d = math.degrees(a) - 22.5 - 45 * s
        d = (d + 180) % 360 - 180 if not (-1e-6 <= d <= 45 + 1e-6) else d
        assert -1e-6 <= d <= 45 + 1e-6, "piece crosses a slice wall"

# ---- hook claim: a slightly wobbly octagon (generic) gets 91 > 80
rng = random.Random(7)
for trial in range(5):
    Q = [(x + rng.uniform(-0.02, 0.02), y + rng.uniform(-0.02, 0.02)) for x, y in P]
    d2, m2, in2 = analyse(Q)
    assert all(len(m[1]) == 2 for m in m2) and len(in2) == 91

# ---- traps
assert 1 + math.comb(8, 2) + math.comb(8, 4) == 99 == 91 + 8          # E: circle + all chords (outer caps included)
assert 91 == choices[3]                                                # D: no three meet
assert 1 + 20 + 1 + (70 - 6) == 86 == 91 - 5 == choices[2]             # C: center counted as one crossing, triples missed
assert 1 + 20 + 3 + 8 * 1 + 40 == 72 == 80 - 8 == choices[0]           # A: each triple point adds 1, not 2

# ---- variant: regular hexagon -> 24
H = regular(6, start=120)
dh, mh, ih = analyse(H)
assert len(dh) == 9 and len(ih) == 24
assert Counter(len(m[1]) for m in mh) == {2: 12, 3: 1}
assert 1 + 9 + 15 == 25 and 25 - 1 == 24 and math.comb(6, 4) == 15
assert count_in_slice(H, ih) == 4 and 6 * 4 == 24
print("all checks pass: regular octagon -> 80 regions (B); hexagon variant -> 24")

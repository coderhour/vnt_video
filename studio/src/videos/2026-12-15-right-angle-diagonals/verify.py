"""Verification for 2026-12-15-right-angle-diagonals
(amc_practice_amc10_geometry_template:c2-028, answer 75 = choice C).

Run: python3 verify.py   (asserts everything, prints figure coordinates)
"""
from itertools import combinations
from math import cos, sin, pi, atan2, degrees, isclose


def pts(n, cx=0.0, cy=0.0, R=1.0, start=-90.0):
    """Vertex k at screen angle start + 360k/n (screen y down => clockwise on screen)."""
    return [(cx + R * cos(pi / 180 * (start + 360 * k / n)),
             cy + R * sin(pi / 180 * (start + 360 * k / n))) for k in range(n)]


def vec(P, a, b):
    return (P[b][0] - P[a][0], P[b][1] - P[a][1])


def dot(u, v):
    return u[0] * v[0] + u[1] * v[1]


def perp(P, c1, c2):
    return abs(dot(vec(P, *c1), vec(P, *c2))) < 1e-9


def crosses(n, c1, c2):
    """Chords of points on a circle cross inside iff endpoints alternate."""
    a, b = sorted(c1)
    x, y = c2
    if len({a, b, x, y}) < 4:
        return False
    return (a < x < b) != (a < y < b)


def brute(n):
    P = pts(n)
    cnt = 0
    for a, b, c, d in combinations(range(n), 4):   # convex order a<b<c<d, diagonals ac, bd
        if perp(P, (a, c), (b, d)):
            cnt += 1
    return cnt


def crossing_angle(P, a, b, c, d):
    """Angle APB where diagonals AC, BD of quadrilateral ABCD cross (angle facing arc AB)."""
    u = vec(P, a, c)  # direction A->C
    v = vec(P, b, d)  # direction B->D
    # angle APB = angle between rays P->A and P->B = angle between (-u) and (-v)
    cosang = dot(u, v) / ((dot(u, u) * dot(v, v)) ** 0.5)
    return degrees(__import__('math').acos(max(-1, min(1, cosang))))


# ---------- 1. brute force: the answer ----------
N = 12
ans = brute(N)
assert ans == 75, ans
choices = [48, 60, 75, 123, 183]
assert choices.index(ans) == 2  # correct_index 2 -> choice C

P = pts(N)

# ---------- 2. Solution 1: arc rule ----------
# gaps p=AB, q=BC, r=CD, s=DA (in steps); crossing angle APB = 15(p+r) degrees
for a, b, c, d in combinations(range(N), 4):
    p, q, r, s = b - a, c - b, d - c, N - (d - a)
    assert p + q + r + s == 12 and min(p, q, r, s) >= 1
    ang = crossing_angle(P, a, b, c, d)
    assert isclose(ang, 15 * (p + r), abs_tol=1e-7), (a, b, c, d, ang)
    # exterior-angle proof pieces: angle ACB = 15p (inscribed on arc AB), angle DBC = 15r (arc CD)
    assert (perp(P, (a, c), (b, d))) == (p + r == 6)

patterns = [(p, q, r, s) for p in range(1, 12) for q in range(1, 12) for r in range(1, 12)
            for s in range(1, 12) if p + q + r + s == 12 and p + r == 6]
assert len(patterns) == 25
pr = sorted({(p, r) for p, q, r, s in patterns})
assert pr == [(1, 5), (2, 4), (3, 3), (4, 2), (5, 1)]
# (start corner, pattern) pairs: 12*25 = 300, each quadrilateral exactly 4 times
from collections import Counter
hits = Counter()
for start in range(N):
    for p, q, r, s in patterns:
        quad = frozenset({start, (start + p) % N, (start + p + q) % N, (start + p + q + r) % N})
        assert len(quad) == 4
        hits[quad] += 1
assert sum(hits.values()) == 300
assert len(hits) == 75 and set(hits.values()) == {4}

# hero shape (hook, Solution 1, Thumb): A=V0, B=V1, C=V5, D=V10 -> gaps p,q,r,s = 1,4,5,2 ; p+r = 6 -> right angle
assert perp(P, (0, 5), (1, 10))
gaps = (1, 4, 5, 2)
assert sum(gaps) == 12 and len(set(gaps)) == 4  # lopsided: no two gaps equal
assert isclose(crossing_angle(P, 0, 1, 5, 10), 90, abs_tol=1e-7)
# inscribed angles in triangle PBC: angle ACB = 15 (arc AB, 1 step), angle DBC = 75 (arc CD, 5 steps)
def ang_at(Q, v, x, y):
    u, w = vec(Q, v, x), vec(Q, v, y)
    return degrees(__import__('math').acos(dot(u, w) / ((dot(u, u) * dot(w, w)) ** 0.5)))
assert isclose(ang_at(P, 5, 0, 1), 15, abs_tol=1e-7)   # at C between CA and CB
assert isclose(ang_at(P, 1, 10, 5), 75, abs_tol=1e-7)  # at B between BD and BC
# the 4 readings of the hero quad (from A, B, C, D) all have opposite gaps summing to 6
for k in range(4):
    g = gaps[k:] + gaps[:k]
    assert g[0] + g[2] == 6 and g[1] + g[3] == 6
# square check for 'asked': V0,V3,V6,V9 diagonals perpendicular
assert perp(P, (0, 6), (3, 9))

# ---------- 3. Solution 2: one diagonal at a time ----------
def partners(n, i, j):
    Q = pts(n)
    return [(x, y) for x, y in combinations(range(n), 2)
            if crosses(n, (i, j), (x, y)) and perp(Q, (i, j), (x, y))]


total = 0
by_jump = {}
for i, j in combinations(range(N), 2):
    jump = min(j - i, N - (j - i))
    if jump < 2:
        continue  # sides have no crossing partners (nothing on the short side)
    k = len(partners(N, i, j))
    assert k == jump - 1, (i, j, k)
    by_jump.setdefault(jump, []).append(k)
    total += k
assert {m: len(v) for m, v in by_jump.items()} == {2: 12, 3: 12, 4: 12, 5: 12, 6: 6}
assert 12 * (1 + 2 + 3 + 4) == 120 and 6 * 5 == 30
assert total == 150 and total // 2 == 75
# sides: zero partners
assert all(len(partners(N, i, (i + 1) % N)) == 0 for i in range(N))

# mirror claim: the perpendicular chord through a short-side corner lands on a corner on the long side
# example diagonal V0-V4 (jump 4): short side V1,V2,V3 -> partners V1-V9, V2-V8, V3-V7
assert sorted(partners(N, 0, 4)) == [(1, 9), (2, 8), (3, 7)]
# every chord direction is parallel to a symmetry axis of the 12-gon:
# the mirror image of corner b across the center line parallel to chord (i,j) is corner (i+j+6-b) mod 12
for i, j in combinations(range(N), 2):
    for b in range(N):
        m = (i + j + 6 - b) % N
        if m != b:
            assert perp(P, (i, j), (b, m))

# ---------- 4. traps ----------
all_pairs = [(c1, c2) for c1, c2 in combinations(list(combinations(range(N), 2)), 2) if perp(P, c1, c2)]
shared = [pr_ for pr_ in all_pairs if len(set(pr_[0]) | set(pr_[1])) == 3]
cross = [pr_ for pr_ in all_pairs if crosses(N, *pr_)]
apart = [pr_ for pr_ in all_pairs if len(set(pr_[0]) | set(pr_[1])) == 4 and not crosses(N, *pr_)]
assert len(all_pairs) == 183          # E: every perpendicular pair
assert len(shared) == 60 == 6 * 10    # B: share a corner (right angle on a diameter: 6 diameters x 10 corners)
assert len(apart) == 48               # A: four different ends, never meet
assert len(cross) == 75
assert len(cross) + len(apart) == 123  # D: four different ends, crossing or not
assert 75 + 60 + 48 == 183
assert 183 - 60 - 48 == 75
# shared-corner pairs: the two far ends are always opposite corners (Thales)
for c1, c2 in shared:
    common = set(c1) & set(c2)
    ends = sorted((set(c1) | set(c2)) - common)
    assert (ends[1] - ends[0]) == 6
# 183 by direction classes: chords grouped by (i+j) mod 12; class s and s+6 are perpendicular
size = Counter((i + j) % 12 for i, j in combinations(range(N), 2))
assert all(size[s] == (5 if s % 2 == 0 else 6) for s in range(12))
assert sum(size[s] * size[s + 6] for s in range(6)) == 183 == 3 * 25 + 3 * 36
# trap example pictures
assert perp(P, (0, 2), (2, 6)) and len(set((0, 2, 2, 6))) == 3       # shared corner V2 on diameter V0-V6
assert perp(P, (0, 2), (3, 5)) and not crosses(N, (0, 2), (3, 5))    # apart pair

# ---------- 5. variant: regular octagon ----------
V = 8
assert brute(V) == 18
pat8 = [(p, q, r, s) for p in range(1, 8) for q in range(1, 8) for r in range(1, 8)
        for s in range(1, 8) if p + q + r + s == 8 and p + r == 4]
assert len(pat8) == 9 and 9 * 8 == 72 and 72 // 4 == 18
tot8 = 0
for i, j in combinations(range(V), 2):
    jump = min(j - i, V - (j - i))
    if jump >= 2:
        assert len(partners(V, i, j)) == jump - 1
        tot8 += jump - 1
assert tot8 == 8 * (1 + 2) + 4 * 3 == 36 and tot8 // 2 == 18
# octagon: 45 degrees of arc per step; perpendicular iff opposite gaps = 4 steps
P8 = pts(V)
for a, b, c, d in combinations(range(V), 4):
    assert perp(P8, (a, c), (b, d)) == ((b - a) + (d - c) == 4)
# odd polygons never work (side remark only, not in narration)
assert perp(P8, (0, 3), (1, 6))  # variant example W0,W1,W3,W6: gaps 1,2,3,2
assert brute(7) == 0 and brute(9) == 0

# ---------- figure coordinates (screen px, y down) ----------
if __name__ == "__main__":
    print("12-gon, center (520,450), R=330, V0 at top, going clockwise on screen:")
    for k, (x, y) in enumerate(pts(12, 520, 450, 330)):
        print(f"  V{k}: ({x:.1f}, {y:.1f})")
    print("octagon, center (520,450), R=330, V0 at top, clockwise:")
    for k, (x, y) in enumerate(pts(8, 520, 450, 330)):
        print(f"  W{k}: ({x:.1f}, {y:.1f})")
    # crossing point P of hero diagonals V0-V5 and V1-V10
    Q = pts(12, 520, 450, 330)
    def inter(p1, p2, p3, p4):
        x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
        den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
        return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))
    print("hero P (V0V5 x V1V10): (%.1f, %.1f)" % inter(Q[0], Q[5], Q[1], Q[10]))
    print("all checks passed: answer 75 (C); variant octagon 18")

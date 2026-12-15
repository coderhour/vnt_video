"""Checks for 2026-12-15-sixteen-dot-isosceles (amc_practice_amc10_geometry_template:c2-034).
Points (x, y), x, y in {0,1,2,3}. How many isosceles triangles? Answer 148 (choice C)."""
from itertools import combinations
from collections import Counter, defaultdict


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def flat(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) == 0


def grid(n):
    return [(x, y) for x in range(n) for y in range(n)]


def brute(n):
    tot = eq = right = 0
    tris = []
    for t in combinations(grid(n), 3):
        if flat(*t):
            continue
        s = sorted([d2(t[0], t[1]), d2(t[1], t[2]), d2(t[0], t[2])])
        if s[0] == s[1] or s[1] == s[2]:
            tot += 1
            tris.append((t, tuple(s)))
            eq += s[0] == s[2]
            right += s[0] + s[1] == s[2]
    return tot, eq, right, tris


def rings(A, n):
    g = defaultdict(list)
    for Q in grid(n):
        if Q != A:
            g[d2(A, Q)].append(Q)
    return g


def apex(A, n):
    """(equal-distance pairs, pairs lined up through A)"""
    P = set(grid(n))
    pairs = sum(len(v) * (len(v) - 1) // 2 for v in rings(A, n).values())
    lineups = sum(1 for Q in P if Q != A and (2 * A[0] - Q[0], 2 * A[1] - Q[1]) in P) // 2
    return pairs, lineups


# ---- main question ----
choices = [96, 124, 148, 172, 196]
tot, eq, right, tris = brute(4)
assert tot == 148 and choices.index(tot) == 2  # correct_index 2
assert eq == 0  # no equilateral -> each triangle has exactly one tip
assert right == 96  # choice A: right isosceles only
for n in range(2, 9):  # no equilateral triangle on any square dot grid we try
    assert brute(n)[1] == 0

# equal distance <=> same pair of step sizes (offsets <= 3 on this grid)
P4 = grid(4)
for A in P4:
    for Q in P4:
        for R in P4:
            if Q in (A,) or R in (A,):
                continue
            sq = sorted((abs(Q[0] - A[0]), abs(Q[1] - A[1])))
            sr = sorted((abs(R[0] - A[0]), abs(R[1] - A[1])))
            assert (d2(A, Q) == d2(A, R)) == (sq == sr)

kind = {}
for A in P4:
    onedge = sum(c in (0, 3) for c in A)
    kind[A] = {2: 'corner', 1: 'edge', 0: 'middle'}[onedge]
cnt = Counter(kind.values())
assert cnt == {'corner': 4, 'edge': 8, 'middle': 4}
per = {'corner': (6, 0), 'edge': (9, 1), 'middle': (19, 4)}
for A in P4:
    assert apex(A, 4) == per[kind[A]], (A, apex(A, 4))
total_pairs = sum(apex(A, 4)[0] for A in P4)
total_lineups = sum(apex(A, 4)[1] for A in P4)
assert total_pairs == 172 and total_lineups == 24
assert 4 * 6 == 24 and 8 * 8 == 64 and 4 * 15 == 60 and 24 + 64 + 60 == 148
assert 172 - 24 == 148
# hook: a middle dot is the tip of more (15) than a corner dot (6)
assert 19 - 4 == 15 > 6

# corner tip (0,0): the equal-distance groups are exactly the mirror twins across y = x
g = rings((0, 0), 4)
for d, pts in g.items():
    if len(pts) == 2:
        (a, b), (c, e) = pts
        assert (c, e) == (b, a)
    else:
        assert len(pts) == 1 and pts[0][0] == pts[0][1]
assert sum(1 for Q in P4 if Q[0] != Q[1]) == 12

# edge tip (1,0): groups as narrated
g = rings((1, 0), 4)
assert sorted(g[1]) == [(0, 0), (1, 1), (2, 0)]              # one step: 3 dots, 3 pairs
assert sorted(g[2]) == [(0, 1), (2, 1)]                      # one diagonal step
assert sorted(g[4]) == [(1, 2), (3, 0)]                      # two steps
assert sorted(g[5]) == [(0, 2), (2, 2), (3, 1)]              # one-and-two steps: 3 dots
assert sorted(g[10]) == [(0, 3), (2, 3)]                     # one-and-three steps
assert [len(g[d]) for d in (8, 9, 13)] == [1, 1, 1]          # loners
assert 3 + 1 + 1 + 3 + 1 == 9 and 9 - 1 == 8

# middle tip (1,1)
g = rings((1, 1), 4)
assert len(g[1]) == 4 and len(g[2]) == 4 and len(g[5]) == 4 and len(g[4]) == 2 and len(g[8]) == 1
assert 4 * 3 // 2 == 6 and 6 + 6 + 6 + 1 == 19 and 19 - 4 == 15

# ---- solution 2: box by box (snug bounding box) ----
per_box = defaultdict(Counter)
for t, s in tris:
    xs = [p[0] for p in t]; ys = [p[1] for p in t]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    per_box[tuple(sorted((w, h)))][(w, h, min(xs), min(ys))] += 1
def nboxes(w, h):
    k = (4 - w) * (4 - h)
    return k if w == h else 2 * k
box_rows = {(1, 1): (4, 9), (1, 2): (2, 12), (1, 3): (0, 6), (2, 2): (12, 4), (2, 3): (6, 4), (3, 3): (16, 1)}
grand = 0
for (a, b), (each, nb) in box_rows.items():
    assert nboxes(a, b) == nb
    c = per_box.get((a, b), Counter())
    if each:
        assert len(c) == nb and set(c.values()) == {each}, ((a, b), c)
    else:
        assert not c
    grand += each * nb
assert set(per_box) <= set(box_rows)
assert grand == 148 == 36 + 24 + 0 + 48 + 24 + 16
# shapes inside a 2x2 box: 3 shapes x 4 turns; 3x3 box: 4 shapes x 4 turns; 3x2 box: 4 + 2
def shapes_in(w, h):
    return Counter(s for t, s in tris if (max(p[0] for p in t) - min(p[0] for p in t), max(p[1] for p in t) - min(p[1] for p in t)) == (w, h)
                   and min(p[0] for p in t) == 0 and min(p[1] for p in t) == 0)
assert shapes_in(2, 2) == Counter({(4, 4, 8): 4, (2, 5, 5): 4, (4, 5, 5): 4})
assert shapes_in(3, 3) == Counter({(2, 13, 13): 4, (5, 5, 18): 4, (8, 10, 10): 4, (9, 9, 18): 4})
assert shapes_in(3, 2) == Counter({(5, 5, 10): 4, (4, 10, 10): 2})
assert shapes_in(2, 1) == Counter({(2, 2, 4): 2})
assert shapes_in(1, 1) == Counter({(1, 1, 2): 4})

# ---- traps ----
assert 148 - 24 == 124          # B: line-ups removed twice
assert 172 + 24 == 196          # E: line-ups added instead of removed
non_right = [s for t, s in tris if s[0] + s[1] != s[2]]
assert len(non_right) == 52 and 96 + 52 == 148
ex = ((1, 0), (0, 3), (2, 3))   # tip (1,0), base on the top row: sides root 10, root 10, 2
s = sorted([d2(ex[0], ex[1]), d2(ex[0], ex[2]), d2(ex[1], ex[2])])
assert s == [4, 10, 10] and s[0] + s[1] != s[2]

# ---- variant: 3x3 grid, 9 dots -> 36 ----
vt, veq, _, _ = brute(3)
assert vt == 36 and veq == 0
vk = {}
for A in grid(3):
    e = sum(c in (0, 2) for c in A)
    vk[A] = {2: 'corner', 1: 'edge', 0: 'middle'}[e]
vper = {'corner': (3, 0), 'edge': (5, 1), 'middle': (12, 4)}
for A in grid(3):
    assert apex(A, 3) == vper[vk[A]]
assert 4 * 3 + 4 * 4 + 1 * 8 == 36
print("all checks pass: 148 (C); variant 36")

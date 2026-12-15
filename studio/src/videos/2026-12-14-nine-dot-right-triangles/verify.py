"""Verify 2026-12-14-nine-dot-right-triangles (amc_practice_amc8_counting_template:c1-570)."""
from itertools import combinations
from math import comb

choices = [36, 40, 44, 48, 52]
correct_index = 2

def right_corner(tri):
    """Return (corner, u, v) if tri is a non-degenerate right triangle, else None."""
    for p, q, r in ((tri[0], tri[1], tri[2]), (tri[1], tri[0], tri[2]), (tri[2], tri[0], tri[1])):
        u = (q[0]-p[0], q[1]-p[1]); v = (r[0]-p[0], r[1]-p[1])
        if u[0]*v[1]-u[1]*v[0] != 0 and u[0]*v[0]+u[1]*v[1] == 0:
            return p, u, v
    return None

def tris(P):
    out = []
    for t in combinations(P, 3):
        rc = right_corner(t)
        if rc: out.append((t, rc))
    return out

def upright(u): return u[0] == 0 or u[1] == 0

G = [(x, y) for x in range(3) for y in range(3)]  # y up: y=0 bottom row
T = tris(G)
total = len(T)
up = [t for t in T if upright(t[1][1])]
sl = [t for t in T if not upright(t[1][1])]
# exactly one right angle per triangle (no double counts in the corner-sort)
for t, _ in T:
    n = sum(1 for a in range(3) if right_corner((t[a], t[(a+1) % 3], t[(a+2) % 3])) and right_corner((t[a], t[(a+1) % 3], t[(a+2) % 3]))[0] == t[a])
    assert n == 1
assert total == 44 == choices[correct_index]
# a leg is upright iff the other leg is (perpendicular): mixed legs impossible
for t, (p, u, v) in T: assert upright(u) == upright(v)
# Solution 1
assert len(up) == 36 == 9 * 2 * 2
for d in G:  # every dot: 2 others in row, 2 in column
    assert sum(1 for e in G if e != d and e[1] == d[1]) == 2 and sum(1 for e in G if e != d and e[0] == d[0]) == 2
    assert sum(1 for t in up if t[1][0] == d) == 4
center = (1, 1); corners = [(0,0),(2,0),(0,2),(2,2)]; mids = [(1,0),(0,1),(2,1),(1,2)]
assert sum(1 for t in sl if t[1][0] == center) == 4
for m in mids: assert sum(1 for t in sl if t[1][0] == m) == 1
for c in corners: assert sum(1 for t in sl if t[1][0] == c) == 0
# the center's slanted triangles use two NEIGHBORING corners; opposite corners are collinear with the center
for t, (p, u, v) in sl:
    if p == center:
        a = (p[0]+u[0], p[1]+u[1]); b = (p[0]+v[0], p[1]+v[1])
        assert a in corners and b in corners and (a[0] == b[0] or a[1] == b[1])
    else:  # side middle: legs are one-across-one-up, land on the two adjacent side middles
        assert p in mids and abs(u[0]) == abs(u[1]) == 1 == abs(v[0]) == abs(v[1])
# every slanted leg is a 1-1 diagonal (longer slants like 1-2 never get a partner)
for t, (p, u, v) in sl: assert abs(u[0]) == abs(u[1]) == 1
assert 36 + 4 + 4 == 44
assert len(sl) == 8
# Solution 2: rectangles
def is_rect(Q):
    for a, b, c, d in [(Q[0], Q[1], Q[2], Q[3])]:
        pass
    # 4 points form a rectangle iff some pairing: diagonals share midpoint and equal length
    pts = list(Q)
    for i in range(1, 4):
        p1, p2 = pts[0], pts[i]
        rest = [pts[j] for j in range(1, 4) if j != i]
        if (p1[0]+p2[0], p1[1]+p2[1]) == (rest[0][0]+rest[1][0], rest[0][1]+rest[1][1]) and \
           (p1[0]-p2[0])**2+(p1[1]-p2[1])**2 == (rest[0][0]-rest[1][0])**2+(rest[0][1]-rest[1][1])**2:
            return True
    return False
R = [Q for Q in combinations(G, 4) if is_rect(Q)]
Rup = [Q for Q in R if len({p[0] for p in Q}) == 2]
assert len(Rup) == 9 == comb(3, 2) * comb(3, 2)
assert len(R) == 10 and set(R) - set(Rup) == {tuple(sorted(mids))}
# each rectangle gives 4 right triangles (drop one corner); all distinct
from_rect = {tuple(sorted(set(Q) - {q})) for Q in R for q in Q}
assert len(from_rect) == 40 and 9 * 4 == 36 and 36 + 4 == 40
# triangles whose 4th corner (A + B - P) falls off the grid: exactly the 4 center slanted ones
off = []
for t, (p, u, v) in T:
    fourth = (p[0]+u[0]+v[0], p[1]+u[1]+v[1])
    if fourth not in G: off.append(p)
    else: assert tuple(sorted(t)) in from_rect
assert len(off) == 4 and all(p == center for p in off)
assert 40 + 4 == 44
# Traps (as spoken)
assert choices[0] == len(up) == 36                     # A: upright only
assert choices[1] == 36 + 4 == 40                      # B: side middles, not center (also rectangles only)
assert choices[3] == 36 + 4 + 2 * 4 == 48              # D: side-middle ones twice
assert choices[4] == 36 + 2 * 8 == 52                  # E: all 8 slanted twice
# Variant: remove the center dot
V = [p for p in G if p != center]
TV = tris(V)
assert len(TV) == 28
upV = [t for t in TV if upright(t[1][1])]; slV = [t for t in TV if not upright(t[1][1])]
for c in corners: assert sum(1 for t in upV if t[1][0] == c) == 4
for m in mids: assert sum(1 for t in upV if t[1][0] == m) == 2 == 2 * 1
assert len(upV) == 16 + 8 and len(slV) == 4 and all(t[1][0] in mids for t in slV)
assert 16 + 8 + 4 == 28 and 4 * 4 == 16 and 4 * 2 == 8
print("OK: answer 44 (choice C), variant 28")

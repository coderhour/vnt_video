"""Verify 2026-11-19-isosceles-right-9-dots (amc_practice_amc8_mixed_template:c1-582).

Isosceles right triangles ("right triangles with two equal sides") with all corners on a
3x3 dot grid. Screen coordinates: x = column (0..W-1, left to right), y = row (0..H-1, top to bottom).
"""
from itertools import combinations
from collections import Counter

CHOICES = [16, 20, 24, 28, 44]
CORRECT_INDEX = 3


def dots(W, H):
    return [(x, y) for y in range(H) for x in range(W)]


def iso_right(tri):
    """Return (right-angle vertex, leg vector a, leg vector b) or None."""
    for i in range(3):
        p = tri[i]
        a, b = [tri[j] for j in range(3) if j != i]
        u = (a[0] - p[0], a[1] - p[1])
        v = (b[0] - p[0], b[1] - p[1])
        if u[0] * v[0] + u[1] * v[1] == 0 and u[0] ** 2 + u[1] ** 2 == v[0] ** 2 + v[1] ** 2:
            return p, u, v
    return None


def all_tris(W, H):
    out = []
    for t in combinations(dots(W, H), 3):
        r = iso_right(t)
        if r:
            out.append((t, r))
    return out


def kind(u):
    """Leg kind from one leg vector."""
    d2 = u[0] ** 2 + u[1] ** 2
    return {1: "small", 4: "big", 2: "tilted", 5: "long-slant", 8: "corner-to-corner"}[d2]


def bbox(t):
    xs = [p[0] for p in t]
    ys = [p[1] for p in t]
    return max(xs) - min(xs), max(ys) - min(ys)


# ---------- main question ----------
T = all_tris(3, 3)
total = len(T)
assert total == 28
assert CHOICES[CORRECT_INDEX] == total
# exactly one right angle each (so nothing is double counted by vertex)
for t, _ in T:
    n = sum(1 for i in range(3) for _ in [0]
            if (lambda p, a, b: (a[0]-p[0])*(b[0]-p[0]) + (a[1]-p[1])*(b[1]-p[1]) == 0)(
                t[i], *[t[j] for j in range(3) if j != i]))
    assert n == 1
by_kind = Counter(kind(r[1]) for _, r in T)
assert by_kind == {"small": 16, "big": 4, "tilted": 8}, by_kind
print("answer:", total, "= choice D;", dict(by_kind))

# hook: the four dots of one little square hold four of these triangles (any 3 of 4 corners)
sq = [(0, 0), (1, 0), (0, 1), (1, 1)]
assert all(iso_right(t) for t in combinations(sq, 3)) and len(list(combinations(sq, 3))) == 4
print("hook: 4 dots -> 4 triangles")

# ---------- Solution 1: sort by size ----------
unit_squares = 2 * 2
assert unit_squares * 4 == by_kind["small"] == 16
big_squares = 1
assert big_squares * 4 == by_kind["big"] == 4
# tilted: long side is a length-2 row or column piece; snug box 2x1 (wide) or 1x2 (tall)
tilted = [t for t, r in T if kind(r[1]) == "tilted"]
wide = [t for t in tilted if bbox(t) == (2, 1)]
tall = [t for t in tilted if bbox(t) == (1, 2)]
assert len(wide) == 4 and len(tall) == 4 and len(wide) + len(tall) == 8
wide_spots = (3 - 2) * (3 - 1)  # 1 across x 2 down
tall_spots = (3 - 1) * (3 - 2)
assert wide_spots == 2 and tall_spots == 2
assert wide_spots * 2 == 4 and tall_spots * 2 == 4
# each wide box holds exactly 2 (right angle at bottom middle or top middle)
for y0 in range(2):
    inbox = [t for t in wide if min(p[1] for p in t) == y0]
    assert len(inbox) == 2
assert 16 + 4 + 8 == 28
# other leg sizes impossible: (1,2)-type legs need a 3-unit span one way; corner-to-corner leg's partner leaves
for u in [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]:
    for v in [(-u[1], u[0]), (u[1], -u[0])]:
        tri = [(0, 0), u, v]
        assert max(bbox(tri)) == 3  # 3 units one way, grid is only 2x2 units
for t, r in T:
    assert kind(r[1]) not in ("long-slant", "corner-to-corner")
print("sol1: 16 + 4 + 8 = 28 (tilted: 2 wide spots x2 + 2 tall spots x2)")

# ---------- Solution 2: stand on the right angle ----------
per_dot = Counter(r[0] for _, r in T)
corners = [(0, 0), (2, 0), (0, 2), (2, 2)]
edges = [(1, 0), (0, 1), (2, 1), (1, 2)]
center = (1, 1)
assert all(per_dot[c] == 2 for c in corners)
assert all(per_dot[e] == 3 for e in edges)
assert per_dot[center] == 8
# corner: one small, one big, both along edges
for c in corners:
    ks = sorted(kind(r[1]) for _, r in T if r[0] == c)
    assert ks == ["big", "small"]
# top-middle: two small hanging below + one tilted with legs to (0,1) and (2,1)
top = [(t, r) for t, r in T if r[0] == (1, 0)]
assert sorted(kind(r[1]) for _, r in top) == ["small", "small", "tilted"]
assert any(set(t) == {(1, 0), (0, 1), (2, 1)} for t, _ in top)
# center: 4 small + 4 tilted with legs to both corners of one edge
cen = [(t, r) for t, r in T if r[0] == center]
assert Counter(kind(r[1]) for _, r in cen) == {"small": 4, "tilted": 4}
for t, r in cen:
    if kind(r[1]) == "tilted":
        others = [p for p in t if p != center]
        assert all(p in corners for p in others)
        assert others[0][0] == others[1][0] or others[0][1] == others[1][1]  # same edge
assert 4 * 2 + 4 * 3 + 8 == 28
print("sol2: 4x2 + 4x3 + 8 = 8 + 12 + 8 = 28")

# ---------- traps ----------
assert 16 == CHOICES[0]                 # only small ones
assert 16 + 4 == CHOICES[1]             # forgot tilted
assert 16 + 8 == CHOICES[2]             # forgot big
assert 16 + 16 + 4 + 8 == CHOICES[4]    # small ones counted twice (by square, then by dot)
# dot-by-dot count of small ones is also 16 (corner 1, edge 2, center 4)
small_by_dot = sum(1 for _, r in T if kind(r[1]) == "small")
assert 4 * 1 + 4 * 2 + 4 == small_by_dot == 16
print("traps: 16, 16+4=20, 16+8=24, 16+16+4+8=44")

# ---------- variant: 3 rows of 4 dots (12 dots) ----------
V = all_tris(4, 3)
vk = Counter(kind(r[1]) for _, r in V)
assert len(V) == 50
assert vk == {"small": 24, "big": 8, "tilted": 14, "long-slant": 4}, vk
assert (3 * 2) * 4 == 24              # six little squares x 4
assert (3 - 1) * (2 - 1) == 2 and 2 * 4 == 8   # two big-square spots
vt = [t for t, r in V if kind(r[1]) == "tilted"]
vw = sum(1 for t in vt if bbox(t) == (2, 1))
vtall = sum(1 for t in vt if bbox(t) == (1, 2))
assert (3 - 2 + 1) * (2 - 1 + 1) == 4 and (3 - 1 + 1) * (2 - 2 + 1) == 3  # 4 wide spots, 3 tall spots
assert vw == 4 * 2 and vtall == 3 * 2 and (4 + 3) * 2 == 14
ls = [t for t, r in V if kind(r[1]) == "long-slant"]
assert len(ls) == 4 and all(bbox(t) == (3, 2) for t in ls)  # fills the whole 3x2-unit grid
assert 24 + 8 + 14 + 4 == 50
print("variant (3 rows of 4):", len(V), dict(vk))
print("all checks passed")

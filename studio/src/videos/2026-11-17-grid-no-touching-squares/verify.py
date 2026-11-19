"""Verify c1-705: choose 3 of the 9 squares of a 3x3 grid, no two sharing a side."""
from itertools import combinations
from math import comb


def grid(rows, cols):
    return [(r, c) for r in range(rows) for c in range(cols)]


def touch(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1


def good_count(cells, k=3):
    return sum(1 for s in combinations(cells, k)
               if not any(touch(a, b) for a, b in combinations(s, 2)))


def chains(cells):
    """3-square chains (a middle square + 2 of its neighbours): (straight, bent)."""
    st = bt = 0
    for m in cells:
        nb = [x for x in cells if touch(m, x)]
        for a, b in combinations(nb, 2):
            if a[0] == b[0] or a[1] == b[1]:
                st += 1
            else:
                bt += 1
    return st, bt


# ---------- main question ----------
G = grid(3, 3)
choices = [16, 20, 22, 24, 62]
correct_index = 2
ans = good_count(G)
assert ans == 22 and choices[correct_index] == ans, ans

# Solution 1: cases on the center
center = (1, 1)
corners = [(0, 0), (0, 2), (2, 0), (2, 2)]
edges = [(0, 1), (1, 0), (1, 2), (2, 1)]
assert all(touch(center, e) for e in edges) and not any(touch(center, c) for c in corners)
assert not any(touch(a, b) for a, b in combinations(corners, 2))  # corners never touch
assert not any(touch(a, b) for a, b in combinations(edges, 2))    # edge squares never touch
side_pairs = [p for p in combinations(corners, 2) if p[0][0] == p[1][0] or p[0][1] == p[1][1]]
assert len(side_pairs) == 4 and comb(4, 2) - len(side_pairs) == 2  # 4 along sides + 2 diagonal = 6
case1 = sum(1 for s in combinations(G, 3) if center in s
            and not any(touch(a, b) for a, b in combinations(s, 2)))
assert case1 == 6
ring = corners + edges


def ring_case(nc):
    return sum(1 for s in combinations(ring, 3)
               if sum(x in corners for x in s) == nc
               and not any(touch(a, b) for a, b in combinations(s, 2)))


by_corners = {nc: ring_case(nc) for nc in range(4)}
assert by_corners == {3: 4, 0: 4, 2: 4, 1: 4}, by_corners
# 2 corners + top edge: must be the two bottom corners
top = (0, 1)
ok = [p for p in combinations(corners, 2) if not any(touch(top, c) for c in p)]
assert ok == [((2, 0), (2, 2))]
# 1 corner (top-left) + 2 edges: must be right and bottom
ok = [p for p in combinations(edges, 2) if not any(touch((0, 0), e) for e in p)]
assert ok == [((1, 2), (2, 1))]
case2 = sum(by_corners.values())
assert case2 == 16 and case1 + case2 == 22

# Solution 2: complement
assert 9 * 8 * 7 == 504 and 504 // 6 == 84 == comb(9, 3)
pairs = [p for p in combinations(G, 2) if touch(*p)]
assert len(pairs) == 12
row_pairs = [p for p in pairs if p[0][0] == p[1][0]]
assert len(row_pairs) == 6  # 2 per row x 3 rows; columns give the other 6
assert 12 * 7 == 84
# two neighbours of one square never touch each other, so no three squares all touch
assert not any(touch(a, b) for m in G for a, b in combinations([x for x in G if touch(m, x)], 2))
assert not any(all(touch(a, b) for a, b in combinations(s, 2)) for s in combinations(G, 3))
# each selection is counted (number of touching pairs it holds) times; 2 = chains
mult = [sum(touch(a, b) for a, b in combinations(s, 2)) for s in combinations(G, 3)]
assert max(mult) == 2
st, bt = chains(G)
assert (st, bt) == (6, 16) and mult.count(2) == 22
assert 4 * 4 == 16  # 4 L-shapes in each of the 4 two-by-two blocks
bad = 84 - 22
assert bad == 62 == sum(1 for m in mult if m > 0)
assert 84 - bad == 22

# Traps
assert 62 == comb(9, 3) - ans          # E: bad picks
assert 16 == case2                     # A: forgot the center case
assert 16 + 4 == 20                    # B: center case counted as 4 side pairs only
assert 9 * 8 == 72 and 72 // 2 == 36 and 36 - 12 == 24 == good_count(G, 2)  # D: choosing only two squares

# ---------- variant: 2-by-4 grid ----------
V = grid(2, 4)
vans = good_count(V)
assert 8 * 7 * 6 // 6 == 56 == comb(8, 3)
vpairs = [p for p in combinations(V, 2) if touch(*p)]
assert len(vpairs) == 10  # 3 per row x 2 + 4 columns
assert 10 * 6 == 60
vst, vbt = chains(V)
assert (vst, vbt) == (4, 12) and 3 * 4 == 12  # 2 straight per row of four; 3 blocks x 4 L-shapes
assert not any(all(touch(a, b) for a, b in combinations(s, 2)) for s in combinations(V, 3))
assert 60 - 16 == 44 and 56 - 44 == 12 == vans
print("3x3 answer:", ans, "| bad:", bad, "| chains:", st, "+", bt, "| variant 2x4:", vans)
print("all checks pass")

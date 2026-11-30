"""Verify amc_practice_amc8_mock_test_template:c2-568 and every number the narration states.
Bug walks (0,0) -> (5,5), steps right/up; count paths through neither (2,2) nor (3,3)."""
from itertools import combinations
from math import comb


def paths(n):
    """All up/right paths from (0,0) to (n,n), as lists of visited points."""
    out = []
    for ups in combinations(range(2 * n), n):
        x = y = 0
        pts = [(0, 0)]
        for i in range(2 * n):
            if i in ups:
                y += 1
            else:
                x += 1
            pts.append((x, y))
        out.append(pts)
    return out


def counts(n, p, q):
    ps = paths(n)
    tp = sum(p in s for s in ps)
    tq = sum(q in s for s in ps)
    both = sum(p in s and q in s for s in ps)
    neither = sum(p not in s and q not in s for s in ps)
    return len(ps), tp, tq, both, neither


# ---- main question
total, t22, t33, both, neither = counts(5, (2, 2), (3, 3))
assert total == 252 == comb(10, 5)
assert t22 == 120 == comb(4, 2) * comb(6, 3) and comb(4, 2) == 6 and comb(6, 3) == 20 and 6 * 20 == 120
assert t33 == 120 == comb(6, 3) * comb(4, 2) and 20 * 6 == 120
assert both == 72 == comb(4, 2) * comb(2, 1) * comb(4, 2) and 6 * 2 * 6 == 72
bad = t22 + t33 - both
assert bad == 168 and 120 + 120 - 72 == 168
assert neither == 84 == total - bad == 252 - 168
assert 252 - 120 - 120 + 72 == 84

choices = [12, 72, 84, 132, 168]
correct_index = 2
assert choices[correct_index] == neither
# traps, as spoken
assert both == 72                      # 72: only the paths through both dots (the add-back number)
assert total - t22 == 132 == 252 - 120  # 132: take away (2,2) paths, stop there
assert total - t22 - t33 == 12 == 252 - 240 and 120 + 120 == 240  # 12: never add back the 72
assert bad == 168                      # 168: the bad paths (touch at least one dot)
# 72 paths taken away twice by 252 - 120 - 120
assert sum(((2, 2) in s) + ((3, 3) in s) == 2 for s in paths(5)) == 72

# ---- solution 2: fill the grid (sticky dots = 0), read by slanted rows x + y = k
B = {(2, 2), (3, 3)}
g = {}
for x in range(6):
    for y in range(6):
        g[x, y] = 0 if (x, y) in B else 1 if x == 0 or y == 0 else g[x - 1, y] + g[x, y - 1]
inner = lambda k: [g[x, k - x] for x in range(1, 6) if 1 <= k - x <= 5]
spoken = {2: [2], 3: [3, 3], 4: [4, 0, 4], 5: [5, 4, 4, 5], 6: [6, 9, 0, 9, 6],
          7: [15, 9, 9, 15], 8: [24, 18, 24], 9: [42, 42], 10: [84]}
for k, v in spoken.items():
    assert inner(k) == v, (k, inner(k), v)
assert g[4, 5] + g[5, 4] == 42 + 42 == 84 == g[5, 5]
# edges are all 1
assert all(g[x, 0] == 1 and g[0, x] == 1 for x in range(6))

# ---- variant: (0,0) -> (4,4), dodge (1,1) and (3,3)
vt, v11, v33, vboth, vneither = counts(4, (1, 1), (3, 3))
assert vt == 70 == comb(8, 4)
assert v11 == 40 == comb(2, 1) * comb(6, 3) and 2 * 20 == 40
assert v33 == 40 == comb(6, 3) * comb(2, 1) and 20 * 2 == 40
assert vboth == 24 == 2 * comb(4, 2) * 2 and 2 * 6 * 2 == 24
assert vneither == 14 == 70 - 40 - 40 + 24
assert vneither not in choices  # variant answer is new

# ---- figure: no lengths/areas drawn, grid only -> no off-scale ruler concern.
print("all checks pass: answer 84 (index 2), variant 14")

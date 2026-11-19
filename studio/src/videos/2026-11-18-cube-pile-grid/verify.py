"""Verify 2026-11-18-cube-pile-grid (amc_practice_amc8_mock_test_template:c2-622).

Grid: columns L, M, R (left to right as seen from the front); rows F, Mi, B (front to back).
Front view = tallest stack per column (left to right): 3, 1, 2.
Right view = tallest stack per row; from the right side your left is the front, so left to right = F, Mi, B: 3, 3, 1.
Brute force: every height 0..3 on all 9 squares (4^9 piles).
"""
from itertools import product

def piles(front, right, hmax=3, prune=False):
    # prune=True: a square can't be taller than its column's or row's view (speed only; the view check is exact)
    caps = [min(front[c], right[r]) if prune else hmax for r in range(3) for c in range(3)]
    for hs in product(*(range(k + 1) for k in caps)):
        g = [list(hs[3 * r:3 * r + 3]) for r in range(3)]          # g[row][col]
        if [max(g[r][c] for r in range(3)) for c in range(3)] == list(front) and \
           [max(g[r]) for r in range(3)] == list(right):
            yield g

def solve(front, right, hmax=3, prune=False):
    ps = list(piles(front, right, hmax, prune))
    tot = [sum(map(sum, g)) for g in ps]
    return max(tot), min(tot), [g for g, t in zip(ps, tot) if t == min(tot)]

def pair_min(front, right):
    """Pair equal heights across the views; each pair or leftover height = one stack."""
    f, r, total = list(front), list(right), 0
    for h in list(f):
        if h in r:
            r.remove(h); f.remove(h); total += h
    return total + sum(f) + sum(r)

def layer_max(front, right):
    return sum(sum(c >= k for c in front) * sum(x >= k for x in right) for k in range(1, max(front) + 1))

FRONT, RIGHT = (3, 1, 2), (3, 3, 1)
mx, mn, mins = solve(FRONT, RIGHT)
choices = [6, 7, 8, 9, 15]
assert (mx, mn) == (15, 9), (mx, mn)
assert choices.index(mx - mn) == 0                     # correct_index 0 -> A, 6

# Solution 1 (most): each square = smaller of its column and row heights; rows 3,1,2 / 3,1,2 / 1,1,1
table = [[min(c, r) for c in FRONT] for r in RIGHT]
assert table == [[3, 1, 2], [3, 1, 2], [1, 1, 1]]
assert [sum(row) for row in table] == [6, 6, 3] and sum(map(sum, table)) == 15
# the full table really shows 3,1,2 and 3,3,1
assert [max(table[r][c] for r in range(3)) for c in range(3)] == [3, 1, 2] and [max(r) for r in table] == [3, 3, 1]

# Solution 1 (fewest): two 3s in the left column (F, Mi), a 2 at R-front, a 1 at M-back = 6 + 2 + 1
built = [[3, 0, 2], [3, 0, 0], [0, 1, 0]]
assert built in mins and 3 + 3 == 6 and 6 + 2 + 1 == 9
# only the left column may be 3 tall; the 2 can't be in the back row (back row is 1 tall)
assert [c for c in range(3) if FRONT[c] >= 3] == [0] and RIGHT[2] == 1
# every fewest pile: the 1 that serves middle column and back row sits at M-back; 2 is in column R, rows F or Mi
for g in mins:
    assert g[2][1] == 1 and g[0][0] == g[1][0] == 3 and max(g[0][2], g[1][2]) == 2 and g[2][2] <= 1
print("fewest piles:", len(mins))

# Solution 2: layers 9 + 4 + 2 (layer k: columns reaching k times rows reaching k)
layers = [sum(c >= k for c in FRONT) * sum(x >= k for x in RIGHT) for k in (1, 2, 3)]
assert layers == [9, 4, 2] and layer_max(FRONT, RIGHT) == 15
assert [sum(c >= 2 for c in FRONT), sum(x >= 2 for x in RIGHT)] == [2, 2]
assert [sum(c >= 3 for c in FRONT), sum(x >= 3 for x in RIGHT)] == [1, 2]
# pairing: 3-3, 1-1 paired; leftovers 3 (right) and 2 (front): 3 + 1 + 3 + 2 = 9
assert pair_min(FRONT, RIGHT) == 3 + 1 + 3 + 2 == 9

# The pairing / layer rules agree with brute force on every pair of views (heights 1..3, consistent tallest)
for f in product(range(1, 4), repeat=3):
    for r in product(range(1, 4), repeat=3):
        if max(f) != max(r):
            continue
        bmx, bmn, _ = solve(f, r, prune=True)
        assert bmx == layer_max(f, r) == sum(min(a, b) for a in f for b in r), (f, r)
        assert bmn == pair_min(f, r), (f, r)

# Traps
assert mx == 15 and choices[4] == 15                   # E: the most, not the difference
assert mn == 9 and choices[3] == 9                     # D: the fewest, not the difference
wrong_min_C = 3 + 3 + 1                                # right view alone, forgets front's stack of 2
assert mx - wrong_min_C == 8 == choices[2]
g = [[3, 0, 0], [3, 0, 0], [0, 1, 0]]                  # such a pile: front shows 3,1,0 -> the 2 is missing
assert [max(g[r][c] for r in range(3)) for c in range(3)] == [3, 1, 0]
wrong_min_B = 3 + 3 + 2                                # forgets the cube the back row and middle column share
assert mx - wrong_min_B == 7 == choices[1]
g = [[3, 0, 2], [3, 0, 0], [0, 0, 0]]                  # front shows 3,0,2 and right shows 3,3,0
assert [max(g[r][c] for r in range(3)) for c in range(3)] == [3, 0, 2] and [max(x) for x in g] == [3, 3, 0]

# Variant: front 2, 2, 3; right (front to back) 3, 1, 2
VF, VR = (2, 2, 3), (3, 1, 2)
vmx, vmn, _ = solve(VF, VR)
vt = [[min(c, r) for c in VF] for r in VR]
assert vt == [[2, 2, 3], [1, 1, 1], [2, 2, 2]] and [sum(x) for x in vt] == [7, 3, 6]
assert vmx == 7 + 3 + 6 == 16
assert vmn == pair_min(VF, VR) == 3 + 2 + 2 + 1 == 8     # pairs 3-3, 2-2; leftovers 2 (front), 1 (right)
assert vmx - vmn == 8
print("main: most", mx, "fewest", mn, "difference", mx - mn, "-> A")
print("variant: most", vmx, "fewest", vmn, "difference", vmx - vmn)
print("all checks passed")

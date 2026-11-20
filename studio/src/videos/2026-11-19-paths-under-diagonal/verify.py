"""Verify 2026-11-19-paths-under-diagonal (amc_practice_amc8_mixed_template:c1-574).

A path from (0,0) to (5,5), unit steps right (R) or up (U), never visits a point with y > x
(touching y = x is fine). Brute force over all 252 step orders, then check every number the
narration says: the counting table, the mirror (reflection) trick, every trap and the variant.
"""
from itertools import combinations
from math import comb

CHOICES = [14, 32, 42, 126, 252]
CORRECT_INDEX = 2


def walks(w, h):
    """Every R/U walk from (0,0) to (w,h), as a list of visited points."""
    n = w + h
    for ups in combinations(range(n), h):
        x = y = 0
        pts = [(0, 0)]
        for i in range(n):
            if i in ups:
                y += 1
            else:
                x += 1
            pts.append((x, y))
        yield pts


def good(pts):
    return all(y <= x for x, y in pts)


def table(w, h, ok):
    """Counting table: each allowed point = left + below; blocked points = 0."""
    t = {}
    for y in range(h + 1):
        for x in range(w + 1):
            if not ok(x, y):
                t[x, y] = 0
            elif x == y == 0:
                t[x, y] = 1
            else:
                t[x, y] = t.get((x - 1, y), 0) + t.get((x, y - 1), 0)
    return t


# ---------- brute force ----------
all_paths = list(walks(5, 5))
good_paths = [p for p in all_paths if good(p)]
print("all paths:", len(all_paths), " good paths:", len(good_paths))
assert len(all_paths) == 252
assert len(good_paths) == 42 == CHOICES[CORRECT_INDEX]

# asked: the two example paths are good; every path has 10 steps, 5 R and 5 U
stair = [(0, 0)]
for k in range(5):
    stair += [(k + 1, k), (k + 1, k + 1)]
bottom = [(x, 0) for x in range(6)] + [(5, y) for y in range(1, 6)]
assert stair in good_paths and bottom in good_paths
# every good path starts R and ends U
assert all(p[1] == (1, 0) and p[-2] == (5, 4) for p in good_paths)

# ---------- Solution 1: the counting table (rows said in the narration) ----------
T = table(5, 5, lambda x, y: y <= x)
for y in range(5, -1, -1):
    print("  row", y, [T[x, y] for x in range(6)])
assert [T[x, 0] for x in range(6)] == [1] * 6                      # bottom row all ones
assert [T[x, 1] for x in range(1, 6)] == [1, 2, 3, 4, 5]          # row one
assert [T[x, 2] for x in range(2, 6)] == [2, 5, 9, 14]            # row two: 2, 2+3, 5+4, 9+5
assert [T[x, 3] for x in range(3, 6)] == [5, 14, 28]              # row three: 5, 5+9, 14+14
assert [T[x, 4] for x in range(4, 6)] == [14, 42]                 # row four: 14, 14+28
assert T[5, 5] == 42
# line by line arithmetic as spoken
assert 1 + 1 == T[2, 1] and T[2, 1] + 1 == T[3, 1] and T[3, 1] + 1 == T[4, 1] and T[4, 1] + 1 == T[5, 1]
assert 2 + 3 == T[3, 2] and 5 + 4 == T[4, 2] and 9 + 5 == T[5, 2]
assert 5 + 9 == T[4, 3] and 14 + 14 == T[5, 3]
assert 14 + 28 == T[5, 4]
# diagonal point copies the number just below it (its left neighbour is above the line)
for k in range(1, 6):
    assert T[k - 1, k] == 0 and T[k, k] == T[k, k - 1]
diag = [T[k, k] for k in range(6)]
print("diagonal:", diag)
assert diag == [1, 1, 2, 5, 14, 42]
# table count matches brute force at every point
for (x, y), v in T.items():
    if y <= x:
        assert v == sum(1 for p in walks(x, y) if good(p)), (x, y)

# ---------- Solution 2: count all, subtract the bad ones (mirror trick) ----------
assert (10 * 9 * 8 * 7 * 6) // (5 * 4 * 3 * 2 * 1) == 252 == comb(10, 5)
assert (10 * 9 * 8 * 7) // (4 * 3 * 2 * 1) == 210 == comb(10, 4)


def flip_after_first_touch(pts, line_c=1):
    """Reflect the part after the first visit to y = x + line_c in that line."""
    for i, (x, y) in enumerate(pts):
        if y - x == line_c:
            return pts[:i + 1] + [(q - line_c, p + line_c) for p, q in pts[i + 1:]]
    return None


bad = [p for p in all_paths if not good(p)]
assert len(bad) == 210
# a bad path must touch y = x + 1 (its first step above the diagonal lands there)
assert all(any(y - x == 1 for x, y in p) for p in bad)
twins = [flip_after_first_touch(p) for p in bad]
assert all(t[-1] == (4, 6) for t in twins)                   # (5,5) lands on (4,6)
assert len({tuple(t) for t in twins}) == 210                 # one twin per bad path
to46 = list(walks(4, 6))
assert len(to46) == 210
assert all(any(y - x == 1 for x, y in p) for p in to46)      # every path to (4,6) touches the line
assert {tuple(t) for t in twins} == {tuple(p) for p in to46}  # perfect pairing
assert 252 - 210 == 42
print("mirror trick: 252 - 210 =", 252 - 210)

# ---------- Traps ----------
# A 14: the table one point too soon, at (4,4)
assert T[4, 4] == 14 == CHOICES[0]
# B 32: guessing the diagonal doubles each time: 1, 2, 4, 8, 16, 32 (true diagonal 1, 1, 2, 5, 14, 42)
dbl = [2 ** k for k in range(6)]
assert dbl == [1, 2, 4, 8, 16, 32] and dbl[-1] == CHOICES[1]
assert dbl[1] != diag[1]  # the guess fails already at (1,1)
# D 126: half of 252. Mirror of a good path stays on or above: also 42; 168 cross the line.
above = [p for p in all_paths if all(y >= x for x, y in p)]
both = [p for p in all_paths if good(p) and all(y >= x for x, y in p)]
cross = [p for p in all_paths if not good(p) and not all(y >= x for x, y in p)]
assert len(above) == 42 and len(both) == 0 and len(cross) == 168
assert 252 - 42 - 42 == 168 and 252 // 2 == 126 == CHOICES[3]
# E 252: ignore the line
assert len(all_paths) == 252 == CHOICES[4]

# ---------- Variant: (0,0) to (6,4), same rule ----------
v_all = list(walks(6, 4))
v_good = [p for p in v_all if good(p)]
assert len(v_all) == 210 == (10 * 9 * 8 * 7) // (4 * 3 * 2 * 1)
# (6,4) flipped in y = x + 1 lands on (3,7)
assert (4 - 1, 6 + 1) == (3, 7)
v_bad = [p for p in v_all if not good(p)]
v_twins = {tuple(flip_after_first_touch(p)) for p in v_bad}
assert all(t[-1] == (3, 7) for t in v_twins) and len(v_twins) == len(v_bad)
assert v_twins == {tuple(p) for p in walks(3, 7)}
assert len(v_bad) == 120 == (10 * 9 * 8) // (3 * 2 * 1)
assert len(v_good) == 90 == 210 - 120
VT = table(6, 4, lambda x, y: y <= x)
assert VT[6, 4] == 90
print("variant (6,4):", len(v_good), " table row 4:", [VT[x, 4] for x in range(4, 7)])

# ---------- Off-scale ----------
# No lengths are labelled; the grid is a plain 5 by 5 lattice and nothing on it can be measured
# for the answer. Path counts are never shown before their lines.

# ---------- example paths drawn in brief.md ----------
def walk(steps):
    x = y = 0
    pts = [(0, 0)]
    for s in steps.split():
        x, y = (x + 1, y) if s == "R" else (x, y + 1)
        pts.append((x, y))
    return pts


ex_bad = walk("R U U R R U R U R U")
assert not good(ex_bad) and ex_bad[-1] == (5, 5)
assert flip_after_first_touch(ex_bad)[3:] == [(1, 2), (1, 3), (1, 4), (2, 4), (2, 5), (3, 5), (3, 6), (4, 6)]
ex46 = walk("R U U U R U R U R U")
assert [i for i, (x, y) in enumerate(ex46) if y - x == 1][0] == 3 and ex46[3] == (1, 2)  # first touch at (1,2)
assert ex46[-1] == (4, 6)
back = flip_after_first_touch(ex46)
assert back[-1] == (5, 5) and not good(back)
ex_cross = walk("U U R R R R U R U U")
assert ex_cross[-1] == (5, 5) and any(y > x for x, y in ex_cross) and any(y < x for x, y in ex_cross)
print("example paths ok")
print("all checks pass")

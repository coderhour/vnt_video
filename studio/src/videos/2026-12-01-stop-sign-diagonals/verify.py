"""Verify c1-554: diagonals of a regular octagon parallel to at least one side. Answer 8 (index 1).
Variant: regular decagon -> 15. Also every number the narration states, and figure coordinates."""
import math
from fractions import Fraction
from itertools import combinations

CHOICES = [4, 8, 12, 16, 20]
CORRECT_INDEX = 1


def poly(n, flat_top=True):
    # math angles; flat top: vertices at 90 +- 180/n, i.e. 90 + 180/n + 360k/n
    off = 90 + 180 / n if flat_top else 90
    return [(math.cos(math.radians(off + 360 * k / n)), math.sin(math.radians(off + 360 * k / n))) for k in range(n)]


def parallel(p, q, r, s, eps=1e-9):
    ax, ay = q[0] - p[0], q[1] - p[1]
    bx, by = s[0] - r[0], s[1] - r[1]
    return abs(ax * by - ay * bx) < eps * math.hypot(ax, ay) * math.hypot(bx, by) * 10


def gap(i, j, n):  # corners skipped going the short way round
    d = (j - i) % n
    return min(d, n - d) - 1


def analyse(n):
    V = poly(n)
    sides = [(k, (k + 1) % n) for k in range(n)]
    diags = [(i, j) for i, j in combinations(range(n), 2) if gap(i, j, n) >= 1]
    good = [d for d in diags if any(parallel(V[d[0]], V[d[1]], V[a], V[b]) for a, b in sides)]
    return V, sides, diags, good


# --- main question -------------------------------------------------------
V, sides, diags, good = analyse(8)
assert len(diags) == 20
assert len(good) == 8
assert CHOICES[CORRECT_INDEX] == len(good) == 8
# which kinds: skip-1 (short), skip-2 (middle), skip-3 (long through centre)
kinds = {g: [d for d in diags if gap(*d, 8) == g] for g in (1, 2, 3)}
assert [len(kinds[g]) for g in (1, 2, 3)] == [8, 8, 4]
assert sorted(good) == sorted(kinds[2]), "exactly the middle (skip-two) diagonals are parallel to a side"
# each good diagonal is parallel to exactly two sides (an opposite pair)
for d in good:
    assert sum(parallel(V[d[0]], V[d[1]], V[a], V[b]) for a, b in sides) == 2

# Solution 1: flat top -> corners at 4 heights, 2 per height; level segments = same-height pairs
heights = sorted({round(y, 9) for _, y in V})
assert len(heights) == 4
pairs = [(i, j) for i, j in combinations(range(8), 2) if abs(V[i][1] - V[j][1]) < 1e-9]
assert len(pairs) == 4
level_sides = [p for p in pairs if gap(*p, 8) == 0]
level_diags = [p for p in pairs if gap(*p, 8) >= 1]
assert len(level_sides) == 2 and len(level_diags) == 2  # top + bottom side; two level diagonals
# directions: sides point 4 ways (opposite sides parallel)
def direction(p, q):
    a = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0])) % 180
    return round(a, 6) % 180
side_dirs = {direction(V[a], V[b]) for a, b in sides}
assert len(side_dirs) == 4
for dd in side_dirs:  # two diagonals per side direction
    assert sum(1 for i, j in good if direction(V[i], V[j]) == dd) == 2
assert 4 * 2 == 8
# the short and long diagonals point in the in-between directions (22.5 deg off every side)
for i, j in kinds[1] + kinds[3]:
    a = direction(V[i], V[j])
    assert min(min(abs(a - s), 180 - abs(a - s)) for s in side_dirs) > 22.4

# Solution 2: from one corner
c0 = [d for d in diags if 0 in d]
assert len(c0) == 5 and 8 - 1 - 2 == 5
assert sum(1 for d in c0 if gap(*d, 8) == 1) == 2
assert sum(1 for d in c0 if gap(*d, 8) == 2) == 2
assert sum(1 for d in c0 if gap(*d, 8) == 3) == 1
assert sum(1 for d in c0 if d in good) == 2
assert 8 * 2 == 16 and 16 // 2 == 8
# mirror fold: corners 0,1,2,3 (middle diagonal 0-3 over side 1-2): symmetric about the perpendicular bisector of 1-2
# -> 0-3 and 1-2 both perpendicular to that fold, hence parallel
assert parallel(V[0], V[3], V[1], V[2])

# Traps
assert len(kinds[3]) == 4 and not any(d in good for d in kinds[3])      # 4: long ones only, none parallel
assert 8 * 2 == 16 and 16 == 2 * len(good)                              # 16: each counted from both ends
assert 8 * 5 == 40 and 40 // 2 == 20 == len(diags)                      # 20: every diagonal
assert 8 + 4 == 12 == len(kinds[1]) + len(kinds[3]) == len(diags) - len(good)  # 12: the non-parallel ones
assert len(set(CHOICES) - {8}) == 4

# --- variant: regular decagon ------------------------------------------
W, s10, d10, g10 = analyse(10)
assert len(d10) == 35
assert len(g10) == 15
heights10 = sorted({round(y, 9) for _, y in W})
assert len(heights10) == 5
pairs10 = [(i, j) for i, j in combinations(range(10), 2) if abs(W[i][1] - W[j][1]) < 1e-9]
assert len(pairs10) == 5
assert sum(1 for p in pairs10 if gap(*p, 10) == 0) == 2 and sum(1 for p in pairs10 if gap(*p, 10) >= 1) == 3
assert any(gap(*p, 10) == 4 for p in pairs10)  # the middle level diagonal goes through the centre
assert len({direction(W[a], W[b]) for a, b in s10}) == 5
assert 5 * 3 == 15
# corner check for the variant: 10 corners, 7 diagonals each, 3 good each -> 30 / 2 = 15
assert sum(1 for d in d10 if 0 in d) == 7 and sum(1 for d in g10 if 0 in d) == 3 and 10 * 3 // 2 == 15
# long diagonals now count (unlike the octagon)
assert all(d in g10 for d in d10 if gap(*d, 10) == 4)
assert 15 not in CHOICES or True

# --- figure coordinates (1920x1080, y down) -------------------------------
def screen(n, cx, cy, R):
    return [(round(cx + R * x, 1), round(cy - R * y, 1)) for x, y in poly(n)]
print("octagon (cx 960, cy 470, R 300), corner k at angle 112.5+45k:")
for k, p in enumerate(screen(8, 960, 470, 300)):
    print(" ", k, p)
print("decagon (cx 960, cy 470, R 300), corner k at angle 108+36k:")
for k, p in enumerate(screen(10, 960, 470, 300)):
    print(" ", k, p)
print("good octagon diagonals:", sorted(good))
print("good decagon diagonals:", sorted(g10))
print("ALL CHECKS PASS: answer 8 (choice B), variant 15")

"""Checks for 2026-12-21-parallelograms-on-16-dots (amc_practice_amc10_counting_template:c2-038).
Run: python3 verify.py  (asserts everything the narration claims)."""
from itertools import combinations
from math import comb


def dots(W, H):
    return [(x, y) for x in range(W) for y in range(H)]


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def brute(W, H):
    """Brute force: every 4-dot set that is a non-flat parallelogram (some pairing has equal midpoints)."""
    found = []
    for q in combinations(dots(W, H), 4):
        for (a, b), (c, d) in [((0, 1), (2, 3)), ((0, 2), (1, 3)), ((0, 3), (1, 2))]:
            A, B, C, D = q[a], q[b], q[c], q[d]
            if A[0] + B[0] == C[0] + D[0] and A[1] + B[1] == C[1] + D[1] and cross(A, B, C) != 0:
                found.append((A, B, C, D))  # A-B and C-D are the diagonals
    assert len(found) == len(set(frozenset(p) for p in found))  # each shape found once
    return found


def midpoint_pairs(W, H):
    """Pairs of segments sharing a midpoint, and how many of them lie on one line."""
    by_mid = {}
    for P, Q in combinations(dots(W, H), 2):
        by_mid.setdefault((P[0] + Q[0], P[1] + Q[1]), []).append((P, Q))
    total = flat = 0
    for segs in by_mid.values():
        for (P, Q), (R, S) in combinations(segs, 2):
            total += 1
            if cross(P, Q, R) == 0:
                flat += 1
    return by_mid, total, flat


def overlap(n):  # widths of the half-turn overlap, sums 0..2n-2
    return [min(s, 2 * n - 2 - s) + 1 for s in range(2 * n - 1)]


def board(W, H):
    fx, fy = overlap(W), overlap(H)
    return [[comb((fx[sx] * fy[sy] - (sx % 2 == 0 and sy % 2 == 0)) // 2, 2) for sx in range(len(fx))]
            for sy in range(len(fy))]


# ---- main question ----
shapes = brute(4, 4)
assert len(shapes) == 158
choices = [144, 152, 158, 168, 176]
assert choices.index(158) == 2  # correct_index 2 -> C

by_mid, total, flat = midpoint_pairs(4, 4)
assert total == 168 and flat == 10 and total - flat == 158
assert sum(len(s) for s in by_mid.values()) == comb(16, 2) == 120

# center (1.5, 1.5) = sums (3, 3): 8 segments, 28 pairs, 2 flat (the two long diagonals)
assert len(by_mid[(3, 3)]) == 8 and comb(8, 2) == 28
# overlap rule examples
assert overlap(4) == [1, 2, 3, 4, 3, 2, 1]
assert len(by_mid[(3, 2)]) == 6 == (4 * 3) // 2 and comb(6, 2) == 15   # spot (1.5, 1): 4 x 3 = 12 dots
assert len(by_mid[(2, 2)]) == 4 == (3 * 3 - 1) // 2 and comb(4, 2) == 6  # spot (1, 1) is a dot: 9 - 1 = 8
# overlap rule = brute count at every spot
for (sx, sy), segs in by_mid.items():
    f = overlap(4)
    assert len(segs) == (f[sx] * f[sy] - (sx % 2 == 0 and sy % 2 == 0)) // 2
B = board(4, 4)
for (sx, sy), segs in by_mid.items():
    assert B[sy][sx] == comb(len(segs), 2)
assert [sum(r) for r in B] == [1, 14, 33, 72, 33, 14, 1] and sum(map(sum, B)) == 168

# flat pairs: only lines with 4 dots (4 rows, 4 columns, 2 long diagonals), one pair each
lines4 = 0
pts = set(dots(4, 4))
seen = set()
for P, Q in combinations(dots(4, 4), 2):
    line = frozenset(R for R in pts if cross(P, Q, R) == 0)
    if line not in seen:
        seen.add(line)
        assert len(line) <= 4
        lines4 += len(line) == 4
assert lines4 == 10

# Solution 2 families (spot sums -> pairs)
fam = {}
for sy in range(7):
    for sx in range(7):
        fam.setdefault(B[sy][sx], []).append((sx, sy))
assert B[3][3] == 28
assert sorted(fam[15]) == sorted([(3, 2), (3, 4), (2, 3), (4, 3)])  # side neighbours of center
assert sorted(fam[6]) == sorted([(2, 2), (2, 4), (4, 2), (4, 4), (3, 1), (3, 5), (1, 3), (5, 3)])
assert len(fam[3]) == 8
assert sorted(fam[1]) == sorted([(1, 1), (1, 5), (5, 1), (5, 5), (3, 0), (3, 6), (0, 3), (6, 3)])
assert set(fam) == {0, 1, 3, 6, 15, 28}
assert 28 + 4 * 15 + 4 * 6 + 4 * 6 + 8 * 3 + 4 * 1 + 4 * 1 == 168
assert 28 + 60 + 3 * 24 + 8 == 168

# hook payoff: upright rectangles 36, all other parallelograms 122
upright = [s for s in shapes if all(
    (s[i][0] == s[j][0] or s[i][1] == s[j][1]) for i, j in [(0, 2), (0, 3)])]
assert len(upright) == comb(4, 2) ** 2 == 36 and 158 - 36 == 122


def is_square(s):
    A, B, C, D = s  # diagonals A-B, C-D
    d1 = (A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2
    d2 = (C[0] - D[0]) ** 2 + (C[1] - D[1]) ** 2
    dot = (A[0] - B[0]) * (C[0] - D[0]) + (A[1] - B[1]) * (C[1] - D[1])
    return d1 == d2 and dot == 0


sq = [s for s in shapes if is_square(s)]
up_sq = [s for s in sq if s in upright]
assert len(sq) == 20 and len(up_sq) == 14 and len(sq) - len(up_sq) == 6
# trap stories ("what you'd get if"): 168 keeps flat pairs; 176 > 168 impossible;
assert 158 - 14 == 144 and 158 - 6 == 152 and 176 > 168

# figure checks: key-idea parallelogram (0,0),(3,1),(3,3),(0,2) is not a rhombus / rectangle
A, Bp, C, D = (0, 0), (3, 1), (3, 3), (0, 2)
assert (A[0] + C[0], A[1] + C[1]) == (Bp[0] + D[0], Bp[1] + D[1]) == (3, 3)
d1, d2 = (C[0] - A[0], C[1] - A[1]), (D[0] - Bp[0], D[1] - Bp[1])
assert d1[0] * d2[0] + d1[1] * d2[1] != 0 and d1[0] ** 2 + d1[1] ** 2 != d2[0] ** 2 + d2[1] ** 2

# ---- variant: x in 0..2, y in 0..3 (12 dots) ----
v = brute(3, 4)
assert len(v) == 60
_, vt, vf = midpoint_pairs(3, 4)
VB = board(3, 4)
assert overlap(3) == [1, 2, 3, 2, 1]
assert [sum(r) for r in VB] == [0, 5, 12, 29, 12, 5, 0] and sum(map(sum, VB)) == vt == 63
assert vf == 3 and vt - vf == 60
vpts = set(dots(3, 4)); vlines = {}
for P, Q in combinations(dots(3, 4), 2):
    L = frozenset(R for R in vpts if cross(P, Q, R) == 0)
    vlines[L] = len(L)
four = [L for L, n in vlines.items() if n == 4]
assert len(four) == 3 and all(len({x for x, _ in L}) == 1 for L in four)  # only the 3 columns
assert max(n for L, n in vlines.items() if L not in four) == 3

print("all checks pass: 158 (variant 60)")

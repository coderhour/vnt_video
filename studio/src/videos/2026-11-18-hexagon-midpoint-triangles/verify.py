"""Verify 2026-11-18-hexagon-midpoint-triangles (amc_practice_amc8_counting_template:c1-568).

12 dots: the 6 corners of a regular hexagon + the midpoints of its 6 sides.
How many triangles have all three vertices among them?  Answer 214 (choice C, index 2).
Exact arithmetic: y-coordinates are stored in units of sqrt(3), so collinearity is exact.
"""
from fractions import Fraction as F
from itertools import combinations
from math import comb

CHOICES = [208, 212, 214, 216, 220]
CORRECT_INDEX = 2

# corners A..F (x, y/sqrt3), flat top and bottom like the bank figure
CORNERS = [(F(2), F(0)), (F(1), F(1)), (F(-1), F(1)), (F(-2), F(0)), (F(-1), F(-1)), (F(1), F(-1))]
MIDS = [((CORNERS[i][0] + CORNERS[(i + 1) % 6][0]) / 2, (CORNERS[i][1] + CORNERS[(i + 1) % 6][1]) / 2) for i in range(6)]
CENTER = (F(0), F(0))


def flat(p, q, r):
    return (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]) == 0


def count(points):
    triples = list(combinations(range(len(points)), 3))
    flats = [t for t in triples if flat(*(points[i] for i in t))]
    return len(triples), flats


# --- main question (brute force) ---
P = CORNERS + MIDS  # 0..5 corners, 6..11 midpoints
total, flats = count(P)
assert total == 220
assert len(flats) == 6
# every flat triple is one side: its two corners + its own midpoint
assert sorted(flats) == sorted(tuple(sorted((i, (i + 1) % 6, 6 + i))) for i in range(6))
answer = total - len(flats)
assert answer == 214 == CHOICES[CORRECT_INDEX]
print("answer", answer, "choice", "ABCDE"[CORRECT_INDEX])

# --- Solution 1 numbers ---
assert 12 * 11 * 10 == 1320 and 3 * 2 * 1 == 6 and 1320 // 6 == 220 == comb(12, 3)
assert 220 - 6 == 214

# --- Solution 2: sort by type (c = corners used, m = midpoints used) ---
by_type = {}
for t in combinations(range(12), 3):
    c = sum(1 for i in t if i < 6)
    good = not flat(*(P[i] for i in t))
    tot, ok = by_type.get(c, (0, 0))
    by_type[c] = (tot + 1, ok + good)
assert 6 * 5 * 4 == 120 and 120 // 6 == 20
assert by_type[3] == (20, 20)          # three corners
assert by_type[0] == (20, 20)          # three midpoints
assert 6 * 5 // 2 == 15 and 15 * 6 == 90
assert by_type[2] == (90, 84)          # two corners + one midpoint: 6 flat
assert by_type[1] == (90, 90)          # one corner + two midpoints: none flat
assert 20 + 20 + 84 + 90 == 214
print("by type (corners used: total, triangles)", by_type)

# --- traps ---
assert 220 == CHOICES[4]               # E: forgot the flat groups
assert 6 * 2 == 12 and 220 - 12 == 208 == CHOICES[0]   # A: each corner on 2 sides -> each side counted twice
assert 220 - 4 == 216 == CHOICES[3]    # D: crossed out only the 4 slanted sides
slanted = [i for i in range(6) if CORNERS[i][1] != CORNERS[(i + 1) % 6][1]]
assert len(slanted) == 4
assert 220 - CHOICES[1] == 8           # B: needs 8 flat groups; hunt 2 more: long diagonal P0-P3 and midpoint line P7-P10 hold only 2 dots each
assert not flat(P[0], P[3], P[7]) and sum(flat(P[0], P[3], P[i]) for i in range(12) if i not in (0, 3)) == 0
assert sum(flat(P[7], P[10], P[i]) for i in range(12) if i not in (7, 10)) == 0
# no line other than a side holds 3 dots (already shown: exactly 6 flats, all sides)

# --- variant: add the center dot (13 dots) ---
Q = P + [CENTER]
vtotal, vflats = count(Q)
assert 13 * 12 * 11 == 1716 and 1716 // 6 == 286 == vtotal
through_center = [t for t in vflats if 12 in t]
assert len(through_center) == 6        # 12 edge dots -> 6 opposite pairs
corner_pairs = [t for t in through_center if all(i < 6 for i in t if i != 12)]
mid_pairs = [t for t in through_center if all(6 <= i < 12 for i in t if i != 12)]
assert len(corner_pairs) == 3 and len(mid_pairs) == 3
assert len(vflats) == 12 == 6 + 6
v_answer = vtotal - len(vflats)
assert v_answer == 286 - 12 == 274
print("variant", v_answer)
print("all checks pass")

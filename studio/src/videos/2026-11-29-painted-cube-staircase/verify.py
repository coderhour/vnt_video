"""Verify amc_practice_amc8_mixed_template:c1-921 (painted cube staircase) and every number the narration says.

Coordinates: x = column 0..3 (left -> right, heights 1, 2, 3, 4), y = slice 0..2 (0 = front, 1 = middle, 2 = back),
z = row 0.. (bottom up). A face is painted iff no cube is glued against it (the bottom counts: it is dipped).
Run: python3 verify.py
"""
from collections import Counter

D6 = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
CHOICES = [3, 8, 9, 11, 12]
CORRECT_INDEX = 3


def solid(heights, width):
    return {(x, y, z) for x, h in enumerate(heights) for y in range(width) for z in range(h)}


def painted(S, c, bottom=True):
    n = 0
    for d in D6:
        if (c[0] + d[0], c[1] + d[1], c[2] + d[2]) in S:
            continue
        if d == (0, 0, -1) and not bottom:
            continue
        n += 1
    return n


def count_exactly(S, k, bottom=True):
    return sum(1 for c in S if painted(S, c, bottom) == k)


def profile(heights):
    return {(x, z) for x, h in enumerate(heights) for z in range(h)}


def open_sides(P, sq):
    """Open sides of a side-view square (left, right, top, bottom with nothing glued there)."""
    x, z = sq
    return sum((x + dx, z + dz) not in P for dx, dz in [(1, 0), (-1, 0), (0, 1), (0, -1)])


def neighbors2d(P, sq):
    return 4 - open_sides(P, sq)


H, W = (1, 2, 3, 4), 3
S = solid(H, W)
P = profile(H)

# --- the answer (brute force over all 30 cubes) ---
ans = count_exactly(S, 2)
assert ans == 11 and CHOICES[CORRECT_INDEX] == 11, ans
assert len(S) == 30 and len(P) == 10 == 1 + 2 + 3 + 4  # "thirty cubes in all: three slices of ten"

# --- the side-view map of open sides (middle slice = map value; outer slice = map + 1) ---
OPEN = {sq: open_sides(P, sq) for sq in P}
assert OPEN == {(0, 0): 3,                     # lone first-column cube: left, top, bottom -> three
                (1, 0): 1, (2, 0): 1,          # next two bottom cubes: only the bottom -> one
                (3, 0): 2,                     # bottom of tall column: right and bottom -> two
                (1, 1): 2,                     # top of the two-tall column: left and top -> two
                (2, 1): 0,                     # boxed in -> zero
                (3, 1): 1,                     # tall column, row two: right only -> one
                (2, 2): 2,                     # top of the three-tall column: left and top -> two
                (3, 2): 1,                     # tall neighbour: right only -> one
                (3, 3): 3}                     # very top: left, top, right -> three
for (x, y, z) in S:  # middle keeps the map's count, outer slices add one (front or back face)
    assert painted(S, (x, y, z)) == OPEN[(x, z)] + (0 if y == 1 else 1)

middle = sum(1 for c in S if c[1] == 1 and painted(S, c) == 2)
front = sum(1 for c in S if c[1] == 0 and painted(S, c) == 2)
back = sum(1 for c in S if c[1] == 2 and painted(S, c) == 2)
assert (middle, front, back) == (3, 4, 4)
assert sum(v == 2 for v in OPEN.values()) == 3  # middle: three
assert sum(v == 1 for v in OPEN.values()) == 4  # outer: the cubes with one open side, four
ones = {sq for sq, v in OPEN.items() if v == 1}
assert ones == {(1, 0), (2, 0), (3, 1), (3, 2)}  # "the middle two of the bottom row, and the middle two of the tall column"
assert {(x, 0) for x in (1, 2)} | {(3, z) for z in (1, 2)} == ones
assert 3 + 4 + 4 == 11

# --- Solution 2: count the glue. six faces - two painted = four glued ---
assert 6 - 2 == 4
for c in S:
    glued = 6 - painted(S, c)
    depth = (c[1] - 1 >= 0) + (c[1] + 1 < W)
    assert glued == depth + neighbors2d(P, (c[0], c[2]))
NB = Counter(neighbors2d(P, sq) for sq in P)
assert NB[2] == 3 and NB[3] == 4  # two-neighbour squares: three; three-neighbour squares: four
assert 2 + 2 == 4 and 1 + 3 == 4  # middle: glued front+back + 2; outer: 1 + 3

# --- traps ---
assert middle == 3 == CHOICES[0]                     # 3: middle slice alone
assert front + back == 8 == CHOICES[1]               # 8: outer slices alone, four each
assert count_exactly(S, 2, bottom=False) == 9 == CHOICES[2]  # 9: what you'd get if the bottom stayed unpainted
top = (3, 1, 3)  # very top cube of the tall column, middle slice
assert painted(S, top) == 3                          # left, top, right: three, not two
assert ans + 1 == 12 == CHOICES[4]                   # 12: counting that top cube as a two

# --- variant: columns 1..5, three wide ---
HV = (1, 2, 3, 4, 5)
SV, PV = solid(HV, 3), profile(HV)
va = count_exactly(SV, 2)
assert va == 16, va
OV = {sq: open_sides(PV, sq) for sq in PV}
twos = {sq for sq, v in OV.items() if v == 2}
assert twos == {(1, 1), (2, 2), (3, 3), (4, 0)}  # tops of columns 2, 3, 4 (left + top) + bottom of tallest (right + bottom)
assert all(OV[(x, x)] == 2 for x in (1, 2, 3))
assert OV[(4, 0)] == 2 and len(twos) == 3 + 1 == 4
onesv = {sq for sq, v in OV.items() if v == 1}
assert onesv == {(1, 0), (2, 0), (3, 0), (4, 1), (4, 2), (4, 3)}  # "the middle three of the bottom row and of the tall column"
assert onesv == {(x, 0) for x in (1, 2, 3)} | {(4, z) for z in (1, 2, 3)}
assert len(onesv) == 3 + 3 == 6
assert 4 + 6 + 6 == 16
assert va not in (11,)  # different from the main answer

# full distributions (for reference)
print("main  ", sorted(Counter(painted(S, c) for c in S).items()))
print("variant", sorted(Counter(painted(SV, c) for c in SV).items()))

print("OK: answer 11 (D), variant 16")

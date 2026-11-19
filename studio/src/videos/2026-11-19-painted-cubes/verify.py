"""Verification for 2026-11-19-painted-cubes (AMC 8 Core Formula: painted cubes).

Run: python3 verify.py  (asserts everything the narration says).

Example sources (Vantee quiz bank, LLM-checked, re-solved here; never presented as real AMC problems):
  Ex1  amc_practice_amc8_counting_template:c1-754 (d2)  6x6x6, exactly two painted faces -> 48 (shown without choices)
  Ex2  amc_practice_amc8_mixed_template:c1-903    (d3)  150 one-face cubes -> no-paint cubes = 125 (choice B)
  Ex3  amc_practice_amc8_counting_template:c1-787 (d5)  5x5x5, rolled like a die, P(a visible face painted) = 89/125 (choice D)
Hook, check, proof, traps and tips are our own numbers.
"""
from fractions import Fraction as F
from itertools import product


def painted_faces(x, y, z, a, b, c, painted=("x0", "x1", "y0", "y1", "z0", "z1")):
    """Faces of unit cube (x,y,z) in an a*b*c box that lie on a painted outer face."""
    k = 0
    k += (x == 0 and "x0" in painted) + (x == a - 1 and "x1" in painted)
    k += (y == 0 and "y0" in painted) + (y == b - 1 and "y1" in painted)
    k += (z == 0 and "z0" in painted) + (z == c - 1 and "z1" in painted)
    return k


def counts(a, b=None, c=None, **kw):
    b = a if b is None else b
    c = a if c is None else c
    out = {0: 0, 1: 0, 2: 0, 3: 0}
    for x, y, z in product(range(a), range(b), range(c)):
        out[painted_faces(x, y, z, a, b, c, **kw)] += 1
    return out


def formula(n):
    m = n - 2
    return {3: 8, 2: 12 * m, 1: 6 * m * m, 0: m ** 3}


# The formula, n >= 2 (n = 1 breaks: one cube with 6 painted faces)
for n in range(2, 16):
    assert counts(n) == formula(n), n
    assert sum(formula(n).values()) == n ** 3
# n = 1: the single cube has 6 painted faces, but the formula says 8 corners -> hence "n is at least two"
assert painted_faces(0, 0, 0, 1, 1, 1) == 6 and formula(1)[3] == 8

# Hook: 10x10x10 -> 512 of 1000 have no paint, over half
c10 = counts(10)
assert c10[0] == 512 and 512 * 2 > 1000
assert 1000 - 512 == 488  # pro tip: at least one painted face = n^3 - (n-2)^3

# Check: n = 3 -> 8, 12, 6, 1, total 27
assert counts(3) == {3: 8, 2: 12, 1: 6, 0: 1} and 8 + 12 + 6 + 1 == 27

# Proof: n = 5 sliced into 5 horizontal layers (z = 4 top ... z = 0 bottom)
layer = {}
for z in range(5):
    row = {0: 0, 1: 0, 2: 0, 3: 0}
    for x, y in product(range(5), range(5)):
        row[painted_faces(x, y, z, 5, 5, 5)] += 1
    layer[z] = row
top = layer[4]
mid = layer[2]
assert top == layer[0] == {3: 4, 2: 12, 1: 9, 0: 0}
assert layer[1] == layer[2] == layer[3] == {3: 0, 2: 4, 1: 12, 0: 9}
assert 4 + 4 == 8
assert 12 + 12 + 3 * 4 == 36 == 12 * (5 - 2)
assert 9 + 9 + 3 * 12 == 54 == 6 * (5 - 2) ** 2
assert 3 * 9 == 27 == (5 - 2) ** 3
assert 8 + 36 + 54 + 27 == 125 == 5 ** 3
# a border row of a layer is 5 cells: 2 corners + 3 middles
assert 5 - 2 == 3
# General slice sum (any n): top+bottom and n-2 middle layers give the four formulas
for n in range(2, 12):
    m = n - 2
    assert 4 + 4 == 8
    assert 2 * 4 * m + m * 4 == 12 * m
    assert 2 * m * m + m * 4 * m == 6 * m * m
    assert m * m * m == m ** 3

# Ex1 (c1-754): 6x6x6, exactly two painted faces = 12 * 4 = 48
assert counts(6)[2] == 48 == 12 * (6 - 2)
# trap 1: whole edge 12 * 6 = 72 counts each corner three times (each corner is on 3 edges)
assert 12 * 6 == 72 == 48 + 8 * 3

# Ex2 (c1-903): exactly 150 one-face cubes -> no paint?
sols = [n for n in range(2, 40) if counts(n)[1] == 150]
assert sols == [7]
assert 150 // 6 == 25 and 5 * 5 == 25
assert counts(7)[0] == 125 == 5 ** 3
ex2_choices = [64, 125, 150, 216, 343]
assert ex2_choices.index(125) == 1  # bank correct_index 1 (B)
assert 7 ** 3 == 343            # every cube
assert 6 ** 3 == 216            # inside taken as n - 1 = 6 wide (one layer peeled, one side only)
# 64: taking the face middle as (n-1)^2 = 25 gives n = 6, whose inside is 4^3
assert (6 - 1) ** 2 == 25 and counts(6)[0] == 64

# Ex3 (c1-787): 5x5x5, pick a unit cube at random, roll it like a fair die; 5 faces visible (bottom hidden).
# Brute force over 125 cubes x 6 down-faces (750 equally likely outcomes).
shows = total = 0
for x, y, z in product(range(5), repeat=3):
    faces = []  # which of the 6 faces of this unit cube are painted
    faces.append(x == 0); faces.append(x == 4)
    faces.append(y == 0); faces.append(y == 4)
    faces.append(z == 0); faces.append(z == 4)
    for down in range(6):
        total += 1
        if any(p for i, p in enumerate(faces) if i != down):
            shows += 1
assert total == 750 and shows == 534 and F(shows, total) == F(89, 125)
c5 = counts(5)
assert c5 == {3: 8, 2: 36, 1: 54, 0: 27}
p_none = F(27, 125) + F(54, 125) * F(1, 6)
assert F(54, 125) * F(1, 6) == F(9, 125)
assert p_none == F(36, 125) and 1 - p_none == F(89, 125)
ex3_choices = [F(27, 125), F(36, 125), F(44, 125), F(89, 125), F(98, 125)]
assert ex3_choices.index(F(89, 125)) == 3  # bank correct_index 3 (D)
assert 8 + 36 == 44          # only corners and edges counted as showing paint
assert 8 + 36 + 54 == 98     # every painted cube, even when its paint lands down
assert 125 - 27 == 98

# Traps
assert counts(5)[0] == 27 and 4 ** 3 == 64          # trap 2: n - 1 gives 64, not 27
c3 = counts(3)
assert 6 * 3 * 3 == 54 and 27 - c3[0] == 26          # trap 3: 54 painted squares, but only 26 painted cubes
# trap 4: bottom not painted (5x5x5 on a table): bottom corners have only two painted faces
tbl = {}
for x, y, z in product(range(5), repeat=3):
    k = painted_faces(x, y, z, 5, 5, 5, painted=("x0", "x1", "y0", "y1", "z1"))
    if (x in (0, 4)) and (y in (0, 4)) and (z in (0, 4)):
        tbl.setdefault(z, []).append(k)
assert tbl[4] == [3, 3, 3, 3] and tbl[0] == [2, 2, 2, 2]

# Pro tip: boxes. 3x4x5 box: inside (3-2)(4-2)(5-2) = 1*2*3 = 6
assert counts(3, 4, 5)[0] == 6 == 1 * 2 * 3
for a, b, c in product(range(2, 8), repeat=3):
    cc = counts(a, b, c)
    assert cc[0] == (a - 2) * (b - 2) * (c - 2)
    assert cc[2] == 4 * ((a - 2) + (b - 2) + (c - 2))
    assert cc[1] == 2 * ((a - 2) * (b - 2) + (b - 2) * (c - 2) + (a - 2) * (c - 2))
    assert cc[3] == 8

print("all checks pass")

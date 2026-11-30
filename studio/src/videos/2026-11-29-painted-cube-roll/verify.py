"""Verify amc_practice_amc8_counting_template:c1-787 (painted 5x5x5 cube, roll one unit cube).
Brute force: every unit cube, every one of its 6 faces landing down (fair die), visible = other 5 faces."""
from fractions import Fraction as F
from itertools import product


def painted_faces(n, x, y, z):
    """The set of painted faces of unit cube (x,y,z) in an n-cube: '-x','+x',..."""
    s = set()
    for axis, v in zip("xyz", (x, y, z)):
        if v == 0: s.add("-" + axis)
        if v == n - 1: s.add("+" + axis)
    return s


FACES = ["-x", "+x", "-y", "+y", "-z", "+z"]


def solve(n):
    see = no = 0
    types = {0: 0, 1: 0, 2: 0, 3: 0}
    for x, y, z in product(range(n), repeat=3):
        p = painted_faces(n, x, y, z)
        types[len(p)] += 1
        for down in FACES:  # each face down with chance 1/6
            visible = set(FACES) - {down}
            if visible & p: see += 1
            else: no += 1
    total = n ** 3 * 6
    return F(see, total), F(no, total), types


# ---- main question
p_see, p_no, t = solve(5)
assert t == {3: 8, 2: 36, 1: 54, 0: 27}, t
assert 12 * 3 == 36 and 6 * 9 == 54 and 3 ** 3 == 27 and 8 + 36 + 54 + 27 == 125
assert F(54, 6) == 9 and 27 + 9 == 36
assert p_no == F(36, 125)
assert p_see == F(89, 125) and 125 - 36 == 89
choices = [F(27, 125), F(36, 125), F(44, 125), F(89, 125), F(98, 125)]
correct_index = 3
assert choices[correct_index] == p_see
assert sum(c == p_see for c in choices) == 1

# Solution 2: direct count
assert 8 + 36 == 44 and F(5, 6) * 54 == 45 and 44 + 45 == 89

# a cube with >= 2 painted faces never hides them all (only 1 face down)
for x, y, z in product(range(5), repeat=3):
    p = painted_faces(5, x, y, z)
    if len(p) >= 2:
        assert all(p - {d} for d in FACES)

# ---- traps (as spoken)
assert 125 - 27 == 98 and choices[4] == F(98, 125)     # every cube with any paint
assert choices[1] == p_no                               # the no-paint chance (forgot 1 - ...)
assert choices[0] == F(t[0], 125)                       # bare cubes only; misses the 9
assert 36 - 27 == 9
assert choices[2] == F(t[3] + t[2], 125) == F(8 + 36, 125)  # "sure things" only: corners + edges
assert F(54 * 5, 6) == 45 and 44 + 45 == 89             # the one-face cubes' 45 belongs in the count

# ---- variant: 4x4x4
v_see, v_no, vt = solve(4)
assert vt == {3: 8, 2: 24, 1: 24, 0: 8}, vt
assert 2 ** 3 == 8 and 6 * 4 == 24 and F(24, 6) == 4 and 8 + 4 == 12
assert v_no == F(12, 64) == F(3, 16)
assert v_see == F(13, 16)
assert 8 + 24 + 24 + 8 == 64

# ---- intro/sign-off check: no choice value is a "ruler" (no lengths drawn); nothing to check off-scale.
print("main: see paint", p_see, "| no paint", p_no, "| types", t)
print("variant 4x4x4: see paint", v_see, "| no paint", v_no, "| types", vt)
print("OK")

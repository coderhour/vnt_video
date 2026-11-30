"""Verify 2026-11-19-angles-five-times (amc_practice_amc8_geometry_template:c1-090).

A triangle has three different whole-number angles; largest = 5 x smallest. How many angle sets?
Choices: A 7, B 8, C 9, D 10, E 17. correct_index = 2 (C = 9).
"""
CHOICES = [7, 8, 9, 10, 17]
CORRECT_INDEX = 2


def sets(k):
    """All (small, middle, big) whole-number angle sets, all different, sum 180, big = k * small."""
    out = []
    for a in range(1, 180):
        for b in range(1, 180):
            c = 180 - a - b
            if c <= 0:
                continue
            s, m, l = sorted((a, b, c))
            if len({a, b, c}) == 3 and l == k * s and (a, b, c) == (s, m, l):
                out.append((s, m, l))
    return out


main = sets(5)
assert len(main) == 9 and CHOICES[CORRECT_INDEX] == 9, main
xs = [s for s, _, _ in main]
assert xs == list(range(17, 26)), xs
print("answer:", len(main), "sets:", main)

# Hook: biggest 5x smallest, yet every angle under ninety.
assert (17, 78, 85) in main and max((17, 78, 85)) < 90

# Solution 1: middle = 180 - 6x, biggest = 5x.
def mid(x): return 180 - 6 * x
for x, m, l in main:
    assert m == mid(x) and l == 5 * x
assert (mid(20), 5 * 20) == (60, 100) and 20 < 60 < 100          # x = 20 works
assert (6 * 10, mid(10), 5 * 10) == (60, 120, 50) and 120 > 50    # x = 10 fails: middle beats biggest
assert mid(21) - mid(20) == -6 and 5 * 21 - 5 * 20 == 5           # middle drops 6, biggest grows 5
assert (6 * 25, mid(25)) == (150, 30) and 30 > 25                  # 25 works
assert (6 * 26, mid(26)) == (156, 24) and 24 < 26                  # 26 fails
assert (6 * 17, mid(17), 5 * 17) == (102, 78, 85) and 78 < 85      # 17 works
assert (6 * 16, mid(16), 5 * 16) == (96, 84, 80) and 84 > 80       # 16 fails
assert 25 - 17 + 1 == 9

# Solution 2: sandwich. x < middle < 5x  =>  7x < 180 < 11x.
assert 7 * 25 == 175 < 180 < 182 == 7 * 26
assert 11 * 16 == 176 < 180 < 187 == 11 * 17
assert [x for x in range(1, 180) if 7 * x < 180 < 11 * x] == xs
# No ties possible: middle = x needs 7x = 180, middle = 5x needs 11x = 180.
assert 180 % 7 and 180 % 11

# Traps, as spoken.
assert min(xs) == 17 == CHOICES[4]                                 # E: smallest angle, not the count
assert 25 - 17 == 8 == CHOICES[1]                                  # B: forgot the plus one
assert len(range(18, 25)) == 7 == CHOICES[0]                       # A: left out both ends 17 and 25
assert len(range(16, 26)) == 10 == CHOICES[3]                      # D: let x go down to 16
assert 16 not in xs

# Variant: largest = 3 x smallest. middle = 180 - 4x, total between 5x and 7x.
var = sets(3)
vx = [s for s, _, _ in var]
assert vx == list(range(26, 36)) and len(var) == 10, var
assert 7 * 25 == 175 < 180 and 7 * 26 == 182
assert 5 * 36 == 180 and (36, 180 - 4 * 36, 108) == (36, 36, 108)  # tie at 36: not different
assert 35 - 26 + 1 == 10
assert (180 - 4 * 35, 3 * 35) == (40, 105) and 35 < 40 < 105
assert (180 - 4 * 26, 3 * 26) == (76, 78) and 26 < 76 < 78
print("variant (3x):", len(var), "sets from x =", vx[0], "to", vx[-1])

# Off-scale: no labelled length or angle value is drawn before the pause (figure only shows x, middle, 5x).
print("all checks pass")

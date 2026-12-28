"""Verify amc_practice_amc8_geometry_template:c1-136 (whole angles in steps of 4, convex) and every spoken number. Run: python3 verify.py"""
import json, math, os
from fractions import Fraction as F

CHOICES = [9, 10, 12, 13, 14]
CORRECT_INDEX = 2
TEXT = " ".join(l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"])


def fits(n, step):
    """Brute force: every whole smallest angle; angle sum right and all angles strictly between 0 and 180."""
    return [a for a in range(1, 180) if a + step * (n - 1) < 180 and sum(a + step * k for k in range(n)) == (n - 2) * 180]


def extras(n, step):
    e = [step * k for k in range(n)]
    left = 360 - sum(e)
    return e[-1], F(e[-1], 2), sum(e), left, F(left, n)   # last extra, average, sum, left over, share = smallest turn


ok4 = [n for n in range(3, 200) if fits(n, 4)]
assert max(ok4) == 12 == CHOICES[CORRECT_INDEX]
assert "The choices are nine, ten, twelve, thirteen, and fourteen." in TEXT

# solution 1
assert extras(14, 4) == (52, 26, 364, -4, F(-4, 14)) and 13 * 4 == 52
assert all(extras(n, 4)[2] > 360 for n in range(14, 200))
assert extras(13, 4) == (48, 24, 312, 48, F(48, 13)) and F(48, 13).denominator != 1 and F(48, 13) > 0
assert extras(12, 4) == (44, 22, 264, 96, 8)
turns = [8 + 4 * k for k in range(12)]
angles = [180 - t for t in turns]
assert sum(turns) == 360 and max(turns) == 52 and (min(angles), max(angles)) == (128, 172) and fits(12, 4) == [128]

# solution 2
assert 12 * 180 == 2160 and 154 < F(2160, 14) < 155 and F(2160, 14) + 26 > 180
assert 11 * 180 == 1980 and F(1980, 13).denominator != 1 and 13 % 2 == 1      # odd count: the middle angle is the average
assert 10 * 180 == 1800 and 1800 // 12 == 150 and (150 - 22, 150 + 22) == (128, 172) and 11 * 4 == 44 == 2 * 22

# traps
assert 180 - F(48, 13) < 180 and not fits(13, 4)         # D: convex but not whole
assert extras(14, 4)[2] - 360 == 4                       # E
assert extras(9, 4)[4] == 24 and extras(10, 4)[4] == 18 and fits(9, 4) and fits(10, 4)
assert extras(11, 4)[3] == 140 and F(140, 11).denominator != 1 and not fits(11, 4)
climb = 9
while fits(climb + 1, 4):
    climb += 1
assert climb == 10                                       # climbing from nine stops at ten

assert extras(11, 4)[1] == 20 and extras(11, 4)[2] == 220 # the 11 x 20 row on the trap card
assert sum(24 + 4 * k for k in range(9)) == 360 == sum(18 + 4 * k for k in range(10))  # the turn lists of A and B
assert sum([80, 72, 64, 56, 48, 40]) == 360              # turns of the n-sided concept figure (A2_TURN)

# variant: steps of 6
assert max(n for n in range(3, 200) if fits(n, 6)) == 10
assert extras(12, 6)[:3] == (66, 33, 396) and extras(11, 6)[:4] == (60, 30, 330, 30) and F(30, 11).denominator != 1
assert all(extras(n, 6)[2] > 360 for n in range(12, 200))
assert extras(10, 6)[0] == 54 and extras(10, 6)[2:] == (270, 90, 9)

# the answer figure in brief.md: a closed convex 12-gon with these angles (rounded pixels: within half a degree)
V = [(1266, 699), (1389, 699), (1504, 682), (1603, 646), (1681, 590), (1733, 513), (1750, 415), (1712, 298), (1589, 194), (1383, 180), (1191, 320), (1150, 550)]
want = [128] + [172 - 4 * k for k in range(11)]
for i, w in enumerate(want):
    a, b, c = V[i - 1], V[i], V[(i + 1) % 12]
    u, v = (a[0] - b[0], a[1] - b[1]), (c[0] - b[0], c[1] - b[1])
    assert abs(math.degrees(math.acos((u[0] * v[0] + u[1] * v[1]) / math.hypot(*u) / math.hypot(*v))) - w) < 0.6
cross = [(V[i][0] - V[i - 1][0]) * (V[(i + 1) % 12][1] - V[i][1]) - (V[i][1] - V[i - 1][1]) * (V[(i + 1) % 12][0] - V[i][0]) for i in range(12)]
assert all(c < 0 for c in cross)                         # one turning direction: convex
print("answer", max(ok4), "variant 10 - all checks passed")

"""Verify amc_practice_amc8_geometry_template:c1-180 (coin rolling around two touching equal coins)."""
import math
from fractions import Fraction as F

CHOICES = [480, 720, 840, 960, 1440]
CORRECT_INDEX = 3


def simulate(centers, per_deg=100):
    """Walk the rolling center (distance 2 from the coin it touches, radius 1) wherever it overlaps no fixed coin.
    Returns {coin: sweep}, path length, turn from the no-slip rule (center speed = turn rate x radius)."""
    sweeps, path = [], 0.0
    da = math.radians(1 / per_deg)
    for c in centers:
        k_ok = 0
        for k in range(360 * per_deg):
            a = (k + 0.5) * da
            p = (c[0] + 2 * math.cos(a), c[1] + 2 * math.sin(a))
            if all(math.dist(p, o) >= 2 - 1e-12 for o in centers if o != c):
                k_ok += 1
        sweeps.append(k_ok / per_deg)
        path += k_ok * 2 * da
    return sweeps, path, math.degrees(path / 1)


near = lambda a, b: abs(a - b) < 0.05
# warm-up: one coin
s, path, turn = simulate([(0, 0)])
assert near(s[0], 360) and near(turn, 720) and near(path, 4 * math.pi) and 4 / 2 == 2
assert 2 * 180 == 360                                    # halfway: one full turn, arrow up again

# the question
L, Rt = (-1, 0), (1, 0)
s, path, turn = simulate([L, Rt])
assert near(s[0], 240) and near(s[1], 240) and near(turn, 960)
assert CHOICES[CORRECT_INDEX] == 960 == 2 * (240 + 240)
for sw in [(0, math.sqrt(3)), (0, -math.sqrt(3))]:       # switches: equilateral triangle, side 2
    assert near(math.dist(sw, L), 2) and near(math.dist(sw, Rt), 2) and math.dist(L, Rt) == 2
assert near(math.degrees(math.atan2(math.sqrt(3), 1)), 60) and 360 - 120 == 240 and 240 + 240 == 480

# rolling and carrying apart: contact arc on the fixed coins / radius, and the sweep itself; no-slip total is the sum
rolling, carrying = math.degrees(sum(math.radians(x) * 1 for x in s) / 1), sum(s)
assert near(rolling, 480) and near(carrying, 480) and near(rolling + carrying, turn)
assert near(720 - 2 * s[0], 240)                          # the two loops overlap the blocked 120 of each

# solution 2 (multiples of pi)
assert F(480, 360) == F(4, 3) and F(4, 3) * 4 == F(16, 3) and near(path, 16 * math.pi / 3)
assert F(16, 3) / 2 == F(8, 3) == 2 + F(2, 3) and F(8, 3) * 360 == 960

# traps, as spoken
assert CHOICES[0] == 240 + 240                           # A: sweep, not doubled (bank note)
assert CHOICES[1] == 2 * 360                             # B: pair as one coin, two turns
assert CHOICES[2] == 480 + 360                           # C: rolling 480 + one trip of 360 (true carrying: 480)
assert CHOICES[4] == 720 + 720                           # E: two full loops

# variant: three coins in a triangle
s, path, turn = simulate([(-1, 0), (1, 0), (0, math.sqrt(3))])
assert all(near(x, 180) for x in s) and near(turn, 1080)
assert 360 - 3 * 60 == 180 and 3 * 180 == 540 and 2 * 540 == 1080 and 1080 not in CHOICES
print("answer 960, choice D | variant 1080 | all checks pass")

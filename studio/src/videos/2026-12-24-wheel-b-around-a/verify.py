"""Verify amc_practice_amc8_geometry_template:c1-721 (wheel B, radius 6, once around wheel A, radius 4)."""
import cmath
import math
from fractions import Fraction as F

CHOICES = [240, 360, 540, 600, 900]
CORRECT_INDEX = 3


def simulate(a, b, n=20000):
    """Roll by no-slip steps: the rolling wheel's material point at the contact has zero velocity. Returns degrees turned.
    At angle t the center is (a+b)e^{it}; velocity of the contact point = center velocity + i w (contact - center) = 0."""
    turn = 0.0
    dt = 2 * math.pi / n
    for k in range(n):
        u = cmath.exp(1j * (k + 0.5) * dt)
        center_v = (a + b) * 1j * u
        w = -center_v / (1j * (-b * u))
        assert abs(w.imag) < 1e-9
        turn += w.real * dt
    return math.degrees(turn)


near = lambda x, y: abs(x - y) < 1e-6
assert near(simulate(1, 1), 720) and F(2 * 2, 2) == 2     # warm-up coins: path 4 pi, circumference 2 pi, two turns
assert near(simulate(4, 6), 600) and CHOICES[CORRECT_INDEX] == 600

# solution 1: rolling + carrying
assert 2 * 4 == 8 and 2 * 6 == 12 and F(8, 12) == F(2, 3) and F(2, 3) * 360 == 240 and 240 + 360 == 600
assert near(simulate(4, 6) - 360, 240) and near(simulate(1, 1) - 360, 360)   # no-slip total minus the carried turn = rolling part
# solution 2: center path / circumference (multiples of pi)
assert 4 + 6 == 10 and 2 * 10 == 20 and F(20, 12) == F(5, 3) and F(5, 3) * 360 == 600

# traps, as spoken
assert CHOICES[0] == F(4, 6) * 360                       # A: only the rolling (bank note)
assert CHOICES[1] == 360                                 # B: only the trip (bank note)
assert F(6, 4) == F(3, 2) and CHOICES[2] == F(6, 4) * 360     # C: flipped ratio, no trip
assert CHOICES[4] == 540 + 360 == F(6, 4) * 360 + 360    # E: flipped ratio plus trip (bank note)

# variant: still radius 5, rolling radius 2
assert near(simulate(5, 2), 1260) and F(10, 4) == F(5, 2) and F(5, 2) + 1 == F(7, 2) and F(7, 2) * 360 == 1260
assert 5 + 2 == 7 and 2 * 7 == 14 and F(14, 4) == F(7, 2) and 1260 not in CHOICES

# pre-pause drawing is off-scale: A 90 px, B 190 px, so measuring it lands nearest 540, not 600
measured = 360 * (1 + 90 / 190)
assert min(CHOICES, key=lambda x: abs(x - measured)) == 540
print("answer 600, choice D | variant 1260 | all checks pass")

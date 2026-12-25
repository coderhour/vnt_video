"""Verify 2026-12-24-square-under-semicircle (amc_practice_amc8_mixed_template:c1-009).
Square in a semicircle of radius 5, one side on the diameter: area 20 = choice B (index 1). Variant radius 15: 180."""
import math

CHOICES = [16, 20, 25, 40, 50]
CORRECT_INDEX = 1
near = lambda a, b: abs(a - b) < 1e-9

def side(r):
    """Bisection, no formula: the side x whose top corner (x/2, x) is exactly r from O."""
    lo, hi = 0.0, r
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if math.hypot(m / 2, m) < r else (lo, m)
    return lo

x = side(5); h = x / 2
assert near(x * x, 20) and CHOICES[CORRECT_INDEX] == 20
# the square must be centred: both top corners at height x on the arc means +-sqrt(25 - x^2), a width of 2 sqrt(25 - x^2) = x
assert near(2 * math.sqrt(25 - x * x), x)
# solution 1
assert near(h * h + (2 * h) ** 2, 25) and near(5 * h * h, 25) and near(h * h, 5) and near(4 * h * h, 4 * 5)
# solution 2
assert all(near(math.hypot(a * x / 2, b * x), 5) for a in (-1, 1) for b in (-1, 1))
assert near(math.dist((-x / 2, -x), (x / 2, x)), 10) and near(x * x + (2 * x) ** 2, 100) and near(5 * x * x, 100)
# traps
assert 5 * 5 == 25 and math.hypot(2.5, 5) > 5                         # C
assert 3 ** 2 + 4 ** 2 == 5 ** 2 and 4 * 4 == 16 and 2 * 3 == 6 != 4  # A
assert near(x * 2 * x, 40)                                            # D: the mirror rectangle
assert 2 * (10 * 5 / 2) == 50 and near((10 / math.sqrt(2)) ** 2, 50)  # E: square with diagonal 10
# variant
x3 = side(15); h3 = x3 / 2
assert 15 ** 2 == 225 and near(h3 * h3, 45) and 225 / 5 == 45 and near(x3 * x3, 180) and 4 * 45 == 180 == 20 * 9
# brief: the pre-pause figure is a flattened arc (450 wide each side, 414 tall), the "5" drawn along the diameter
a, b = 450, 414
s = 1 / math.sqrt(1 / (4 * a * a) + 1 / (b * b))
assert abs(s - 376.1) < .1 and near((s / 2 / a) ** 2 + (s / b) ** 2, 1)
measured = (s * 5 / a) ** 2
assert min(CHOICES, key=lambda c: abs(c - measured)) == 16, measured
assert abs(measured * 9 - 180) > 20                                   # variant relabelled 15: a ruler gives about 157
print("all checks pass: 20 (B); variant 180")

"""c2-090: right angles from noon up to midnight."""
from fractions import Fraction as F

def small(t):
    """exact smaller angle, t = minutes after 12:00 (may be a Fraction)"""
    g = (F(6) * t - F(t) / 2) % 360
    return min(g, 360 - g)
# speeds
MIN, HOUR = F(360, 60), F(360, 12 * 60)
GAIN = MIN - HOUR
assert (MIN, HOUR, GAIN) == (6, F(1, 2), F(11, 2)) and F(360, 12) == 30

choices, ci = [11, 12, 22, 24, 44], 2
def rights(a, b):
    """times in [a, b) with a right angle: gain = 90 mod 180"""
    return [t for t in (F(90 + 180 * k) / GAIN for k in range(-1, 400)) if a <= t < b]
R = rights(0, 720)
assert all(small(t) == 90 for t in R) and len(R) == choices[ci]
# independent count: small() - 90 changes sign or hits zero on a grid no right angle is skipped by (1/11 minute steps contain every solution)
assert [F(k, 11) for k in range(720 * 11) if small(F(k, 11)) == 90] == R
laps = 12 - 1
assert GAIN * 720 == laps * 360 and small(0) == 0 == small(720)
for k in range(laps):
    a, b = F(360 * k) / GAIN, F(360 * (k + 1)) / GAIN
    assert [GAIN * (t - a) for t in rights(a, b)] == [90, 270]
# solution 2: hour by hour, counting both ends of each hour
byhour = [[t - 60 * h for t in R if 60 * h <= t <= 60 * h + 60] for h in range(12)]
assert all(len(x) == 2 for x in byhour) and sum(map(len, byhour)) == 24
assert [int(x) for x in byhour[0]] == [16, 49] and int(byhour[2][0]) == 27 and byhour[2][1] == 60 and byhour[3][0] == 0
assert [t for t in R if t % 60 == 0] == [180, 540] == [60 * h for h in range(12) if small(60 * h) == 90]  # shared: only 3:00 and 9:00
# traps
assert laps == choices[0] and 12 == choices[1] and 12 * 2 == choices[3] and len(rights(0, 1440)) == choices[4]
# variant: noon up to 8:00
assert len(rights(0, 480)) == 15 and small(480) != 90
assert 360 - 30 == 330 and 8 * 330 == 2640 and 7 * 360 == 2520 and 7 * 2 == 14 and 2640 - 2520 == 120 and 90 < 120 < 270
print("all checks passed")

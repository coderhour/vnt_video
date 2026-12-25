"""c1-669: from 12:00, first time the smaller angle is 132 degrees."""
from fractions import Fraction as F

def small(t):
    """exact smaller angle, t = minutes after 12:00 (may be a Fraction)"""
    g = (F(6) * t - F(t) / 2) % 360
    return min(g, 360 - g)
# speeds
MIN, HOUR = F(360, 60), F(360, 12 * 60)
GAIN = MIN - HOUR
assert (MIN, HOUR, GAIN) == (6, F(1, 2), F(11, 2)) and F(360, 12) == 30

choices, ci = [22, 24, 26, 38, 41], 1
# every solution in the first 60 minutes: gain = 132 or 360 - 132
sol = sorted([F(132) / GAIN, F(360 - 132) / GAIN])
assert sol[0] == choices[ci] and small(sol[0]) == 132 == small(sol[1]) and all(small(F(k, 10)) < 132 for k in range(240))
assert 2 * 132 == 264 == 11 * 24 and 24 * 6 == 144 and F(24, 2) == 12 and 144 - 12 == 132 and 132 < 180
assert 2 * GAIN == 11 and 11 * 12 == 132 and 12 * 2 == 24
# traps
assert F(132) / MIN == 22 and HOUR * 22 == 11 and small(22) == 121
assert F(132, 5) == 26 + F(2, 5) and small(26) == 143
assert 360 - 132 == 228 and F(228) / MIN == 38 and int(sol[1]) == 41 and round(sol[1]) == 41 and sol[1] > 180 / GAIN
# variant: from 6:00 to 114 degrees
assert small(360) == 180 and small(372) == 114 and all(small(360 + F(k, 10)) > 114 for k in range(120))
assert 180 - 114 == 66 == 6 * 11 and 6 * 2 == 12
print("all checks passed")

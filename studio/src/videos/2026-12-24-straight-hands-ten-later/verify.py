"""c1-157: hands opposite between 3:00 and 4:00; the angle 10 minutes later."""
from fractions import Fraction as F

def small(t):
    """exact smaller angle, t = minutes after 12:00 (may be a Fraction)"""
    g = (F(6) * t - F(t) / 2) % 360
    return min(g, 360 - g)
# speeds
MIN, HOUR = F(360, 60), F(360, 12 * 60)
GAIN = MIN - HOUR
assert (MIN, HOUR, GAIN) == (6, F(1, 2), F(11, 2)) and F(360, 12) == 30

choices, ci = [55, 115, 120, 125, 235], 3
def opposite(h):
    ts = [t for t in (F(180 + 360 * k) / GAIN for k in range(12)) if 60 * h < t < 60 * h + 60]
    assert len(ts) == 1 and small(ts[0]) == 180
    return ts[0]
t = opposite(3)
assert small(t + 10) == choices[ci] and t - 180 == 49 + F(1, 11)
assert MIN * 10 == 60 and 180 - 60 == 120 and HOUR * 10 == 5 and 120 + 5 == 125 < 180
assert GAIN * 10 == 55 and 180 + 55 == 235 > 180 and 360 - 235 == 125
# the exact time is never needed: every opposite moment gives the same angle
assert {small(F(180 + 360 * k) / GAIN + 10) for k in range(11)} == {125}
# traps
assert GAIN * 10 == choices[0] and (MIN + HOUR) * 10 == 65 and 180 - 65 == choices[1]
assert 180 - MIN * 10 == choices[2] and 180 + GAIN * 10 == choices[4]
# variant: between 9:00 and 10:00, 20 minutes later
u = opposite(9)
assert small(u + 20) == 70 and MIN * 20 == 120 and HOUR * 20 == 10 and 180 - 120 == 60 and 60 + 10 == 70 and GAIN * 20 == 110 and 180 - 110 == 70
assert 180 not in choices
print("all checks passed")

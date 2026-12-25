"""c1-153: whole-degree clock angles, 1:00 to 1:59."""
from fractions import Fraction as F

def small(t):
    """exact smaller angle, t = minutes after 12:00 (may be a Fraction)"""
    g = (F(6) * t - F(t) / 2) % 360
    return min(g, 360 - g)
# speeds
MIN, HOUR = F(360, 60), F(360, 12 * 60)
GAIN = MIN - HOUR
assert (MIN, HOUR, GAIN) == (6, F(1, 2), F(11, 2)) and F(360, 12) == 30

choices, ci = [15, 20, 29, 30, 60], 3
A = {m: small(60 + m) for m in range(60)}
hits = [m for m in A if A[m].denominator == 1]
assert hits == list(range(0, 60, 2)) and len(hits) == choices[ci] == 60 // 2
# solution 1: each hand on its own
for m in range(60):
    hour = 30 + HOUR * m
    assert (MIN * m).denominator == 1 and hour.denominator == (1 if m % 2 == 0 else 2)
    g = abs(30 - GAIN * m)                       # solution 2 formula, minus sign dropped
    assert A[m] == (360 - g if g > 180 else g)
assert HOUR * 2 == 1 and GAIN * 2 == 11 and GAIN * 3 == F(33, 2)
# traps
assert len([m for m in range(60) if m % 4 == 0]) == choices[0] and A[2] == 19 and 2 % 4
assert len([m for m in range(60) if m % 3 == 0]) == choices[1] and A[3] == F(27, 2)
assert len([m for m in range(2, 59, 2)]) == choices[2] and A[0] == 30
assert len(A) == choices[4]
# variant: 3:00 to 4:15, both included
last = (4 * 60 + 15) - 3 * 60
v = [t for t in range(last + 1) if small(180 + t).denominator == 1]
assert last == 75 and v == list(range(0, 76, 2)) and len(v) == 38 and len(range(2, 75, 2)) == 37 == 74 // 2 and v[-1] == 74
# pre-pause clock is 1:20
assert small(80) == 80 and 80 not in choices
print("all checks passed")

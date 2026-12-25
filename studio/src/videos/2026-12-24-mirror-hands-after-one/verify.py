"""Verify amc_practice_amc8_geometry_template:c1-173 (mirror-image clock hands between 1:00 and 2:00) and every number the narration states."""
from fractions import Fraction as F
from math import floor

mix = lambda w, n, d: w + F(n, d)
choices = [mix(46, 2, 13), mix(49, 1, 11), mix(50, 10, 13), mix(54, 6, 11), mix(55, 5, 13)]
correct_index = 2


def hour(t, h=1):  # clockwise angle from 12, t minutes after h:00
    return (30 * h + F(1, 2) * t) % 360


def minute(t):
    return (6 * t) % 360


def mirror_times(h):
    """t in [0, 60) with minute = -hour (mod 360). Grid search on 1/1000 minute brackets every root, then solve exactly."""
    s = [(F(k, 1000), floor((30 * h + F(13, 2) * F(k, 1000)) / 360)) for k in range(60001)]  # sum of angles passes a full turn
    brackets = [(a[0], b[0]) for a, b in zip(s, s[1:]) if a[1] != b[1]]
    exact = [(360 * k - 30 * h) / F(13, 2) for k in range(-2, 5)]
    exact = [t for t in exact if 0 <= t < 60 and (minute(t) + hour(t, h)) % 360 == 0]
    assert len(brackets) == len(exact) and all(a <= t <= b for (a, b), t in zip(brackets, exact))
    return exact


assert mirror_times(1) == [F(660, 13)] == [choices[correct_index]]
t = F(660, 13)
# Solution 1
assert F(360, 60) == 6 and F(30, 60) == F(1, 2) and hour(0) == 30
assert 0 < hour(t) < 180 < minute(t) < 360 and 360 - minute(t) == hour(t)
assert 6 * t + 30 + t / 2 == 360 and F(13, 2) * t == 330 and 330 * 2 == 660
assert 13 * 50 == 650 and 660 - 650 == 10
assert round(float(hour(t))) == 55
assert F(6) + F(1, 2) == F(13, 2)  # 6t and t/2 make 13t/2
# Solution 2: 60 marks, 6 degrees each
assert F(5, 60) == F(1, 12) and hour(0) / 6 == 5
assert 10 + 50 == 15 + 45 == 60
assert t + 5 + t / 12 == 60 and F(13, 12) * t == 55 and 55 * 12 == 660 == 13 * t
# Traps
A, B, C, D, E = choices
assert 6 * E + E / 2 == 360                                   # E: no head start (bank note)
assert 6 * A + 60 + A / 2 == 360 and hour(0, 2) == 60         # A: hour hand started at the 2
assert (hour(D) - minute(D)) % 360 == 90                      # D: right angle after 1:00, minute hand 90 behind
assert (hour(B, 0) - minute(B)) % 360 == 90                   # B: right angle between 12:00 and 1:00
for w in (A, B, D, E):
    assert (minute(w) + hour(w)) % 360 != 0
# Variant: between 7:00 and 8:00
assert mirror_times(7) == [mix(23, 1, 13)] == [F(300, 13)]
v = F(300, 13)
assert hour(0, 7) == 210 and 180 < hour(v, 7) < 360 and 0 < minute(v) < 180
assert 6 * v + 210 + v / 2 == 360 and F(13, 2) * v == 150 and 150 * 2 == 300
assert 13 * 23 == 299 and 300 - 299 == 1
assert hour(0, 7) / 6 == 35 and v + 35 + v / 12 == 60
# generic picture in sol1-mirror:0-1 (hour 50, minute 235) is not a mirror pair
assert 50 + 235 != 360
print('answer', float(hour(t)), float(minute(t)), 'variant', float(hour(v, 7)), float(minute(v)), 'D', float(hour(D)), float(minute(D)), 'B', float(hour(B, 0)), float(minute(B)))
print('all checks pass: 50 10/13 (index 2), variant 23 1/13')

"""Verify c1-594 (mirror-image clock hands between 2:00 and 3:00) and every number the narration states."""
from fractions import Fraction as F

choices = [F(120, 11), F(540, 13), F(600, 13), F(600, 11), F(720, 13)]
correct_index = 2


def hour(t, h=2):  # clockwise angle from 12, t minutes after h:00
    return (30 * h + F(1, 2) * t) % 360


def minute(t):
    return (6 * t) % 360


def dist12(a):  # short-way angle to the 12
    return min(a, 360 - a)


def side(a):  # +1 right of 12, -1 left
    return 1 if 0 < a < 180 else (-1 if a > 180 else 0)


def mirror_times(h):
    """Brute force on a fine grid, then solve exactly: t with equal distance, opposite sides."""
    hits = []
    N = 60 * 1000
    prev = None
    for k in range(N + 1):
        t = F(k, 1000)
        d = dist12(minute(t)) - dist12(hour(t, h))
        if prev is not None and (prev[1] == 0 or (prev[1] < 0) != (d < 0)):
            hits.append(prev[0])
        prev = (t, d)
    # exact candidates from the two linear cases
    exact = []
    for t in [(360 - 30 * h) / F(13, 2), (30 * h) / F(11, 2)]:
        if 0 <= t < 60:
            m, hh = minute(t), hour(t, h)
            if dist12(m) == dist12(hh) and side(m) == -side(hh):
                exact.append(t)
    return hits, exact


hits, exact = mirror_times(2)
assert exact == [F(600, 13)], exact
assert choices[correct_index] == F(600, 13)
# every grid sign change is either the mirror time or the overlap (same side) time
print("grid sign changes (min):", [float(x) for x in hits])

t = F(600, 13)
# Solution 1 numbers
assert F(360, 60) == 6 and F(30, 60) == F(1, 2)
assert hour(0) == 60
assert 6 * t + 60 + t / 2 == 360
assert F(13, 2) * t == 300 and 360 - 60 == 300
assert t * 2 / 13 * 13 / 2 == t and 300 * 2 / F(13) == t
assert 46 < t < 47  # "just over forty-six minutes"
assert hour(t) == F(1080, 13) and round(float(hour(t))) == 83  # "about eighty-three degrees"
assert 360 - minute(t) == hour(t)
# Solution 2: minute marks (60 marks; minute hand 1/min; hour hand 5 per hour = 1/12 per min; at 2:00 on mark 10)
assert F(5, 60) == F(1, 12)
assert 10 + 50 == 60 and 15 + 45 == 60
assert t + 10 + t / 12 == 60
assert F(13, 12) * t == 50 and 50 * F(12, 13) == t
# marks vs degrees: 6 degrees per mark
assert (t + 0) * 6 == minute(t) and (10 + t / 12) * 6 == hour(t)

# Traps
# D 600/11: divide 300 by the catch-up speed 11/2 (bank note)
assert F(300) / F(11, 2) == F(600, 11)
d = F(600, 11)
assert dist12(minute(d)) != dist12(hour(d))
# E 720/13: no head start (bank note): 6t + t/2 = 360
assert F(360) / F(13, 2) == F(720, 13)
e = F(720, 13)
assert dist12(minute(e)) != dist12(hour(e))
# A 120/11: overlap time (6t = 60 + t/2), "just under eleven minutes", same side
a = F(120, 11)
assert 6 * a == 60 + a / 2 and minute(a) == hour(a) and 10 < a < 11
assert side(minute(a)) == side(hour(a)) == 1
# B 540/13: head start of 90 degrees (as if at three): 6t + 90 + t/2 = 360
assert (360 - 90) / F(13, 2) == F(540, 13) and hour(0, 3) == 90
b = F(540, 13)
assert dist12(minute(b)) != dist12(hour(b))

# Variant: between 4:00 and 5:00
hits4, exact4 = mirror_times(4)
assert exact4 == [F(480, 13)], exact4
v = F(480, 13)
assert hour(0, 4) == 120
assert 6 * v + 120 + v / 2 == 360 and F(13, 2) * v == 240
assert v + 20 + v / 12 == 60 and F(13, 12) * v == 40
assert 36 < v < 37

# Off-scale: pre-pause figure is a clock at 2:00 only (hands at 60 and 0 degrees); no answer-time hands drawn.
print("answer", t, float(t), "variant", v, float(v))
print("all checks pass")

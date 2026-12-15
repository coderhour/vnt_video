"""Verify c1-152: between 7:00 and 8:00 the hands form a 55 deg angle exactly twice; minutes between?"""
from fractions import Fraction as F

def angle(h, m):
    """smaller angle between hands at h:m (m may be a Fraction)"""
    hour = (30 * h + F(1, 2) * m) % 360
    minute = (6 * m) % 360
    d = abs(hour - minute) % 360
    return min(d, 360 - d)

def moments(h, target):
    """exact minutes m in [0,60) with angle == target, found by brute force on a fine grid + exact solve"""
    # clockwise gap from minute hand to hour hand: g(m) = 30h - 5.5 m ; angle == target when g = +-target (mod 360)
    sols = set()
    for k in range(-3, 4):
        for s in (1, -1):
            m = (F(30 * h) - s * target - 360 * k) / F(11, 2)
            if 0 <= m < 60 and angle(h, m) == target:
                sols.add(m)
    # brute-force cross-check: count sign changes of angle-target on a 1/1000-minute grid
    cnt, prev = 0, None
    for i in range(60 * 1000 + 1):
        v = float(angle(h, F(i, 1000))) - target
        if prev is not None and (v == 0 or (prev < 0) != (v < 0)) and not (prev == 0):
            cnt += 1
        prev = v
    assert cnt == len(sols), (cnt, sols)
    return sorted(sols)

# --- main question
choices = [10, 20, 22, 30, 40]
correct_index = 1
t = moments(7, 55)
assert t == [F(310, 11), F(530, 11)], t
ans = t[1] - t[0]
assert ans == 20 == choices[correct_index]

# narration numbers, as spoken
assert 360 / 60 == 6 and F(30, 60) == F(1, 2) and 6 - F(1, 2) == F(11, 2)   # 6 deg/min, half deg/min, 5 1/2
assert 7 * 30 == 210                                    # 7 hour marks behind (clockwise)
assert angle(7, 0) == 150                               # the angle we SEE at 7:00
assert 210 - 55 == 155 and F(155) / F(11, 2) == F(310, 11) == 28 + F(2, 11)
assert 210 + 55 == 265 and F(265) / F(11, 2) == F(530, 11) == 48 + F(2, 11)
assert 48 + F(2, 11) < 60                               # still before eight
assert (48 + F(2, 11)) - (28 + F(2, 11)) == 20
# solution 2
assert 55 + 55 == 110 and F(110) / F(11, 2) == 20
# traps (as spoken)
assert F(55) / F(11, 2) == 10                           # choice 10 (bank note)
assert 110 / 5 == 22                                    # choice 22 (bank note)
assert F(1, 2) * 20 == 10                               # "over twenty minutes, it's ten whole degrees"
assert 2 * 110 == 220 and F(220) / F(11, 2) == 40       # choice 40 (bank note)
assert 30 * F(11, 2) == 165 and 165 > 110               # choice 30 too long
# a 150-deg start would mislead: closing 95 deg (150-55) gives a moment where the angle is NOT 55
assert angle(7, F(95) / F(11, 2)) != 55

# --- variant: between 5:00 and 6:00, 44 deg exactly twice
v = moments(5, 44)
assert v == [F(212, 11), F(388, 11)], v
assert v[1] - v[0] == 16
assert 44 + 44 == 88 and F(88) / F(11, 2) == 16 and 88 * 2 == 176 and F(176, 11) == 16
assert 19 < v[0] < 20 and 35 < v[1] < 36               # "about nineteen and thirty-five past five"
assert 30 * 5 == 150

# --- packaging: the pre-pause figure shows the clock at 7:00 only (no hands at the 55 moments).
# The 7:00 hands-apart readouts 210 / 150 must not be near the answer 20 (no ruler issue: no lengths drawn).
print("question moments:", [float(x) for x in t], "-> gap", ans)
print("variant moments:", [float(x) for x in v], "-> gap", v[1] - v[0])
print("all checks pass")

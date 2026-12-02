"""Verify amc_practice_amc8_arithmetic_template:c1-580 (hands opposite after 4:00) and every spoken number.
Run: python3 verify.py
"""
from fractions import Fraction as F

choices = [F(240, 11), F(360, 11), F(600, 13), F(600, 11), F(720, 13)]
correct_index = 3

MIN_SPEED = F(6)      # deg per minute
HOUR_SPEED = F(1, 2)  # deg per minute


def angles(hour, t):
    """Clockwise angles from the 12 at t minutes after hour:00."""
    m = (MIN_SPEED * t) % 360
    h = (30 * hour + HOUR_SPEED * t) % 360
    return m, h


def sep(hour, t):
    """Unsigned angle between the hands, 0..180."""
    m, h = angles(hour, t)
    d = (m - h) % 360
    return min(d, 360 - d)


def first_time(hour, target, step=F(1, 132), limit=60):
    """Brute force: first t > 0 on a fine grid (contains every k/11 min) with separation == target.
    Also checks no earlier crossing happens between grid points (sep is piecewise linear)."""
    t = step
    prev = sep(hour, 0)
    while t <= limit:
        s = sep(hour, t)
        if s == target:
            return t
        # a crossing between grid points would show as target strictly between prev and s
        assert not (min(prev, s) < target < max(prev, s)), (hour, target, t)
        prev = s
        t += step
    return None


# --- main question ---
ans = first_time(4, 180)
assert ans == F(600, 11), ans
assert choices[correct_index] == ans
assert len(set(choices)) == 5
# no other choice is a time the hands are first opposite
for i, c in enumerate(choices):
    if i != correct_index:
        assert sep(4, c) != 180 or c > ans

# spoken numbers, solution 1
m0, h0 = angles(4, 0)
assert m0 == 0 and h0 == 120
assert MIN_SPEED - HOUR_SPEED == F(11, 2)
# the hour hand starts 120 ahead; that gap shrinks, so the hour hand is never first 180 ahead
assert all((h - m) % 360 != 180 for m, h in [angles(4, F(k, 132)) for k in range(0, 7200)])
# 6t = 120 + t/2 + 180  ->  11t/2 = 300  ->  t = 600/11
t = ans
assert 6 * t == 120 + t / 2 + 180
assert F(11, 2) * t == 300
assert t * F(2, 11) * F(11, 2) == t and 300 * F(2, 11) == t
assert t == 54 + F(6, 11) and t < 55          # "just under fifty-five minutes"
m, h = angles(4, t)
assert 300 < m < 330 and 330 - m < m - 300    # minute hand near the 11 (330 deg)
assert 120 < h < 150 and 150 - h < 3          # hour hand just before the 5 (150 deg)
assert (m - h) % 360 == 180

# solution 2: catch up, then pull away
overlap = F(120) / F(11, 2)
assert overlap == F(240, 11) and sep(4, overlap) == 0
half = F(180) / F(11, 2)
assert half == F(360, 11)
assert F(240) + F(360) == 600 and overlap + half == ans

# traps
assert choices[1] == F(180) / F(11, 2)                # B: only the half turn
assert choices[0] == F(120) / F(11, 2)                # A: only the head start -> overlap
assert sep(4, choices[0]) == 0
assert choices[2] == F(300) / (MIN_SPEED + HOUR_SPEED)  # C: speeds added
assert MIN_SPEED + HOUR_SPEED == F(13, 2)
assert choices[4] == F(360) / F(13, 2)                # E: "what you'd get if" speeds added + full turn
assert choices[4] > 55 > ans                          # E is a bit over 55, answer under 55
assert sep(4, choices[1]) != 180 and sep(4, choices[2]) != 180

# pre-pause figure check: the hook's "half turn" idea must not put a hand near the answer position
# (minute ~327 deg, hour ~147 deg). The only pre-pause clock is 4:00: hands at 0 and 120.
for a in (0, 120):
    assert abs(a - float(m)) > 30 and abs(a - float(h)) > 20

# --- variant: first right angle after 2:00 ---
v = first_time(2, 90)
assert v == F(300, 11), v
mv, hv = angles(2, 0)
assert hv == 60 and mv == 0
assert 60 + 90 == 150 and F(150) / F(11, 2) == v
assert 27 < v < 28
mv, hv = angles(2, v)
assert (mv - hv) % 360 == 90   # minute hand 90 ahead (not the hour hand)
assert v not in choices

print("answer", ans, "=", float(ans), "choice", "ABCDE"[correct_index])
print("variant", v, "=", float(v))
print("all checks passed")

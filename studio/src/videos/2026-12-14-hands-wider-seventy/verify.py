"""Verify c1-165: between 12:00 and 1:00, minutes in all with smaller hand angle > 70 degrees."""
from fractions import Fraction as F

def angle(t):  # t minutes after 12:00, exact
    g = (F(6) - F(1, 2)) * t % 360
    return min(g, 360 - g)

def wide_minutes(theta, steps=60 * 3960):
    # brute force on a fine exact grid (crossings are multiples of 1/11 min; grid step 1/3960 min)
    dt = F(60, steps)
    return sum(dt for k in range(steps) if angle(k * dt + dt / 2) > theta)

choices = [20, 30, 36, 40, 48]
correct_index = 3
ans = wide_minutes(70)
assert ans == 40 == choices[correct_index], ans

# speeds
assert F(6) - F(1, 2) == F(11, 2)
# crossings
t1, t2 = F(70) / F(11, 2), F(290) / F(11, 2)
assert t1 == F(140, 11) == 12 + F(8, 11) and angle(t1) == 70
assert 360 - 70 == 290 and t2 == F(580, 11) == 52 + F(8, 11) and angle(t2) == 70
assert t2 < 60 and t2 - t1 == 40
assert angle(F(360, 11)) == 180 and angle(60) == 30   # peak at ~32.7 min; 30 deg at 1:00
# graph: climb 70->180 and fall 180->70
assert 180 - 70 == 110 and 110 + 110 == 220 and F(220) / F(11, 2) == 40 and F(440, 11) == 40
# traps
assert F(110) / F(11, 2) == 20                       # choice A: only the climb
assert angle(13) == F(143, 2) and angle(52) == 74     # 71.5 and 74, both > 70
assert 52 - 13 == 39 and 39 > 36 > 30                 # B, C too short
assert angle(12) == 66 and angle(53) == F(137, 2)     # 66 and 68.5, both < 70
assert 53 - 12 == 41 and 41 < 48                      # E too long
# variant: more than 92 degrees
v = wide_minutes(92)
assert v == 32, v
assert 180 - 92 == 88 and 88 + 88 == 176 and F(176) / F(11, 2) == 32 and F(352, 11) == 32
tv2 = F(360 - 92) / F(11, 2)
assert tv2 == 48 + F(8, 11) and tv2 < 60
# off-scale / leak check: pre-pause clock shown at 12:20 (angle 110); no 40-minute arc drawn
assert angle(20) == 110
print("all checks pass: answer", ans, "variant", v)

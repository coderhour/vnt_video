"""Verify amc_practice_amc8_geometry_template:c1-179 (clock read each minute 12:00-11:59, angle < 2 deg)."""
from fractions import Fraction as F

choices = [3, 4, 6, 7, 11]
correct_index = 3


def angle(h, m):
    """Smaller angle (exact Fraction) at h:m, h = 0..11 (0 = 12)."""
    a = abs(F(30 * h) - F(11, 2) * m) % 360
    return min(a, 360 - a)


times = [(h, m) for h in range(12) for m in range(60)]
assert len(times) == 720
ang = {t: angle(*t) for t in times}

# --- brute force: the answer ---
hits = [t for t in times if ang[t] < 2]
assert len(hits) == 7 == choices[correct_index], hits
assert hits == [(0, 0), (2, 11), (4, 22), (5, 27), (6, 33), (7, 38), (9, 49)]
print("answer:", len(hits), [f"{h or 12}:{m:02d}" for h, m in hits], [str(ang[t]) for t in hits])
assert [ang[t] for t in hits] == [0, F(1, 2), 1, F(3, 2), F(3, 2), 1, F(1, 2)]

# --- rates spoken: minute hand 6 deg/min, hour hand 1/2 deg/min, gap closes 5 and a half per minute ---
assert F(360, 60) == 6 and F(30, 60) == F(1, 2) and 6 - F(1, 2) == F(11, 2)
# angle at 1:00 is 30, at 12:00 hands together
assert ang[(1, 0)] == 30 and ang[(0, 0)] == 0
# hands meet 11 times from 12:00 up to (not incl.) the next 12:00: every 720/11 = 65 5/11 minutes
meet = [F(720 * k, 11) for k in range(11)]
assert F(720, 11) == 65 + F(5, 11) and F(360, F(11, 2)) == F(720, 11)
assert all(x < 720 for x in meet) and F(720 * 11, 11) == 720  # the 12th one is the next noon
# meeting k is in hour k (k = 0..10), at 60k/11 minutes past k:00
for k in range(11):
    assert meet[k] == 60 * k + F(60 * k, 11) and 0 <= F(60 * k, 11) < 60
# minutes-past for each meeting (the table on screen)
past = [F(60 * k, 11) for k in range(11)]
assert past == [0, 5 + F(5, 11), 10 + F(10, 11), 16 + F(4, 11), 21 + F(9, 11), 27 + F(3, 11),
                32 + F(8, 11), 38 + F(2, 11), 43 + F(7, 11), 49 + F(1, 11), 54 + F(6, 11)]
# window: within 2 / (11/2) = 4/11 of a minute
assert F(2) / F(11, 2) == F(4, 11)
# distance (in elevenths) from each meeting to the nearest whole minute
dist = [min((60 * k) % 11, 11 - (60 * k) % 11) for k in range(11)]
assert dist == [0, 5, 1, 4, 2, 3, 3, 2, 4, 1, 5]
assert [k for k in range(11) if dist[k] < 4] == [0, 2, 4, 5, 6, 7, 9]
# the angle at the nearest minute is dist * (1/11 min) * 11/2 deg/min = dist/2 degrees
for k in range(11):
    p = past[k]
    m = round(p)
    assert abs(p - m) == F(dist[k], 11)
    assert ang[(k, m)] == F(dist[k], 2), (k, m)
# near-misses spoken: 1:05 -> 2.5, 3:16 -> exactly 2, 8:44 -> exactly 2, 10:55 -> 2.5, 11:59 -> 5.5
assert ang[(1, 5)] == F(5, 2) and ang[(3, 16)] == 2 and ang[(8, 44)] == 2 and ang[(10, 55)] == F(5, 2)
assert ang[(11, 59)] == F(11, 2)
# 3:16 worked: 90 vs 88
assert 30 * 3 == 90 and F(11, 2) * 16 == 88
# 8:44: hour 240 + 22 = 262, minute 264
assert 30 * 8 + F(44, 2) == 262 and 6 * 44 == 264
# 5:27 worked: hour hand 150 + 13 1/2 = 163 1/2, minute 162 -> 1 1/2
assert 150 + F(27, 2) == F(327, 2) and 6 * 27 == 162 and F(327, 2) - 162 == F(3, 2)
# only one minute per hour can be near a meeting (window 8/11 < 1)
assert 2 * F(4, 11) < 1

# --- Solution 2: doubled angle |60h - 11m| < 4 ---
for (h, m) in times:
    d = abs(60 * h - 11 * m) % 720
    d = min(d, 720 - d)
    assert F(d, 2) == ang[(h, m)]
sixty = [60 * h for h in range(11)]
assert sixty == [0, 60, 120, 180, 240, 300, 360, 420, 480, 540, 600]
near11 = [11 * round(F(x, 11)) for x in sixty]
assert near11 == [0, 55, 121, 176, 242, 297, 363, 418, 484, 539, 605]
assert [abs(a - b) for a, b in zip(sixty, near11)] == dist
assert 121 == 11 * 11 and 242 == 11 * 22 and 297 == 11 * 27 and 363 == 11 * 33 and 418 == 11 * 38 and 539 == 11 * 49
assert 60 * 11 == 660 and 660 % 11 == 0  # hour eleven: a multiple of 11, but h = 11 would need m = 60: that's the next 12:00

# --- traps (choice values) ---
# 11: one reading per meeting
assert len(meet) == 11
# 4: what you'd get if you counted the meetings that MISS (11 - 7)
assert 11 - 7 == 4 and len([k for k in range(11) if dist[k] >= 4]) == 4
# 6: what you'd get if you left out 12:00 itself
assert len([t for t in hits if t != (0, 0)]) == 6
# 3: what you'd get if you kept only angles under one degree
assert [t for t in times if ang[t] < 1] == [(0, 0), (2, 11), (9, 49)]
# and "at most 2" would include 3:16 and 8:44 -> 9 (not a choice)
assert len([t for t in times if ang[t] <= 2]) == 9

# --- variant: less than FOUR degrees (same 720 readings) ---
var = [t for t in times if ang[t] < 4]
assert len(var) == 15, var
assert F(4) / F(11, 2) == F(8, 11) and F(8, 11) > F(1, 2)          # "eight elevenths, more than half a minute"
left = [(60 * k) % 11 for k in range(11)]                          # leftover elevenths past the whole minute
assert left == [0, 5, 10, 4, 9, 3, 8, 2, 7, 1, 6]                  # as spoken in sol1-all
assert all(left[k] == (left[k - 1] + 5) % 11 for k in range(1, 11))  # "five elevenths more, rolling over after eleven"
assert max(min(r, 11 - r) for r in left) == 5                      # nearest minute at most 5/11 away -> 11 readings
far = [r for r in left if max(r, 11 - r) < 8]
assert sorted(far) == [4, 5, 6, 7] and len(far) == 4               # "leftovers four, five, six and seven: four more"
assert 11 + 4 == 15
# leftover 3 / 8: far side exactly 8/11 -> exactly 4 degrees, not counted
assert ang[(5, 28)] == 4 and ang[(6, 32)] == 4
# keep rule in sol1-all: leftovers 0-3 near the minute before, 8-10 near the minute after
assert sorted(r for r in left if r <= 3 or r >= 8) == [0, 1, 2, 3, 8, 9, 10]
# sol1 test: 5 o'clock, catch up 150 degrees at 5.5/min -> 27 3/11; 3 o'clock: 90 -> 16 4/11
assert F(150) / F(11, 2) == 27 + F(3, 11) and F(90) / F(11, 2) == 16 + F(4, 11)
assert 360 / F(11, 2) == 65 + F(5, 11)
print("variant:", len(var))

# --- off-scale check: the intro/question clock shows 10:08 (a neutral time, not a hit, not near a meeting) ---
assert ang[(10, 8)] == 104  # hands far apart: no hint of a meeting
print("all checks passed")

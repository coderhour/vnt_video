"""Verify 2026-11-18-two-clocks-drift (amc_practice_amc8_arithmetic_template:c1-545).

Two 12-hour clocks set right at noon. Fast gains 2 min/hour, slow loses 1 min/hour.
After how many days do they next show the same time?  Choices 10, 15, 20, 30, 240; correct_index 0.
"""
from fractions import Fraction as F

FACE = 720  # minutes on a 12-hour face
CHOICES = [10, 15, 20, 30, 240]
CORRECT_INDEX = 0


def reading(true_min, rate_per_hour):
    """Face reading in minutes after 12:00 (0..719) at `true_min` true minutes after noon."""
    return (true_min + F(rate_per_hour, 60) * true_min) % FACE


def first_match(gain, loss, step=1, limit=60 * 24 * 60):
    for t in range(step, limit, step):
        if reading(t, gain) == reading(t, -loss):
            return t
    return None


def hm(m):
    m = int(m) % FACE
    h, mm = divmod(m, 60)
    return f"{h or 12}:{mm:02d}"


# --- brute force, minute by minute of true time (gap = t/20 min, so a match lands on a whole minute) ---
t = first_match(2, 1)
assert t == 240 * 60, t
days = F(t, 60 * 24)
assert days == 10
assert CHOICES[CORRECT_INDEX] == days
print("answer:", days, "days -> choice A")
# no earlier match even at second resolution
for s in range(1, t * 60):
    tm = F(s, 60)
    assert reading(tm, 2) != reading(tm, -1) or s == t * 60
print("no earlier match at 1-second resolution")

# --- Solution 1: per hour ---
assert 2 + 1 == 3                       # gap per hour
assert (2 * 2, 2 * 1, 2 * 3, 3 * 3) == (4, 2, 6, 9)  # gap after two and three hours
assert 12 * 60 == 720
assert 720 // 3 == 240 and 240 // 24 == 10

# --- Solution 2: per day ---
assert 2 * 24 == 48 and 1 * 24 == 24 and 48 + 24 == 72
assert 720 / 72 == 10

# --- Check day 10 at noon ---
assert 10 * 24 == 240
assert 2 * 240 == 480 and 480 // 60 == 8
assert 1 * 240 == 240 and 240 // 60 == 4
assert hm(reading(t, 2)) == "8:00" and hm(reading(t, -1)) == "8:00"
assert 8 + 4 == 12
print("day 10 noon: fast", hm(reading(t, 2)), "slow", hm(reading(t, -1)))

# --- Traps ---
# B 15: fast clock alone
assert 720 / 2 == 360 and 360 / 24 == 15
assert hm(reading(360 * 60, 2)) == "12:00"          # fast right again
assert 360 * 1 == 360 and 360 // 60 == 6           # slow lost 360 min = 6 h
assert hm(reading(360 * 60, -1)) == "6:00"          # -> no match on day 15
assert reading(360 * 60, 2) != reading(360 * 60, -1)
# D 30: slow clock alone (720 / 1 hours), and subtracting 2 - 1 gives the same
assert 720 / 1 == 720 and 720 / 24 == 30
assert 720 / (2 - 1) / 24 == 30
# C 20: 24-hour gap
assert 24 * 60 == 1440 and 1440 / 3 == 480 and 480 / 24 == 20
# days 20 and 30 do match, but day 10 is first
for d in (20, 30):
    tm = d * 24 * 60
    assert reading(tm, 2) == reading(tm, -1), d
# E 240: hours, not days
assert 720 / 3 == 240
print("traps: 15, 20, 30 (two ways), 240 reproduced; days 20 and 30 also match")

# --- Variant: gains 4 min/h, loses 1 min/h ---
tv = first_match(4, 1)
assert tv == 144 * 60, tv
assert 4 + 1 == 5 and 720 / 5 == 144 and 144 / 24 == 6
assert 4 * 144 == 576 and divmod(576, 60) == (9, 36)
assert divmod(144, 60) == (2, 24)
assert hm(reading(tv, 4)) == "9:36" and hm(reading(tv, -1)) == "9:36"
assert 6 not in CHOICES
print("variant: 6 days, both read", hm(reading(tv, 4)))
print("all checks pass")

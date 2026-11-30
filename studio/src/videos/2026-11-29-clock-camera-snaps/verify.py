"""Verify amc_practice_amc8_mixed_template:c1-677 (clock right angles at whole minutes) and every number the narration says."""
from fractions import Fraction as F

CHOICES = [0, 2, 4, 22, 44]
CORRECT_INDEX = 1


def angle(t):
    """Smaller angle (deg) between hands at t minutes after 12:00 (t may be a Fraction)."""
    minute = 6 * t % 360
    hour = F(1, 2) * t % 360
    d = abs(minute - hour) % 360
    return min(d, 360 - d)


def hm(t):
    h, m = divmod(t, 60)
    return f"{int(h) or 12}:{int(m):02d}"


# --- brute force: every whole minute, noon up to (not incl.) midnight; seconds are zero ---
right = [t for t in range(720) if angle(t) == 90]
print("whole-minute right angles:", [hm(t) for t in right])
assert [hm(t) for t in right] == ["3:00", "9:00"]
assert len(right) == CHOICES[CORRECT_INDEX] == 2

# --- all right angles (any instant) in 12 h: steady beat 360/11 min from 3:00 ---
gap = F(360, 11)
assert gap == F(180, 11) * 2 == 32 + F(8, 11)
all_ra = sorted({(180 + gap * n) % 720 for n in range(22)})
assert len(all_ra) == 22 and all(angle(t) == 90 for t in all_ra)
# no other right angles: the gap (minute - hour) grows 11/2 deg per minute, so 720 min gains 3960 deg = 22 * 180
assert F(11, 2) * 720 == 3960 == 22 * 180
whole = [t for t in all_ra if t.denominator == 1]
assert [hm(t) for t in whole] == ["3:00", "9:00"]

# --- Solution 1: ticks ---
assert 360 / 60 == 6                      # 60 ticks, 6 degrees each
assert 90 / 6 == 15                       # right angle = 15 ticks
assert 60 / 5 == 12                       # hour hand: 5 ticks in 60 min -> 1 tick per 12 min
on_tick = [m for m in range(60) if (F(m, 12)).denominator == 1]
assert on_tick == [0, 12, 24, 36, 48]
assert 15 / 5 == 3                        # 15 ticks = 3 numbers
# offsets past a number (0..4): hour hand k ticks past its number; minute hand at tick 12k
spoken = {12: (1, 2, 2), 24: (2, 4, 4), 36: (3, 1, 7), 48: (4, 3, 9)}  # m: (hour off, minute off, number minute hand is past)
for m, (ho, mo, num) in spoken.items():
    k = m // 12
    assert ho == k and mo == m % 5 and num == (m // 5 or 12) and ho != mo
# whole-minute right angle <=> same offsets and 15 ticks apart -> o'clock, hour hand 3 numbers from 12
for t in range(720):
    h, m = divmod(t, 60)
    hour_tick = F(60 * h + m, 12)          # hour hand position in ticks
    if angle(t) == 90:
        assert hour_tick.denominator == 1 and int(hour_tick) % 5 == m % 5 and m == 0 and h in (3, 9)

# --- Solution 2: degrees ---
assert 6 - F(1, 2) == F(11, 2)            # gains 11 degrees every 2 minutes
assert F(11, 2) * 2 == 11
assert [8 * n for n in (1, 2, 3)] == [8, 16, 24]  # elevenths piling up
assert [n for n in range(1, 23) if (8 * n) % 11 == 0] == [11, 22]  # whole only after 11 gaps
assert F(88, 11) == 8 and gap * 11 == 360 == 6 * 60
assert 3 + 6 == 9 and 9 + 6 == 15         # 15:00 = 3 AM next day... i.e. past midnight (12 h window ends at 12)
assert 3 - 6 == -3                        # 9 AM, before noon

# --- traps (as spoken) ---
assert len(all_ra) == 22 == 11 * 2        # "eleven gaps every six hours, twice"
day = [t for t in range(1440) if angle(t) == 90]
assert len(day) == 4                      # whole day, whole minutes: 3 and 9 o'clock, twice
day_all = {(180 + gap * n) % 1440 for n in range(44)}
assert len(day_all) == 44 == 22 * 2 and all(angle(t) == 90 for t in day_all)
assert angle(180) == 90                   # 3:00, zero seconds: a right angle (kills the 0 story)

# --- variant: opposite hands, whole minutes, noon to before midnight ---
opp = [t for t in range(720) if angle(t) == 180]
print("whole-minute opposite:", [hm(t) for t in opp])
assert [hm(t) for t in opp] == ["6:00"]
assert 180 / 6 == 30 and 30 / 5 == 6      # 30 ticks = 6 numbers
VARIANT_ANSWER = len(opp)
assert VARIANT_ANSWER == 1

print("OK: answer", CHOICES[CORRECT_INDEX], "variant", VARIANT_ANSWER)

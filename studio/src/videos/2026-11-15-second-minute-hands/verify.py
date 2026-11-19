"""Verify 2026-11-15-second-minute-hands (amc_practice_amc8_arithmetic_template:c2-158).

Noon to midnight, not counting either end: how many times do the second hand and the
minute hand point the same way? Choices 707, 708, 709, 719, 720; correct_index 0 (707).
"""
from fractions import Fraction as F
import math

CHOICES = [707, 708, 709, 719, 720]
CORRECT_INDEX = 0
T = 12 * 3600  # seconds, noon -> midnight

# Angles in degrees, t in seconds after noon (0 = straight up for both).
sec = lambda t: 6 * t            # 360 deg / 60 s
mnt = lambda t: F(1, 10) * t     # 360 deg / 3600 s

# --- 1. exact: meetings are where (sec - mnt) is a multiple of 360 -> t = 3600k/59
gap = F(6) - F(1, 10)
assert gap == F(59, 10)
meet = [F(360, 1) * k / gap for k in range(0, 800) if F(360) * k / gap <= T]
assert meet[0] == 0 and meet[-1] == T          # noon and midnight are both meetings
strict = [t for t in meet if 0 < t < T]
assert len(strict) == 707
for t in strict:
    assert (sec(t) - mnt(t)) % 360 == 0

# --- 2. independent brute force: step through time, count wrap-arounds of the gap angle
# gap(t) = 5.9 t; it passes a multiple of 360 each time the hands meet.
count = 0
step = F(1, 4)  # quarter-second steps; meetings are 61 s apart, so no two in one step
prev = 0
n_steps = int(T / step)
for i in range(1, n_steps):  # strictly between noon and midnight
    t = i * step
    laps = math.floor((sec(t) - mnt(t)) / 360)
    if laps > prev:
        count += 1
        prev = laps
# meetings exactly on a step are counted when laps ticks over at that t: fine.
# midnight itself is excluded (range stops before n_steps).
assert count == 707, count
assert CHOICES[CORRECT_INDEX] == 707

# --- Solution 1: lap race
assert 60 - 1 == 59                              # laps gained per hour
per_hour = [sum(1 for t in meet if h * 3600 < t <= (h + 1) * 3600) for h in range(12)]
assert per_hour == [59] * 12
for h in range(1, 13):
    assert F(h * 3600) in meet                   # every o'clock is a meeting (last of its hour)
first = strict[0]
assert first == F(3600, 59) and 60 < first < 62  # "a moment after 12:01:00" (about 61.02 s)
assert 12 * 59 == 708 and 708 - 1 == 707

# --- Solution 2: catch-up speed per minute, fence posts
assert 360 - 6 == 354 and 360 / F(60) == 6       # minute hand: 6 deg per minute
assert F(360, 354) == F(60, 59)                  # minutes between meetings (> 1 minute)
assert 12 * 60 == 720
gaps = F(720) / F(60, 59)
assert gaps == 12 * 59 == 708
assert 708 + 1 == 709 and 709 - 2 == 707         # fence posts incl. both ends, minus the ends

# --- Traps
assert 708 == len([t for t in meet if 0 < t <= T])     # B: counts midnight
assert 709 == len(meet)                                # C: counts noon and midnight
still = [60 * k for k in range(0, 721)]                # if the minute hand stood still at 12
assert len([t for t in still if 0 < t <= T]) == 720    # E: one meeting per second-hand lap
assert len([t for t in still if 0 < t < T]) == 719     # D: same mistake, minus midnight
assert 720 - 12 == 708                                 # minute hand's own 12 laps fix it

# --- Variant: minute hand vs hour hand, noon to midnight, ends excluded
mn = lambda m: 6 * m            # deg per minute
hr = lambda m: F(1, 2) * m      # 360 deg / 720 min
assert 12 - 1 == 11
vmeet = [F(360) * k / F(11, 2) for k in range(0, 20) if F(360) * k / F(11, 2) <= 720]
assert vmeet[-1] == 720 and len(vmeet) == 12
vstrict = [m for m in vmeet if 0 < m < 720]
assert len(vstrict) == 10
for m in vstrict:
    assert (mn(m) - hr(m)) % 360 == 0
# brute force check of the variant (1/8-minute steps)
c, prev = 0, 0
for i in range(1, 720 * 8):
    m = F(i, 8)
    laps = math.floor((mn(m) - hr(m)) / 360)
    if laps > prev:
        c += 1
        prev = laps
assert c == 10
def hms(m):
    s = m * 60
    h, rem = divmod(float(s), 3600)
    mi, se = divmod(rem, 60)
    return f"{12 if h == 0 else int(h)}:{int(mi):02d}:{se:04.1f}"
times = [hms(m) for m in vstrict]
assert times[0].startswith("1:05") and times[1].startswith("2:10")

print("answer:", CHOICES[CORRECT_INDEX], "(choice A)")
print("first meeting after noon:", float(first), "s  -> 12:01:01")
print("meetings per hour:", per_hour[0], "| total incl. midnight:", 708)
print("variant answer: 10 ; times:", ", ".join(times))
print("all checks passed")

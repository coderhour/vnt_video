"""Verify 2026-11-18-buses-every-8 (amc_practice_amc8_arithmetic_template:c2-036).

Buses leave A and B every 8 minutes, at the same times in both towns. Each trip takes 40 minutes at a steady speed.
Jo rides A -> B. How many B -> A buses does she meet on the road (not while she or the bus is in a town)?
Choices 5, 7, 9, 10, 11; correct_index 2 (= 9).
Times are minutes after Jo leaves A (minute 0). Road position: 0 = A, 1 = B.
"""
from fractions import Fraction as F

CHOICES = [5, 7, 9, 10, 11]
CORRECT_INDEX = 2


def jo_pos(s, trip):
    return F(s, trip)


def b_pos(s, t, trip):
    """Position of the B bus that left B at minute t, at minute s (valid for t <= s <= t + trip)."""
    return 1 - F(s - t, trip)


def meetings(gap, trip, step_den=4):
    """Brute force on a fine time grid: for each B bus, find when it and Jo are at the same spot.
    Returns list of (departure t, meeting minute, in_town)."""
    out = []
    for t in range(-3 * trip, 3 * trip + 1):
        if t % gap:
            continue
        # scan time grid s in [0, trip] with exact fractions
        for k in range(0, trip * step_den + 1):
            s = F(k, step_den)
            if not (t <= s <= t + trip):
                continue
            if jo_pos(s, trip) == b_pos(s, t, trip):
                in_town = s == 0 or s == trip  # Jo in a town (A at 0, B at trip)
                in_town = in_town or s == t or s == t + trip  # bus in a town
                out.append((t, s, in_town))
    return out


def count_road(gap, trip):
    return sum(1 for _, _, town in meetings(gap, trip) if not town)


# ---- main question
m = meetings(8, 40)
road = [(t, s) for t, s, town in m if not town]
town = [(t, s) for t, s, town in m if town]
ans = len(road)
assert ans == 9 and CHOICES[CORRECT_INDEX] == ans, ans
assert [t for t, _ in road] == list(range(-32, 33, 8)), road
assert sorted(town) == [(-40, 0), (40, 40)], town
print("answer:", ans, "-> choice", "ABCDE"[CHOICES.index(ans)])

# ---- Solution 1: freeze the road at minute 0
assert F(8, 40) == F(1, 5)  # one fifth of the road per 8 minutes
on_road = {t: 1 - F(-t, 40) for t in (-8, -16, -24, -32)}  # position from A
assert {-t: 1 - p for t, p in on_road.items()} == {8: F(1, 5), 16: F(2, 5), 24: F(3, 5), 32: F(4, 5)}  # fraction of the way from B
assert b_pos(0, -40, 40) == 0  # the 40-minutes-ago bus is just reaching A (town meeting)
already = [t for t in range(-32, 0, 8)]
now = [0]
later = [t for t in range(8, 40, 8)]
assert (len(already), len(now), len(later)) == (4, 1, 4)
assert len(already) + len(now) + len(later) == 9
# the minute-32 bus: at minute 40 Jo is in B and that bus has left B -> they crossed on the road
assert jo_pos(32, 40) < b_pos(32, 32, 40) and jo_pos(40, 40) > b_pos(40, 32, 40)
# the minute-40 bus leaves B as Jo arrives -> town
assert (40, 40) in town
print("sol1: 4 on road + 1 now + 4 later =", 4 + 1 + 4)

# ---- Solution 2: a meeting every 4 minutes
# nearest bus at minute 0 left 32 minutes ago -> 8 minutes of driving from A
assert 40 - 32 == 8
assert [s for _, s in sorted(road, key=lambda x: x[1])] == list(range(4, 37, 4))
assert 36 // 4 == 9
assert sorted(s for _, s in town) == [0, 40]
print("sol2: meetings at", [int(s) for _, s in road])

# ---- Traps
during = [t for t in range(0, 40) if t % 8 == 0]  # only buses that leave B while she rides
assert len(during) == 5 == 40 // 8                 # A: 5 = 40 / 8
assert 9 - len(during) == 4                        # misses the four already on the road
assert 80 // 8 == 10                               # D: 80-minute window / 8 = gaps
window = list(range(-40, 41, 8))
assert len(window) == 11                           # E: both end buses included
assert len(window) - 2 == 9
twice = [t for t in window if abs(t) < 32]         # B: dropped the ends twice
assert len(twice) == 7, twice
# the +-32 buses really meet on the road at minutes 4 and 36
assert dict(road)[-32] == 4 and dict(road)[32] == 36
print("traps: A 5, B 7, D 10, E 11 reproduced")

# ---- Variant: every 6 minutes, 36-minute trip
v = count_road(6, 36)
assert v == 11, v
vm = [(t, s) for t, s, town in meetings(6, 36) if not town]
assert [t for t, _ in vm] == list(range(-30, 31, 6))
assert b_pos(0, -36, 36) == 0                      # 36-minutes-ago bus is pulling into A
assert len(range(-30, 0, 6)) == 5 and len(range(6, 36, 6)) == 5 and 5 + 1 + 5 == 11
assert sorted(s for _, s in vm) == list(range(3, 34, 3)) and 33 // 3 == 11
print("variant (6 min, 36 min trip):", v)
print("all checks passed")

# ---- the "same times in both towns" clause matters: shift B's schedule by 4 minutes -> 10, not 9
shifted = 0
for t in range(-120, 121):
    if (t - 4) % 8:
        continue
    s = F(40 + t, 2)  # meeting minute for a B bus leaving at t
    if 0 < s < 40:
        shifted += 1
assert shifted == 10, shifted
print("offset schedules would give", shifted, "(so the pinned comment keeps the same-times clause)")

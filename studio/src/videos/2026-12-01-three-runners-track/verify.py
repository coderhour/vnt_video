"""Verify amc_practice_amc8_arithmetic_template:c2-154 (three runners on a 360 m loop) and every spoken number."""
from fractions import Fraction as F
from itertools import combinations
from math import ceil, floor

def passes(track, speeds, T, step=F(1, 100)):
    """Brute force: simulate on a fine exact grid, record every overtake event (pair, time)."""
    events = []
    n = int(T / step)
    for a, b in combinations(sorted(speeds), 2):        # a slower, b faster
        prev = 0
        for k in range(1, n + 1):
            t = k * step
            laps = (b - a) * t / track                    # laps gained by faster
            if floor(laps) > prev:                        # gap reached a whole lap -> they meet, faster moves ahead
                # exact meeting time
                tm = (floor(laps) * track) / (b - a)
                assert tm <= t and tm > 0
                events.append(((a, b), tm))
                prev = floor(laps)
    return sorted(events, key=lambda e: e[1])

# --- main question ---
ev = passes(360, [4, 5, 8], 340)
print("events:", [(p, float(t)) for p, t in ev])
assert len(ev) == 5
choices = [3, 4, 5, 6, 8]; correct_index = 2
assert choices[correct_index] == len(ev) == 5
times = [t for _, t in ev]
assert times == [90, 120, 180, 240, 270]             # sol2 timeline, five different moments
assert len(set(times)) == 5
# position check: at each event both runners are at the same spot
for (a, b), t in ev:
    assert (a * t) % 360 == (b * t) % 360

# sol1 numbers as spoken
assert 8 - 4 == 4 and 4 * 340 == 1360
assert [k * 360 for k in (1, 2, 3, 4)] == [360, 720, 1080, 1440] and 1080 <= 1360 < 1440
assert 8 - 5 == 3 and 3 * 340 == 1020 and 720 <= 1020 < 1080
assert 5 - 4 == 1 and 1 * 340 == 340 < 360
assert 3 + 2 + 0 == 5
# sol2: pass clock
assert F(360, 4) == 90 and [90, 180, 270] == [k * 90 for k in (1, 2, 3)] and 4 * 90 == 360 > 340
assert F(360, 3) == 120 and 2 * 120 == 240 and 3 * 120 == 360 > 340
assert F(360, 1) == 360 > 340

# traps as spoken
gains = [1 * 340, 3 * 340, 4 * 340]
assert sum(ceil(F(g, 360)) for g in gains) == 1 + 3 + 4 == 8      # round each pair up -> 8
assert 5 + 1 == 6                                                  # count the start as a pass -> 6
assert sum(1 for p, _ in ev if p == (4, 8)) == 3                   # only fastest vs slowest -> 3
assert sum(1 for p, _ in ev if p == (5, 8)) == 2                   # "eight also passes five, twice"
assert ceil(F(1360, 360)) == 4 and 1360 < 4 * 360 == 1440          # that pair rounded up -> 4
assert sum(1 for p, _ in ev if p == (4, 5)) == 0                   # five never catches four

# --- variant: 400 m, speeds 3, 5, 8, first 300 s ---
ev2 = passes(400, [3, 5, 8], 300)
print("variant events:", [(p, float(t)) for p, t in ev2])
assert len(ev2) == 6
assert len(set(t for _, t in ev2)) == 6                            # no simultaneous passes
assert 5 * 300 == 1500 and 1200 <= 1500 < 1600 and [400, 800, 1200, 1600] == [400 * k for k in (1, 2, 3, 4)]
assert 3 * 300 == 900 and 800 <= 900 < 1200
assert 2 * 300 == 600 and 400 <= 600 < 800
assert 3 + 2 + 1 == 6
print("all checks pass: answer 5 (choice C), variant 6")

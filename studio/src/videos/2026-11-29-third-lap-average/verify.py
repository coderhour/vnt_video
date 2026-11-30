"""Verify c1-436 (Pia's third lap) and every number the narration says. Run: python3 verify.py"""
from fractions import Fraction as F

choices = [6, 8, 10, 12, 16]
correct_index = 3


def avg_speed(speeds, lap):
    """Average speed over equal laps = total distance / total time."""
    return F(len(speeds) * lap) / sum(F(lap) / v for v in speeds)


def third_lap(v1, v2, target, lap=12):
    budget = F(3 * lap, target)
    left = budget - F(lap, v1) - F(lap, v2)
    assert left > 0
    return F(lap) / left


# --- main answer: brute force over the choices, for several lap lengths
for lap in (1, 7, 12, 24, 36, 400):
    ok = [c for c in choices if avg_speed([4, 6, c], lap) == 6]
    assert ok == [12], (lap, ok)
assert choices[correct_index] == 12
# brute force over all speeds 1..100 in steps of 1/4: only 12 works
assert [F(k, 4) for k in range(1, 401) if avg_speed([4, 6, F(k, 4)], 12) == 6] == [12]

# --- Solution 1 (lap = 36 m), as spoken (no "twelve" before the reveal)
assert F(36, 4) == 9 and F(36, 6) == 6               # 9 s and 6 s
assert 3 * 36 == 108 and F(108, 6) == 18             # 108 m, 18 s budget
assert 9 + 6 == 15 and 18 - 15 == 3                  # 3 s left
assert F(36, 3) == 12                                # 12 m/s
assert F(108, 9 + 6 + 3) == 6                        # check
assert third_lap(4, 6, 6, 36) == 12
# lap = 12 m: laps take 3 and 2 s; 36 m, 6 s budget; 1 s left; 12 m in 1 s = 12
assert F(12, 4) == 3 and F(12, 6) == 2 and 3 * 12 == 36 and F(36, 6) == 6
assert 6 - 3 - 2 == 1 and F(12, 1) == 12
assert third_lap(4, 6, 6, 12) == 12

# --- Solution 2: seconds per meter (one meter from each lap = 3 m)
assert F(3, 6) == F(1, 2)
assert F(1, 4) + F(1, 6) == F(5, 12)
assert F(1, 2) == F(6, 12) and F(6, 12) - F(5, 12) == F(1, 12)
assert 1 / F(1, 12) == 12

# --- Traps (lap = 12 m, 6 s budget)
# 8 (bank note): average of the three speeds; 4, 6, 8 average to 6
assert F(4 + 6 + 8, 3) == 6
assert F(12, 8) == F(3, 2) and 3 + 2 + F(3, 2) == F(13, 2) > 6   # 1 1/2 s, 6 1/2 s in all
assert avg_speed([4, 6, 8], 12) < 6
# slow lap counts more: Pia spends 3 s at 4 m/s vs 2 s at 6 m/s
assert F(12, 4) > F(12, 6)
# 6: at 6 a 12 m lap takes 2 s; lap one took 3 -> 1 s behind; lap three at 6 takes 2 -> 7 s total
assert F(12, 6) == 2 and F(12, 4) - F(12, 6) == 1 and 3 + 2 + 2 == 7 > 6
assert avg_speed([4, 6, 6], 12) < 6
# 10: 12/10 = 1 1/5 s > 1 s
assert F(12, 10) == 1 + F(1, 5) and F(12, 10) > 1
assert avg_speed([4, 6, 10], 12) < 6
# 16: 3/4 s -> under the 6 s budget, average above 6
assert F(12, 16) == F(3, 4) and 3 + 2 + F(3, 4) < 6
assert avg_speed([4, 6, 16], 12) > 6

# --- Variant: Jade, laps at 3 and 4 m/s, target 4 -> 6 m/s
assert F(12, 3) == 4 and F(12, 4) == 3                # 4 s and 3 s
assert 3 * 12 == 36 and F(36, 4) == 9                 # 9 s budget
assert 9 - (4 + 3) == 2 and F(12, 2) == 6             # 2 s left, 6 m/s
for lap in (1, 5, 12, 100):
    assert [k for k in range(1, 101) if avg_speed([3, 4, k], lap) == 4] == [6]
assert F(36, 4) - 4 - 3 == 2   # variant: nine minus four minus three
assert F(3 + 4 + 5, 3) == 4                           # averaging speeds would give 5
assert avg_speed([3, 4, 5], 12) < 4

# --- Figures: no ruler before the pause (track drawn with no lengths; no speed bars). Nothing to measure.
print("all checks pass: answer 12 (choice D), variant 6")

"""Verify amc_practice_amc8_arithmetic_template:c1-597 (minute hand closer to the 12 than the hour hand, noon to 1 p.m.)
and every number the narration states. Run: python3 studio/src/videos/2026-12-01-hands-race-to-twelve/verify.py"""
from fractions import Fraction as F

CHOICES = [F(30, 13), F(60, 13), F(60, 11), F(72, 13), F(120, 13)]
CORRECT_INDEX = 1


def dist12(angle):
    """angle (deg, clockwise from 12) -> angle to the 12, the short way round"""
    a = angle % 360
    return min(a, 360 - a)


# --- brute force: fine grid over the hour (exact fractions), measure where minute hand is strictly closer
N = 60 * 1300  # step 1/1300 min (720/13 lands on the grid)
closer = [i for i in range(N) if dist12(6 * F(i, 1300) + 3 * F(1, 1300)) < dist12(F(i, 1300) / 2 + F(1, 2600))]
measure = F(len(closer), 1300)  # midpoint rule per cell
assert measure == F(60, 13), measure
assert CHOICES[CORRECT_INDEX] == measure
# the closer set is one stretch at the end
assert closer[0] * F(1, 1300) == F(720, 13) and closer[-1] == N - 1

# --- solution 1 (as spoken)
assert F(360, 60) == 6 and F(30, 60) == F(1, 2)          # 6 deg/min, 1/2 deg/min
for t in [F(k, 7) for k in range(1, 30 * 7 + 1)]:        # first half hour: 6t is 12 times t/2, minute hand farther
    assert 6 * t == 12 * (t / 2) and dist12(6 * t) > dist12(t / 2)
t_eq = F(720, 13)
assert 360 - 6 * t_eq == t_eq / 2                          # 360 - 6t = t/2
assert 360 == F(13, 2) * t_eq                              # 360 = 13t/2
assert 55 < t_eq < 56                                      # a little after 12:55
assert F(780, 13) == 60 and F(780, 13) - F(720, 13) == F(60, 13)
assert F(9, 2) < F(60, 13) < 5                             # just over four and a half minutes (brief note)

# --- solution 2: x minutes before one
x = F(60, 13)
assert 6 * x == 30 - x / 2                                 # 6x = 30 - x/2
assert 6 * x + x / 2 == 30 and F(13, 2) * x == 30
assert dist12(6 * (60 - x)) == 6 * x and dist12((60 - x) / 2) == 30 - x / 2

# --- traps (as spoken)
assert F(30) / (6 - F(1, 2)) == F(60, 11) and 6 - F(1, 2) == F(11, 2)   # subtract the speeds
assert F(30, 13) == F(60, 13) / 2                                       # half the answer
assert F(30) / 13 == F(30, 13)                                          # "doubled only one side": 13x = 30
assert F(120, 13) == 2 * F(60, 13)                                      # double
# right after noon there is no stretch: minute hand farther for every t in (0, 30]
assert all(dist12(6 * F(k, 100)) > dist12(F(k, 100) / 2) for k in range(1, 3001))
# 72/13 would start before 12:55; at 12:55 minute hand 30 deg away, hour hand 27.5: minute hand still farther
assert F(72, 13) > 5
assert dist12(6 * 55) == 30 and dist12(F(55, 2)) == F(55, 2) and F(55, 2) == F(27) + F(1, 2)
assert dist12(6 * 55) > dist12(F(55, 2))

# --- variant: second hand vs minute hand, 12:00:00 to 12:01:00, in seconds
M = 60 * 610
vc = [i for i in range(M) if dist12(6 * (F(i, 610) + F(1, 1220))) < dist12((F(i, 610) + F(1, 1220)) / 10)]
v_measure = F(len(vc), 610)
assert v_measure == F(60, 61), v_measure
xv = F(60, 61)
assert F(360, 60) == 6 and F(6, 60) == F(1, 10)            # 6 deg/s, 1/10 deg/s
assert dist12(F(60) / 10) == 6                             # at one minute past, minute hand 6 deg past
assert 6 * xv + xv / 10 == 6 and 61 * xv == 60
assert xv < 1

# --- figures before the pause: the intro clock shows 12:20, outside the closer stretch, no labelled durations
t_intro = 20
assert not (t_eq < t_intro < 60)
assert dist12(6 * t_intro) == 120 and dist12(F(t_intro, 2)) == 10
print("answer", measure, "= choice", "ABCDE"[CORRECT_INDEX], "| variant", v_measure, "| all checks pass")

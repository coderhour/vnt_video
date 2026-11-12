"""Verify every number in the distance = rate x time formula video (run: python3 verify.py)."""
from fractions import Fraction as F

def avg_speed(legs):
    """legs = [(distance, rate)] -> total distance / total time."""
    return F(sum(d for d, _ in legs)) / sum(F(d) / r for d, r in legs)

# --- What it says: tiny check, 30 mph for 2 h ---
assert 30 * 2 == 60
# the two other forms, over many values
for r in range(1, 40):
    for t in [F(n, q) for n in range(1, 13) for q in (1, 2, 3, 4, 6)]:
        d = r * t
        assert d / t == r and d / r == t

# --- Why it's true (proof 1): t hours = t blocks of r miles on the number line ---
blocks = [30 * k for k in range(0, 3)]
assert blocks == [0, 30, 60]                  # after 0, 1, 2 hours
for r in range(1, 30):
    for t in range(0, 10):
        assert sum([r] * t) == r * t          # t copies of r
assert 30 * F(1, 2) == 15                     # half an hour = half a block

# --- Proof 2: 60 miles out at 30, 60 back at 60 ---
t_out, t_back = F(60, 30), F(60, 60)
assert (t_out, t_back) == (2, 1)
assert 60 + 60 == 120 and t_out + t_back == 3
assert F(120, 3) == 40 == avg_speed([(60, 30), (60, 60)])
assert F(30 + 60, 2) == 45 != 40              # the trap in the hook
# hour by hour: 30, 30, 60 miles; level the bars: move 10 from the 60-bar to each 30-bar
hours = [30, 30, 60]
assert sum(hours) == 120
assert [30 + 10, 30 + 10, 60 - 10 - 10] == [40, 40, 40]
# the slow part takes twice as long
assert t_out == 2 * t_back
# the answer 40 is the same for ANY equal distance each way
for D in range(1, 200):
    assert avg_speed([(D, 30), (D, 60)]) == 40

# --- Example 1 (bank amc_practice_amc8_arithmetic_template:c1-406, no choices shown): 45 mph, 40 minutes ---
assert F(40, 60) == F(2, 3)
assert 45 // 3 == 15 and 45 % 3 == 0          # one hour's block cut into three 20-minute pieces
assert 15 + 15 == 30 == 45 * F(2, 3)
# trap: 40 minutes written as 0.4 h
assert 45 * F(4, 10) == 18

# --- Example 2 (adapted from bank amc_practice_amc8_arithmetic_template:c1-418: same numbers, new choices) ---
# Rosa: 1 km at 6, 1 km at 10, 1 km at 15 km/h. Choices: 3/20, 9, 10, 10 1/3, 20 -> 9 (B)
mins = [F(1, r) * 60 for r in (6, 10, 15)]
assert [F(1, 6), F(1, 10), F(1, 15)] == [F(1, r) for r in (6, 10, 15)]
assert mins == [10, 6, 4] and sum(mins) == 20
assert F(20, 60) == F(1, 3)
assert 3 / F(1, 3) == 3 * 3 == 9 == avg_speed([(1, 6), (1, 10), (1, 15)])
choices2 = [F(3, 20), F(9), F(10), F(31, 3), F(20)]
assert choices2.index(9) == 1
# wrong-choice stories ("if you ..., you'd get ...")
assert F(6 + 10 + 15, 3) == F(31, 3) == 10 + F(1, 3)   # average the three speeds
assert sorted([6, 10, 15])[1] == 10                    # pick the middle speed
assert sum(mins) == 20                                 # stop at the total time (minutes)
assert F(3, 20) == F(3) / 20                           # 3 km / 20 minutes, kilometers per MINUTE
assert F(3, 20) * 60 == 9                              # ...which is 9 km per hour after all

# --- Example 3 (bank amc_practice_amc8_arithmetic_template:c1-436, choice 16 replaced by 5) ---
# Pia: lap 1 at 4 m/s, lap 2 at 6 m/s, average for 3 laps 6 m/s. Choices 5, 6, 8, 10, 12 -> 12 (E)
L = 24
assert L % 4 == 0 and L % 6 == 0
assert F(L, 4) == 6 and F(L, 6) == 4
assert 3 * L == 72 and F(72, 6) == 12
assert 6 + 4 == 10 and 12 - 10 == 2
assert F(L, 2) == 12
assert avg_speed([(L, 4), (L, 6), (L, 12)]) == 6
# any lap length gives 12 (and 12 is the only speed that works)
for Lap in range(1, 500):
    left = F(3 * Lap, 6) - F(Lap, 4) - F(Lap, 6)
    assert left == F(Lap, 12) and F(Lap) / left == 12
    assert avg_speed([(Lap, 4), (Lap, 6), (Lap, 12)]) == 6
    for x in (5, 6, 8, 10):
        assert avg_speed([(Lap, 4), (Lap, 6), (Lap, x)]) != 6
choices3 = [5, 6, 8, 10, 12]
assert choices3.index(12) == 4
# wrong-choice stories
assert F(4 + 6 + 8, 3) == 6                   # make the three speeds average six -> 8 (the trap)
assert F(L, 8) == 3 and 6 + 4 + 3 == 13 > 12  # check 8: 13 seconds, too slow
assert 4 + 6 == 10                            # add the two speeds -> 10
assert F(4 + 6, 2) == 5                       # average the first two speeds -> 5
# 6 = just run lap three at the target speed: 6 + 4 + 4 = 14 seconds, too slow
assert F(L, 6) == 4 and 6 + 4 + 4 == 14 > 12

# --- Pro tips ---
# equal TIMES: the plain average works. 30 for 1 h + 60 for 1 h = 90 miles in 2 h
assert 30 * 1 + 60 * 1 == 90 and F(90, 2) == 45
for a in range(1, 80):
    for b in range(1, 80):
        for T in (1, 2, 3):
            assert F(a * T + b * T, 2 * T) == F(a + b, 2)
        # equal DISTANCES: round trip average = 2ab/(a+b), never above the plain average
        rt = avg_speed([(1, a), (1, b)])
        assert rt == F(2 * a * b, a + b)
        assert rt <= F(a + b, 2) and (rt == F(a + b, 2)) == (a == b)
assert 2 * 30 * 60 == 3600 and 30 + 60 == 90 and F(3600, 90) == 40

print("all checks pass")

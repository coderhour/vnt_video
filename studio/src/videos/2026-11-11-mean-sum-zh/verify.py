"""Verify every number in the Mean <-> sum formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product
import random


def mean(xs):
    return F(sum(xs), len(xs))


# --- Hook (original): 4 tests, mean 75; which 5th score raises the mean by exactly 2? ---
# Any 4 old scores with mean 75 work: the answer never depends on them.
random.seed(1)
for _ in range(2000):
    a, b, c = (random.randint(50, 100) for _ in range(3))
    d = 300 - a - b - c
    if not 0 <= d <= 100:
        continue
    assert mean([a, b, c, d]) == 75 and mean([a, b, c, d, 85]) == 77
hook_bars = [72, 81, 64, 83]   # brief.md Figure H (drawn, never labelled)
assert sum(hook_bars) == 300 and 85 not in hook_bars and mean(hook_bars + [85]) == 77
assert 4 * 75 == 300 and 75 + 5 * 2 == 85 and F(300 + 85, 5) == 77

# --- What it says: the mean of 3, 7, 4, 6 is 5 (proof towers too) ---
towers = [3, 7, 4, 6]
assert sum(towers) == 20 and mean(towers) == 5 and 5 * 4 == 20
# Leveling moves (pure translations of single blocks): 7 -> 3 gives 2 blocks, 6 -> 4 gives 1 block.
lv = towers[:]
for frm, to, k in [(1, 0, 2), (3, 2, 1)]:
    lv[frm] -= k
    lv[to] += k
    assert sum(lv) == 20          # the total never changes
assert lv == [5, 5, 5, 5]

# --- Proof part 1: level height L of any list satisfies L * count = sum ---
for xs in product(range(0, 6), repeat=4):
    L = mean(xs)
    assert L * len(xs) == sum(xs)

# --- Proof part 2: new mean = m + (v - m)/(n + 1), forwards from sum = mean * count ---
for n in range(1, 30):
    for m in [F(k, 3) for k in range(-30, 60)]:
        for v in range(-20, 40):
            old_sum = m * n
            new_sum = old_sum + v
            assert new_sum == m * (n + 1) + (v - m)          # split v into m + (v - m)
            assert new_sum / (n + 1) == m + (v - m) / (n + 1)
# and on real lists
for _ in range(3000):
    n = random.randint(1, 12)
    xs = [random.randint(0, 100) for _ in range(n)]
    v = random.randint(0, 100)
    m = mean(xs)
    assert mean(xs + [v]) == m + (v - m) / (n + 1)
# Towers picture: 4 towers at 5, new tower 10 -> extra 5 spread over 5 towers -> each +1 -> 6
assert 10 - 5 == 5 and F(5, 5) == 1 and 5 + 1 == 6 and mean([5, 5, 5, 5, 10]) == 6
assert 5 * 4 + 10 == 30 and F(30, 5) == 6
# Rearranged: v = m + (n + 1) * rise ; hook: 75 + 5 * 2 = 85, i.e. (v - 75)/5 = 2 -> v - 75 = 10
assert (85 - 75) / F(5) == 2 and 2 * 5 == 10 and 75 + 10 == 85

# --- Example 1 (bank amc_practice_amc8_mock_test_template:c2-693, d1, answer 11; choices hidden in the video) ---
bars = {"Ava": 5, "Ben": 8, "Cai": 3, "Dan": 9, "Eva": 6, "Fay": 7}   # read off the bank SVG (y=210 - 18.5*h)
svg_heights = {"Ava": 92.5, "Ben": 148.0, "Cai": 55.5, "Dan": 166.5, "Eva": 111.0, "Fay": 129.5}
for k in bars:
    assert svg_heights[k] == 18.5 * bars[k]
assert sum(bars.values()) == 38 and 7 * 7 == 49 and 49 - 38 == 11
assert mean(list(bars.values()) + [11]) == 7
# running sum as narrated: 5+8=13, +3=16, +9=25, +6=31, +7=38
run = [5]
for x in [8, 3, 9, 6, 7]:
    run.append(run[-1] + x)
assert run == [5, 13, 16, 25, 31, 38]
# towers view: level line at 7: blocks above 7: Ben 1, Dan 2 = 3; gaps below 7: Ava 2, Cai 4, Eva 1 = 7; 7 - 3 = 4 missing, and the 7th needs 7 + 4 = 11
above = sum(max(0, h - 7) for h in bars.values())
below = sum(max(0, 7 - h) for h in bars.values())
assert above == 3 and below == 7 and 7 + (below - above) == 11

# --- Example 2 (bank amc_practice_amc8_mixed_template:c1-180, d3): mean 84; scoring 100 -> mean 86; scoring 76 -> ? ---
# rise = (100 - 84)/k = 2, k = new count
assert 100 - 84 == 16
k = F(16, 2)
assert k == 8
assert (76 - 84) == -8 and F(-8, 8) == -1 and 84 - 1 == 83
# brute force over real lists: 7 old tests with mean 84
for _ in range(2000):
    xs = [random.randint(60, 100) for _ in range(6)]
    last = 7 * 84 - sum(xs)
    if not 0 <= last <= 100:
        continue
    xs.append(last)
    assert mean(xs) == 84 and mean(xs + [100]) == 86 and mean(xs + [76]) == 83
# n is forced: only 7 old tests (8 after) gives a 2-point rise
assert [n for n in range(1, 50) if F(100 - 84, n + 1) == 2] == [7]
choices2 = [80, 81, 82, 83, 84]
assert choices2[3] == 83
# wrong-choice stories ("if you ..., you'd get ...")
assert F(84 + 76, 2) == 80        # 80: average the old mean with the new score (treats all old tests as one)
assert 86 - F(100 - 76, 8) == 83  # second way: the two new scores differ by 24, the means by 24/8 = 3
assert 100 - 76 == 24 and F(24, 8) == 3
assert 84 - 3 == 81               # 81: take the 3-point gap off 84 instead of off 86
assert 84 - 2 == 82               # 82: take the 2-point rise off 84
assert 84 == 84                   # 84: assume one test can't move the mean

# --- Example 3 (bank amc_practice_amc8_mixed_template:c1-179, d4): adding 30 raises mean by 3; adding 6 lowers it by 1 ---
# k = new count (n + 1), m = old mean:  30 - m = 3k,  m - 6 = k  ->  30 - 6 = 4k
sols = [(m, n) for m in range(-50, 100) for n in range(1, 100)
        if F(30 - m, n + 1) == 3 and F(6 - m, n + 1) == -1]
assert sols == [(12, 5)]
assert 30 - 6 == 24 and F(24, 4) == 6 and 6 + 6 == 12 and 30 - 3 * 6 == 12
# real list check: 5 numbers with mean 12
xs = [10, 11, 12, 13, 14]
assert mean(xs) == 12 and mean(xs + [30]) == 15 and mean(xs + [6]) == 11
assert 12 + 3 == 15 and 12 - 1 == 11
choices3 = [10, 11, 12, 13, 18]
assert choices3[2] == 12
# wrong choices
assert 12 - 1 == 11               # 11: the mean AFTER adding 6, not the original
assert F(30 + 6, 2) == 18         # 18: average of the two added numbers
assert 30 - 12 == 18              # (18 is also how far 30 sits above the mean: 3 x 6)
# 10: plug in -> 6 is 4 below, so k = 4; then 30 is 20 above, rise 20/4 = 5, not 3
assert 10 - 6 == 4 and 30 - 10 == 20 and F(20, 4) == 5 != 3
# 13: 6 is 7 below, k = 7; 30 is 17 above, rise 17/7, not 3
assert 13 - 6 == 7 and 30 - 13 == 17 and F(17, 7) != 3

# --- Traps ---
# Trap 1 (hook numbers): dividing by the OLD count: 75 + 4*2 = 83 -> mean only rises to 383/5
assert 75 + 4 * 2 == 83 and F(300 + 83, 5) == F(383, 5) != 77
# Trap 2: mean of groups: 2 kids mean 10 + 8 kids mean 20 -> overall 18, not 15
assert 2 * 10 == 20 and 8 * 20 == 160 and F(20 + 160, 10) == 18 and F(10 + 20, 2) == 15
# ... it works only when the groups are the same size
for a, b in product(range(0, 30), repeat=2):
    for s in range(1, 6):
        assert F(a * s + b * s, 2 * s) == F(a + b, 2)
# Trap 3 (hook numbers): the new mean is not the average of the old mean and the new score
assert F(75 + 85, 2) == 80 != 77

# --- Pro tips ---
# Tip 1: shift: 97, 98, 102, 103, 105 -> minus 100: -3, -2, 2, 3, 5 -> sum 5 -> mean 1 -> 101
xs = [97, 98, 102, 103, 105]
d = [x - 100 for x in xs]
assert d == [-3, -2, 2, 3, 5] and sum(d) == 5 and F(5, 5) == 1 and mean(xs) == 101
# Tip 2: seven numbers in a row add to 140 -> mean 20 -> middle 20 -> 17..23
assert F(140, 7) == 20 and list(range(17, 24)) == [17, 18, 19, 20, 21, 22, 23] and sum(range(17, 24)) == 140
# rule: an odd count of evenly spaced numbers has mean = middle one
for start in range(-5, 6):
    for step in range(0, 5):
        for cnt in [1, 3, 5, 7, 9]:
            ys = [start + step * i for i in range(cnt)]
            assert mean(ys) == ys[cnt // 2]

# Tip 1 reason: the mean's distance from 100 is the mean of the distances
assert mean(xs) - 100 == mean(d)
# Short: only long-video numbers: 3,7,4,6 -> 5 (sum 20 = 5*4); tower 10 -> extra 5 over 5 towers -> 6; Ex1: 38, 7*7=49, 49-38=11
assert sum([3, 7, 4, 6]) == 20 == 5 * 4 and mean([5, 5, 5, 5, 10]) == 6 and 49 - 38 == 11

print("all checks pass")

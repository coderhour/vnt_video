"""Every number in narration.json / on screen for ep 12 "When AI Gets It Wrong" (math-ai, season finale).
Run: python3 studio/src/videos/2026-12-08-ai-wrong/verify.py"""
from fractions import Fraction as F
import random

# ---------------------------------------------------------------------------------------------------------------
# PART 1. The snow clue (a toy wolf-or-husky "AI" = one yes-or-no question: is there snow?).
# Each photo card = (animal, background). The rule only looks at the background.
def rule(photo):
    animal, ground = photo
    return 'wolf' if ground == 'snow' else 'husky'


PRACTICE = [('wolf', 'snow')] * 10 + [('husky', 'grass')] * 10    # every wolf photo has snow, no husky photo does
assert len(PRACTICE) == 20 and sum(a == 'wolf' for a, _ in PRACTICE) == 10
assert all(g == 'snow' for a, g in PRACTICE if a == 'wolf') and not any(g == 'snow' for a, g in PRACTICE if a == 'husky')
right_practice = sum(rule(p) == p[0] for p in PRACTICE)
assert right_practice == 20 and F(right_practice, 20) == 1          # "twenty out of twenty: one hundred percent"

HERO = ('husky', 'snow')                                            # the thumbnail / intro husky, sitting in snow
assert rule(HERO) == 'wolf' != HERO[0]                              # "Snow? The rule says: wolf." Wrong.

# TRY-IT 1: ten new photos, five wolves and five huskies.
NEW = [('wolf', 'snow')] * 2 + [('wolf', 'grass')] * 3 + [('husky', 'snow')] * 3 + [('husky', 'grass')] * 2
assert len(NEW) == 10 and sum(a == 'wolf' for a, _ in NEW) == 5 and sum(a == 'husky' for a, _ in NEW) == 5
groups = {k: sum(p == k for p in NEW) for k in [('wolf', 'snow'), ('wolf', 'grass'), ('husky', 'snow'), ('husky', 'grass')]}
assert list(groups.values()) == [2, 3, 3, 2]
right = [p for p in NEW if rule(p) == p[0]]
assert len(right) == 4 and set(right) == {('wolf', 'snow'), ('husky', 'grass')}   # 2 + 2 = 4 right
assert F(len(right), 10) == F(4, 10) == F(40, 100)                  # four tenths = forty percent
# slips a kid might make (said nowhere, but none of them is 4 / 40%): count the snowy photos, count the wrong ones
assert sum(g == 'snow' for _, g in NEW) == 5 and len(NEW) - len(right) == 6
# "A coin flip gets about fifty": guessing wolf/husky at random is right half the time on average.
assert sum(F(1, 2) for _ in NEW) / len(NEW) == F(1, 2)
# exact expected score of a fair coin on these 10 photos: 5 right (every photo has chance 1/2)
assert sum(F(1, 2) for _ in NEW) == 5

# The real study [LIME] (Ribeiro, Singh, Guestrin 2016): no counts said or shown (the fetched image counts were garbled).
LIME_YEAR = 2016

# ---------------------------------------------------------------------------------------------------------------
# PART 2. Too perfect: ep 5's bean plant (studio/src/videos/2026-12-07-ai-best-line/verify.py).
DATA = [(1, 3), (2, 4), (3, 7), (4, 10)]          # (day, cm): the practice days
A = lambda d: 2 * d + 1                           # rule A: double the day, add one (2 adjustable numbers: 2 and 1)
eA = [abs(A(d) - h) for d, h in DATA]
assert [A(d) for d, _ in DATA] == [3, 5, 7, 9] and eA == [0, 1, 0, 1]
assert sum(eA) == 2 and F(sum(eA), 4) == F(1, 2)   # "missed two dots by one each, total error two"; mean 1/2 (ep 5)
assert sum(e == 1 for e in eA) == 2


def wiggle(x):
    """The cubic through the four practice dots (Lagrange), exact."""
    s = F(0)
    for i, (xi, yi) in enumerate(DATA):
        t = F(yi)
        for j, (xj, _) in enumerate(DATA):
            if j != i:
                t *= F(x - xj, xi - xj)
        s += t
    return s


# Its rule: height = (−day³ + 9·day² − 17·day + 18) / 3: FOUR adjustable numbers (one per dot).
COEF = (F(-1, 3), F(9, 3), F(-17, 3), F(18, 3))
assert all(wiggle(x) == COEF[0] * x ** 3 + COEF[1] * x ** 2 + COEF[2] * x + COEF[3] for x in range(-3, 10))
assert len(COEF) == 4 and len(DATA) == 4
assert [wiggle(d) for d, _ in DATA] == [3, 4, 7, 10]
assert sum(abs(wiggle(d) - h) for d, h in DATA) == 0                # "total error: zero. Perfect!"

# "With four numbers to adjust, a curve can be bent through any four dots on four different days."
rng = random.Random(12)
for _ in range(200):
    days = rng.sample(range(1, 30), 4)
    hs = [rng.randint(-50, 50) for _ in days]
    # solve the 4x4 system exactly by Lagrange; check it hits every dot
    def cub(x, days=days, hs=hs):
        s = F(0)
        for i in range(4):
            t = F(hs[i])
            for j in range(4):
                if j != i:
                    t *= F(x - days[j], days[i] - days[j])
            s += t
        return s
    assert all(cub(d) == h for d, h in zip(days, hs))
# ...while a straight line (2 numbers) can't always: our 4 dots are not on one line (ep 5: slopes 1, 3, 3).
assert len({DATA[i + 1][1] - DATA[i][1] for i in range(3)}) > 1

# The curve really wiggles on the drawn range (days 0..7): down, up, then down (sampled every 0.01 day).
xs = [F(k, 100) for k in range(0, 701)]
ys = [wiggle(x) for x in xs]
turns = sum(1 for i in range(1, len(ys) - 1) if (ys[i] - ys[i - 1]) * (ys[i + 1] - ys[i]) < 0)
assert turns == 2
print('wiggle at days 0..7:', [str(wiggle(d)) for d in range(8)], '| lowest', float(min(ys)), '| highest', float(max(ys)))
assert wiggle(0) == 6 and min(ys) == -1 and float(max(ys)) < 11.1   # chart: x 0..7, y −2..14 fits
assert float(min(y for x, y in zip(xs, ys) if x <= 4)) > 2.9   # its dip near day 1 stays above 2.9 cm

# New days the rules never saw: the plant measures 12 cm on day 5 and 13 cm on day 6.
TEST = [(5, 12), (6, 13)]
assert [A(d) for d, _ in TEST] == [11, 13]                          # "double five is ten, add one: eleven"; day 6: 13
assert 2 * 5 == 10 and 2 * 6 == 12
assert [wiggle(d) for d, _ in TEST] == [11, 8]                      # day 5: also 11 (a tie); day 6: 8 ("the plant shrinks?")
eA_new = [abs(A(d) - h) for d, h in TEST]
eW_new = [abs(wiggle(d) - h) for d, h in TEST]
assert eA_new == [1, 0] and eW_new == [1, 5]                        # day 5: both off by one; day 6: 0 vs 5
assert wiggle(6) < wiggle(5)                                        # "the curve bends down"
assert wiggle(7) == -1                                              # "minus one centimeter on day seven"

# TRY-IT 2: mean error on the two new days.
mA, mW = F(sum(eA_new), 2), F(sum(eW_new), 2)
assert sum(eA_new) == 1 and mA == F(1, 2)                           # "one plus zero is one, divided by two: one half"
assert sum(eW_new) == 6 and mW == 3                                 # "one plus five is six, divided by two: three"
assert mA < mW                                                      # rule A wins on new days
assert sum(abs(wiggle(d) - h) for d, h in DATA) < sum(eA)           # ...the wiggle won on practice days
assert mA == F(sum(eA), 4)                                          # "rule A: one half on practice days too"

# ---------------------------------------------------------------------------------------------------------------
# math-used: four out of ten is forty percent; the mean.
assert F(4, 10) * 100 == 40
# summary: "all twelve episodes"
assert len(['pixels', 'word-map', 'closeness', 'neuron', 'best-line', 'downhill', 'next-word', 'creativity-dial',
            'edges', 'layers', '20-questions', 'wrong']) == 12

# ---------------------------------------------------------------------------------------------------------------
# End challenge (answer in the pinned comment): a rule perfect on its 6 practice examples; on 4 new examples its
# errors are 1, 7, 0 and 4 cm. Mean error on the new examples?
CH_PRACTICE = 6
CH_NEW = [1, 7, 0, 4]
total = sum(CH_NEW)
ans = F(total, len(CH_NEW))
assert total == 12 and ans == 3
slips = {
    'A practice score (perfect)': 0,
    'B divides by the 6 practice examples': F(total, CH_PRACTICE),
    'D skips the zero (divides by 3)': F(total, sum(e != 0 for e in CH_NEW)),
    'E forgot to divide (the total)': total,
}
assert slips['B divides by the 6 practice examples'] == 2 and slips['D skips the zero (divides by 3)'] == 4
CHOICES = [0, 2, 3, 4, 12]
assert sorted(CHOICES) == CHOICES and len(set(CHOICES)) == 5
assert [c for c in CHOICES if c == ans] == [3] and CHOICES.index(3) == 2          # C
assert all(v != ans for v in slips.values()) and sorted(list(slips.values()) + [ans]) == CHOICES
# other slips must not land on 3 either: the middle of the sorted errors (median), the biggest error, the last one
srt = sorted(CH_NEW)
assert F(srt[1] + srt[2], 2) == F(5, 2) != ans and max(CH_NEW) == 7 != ans and 3 not in CH_NEW
# not the try-it's numbers (1 + 0 and 1 + 5 over 2 days)
assert CH_NEW != eA_new + eW_new
print('all checks pass')

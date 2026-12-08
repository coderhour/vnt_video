"""Every number in narration.json / on screen for ep 5 "How Does AI Learn? It Measures Its Mistakes" (math-ai).
Run: python3 studio/src/videos/2026-12-07-ai-best-line/verify.py"""
from fractions import Fraction as F

# 1. Toy data: a bean plant's height (cm) on days 1-4. Slightly messy: not on one straight line.
DATA = [(1, 3), (2, 4), (3, 7), (4, 10)]
DAYS = [d for d, _ in DATA]
REAL = [h for _, h in DATA]
(x1, y1), (x2, y2), (x3, y3) = DATA[:3]
assert any((DATA[i + 1][1] - DATA[i][1]) != (DATA[1][1] - DATA[0][1]) for i in range(3))  # slopes 1, 3, 3: not one line


def rule(times, plus):
    return lambda d: times * d + plus


def errors(f, data=DATA):
    return [abs(f(d) - h) for d, h in data]  # error = how far off (a distance, never negative)


A = rule(2, 1)   # "double the day, then add one"
B = rule(3, 0)   # "triple the day"

# 2. Rule A, day by day (error scene + try-it 1).
assert [A(d) for d in DAYS] == [3, 5, 7, 9]
assert A(1) == 2 * 1 + 1 == 3 and REAL[0] == 3                      # day 1: perfect
assert A(4) == 2 * 4 + 1 == 9 and REAL[3] == 10 and 10 - 9 == 1      # day 4: one too low
assert A(2) == 2 * 2 + 1 == 5 and REAL[1] == 4 and 5 - 4 == 1        # TRY-IT 1: guesses 5, one too high, error 1
assert A(2) - REAL[1] > 0 and A(4) - REAL[3] < 0                     # one too high, one too low: both error 1
assert A(3) == 7 and REAL[2] == 7                                    # day 3: error 0
eA = errors(A)
assert eA == [0, 1, 0, 1] and sum(eA) == 2

# 3. Rule B (try-it 2): guesses 3, 6, 9, 12; errors 0, 2, 2, 2; total 6. All too high.
assert [B(d) for d in DAYS] == [3, 6, 9, 12]
eB = errors(B)
assert eB == [0, 2, 2, 2] and sum(eB) == 6
assert all(B(d) >= h for d, h in DATA)
assert sum(eA) < sum(eB)  # A wins, no tie

# 4. Both lines miss some dots.
assert sum(e > 0 for e in eA) == 2 and sum(e > 0 for e in eB) == 3

# 5. Mean error: A 2/4 = 1/2 cm, B 6/4 = 1 1/2 cm.
assert F(sum(eA), 4) == F(1, 2) and F(sum(eB), 4) == F(3, 2)

# 6. Squared errors: 1 -> 1, 2 -> 4; totals A 2, B 12.
assert 1 ** 2 == 1 and 2 ** 2 == 4
assert sum(e * e for e in eA) == 2 and sum(e * e for e in eB) == 12

# 7. Learning loop on "double the day, add __": add 0 -> 4, add 1 -> 2 (keep), add 2 -> 4 (worse, undo).
fam = {b: sum(errors(rule(2, b))) for b in range(0, 11)}
print('double the day, add b -> total error', fam)
assert fam[0] == 4 and fam[1] == 2 and fam[2] == 4
assert errors(rule(2, 0)) == [1, 0, 1, 2] and errors(rule(2, 2)) == [1, 2, 1, 0]
assert min(fam.values()) == 2 and [b for b, v in fam.items() if v == 2] == [1]  # add 1 is the unique best of this family
# NOT claimed in the episode: that 2d+1 is THE best line. Brute force over lines (0.05 grid): the smallest total is 2,
# but many lines tie with it (e.g. "triple the day, take away two": 1, 4, 7, 10 -> errors 2, 0, 0, 0). So the script
# says only "rule A wins" (against B) and "add one" is best of the "double the day, add __" dial.
best = min((sum(abs(F(m, 20) * d + F(c, 20) - h) for d, h in DATA), m, c) for m in range(0, 81) for c in range(-40, 81))
assert best[0] == 2 and sum(errors(rule(3, -2))) == 2

# 8. Prediction: day 5 -> 11 cm (next to the data). Day 1000 -> 2001 cm, about 20 m.
assert A(5) == 2 * 5 + 1 == 11
assert A(1000) == 2 * 1000 + 1 == 2001 and abs(2001 / 100 - 20) < 0.05

# 9. Scale facts: "millions of examples", "the biggest AIs have billions of adjustable numbers" (sources in brief.md).
assert 175_000_000_000 >= 1_000_000_000      # GPT-3: 175 billion parameters (Brown et al. 2020)
# "millions of examples": the ImageNet challenge "spans ... millions of images" (Russakovsky et al. 2015, arXiv:1409.0575).

# 10. End challenge: "triple the day" on (1, 4), (2, 5), (3, 10).
CH = [(1, 4), (2, 5), (3, 10)]
assert [B(d) for d, _ in CH] == [3, 6, 9]
eC = errors(B, CH)
assert eC == [1, 1, 1] and sum(eC) == 3
signed = sum(h - B(d) for d, h in CH)
assert signed == 1 and F(sum(eC), 3) == 1          # slip A: signed errors 1 - 1 + 1, or the mean
assert B(3) == 9                                   # slip C: day 3's guess
assert sum(B(d) for d, _ in CH) == 18              # slip D: adding the guesses
assert sum(h for _, h in CH) == 19                 # slip E: adding the heights
choices = [1, 3, 9, 18, 19]
assert [c for c in choices if c == sum(eC)] == [3] and len(set(choices)) == 5
print('all checks pass')

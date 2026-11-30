"""AMC 8 Core Strategies #5: Estimate and eliminate. Checks for every number said in the video.
Sources: demo = amc_practice_amc8_arithmetic_template:c1-696; ex1 = amc_practice_amc8_arithmetic_template:c1-730;
ex2 = amc_practice_amc8_arithmetic_template:c1-737; ex3 (hook) = amc_practice_amc8_arithmetic_template:c1-738;
trap 1 = arithmetic c1-698; trap 2 = arithmetic c1-713;
challenge (answered in the next video) = arithmetic c1-718."""
from fractions import Fraction as F
from math import prod


def closest(x, choices):
    d = [abs(x - c) for c in choices]
    i = d.index(min(d))
    assert sorted(d)[1] > min(d)  # unique
    return i


# demo: 3.1 * 59.8 / 0.298
x = 3.1 * 59.8 / 0.298
ch = [6, 60, 200, 600, 6000]
assert closest(x, ch) == 3 and 600 < x < 640
assert 3 * 60 == 180 and F(180) / F(3, 10) == 600
assert 180 / 3 == 60 and F(180) / F(3, 100) == 6000          # wrong choices B, E
assert all(c < 300 for c in (6, 200))                         # "just too small"
moves = [abs(3.1 - 3) / 3.1, abs(59.8 - 60) / 59.8, abs(0.298 - 0.3) / 0.298]
assert all(m < 0.04 for m in moves)                           # "each number moved by less than four percent"
assert 600 / 200 == 3 and 6000 / 600 == 10 and x / 200 < 6000 / x   # the nearest other choice (by ratio) is 200, 3x smaller
assert abs(x / 600 - 1) < 0.04                                # all the nudges together are small

# ex1: milk jugs
liters1 = 1187 * 0.24
jugs = liters1 * 5 / 3.8
ch = [75, 285, 375, 1424, 5700]
assert closest(jugs, ch) == 2
assert 1200 * F(1, 4) == 300 and 300 * 5 == 1500 and F(1500, 4) == 375
assert round(liters1 / 3.8) == 75          # A: one day of jugs
assert round(liters1) == 285               # B: one day of liters
assert round(liters1 * 5) == 1424          # D: five days of liters
assert 5700 > liters1 * 5                  # E: more jugs than liters, but each jug holds 3.8 > 1 liter
top_up = (1200 / 1187) * (0.25 / 0.24)
jug_up = 4 / 3.8
assert top_up > 1 and jug_up > 1 and abs(top_up / jug_up - 1) < 0.002   # errors nearly cancel

# ex2: 10^12 / 2^40
v = F(10**12, 2**40)
ch = [F(1, 2), F(8, 10), F(9, 10), F(1), F(11, 10)]
assert closest(v, ch) == 2 and 2**10 == 1024
assert 2**40 == (2**10)**4 and 1000**4 == 10**12 and 2**40 > 10**12 and v < 1
assert round(1.024**2, 2) == 1.05 and round(1.024**4, 1) == 1.1
assert round(1 / 1.1, 2) == 0.91
assert float(F(2**40, 10**12)) < 1.25 < 2   # B needs 1.25 times, A needs twice
assert F(10**12, 10**12) == 1 and round(2**40 / 10**12, 1) == 1.1   # D trap (exactly 1000), E flipped

# ex3: P = 1/2 * 3/4 * ... * 99/100
P = prod(F(2 * k - 1, 2 * k) for k in range(1, 51))
assert len(range(1, 51)) == 50                                   # fifty fractions
ch = [F(1, 10000), F(1, 100), F(8, 100), F(1, 2), F(1)]
assert closest(P, ch) == 2
assert F(1, 2) * F(3, 4) == F(3, 8) and P < F(3, 8) < F(1, 2)    # cross out 1 and 0.5
Q = prod(F(2 * k, 2 * k + 1) for k in range(1, 51))             # 2/3 * 4/5 * ... * 100/101
assert all(F(2 * k - 1, 2 * k) < F(2 * k, 2 * k + 1) for k in range(1, 51))
assert P < Q and P * Q == F(1, 101) and P * P < F(1, 101) < F(1, 100) and P < F(1, 10)
R = F(1, 2) * prod(F(2 * k - 2, 2 * k - 1) for k in range(2, 51))  # 1/2 * 2/3 * 4/5 * ... * 98/99
assert all(F(2 * k - 1, 2 * k) > F(2 * k - 2, 2 * k - 1) for k in range(2, 51))
assert R < P and P * R == F(1, 200) == F(5, 1000)
assert F(7, 100) ** 2 == F(49, 10000) < F(5, 1000) and P > F(7, 100)
assert F(7, 100) < P < F(1, 10)
assert F(1, 200) < P * P < F(1, 100)     # B: 0.01 is the bound for P squared, not for P
assert F(1, 10000) < F(7, 100)           # A: far too small

# trap 1: 1 / 0.0198
assert closest(1 / 0.0198, [0.02, 0.5, 5, 50, 500]) == 3
assert F(1) / F(2, 100) == 50 and F(1) / F(2, 1000) == 500

# trap 2: 1.01^10
y = 1.01**10
assert closest(y, [1.01, 1.1, 1.2, 2, 10.1]) == 1 and 1.1 < y < 1.15
assert 1 not in [1.01, 1.1, 1.2, 2, 10.1]   # "that's not even a choice"
assert abs(1.01 * 10 - 10.1) < 1e-12         # E multiplies by ten

# pro tip 2: 49 * 61 vs 50 * 60
assert 50 * 60 == 3000 and 49 * 61 == 2989

# challenge: seconds in 100 years, choices 3e7 .. 3e11
sec = 100 * 365 * 24 * 3600
assert closest(sec, [3e7, 3e8, 3e9, 3e10, 3e11]) == 2
assert 24 * 3600 == 86400 and 365 * 90000 == 32_850_000
print("all estimate checks pass")

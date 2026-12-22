"""Checks for 2026-12-22-slopes-through-2-5 (amc_practice_amc10_mixed_template:c1-571). Run: python3 verify.py"""
from fractions import Fraction as F
import math

def intercepts(p, q, m):
    m = F(m)
    return p - q / m, q - p * m          # x-intercept, y-intercept

def area(p, q, m):
    a, b = intercepts(p, q, m)
    return abs(a * b) / 2

# ---- main question: point (2, 5), bound 20 ----
P, Q, B = 2, 5, 20
for m in range(-200, 201):
    if m == 0: continue
    assert area(P, Q, m) == F((2*m - 5)**2, 2*abs(m))          # area formula on screen
    assert area(P, Q, m) > 0                                     # never through the origin
good = [m for m in range(-10000, 10001) if m != 0 and area(P, Q, m) <= B]
assert good == list(range(1, 15)), good
ANSWER = len(good); assert ANSWER == 14
choices = [13, 14, 15, 16, 28]; assert choices.index(ANSWER) == 1  # choice B, correct_index 1

# intercepts / table values used on screen
assert intercepts(2, 5, 1) == (-3, 3) and area(2, 5, 1) == F(9, 2)
assert intercepts(2, 5, 2) == (F(-1, 2), 1) and area(2, 5, 2) == F(1, 4)
assert area(2, 5, 3) == F(1, 6) and area(2, 5, 10) == F(45, 4)
assert intercepts(2, 5, 14) == (F(23, 14), -23) and area(2, 5, 14) == F(529, 28) and 18 < F(529, 28) < 19
assert intercepts(2, 5, 15) == (F(5, 3), -25) and area(2, 5, 15) == F(125, 6) and F(125, 6) > 20
table = {m: area(2, 5, m) for m in range(1, 17)}
assert all(table[m] <= 20 for m in range(1, 15)) and all(table[m] > 20 for m in (15, 16))
assert max(table[m] for m in range(1, 15)) == F(529, 28)
# split: area = 2m - 10 + 25/(2m) (uphill), 2k + 10 + 25/(2k) (downhill, slope -k)
for k in range(1, 300):
    assert area(2, 5, k) == 2*k - 10 + F(25, 2*k)
    assert area(2, 5, -k) == 2*k + 10 + F(25, 2*k)
    assert area(2, 5, -k) - area(2, 5, k) == 20              # downhill = uphill + 20 (= 2*p*q)
    if k >= 15: assert 2*k - 10 >= 20
# downhill near misses
assert area(2, 5, -1) == F(49, 2) and area(2, 5, -2) == F(81, 4) and area(2, 5, -3) == F(121, 6) and area(2, 5, -4) == F(169, 8)
assert min(area(2, 5, -k) for k in range(1, 1000)) == F(121, 6)
# continuous minimum of downhill area is exactly 20 at slope -5/2 (not an integer)
assert area(2, 5, F(-5, 2)) == 20
assert intercepts(2, 5, -2) == (F(9, 2), 9)                    # hook figure line (slope -2)

# Solution 2: quadratic f(m) = 4m^2 - 60m + 25 <= 0
f = lambda m: 4*m*m - 60*m + 25
for m in range(1, 300):
    assert (area(2, 5, m) <= 20) == (f(m) <= 0)
    assert (area(2, 5, -m) <= 20) == (4*m*m - 20*m + 25 <= 0) and 4*m*m - 20*m + 25 == (2*m - 5)**2
assert f(1) == f(14) == -31 and f(0) == f(15) == 25 and F(60, 8) == F(15, 2)
r1, r2 = 7.5 - 5*math.sqrt(2), 7.5 + 5*math.sqrt(2)
assert 0.42 < r1 < 0.43 and 14.57 < r2 < 14.58

# traps
assert 14 - 1 == 13                                              # A: fence-post slip
assert 14 + 1 == 15                                              # C: count slope 15 (125/6 > 20)
assert round(float(area(2, 5, -2))) == 20 and round(float(area(2, 5, -3))) == 20 and 14 + 2 == 16   # D: rounding near misses
assert 2 * 14 == 28                                              # E: also slopes -1..-14
assert all(area(2, 5, -k) > 20 for k in range(1, 15))

# ---- variant: point (1, 3), bound 8 ----
vgood = [m for m in range(-10000, 10001) if m != 0 and area(1, 3, m) <= 8]
up = [m for m in vgood if m > 0]; down = [m for m in vgood if m < 0]
assert up == list(range(1, 22)) and down == list(range(-9, 0))
VAR = len(vgood); assert VAR == 30
g = lambda m: m*m - 22*m + 9
for m in range(1, 300):
    assert area(1, 3, m) == F((m - 3)**2, 2*m)
    assert (area(1, 3, m) <= 8) == (g(m) <= 0)
    assert (area(1, 3, -m) <= 8) == ((m - 1)*(m - 9) <= 0) and m*m - 10*m + 9 == (m - 1)*(m - 9)
assert g(1) == g(21) == -12 and g(0) == g(22) == 9
assert area(1, 3, -1) == 8 and area(1, 3, -9) == 8               # both downhill ends exactly 8
assert area(1, 3, 21) == F(54, 7) and area(1, 3, 22) == F(361, 44) > 8
assert all(area(1, 3, -k) - area(1, 3, k) == 6 for k in range(1, 100))   # 2*p*q = 6 < 8, so downhill can count

print("all checks pass: answer", ANSWER, "(B); variant", VAR)

"""Checks for amc_practice_amc10_mock_test_template:c2-098 (answer 336, choice B) and the variant (n=14 -> 165)."""
from fractions import Fraction as Fr
import itertools

def G(s, n=20):
    return sum(abs(s - k) for k in range(1, n + 1))

def F(x, y, n=20):
    return G(x, n) + G(y, n) + G(x + y, n)

# --- brute force: F is convex piecewise linear; its kinks are the lines x=a, y=b, x+y=c
# (a, b, c whole numbers), so every corner has whole-number x and y. Scan whole numbers,
# then also a fine rational grid (step 1/4) to be safe.
best = min((F(x, y), x, y) for x in range(-10, 31) for y in range(-10, 31))
assert best[0] == 336, best
argmins = [(x, y) for x in range(-10, 31) for y in range(-10, 31) if F(x, y) == 336]
assert argmins == [(7, 7)], argmins
fine = min(F(Fr(i, 4), Fr(j, 4)) for i in range(-8, 100) for j in range(-8, 100))
assert fine == 336, fine

choices = [330, 336, 338, 342, 390]
correct_index = 1
assert choices[correct_index] == 336

# --- solution 1: x = y = t, F = 2 * (distance from t to 40 points: 1..20 and 1/2..10)
for t in [Fr(i, 4) for i in range(0, 60)]:
    pts = [Fr(k) for k in range(1, 21)] + [Fr(k, 2) for k in range(1, 21)]
    assert F(t, t) == 2 * sum(abs(t - p) for p in pts)
pts = sorted([Fr(k) for k in range(1, 21)] + [Fr(k, 2) for k in range(1, 21)])
assert len(pts) == 40 and pts[19] == 7 and pts[20] == 7          # 20th and 21st points are both 7
assert sum(1 for p in pts if p < 7) == 19 and sum(1 for p in pts if p > 7) == 19
assert sum(1 for p in pts if p == 7) == 2                          # 7 from the list, 14/2 from the halves
assert G(7) == 112 and G(14) == 112 and 21 + 91 == 112
assert sum(abs(7 - Fr(k, 2)) for k in range(1, 21)) == 56 and 2 * (112 + 56) == 336
assert F(7, 7) == 112 + 112 + 112 == 336
# the symmetry (averaging) step: F((x+y)/2, (x+y)/2) <= F(x, y)
for x in range(-3, 24):
    for y in range(-3, 24):
        m = Fr(x + y, 2)
        assert F(m, m) <= F(x, y)

# --- solution 2: whole-number formula G(s) = s^2 - 21 s + 210 for whole s from 0 to 20
for s in range(0, 21):
    assert G(s) == s * s - 21 * s + 210 == (s - 1) * s // 2 + (20 - s) * (21 - s) // 2
assert G(22) == 230 != 22*22 - 21*22 + 210  # formula stops working past 21
for x in range(0, 21):
    for y in range(0, 21 - x):
        assert F(x, y) == x*x + y*y + (x+y)**2 - 42*(x+y) + 630
        assert 2 * F(x, y) == 2*336 + 3*(x+y-14)**2 + (x-y)**2   # two squares
for t in range(0, 11):
    assert F(t, t) == 6*t*t - 84*t + 630 == 6*(t-7)**2 + 336
assert 6*7*7 - 84*7 + 630 == 336 and 6*49 == 294 and 84*7 == 588
# fixed sum -> equal parts make x^2 + y^2 smallest
assert 6*6 + 8*8 == 100 and 7*7 + 7*7 == 98
# outside 0..20: x+y > 20 or x > 20 costs at least 390; a negative x slides to 0 at no extra cost
for x in range(-10, 31):
    for y in range(-10, 31):
        if x > 20 or y > 20 or x + y > 20:
            assert F(x, y) >= 390
        if x < 0:
            assert F(0, y) <= F(x, y)
        if y < 0:
            assert F(x, 0) <= F(x, y)

# --- the table along x = y = t
table = {t: F(t, t) for t in range(5, 10)}
assert table == {5: 360, 6: 342, 7: 336, 8: 342, 9: 360}, table
assert {t: G(t) for t in range(5, 11)} == {5: 130, 6: 120, 7: 112, 8: 106, 9: 102, 10: 100}

# --- traps
assert G(10) == 100 and G(11) == 100 and G(Fr(21, 2)) == 100   # each part alone: best 100 at the middle
assert F(10, 10) == 100 + 100 + 190 == 390                     # everyone to the middle
assert F(11, 11) == 2*100 + G(22) and G(22) == 230 and F(11,11) == 430
assert F(6, 6) == 342 and F(8, 8) == 342                       # one step off on the diagonal
assert F(6, 6) == 120 + 120 + 102 and F(8, 8) == 106 + 106 + 130
assert F(7, 6) == 338 == 112 + 120 + 106                       # one step off the diagonal
assert F(Fr(13, 2), Fr(13, 2)) == 338
assert 330 < 336                                               # below the floor: impossible
assert 100 + 100 + 100 == 300                                  # three separate bests can't all happen at once
assert G(20) == 190

# --- variant: k = 1..14
V = min((F(x, y, 14), x, y) for x in range(-5, 25) for y in range(-5, 25))
assert V == (165, 5, 5), V
assert min(F(Fr(i, 4), Fr(j, 4), 14) for i in range(-4, 70) for j in range(-4, 70)) == 165
vp = sorted([Fr(k) for k in range(1, 15)] + [Fr(k, 2) for k in range(1, 15)])
assert len(vp) == 28 and vp[13] == 5 and vp[14] == 5
assert G(5, 14) == 10 + 45 == 55 and G(10, 14) == 45 + 10 == 55
assert F(5, 5, 14) == 55 + 55 + 55 == 165
for s in range(0, 15):
    assert G(s, 14) == s*s - 15*s + 105
for t in range(0, 8):
    assert F(t, t, 14) == 6*t*t - 60*t + 315 == 6*(t-5)**2 + 165
assert F(7, 7, 14) == 2*G(7, 14) + G(14, 14) == 2*49 + 91 == 189   # "middle" trap for the variant
print("all checks pass: answer 336 (B) at x = y = 7; variant 165 at x = y = 5")

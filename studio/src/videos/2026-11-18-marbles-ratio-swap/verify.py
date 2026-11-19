"""Verify 2026-11-18-marbles-ratio-swap (amc_practice_amc8_mixed_template:c1-155).

Red:blue = 5:3. Maria takes out some red and puts in twice as many blue. Now red:blue = 3:5.
Smallest possible starting total? Choices: A 40, B 64, C 80, D 88, E 96. Bank correct_index = 3 (D).
"""
from fractions import Fraction as F

CHOICES = [40, 64, 80, 88, 96]


def works(total, per_red=2):
    """Brute force: is there a whole x >= 1 with (red - x) : (blue + per_red*x) = 3:5?"""
    if total % 8:
        return []
    k = total // 8
    red, blue = 5 * k, 3 * k
    return [x for x in range(1, red) if F(red - x, blue + per_red * x) == F(3, 5)]


# --- answer by brute force over every starting total
good = [t for t in range(1, 1000) if works(t)]
assert good[0] == 88, good[:5]
assert CHOICES.index(good[0]) == 3
assert good[:3] == [88, 176, 264]           # every 8 * 11 * n
assert works(88) == [16]
print("answer: 88 (choice D); valid totals start", good[:3])

# --- Solution 1: parts of size k, take out x, put in 2x
k, x = 11, 16
assert 5 * (5 * k - x) == 3 * (3 * k + 2 * x)        # five times new red = three times new blue
assert (25, 5, 9, 6) == (5 * 5, 5 * 1, 3 * 3, 3 * 2)  # 25k - 5x = 9k + 6x
assert 25 - 9 == 16 and 6 + 5 == 11                   # 16k = 11x
assert 16 == 2 * 2 * 2 * 2                            # no 11 inside 16
for kk in range(1, 50):
    whole = (16 * kk) % 11 == 0
    assert whole == (kk % 11 == 0)
assert 16 * 11 == 11 * 16                             # k = 11 -> x = 16
assert (5 * 11, 3 * 11) == (55, 33)
assert (55 - 16, 33 + 2 * 16) == (39, 65) and 2 * 16 == 32
assert (39, 65) == (3 * 13, 5 * 13)
assert 55 + 33 == 88 == 8 * 11
assert 3 * 5 == 15 == 5 * 3                           # "both are fifteen parts"
print("solution 1: 16k = 11x, k = 11, x = 16, 55/33 -> 39/65")

# --- Solution 2: points (red = 2, blue = 1) never change
def points(r, b, pr=2):
    return pr * r + b
for kk in range(1, 30):
    for xx in range(1, 5 * kk):
        assert points(5 * kk, 3 * kk) == points(5 * kk - xx, 3 * kk + 2 * xx)
assert 2 * 5 + 3 == 13 and 2 * 3 + 5 == 11            # 13k points, 11m points
m = 13
assert 13 * 11 == 11 * m                              # 13k = 11m, k = 11, m = 13
assert (3 * m, 5 * m) == (39, 65)
assert 5 * 11 - 3 * m == 16                           # x comes out as 16
print("solution 2: 13k = 11m, k = 11, m = 13, points =", 13 * 11)

# --- traps: every choice is 8k; only k = 11 works
for c in CHOICES:
    assert c % 8 == 0
    kk = c // 8
    print(f"  choice {c} = 8 x {kk}: red {5*kk}, blue {3*kk}, 16k/11 = {F(16*kk, 11)}, works={bool(works(c))}")
    assert bool(works(c)) == (c == 88)
assert [c // 8 for c in CHOICES] == [5, 8, 10, 11, 12]
assert (5 * 5, 3 * 5, 16 * 5) == (25, 15, 80) and 80 % 11 != 0   # choice A story
assert 8 * 22 == 176 and works(176)                               # next box that works
assert not any(works(t) for t in range(1, 176) if t != 88)

# --- variant: 3:2 -> 1:2, take out some red, put in THREE times as many blue
vgood = [t for t in range(1, 500) if t % 5 == 0 and (lambda kk: any(
    F(3 * kk - xx, 2 * kk + 3 * xx) == F(1, 2) for xx in range(1, 3 * kk)))(t // 5)]
assert vgood[0] == 25, vgood[:3]
assert 3 * 3 + 2 == 11 and 3 * 1 + 2 == 5        # 11k points, 5m points (red worth 3)
for kk in range(1, 30):
    for xx in range(1, 3 * kk):
        assert points(3 * kk, 2 * kk, 3) == points(3 * kk - xx, 2 * kk + 3 * xx, 3)
kv = 5
assert 11 * kv == 5 * 11 == 55                    # 5m = 55 -> m = 11
mv = 11
assert (3 * kv, 2 * kv) == (15, 10) and 15 + 10 == 25
assert 15 - mv == 4 and 3 * 4 == 12 and 10 + 12 == 22 == 2 * mv
assert F(11, 22) == F(1, 2)
print("variant: 3:2 -> 1:2, three blue per red -> 25 (15 red, 10 blue; 4 out, 12 in)")
print("all checks pass")

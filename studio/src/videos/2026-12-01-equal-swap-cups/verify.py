"""Verify amc_practice_amc8_arithmetic_template:c1-396 (equal swap between two juice cups)."""
from fractions import Fraction as F

CHOICES = [60, 100, 120, 150, 200]
CORRECT_INDEX = 2


def after_swap(va, pa, vb, pb, x):
    """Juice percent of each cup after swapping x mL each way (exact)."""
    ja = pa * (va - x) + pb * x
    jb = pb * (vb - x) + pa * x
    return ja / va, jb / vb, ja, jb


# Brute force over every whole and half mL from 0 to 200 (x can't exceed the smaller cup)
VA, PA, VB, PB = 300, F(10, 100), 200, F(60, 100)
sols = [F(k, 2) for k in range(0, 2 * VB + 1) if after_swap(VA, PA, VB, PB, F(k, 2))[0] == after_swap(VA, PA, VB, PB, F(k, 2))[1]]
assert sols == [120], sols
assert CHOICES[CORRECT_INDEX] == 120
# also: percent gap is strictly monotone in x, so 120 is the only real solution
gap = lambda x: after_swap(VA, PA, VB, PB, x)[0] - after_swap(VA, PA, VB, PB, x)[1]
assert all(gap(F(k)) < gap(F(k + 1)) for k in range(200))

# Solution 1 numbers as spoken
assert PA * VA == 30 and PB * VB == 120          # 10% of 300 = 30, 60% of 200 = 120
assert 30 + 120 == 150 and F(150, 500) == F(30, 100)   # whole mix 30%
assert F(30, 100) * 300 == 90                     # cup A must end with 90
assert PB - PA == F(1, 2)                         # gains 6/10 x - 1/10 x = 5/10 x = half of x
assert 90 - 30 == 60 and 60 * 2 == 120            # needs 60 more; half x = 60 -> x = 60 x 2
pa, pb, ja, jb = after_swap(VA, PA, VB, PB, 120)
assert ja == 90 and jb == 60 and pb == F(30, 100) and pa == F(30, 100)  # B loses 60 of 120, keeps 60 of 200 = 30%
assert 120 - 120 * F(1, 2) == 60

# Solution 2: mix ratio, A drink : B drink = 300 : 200 -> B drink is 2/5 of the whole
assert F(200, 500) == F(2, 5) and F(2, 5) * 300 == 120
# "doesn't depend on the percents, as long as they differ": random percent pairs
import itertools
for p, q in itertools.product(range(0, 101, 5), repeat=2):
    if p == q:
        continue
    a, b, _, _ = after_swap(300, F(p, 100), 200, F(q, 100), 120)
    assert a == b
    # and 120 is the only swap that works
    assert all(after_swap(300, F(p, 100), 200, F(q, 100), F(k))[0] != after_swap(300, F(p, 100), 200, F(q, 100), F(k))[1]
               for k in range(0, 201) if k != 120)
# cup B ends 120 A drink : 80 B drink, also 3 : 2
assert (120, 200 - 120) == (120, 80) and F(80, 200) == F(2, 5)

# Traps, as spoken
# 60: "cup A needs sixty more mL of juice, so pour sixty" ; sixty swapped only adds thirty
assert 90 - 30 == 60 and 60 * F(1, 2) == 30
assert after_swap(VA, PA, VB, PB, 60)[2] == 60    # A only reaches 60 mL of juice
# 100: forgot the juice leaving A: 30 + 6/10 x = 90 -> x = 100 ; real swap of 100 gives A 80 < 90
x = (90 - 30) / F(6, 10)
assert x == 100
assert after_swap(VA, PA, VB, PB, 100)[2] == 80 and 80 < 90
# 150: aim cup A at 35%, halfway between 10 and 60
assert (10 + 60) / F(2) == 35
x = (F(35, 100) * 300 - 30) / F(1, 2)
assert x == 150
# 200: pour B into A only until A hits 30%: (30 + 0.6x) / (300 + x) = 0.3
x = (F(30, 100) * 300 - 30) / (F(60, 100) - F(30, 100))
assert x == 200 and (30 + F(6, 10) * x) / (300 + x) == F(3, 10)
# equal swap of 200: cup B becomes all cup A drink, 10%
assert after_swap(VA, PA, VB, PB, 200)[1] == F(10, 100)
assert after_swap(VA, PA, VB, PB, 200)[0] != F(10, 100)
for c in CHOICES:
    a, b, _, _ = after_swap(VA, PA, VB, PB, c)
    assert (a == b) == (c == 120)

# Variant: 600 mL at 10%, 400 mL at 35%
V = (600, F(10, 100), 400, F(35, 100))
vs = [k for k in range(0, 401) if after_swap(*V, k)[0] == after_swap(*V, k)[1]]
assert vs == [240], vs
assert F(400, 1000) == F(4, 10) == F(2, 5) and F(2, 5) * 600 == 240
assert 60 + 140 == 200 and F(200, 1000) == F(20, 100)  # 10% of 600, 35% of 400
assert F(10, 100) * 600 == 60 and F(35, 100) * 400 == 140
assert F(10, 100) * 360 == 36 and F(35, 100) * 240 == 84 and 36 + 84 == 120 and F(120, 600) == F(20, 100)
assert 600 - 240 == 360

# Off-scale drawing check: pre-pause cups drawn at heights 1.25 : 1 (true 1.5 : 1) and juice as a tint only.
# Make sure no drawn proportion equals the answer's ratio 120/300 = 0.4 or 120/200 = 0.6.
drawn_ratio = F(5, 4)
assert drawn_ratio != F(3, 2) and drawn_ratio not in (F(2, 5), F(3, 5))
print("all checks pass: answer 120 (index 2), variant 240")

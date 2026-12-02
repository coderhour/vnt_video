"""Verify amc_practice_amc8_mixed_template:c1-057 (raise p%, then 20% off; $50 jacket, $35 shirt end whole)."""
from fractions import Fraction as F
import json, subprocess

def final(price, p, off=20):
    return F(price) * F(100 + p, 100) * F(100 - off, 100)

def whole(x):
    return x.denominator == 1

# --- main question: brute force p = 1..100
good = [p for p in range(1, 101) if whole(final(50, p)) and whole(final(35, p))]
assert good == [25, 50, 75, 100], good
ans = len(good)
choices = [2, 4, 5, 20, 25]
correct_index = 1
assert choices[correct_index] == ans == 4

# Solution 1: sale first (order doesn't matter), then raise
assert F(50) * F(4, 5) == 40 and F(35) * F(4, 5) == 28
for p in range(1, 101):
    assert final(50, p) == 40 + F(40 * p, 100) == 40 + F(2 * p, 5)
    assert final(35, p) == 28 + F(28 * p, 100) == 28 + F(7 * p, 25)
    assert whole(F(2 * p, 5)) == (p % 5 == 0)
    assert whole(F(7 * p, 25)) == (p % 25 == 0)
# check 25%: shirt rises to 43.75 (cents), sale brings it to exactly 35
assert F(35) * F(125, 100) == F(4375, 100) and final(35, 25) == 35
# finals for the list (shown on screen in sol1)
assert [final(35, p) for p in good] == [35, 42, 49, 56]
assert [final(50, p) for p in good] == [50, 60, 70, 80]

# Solution 2: one combined fraction (100+p)/125
for p in range(1, 101):
    assert F(100 + p, 100) * F(4, 5) == F(100 + p, 125)
    assert final(35, p) == F(35 * (100 + p), 125) == F(7 * (100 + p), 25)
    assert final(50, p) == F(2 * (100 + p), 5)
assert [100 + p for p in range(1, 101) if (100 + p) % 25 == 0] == [125, 150, 175, 200]
assert 35 == 5 * 7 and 125 == 5 ** 3

# --- traps
# 20 (bank note): multiple of 5 instead of 25
mult5 = [p for p in range(1, 101) if p % 5 == 0]
assert len(mult5) == 20
assert mult5 == [p for p in range(1, 101) if whole(final(50, p))]  # exactly the jacket's condition
assert final(35, 5) == F(2940, 100)  # five percent: shirt ends at $29.40
# 5: checking prices right after the raise, before the sale -> multiples of 20
after_raise = [p for p in range(1, 101) if whole(F(50 * (100 + p), 100)) and whole(F(35 * (100 + p), 100))]
assert after_raise == [20, 40, 60, 80, 100] and len(after_raise) == 5
assert final(35, 20) == F(3360, 100)  # twenty percent: shirt ends at $33.60
assert 25 in good and 25 not in after_raise
# 25: the step size, not the count
assert good[1] - good[0] == 25
# 2: only the round raises fifty and one hundred
assert all(p in good for p in (50, 100)) and len((50, 100)) == 2 and {25, 75} <= set(good)

# --- variant: raise p% (1..100), then 25% off; $60 coat and $40 hat end whole
vgood = [p for p in range(1, 101) if whole(final(60, p, 25)) and whole(final(40, p, 25))]
assert vgood == [20, 40, 60, 80, 100]
vans = len(vgood)
assert vans == 5
assert F(60) * F(3, 4) == 45 and F(40) * F(3, 4) == 30
for p in range(1, 101):
    assert final(60, p, 25) == 45 + F(45 * p, 100) == 45 + F(9 * p, 20)
    assert final(40, p, 25) == 30 + F(30 * p, 100) == 30 + F(3 * p, 10)
    assert whole(F(9 * p, 20)) == (p % 20 == 0)
    assert whole(F(3 * p, 10)) == (p % 10 == 0)

# --- no figure: price tags only, nothing to scale.
print("answer", ans, "(choice B), variant", vans, "- all checks pass")

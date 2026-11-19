"""Verify 2026-11-18-markup-then-sale (amc_practice_amc8_arithmetic_template:c1-299).

Cost the same for every box. Marked price = cost + 50%. Sale = 20% off the marked price.
40 boxes at marked price, n on sale. Profit = exactly 25% of the cost of all boxes. Find n.
Choices: A 40, B 80, C 120, D 160, E 200. Bank correct_index = 4 (E).
"""
from fractions import Fraction as F

CHOICES = [40, 80, 120, 160, 200]


def rate(n, full=40, markup=F(1, 2), off=F(1, 5), cost=F(1)):
    """Profit as a fraction of total cost, exact."""
    marked = cost * (1 + markup)
    sale = marked * (1 - off)
    profit = full * (marked - cost) + n * (sale - cost)
    return profit / ((full + n) * cost)


# --- answer: brute force over n, for several costs (the cost doesn't matter)
for c in [F(1), F(7), F(100), F(37, 3)]:
    sols = [n for n in range(0, 5000) if rate(n, cost=c) == F(1, 4)]
    assert sols == [200], sols
assert CHOICES.index(200) == 4
print("answer: 200 (choice E)")

# --- Solution 1: cost $100
cost = 100
marked = cost + cost * 50 // 100
assert cost * 50 // 100 == 50 and marked == 150
assert marked * 20 // 100 == 30 and marked - 30 == 120
sale = 120
assert marked - cost == 50 and sale - cost == 20      # profit per box
assert 40 * 50 == 2000
assert 25 * 40 == 1000                                 # goal = 1000 + 25n
n = 200
assert 2000 + 20 * n == 1000 + 25 * n
assert 2000 - 1000 == 1000 and 25 - 20 == 5 and 1000 // 5 == 200
# check
assert 2000 + 20 * 200 == 6000 and 20 * 200 == 4000
assert 40 + 200 == 240 and 240 * 100 == 24000
assert F(6000, 24000) == F(1, 4)

# --- Solution 2: balance line at $25 per box
assert 50 - 25 == 25 and 25 - 20 == 5
assert 40 * 25 == 1000 and 1000 // 5 == 200
assert 25 // 5 == 5 and 40 * 5 == 200                  # one full box balances five sale boxes

# --- Traps (every wrong choice)
# A 40: equal numbers -> halfway between 50% and 20% = 35%
assert (50 + 20) / 2 == 35 and rate(40) == F(35, 100)
# B 80: goal taken as 25% of the SALE price 120 -> $30 a box
assert 120 * 25 // 100 == 30
assert 50 - 30 == 20 and 30 - 20 == 10 and 40 * 20 == 800 and 800 // 10 == 80
assert [m for m in range(1000) if 2000 + 20 * m == 30 * (40 + m)] == [80]
# C 120: pulls back 120 * 5 = 600 of the 1000 -> still 400 above
assert 120 * 5 == 600 and 1000 - 600 == 400 and rate(120) > F(1, 4)
# D 160: 200 minus the 40 full-price boxes again
assert 200 - 40 == 160 and rate(160) > F(1, 4)
# every wrong choice is too few sale boxes (rate above 25%)
for ch in CHOICES[:4]:
    assert rate(ch) > F(1, 4)
print("rates:", {ch: float(rate(ch)) * 100 for ch in CHOICES})
# extra trap: 50% up then 20% off is +20%, not +30%
assert F(3, 2) * F(4, 5) == F(6, 5) and 150 - 30 == 120 and 120 - 100 == 20

# --- Variant: 60% markup, 25% off, 30 full-price boxes, profit 30% of cost
def vrate(n):
    return rate(n, full=30, markup=F(3, 5), off=F(1, 4))
vs = [n for n in range(0, 5000) if vrate(n) == F(3, 10)]
assert vs == [90], vs
assert 100 + 60 == 160 and 160 * 25 // 100 == 40 and 160 - 40 == 120
assert 160 - 100 == 60 and 120 - 100 == 20             # profits
assert 60 - 30 == 30 and 30 * 30 == 900 and 30 - 20 == 10 and 900 // 10 == 90
assert 30 * 60 == 1800 and 90 * 20 == 1800 and 1800 + 1800 == 3600
assert 30 + 90 == 120 and 120 * 100 == 12000 and F(3600, 12000) == F(3, 10)
print("variant answer: 90")
print("all checks pass")

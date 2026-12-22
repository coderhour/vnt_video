"""Checks for 2026-12-22-four-dice-any-seven (amc_practice_amc10_counting_template:c5-082).

Four fair dice; P(some two of the dice add to 7) = 139/216 (choice C).
Run: python3 verify.py  (asserts everything said on screen)
"""
from fractions import Fraction as F
from itertools import combinations, product
from math import comb

PAIRS = [(1, 6), (2, 5), (3, 4)]
CHOICES = {"A": F(77, 216), "B": F(1, 2), "C": F(139, 216), "D": F(2, 3), "E": F(3, 4)}


def has_seven(roll):
    return any(a + b == 7 for a, b in combinations(roll, 2))


def brute(n):
    rolls = list(product(range(1, 7), repeat=n))
    win = sum(has_seven(r) for r in rolls)
    return len(rolls), win, len(rolls) - win


# ---- main question: brute force ----
total, win, safe = brute(4)
assert total == 6 ** 4 == 1296
assert safe == 462 and win == 834
assert F(win, total) == F(139, 216) == CHOICES["C"]
assert 834 // 6 == 139 and 1296 // 6 == 216

# safe <=> at most one number from each partner pair
for r in product(range(1, 7), repeat=4):
    s = set(r)
    ok = all(not (a in s and b in s) for a, b in PAIRS)
    assert ok == (not has_seven(r))
# four different numbers always contain partners
for r in product(range(1, 7), repeat=4):
    if len(set(r)) == 4:
        assert has_seven(r)

# ---- Solution 1: split safe rolls by how many different numbers ----
safe_rolls = [r for r in product(range(1, 7), repeat=4) if not has_seven(r)]
by_k = {k: sum(1 for r in safe_rolls if len(set(r)) == k) for k in (1, 2, 3, 4)}
assert by_k == {1: 6, 2: 168, 3: 288, 4: 0}
# case 2: choose 2 pairs (3 ways), one number from each (2*2) = 12; 2^4 - 2 = 14 rolls each
assert comb(3, 2) * 2 * 2 == 12 and 2 ** 4 - 2 == 14 and 12 * 14 == 168
# case 3: 2*2*2 = 8 teams; one number twice: 3 * C(4,2) * 2 = 36 (= 81 - 3*16 + 3)
assert 2 * 2 * 2 == 8 and 3 * comb(4, 2) * 2 == 36 == 3 ** 4 - 3 * 2 ** 4 + 3
assert 8 * 36 == 288
assert 6 + 168 + 288 == 462 and 1296 - 462 == 834

# ---- Solution 2: 8 safe teams x 81, fix the overcount ----
teams = [set(t) for t in product(*PAIRS)]
assert len(teams) == 8 and 3 ** 4 == 81 and 8 * 81 == 648
cover = {}
for r in safe_rolls:
    cover[r] = sum(1 for t in teams if set(r) <= t)
for r, c in cover.items():
    assert c == {1: 4, 2: 2, 3: 1}[len(set(r))]
assert sum(cover.values()) == 648
assert sum(1 for t in teams if 3 in t) == 4                 # four threes fits 4 teams
assert [t for t in teams if {1, 3} <= t] == [{1, 2, 3}, {1, 5, 3}]  # 3,3,1,1 fits 2 teams: add 2 or 5
assert 648 - 168 - 3 * 6 == 462

# ---- traps ----
assert F(462, 1296) == F(77, 216) == CHOICES["A"]          # safe chance, forgot 1 - ...
assert F(648, 1296) == F(1, 2) == CHOICES["B"]             # 8 x 81 without fixing overcount
assert comb(4, 2) == 6
naive = 1 - F(5, 6) ** 6                                    # 6 dice-pairs treated as independent
assert abs(float(naive) - 0.665) < 0.001 and abs(naive - F(2, 3)) < F(1, 500)
assert naive != CHOICES["D"]
assert 1296 - 1296 * 3 // 4 == 324 and 324 < 462           # E leaves only 324 safe rolls
assert F(139, 216) not in (CHOICES["A"], CHOICES["B"], CHOICES["D"], CHOICES["E"])

# ---- variant: three dice ----
t3, w3, s3 = brute(3)
assert t3 == 216 and s3 == 126 and w3 == 90
assert 2 ** 3 - 2 == 6 and 12 * 6 == 72 and 8 * 6 == 48 and 6 + 72 + 48 == 126
assert 216 - 126 == 90 and F(90, 216) == F(5, 12)
assert 8 * 27 - 72 - 3 * 6 == 126  # solution-2 style check

print("all checks pass: answer 139/216 (C), variant 5/12")

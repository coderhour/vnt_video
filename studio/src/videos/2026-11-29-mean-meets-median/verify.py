"""Verify 2026-11-29-mean-meets-median (amc_practice_amc8_mock_test_template:c2-659).

List 1, 5, 11, 11, x (x positive); mean = median. Sum of all possible x?  Answer 34 (choice D, index 3).
Variant: list 1, 7, 12, 12, x (x positive); answer 3 + 8 + 28 = 39.
Run: python3 verify.py
"""
from fractions import Fraction as F
from itertools import combinations

CHOICES = [7, 27, 31, 34, 41]
CORRECT_INDEX = 3


def median(xs):
    s = sorted(xs)
    return s[len(s) // 2]


def solutions(known, positive=True):
    """Every x with mean == median. Mean and median are piecewise linear in x, with breaks only at the
    known values, so solve exactly on each piece (median = a fixed known value, or = x) and check."""
    n = len(known) + 1
    total = sum(known)
    cands = set()
    for m in set(known):              # median is a known value m: total + x = n*m
        cands.add(F(n * m - total))
    cands.add(F(total, n - 1))        # median is x itself: total + x = n*x
    out = set()
    for x in cands:
        if positive and x <= 0:
            continue
        xs = known + [x]
        if F(sum(xs), n) == median(xs):
            out.add(x)
    return sorted(out)


def brute(known, lo=-100, hi=200, den=12):
    """Brute force on a fine rational grid (catches any x the exact solver might miss)."""
    out = []
    for k in range(lo * den, hi * den + 1):
        x = F(k, den)
        xs = known + [x]
        if F(sum(xs), len(xs)) == median(xs):
            out.append(x)
    return out


L = [1, 5, 11, 11]
# Question ------------------------------------------------------------------
assert sum(L) == 28                                   # "one plus five plus eleven plus eleven is twenty-eight"
assert brute(L) == [-3, 7, 27]                        # all real solutions (no positivity)
sols = solutions(L)
assert sols == [7, 27]
ans = sum(sols)
assert ans == 34 and CHOICES[CORRECT_INDEX] == ans
print("question answer", ans, "= choice D")

# Middle spot can only hold 5, x or 11 (sol1-setup L3)
for k in range(1, 400):
    x = F(k, 10)
    assert median(L + [x]) in (5, 11, x)
assert median(L + [F(3)]) == 5 and median(L + [F(8)]) == 8 and median(L + [F(20)]) == 11

# sol1-five: 5*5 = 25, 28 + x = 25 -> x = -3, negative
assert 5 * 5 == 25 and 25 - 28 == -3
assert median(L + [-3]) == 5 and F(sum(L) - 3, 5) == 5   # it IS a solution, only positivity kills it
# sol1-x: 28 + x = 5x -> 28 = 4x -> x = 7; sorted 1,5,7,11,11
assert F(28, 4) == 7 and sorted(L + [7]) == [1, 5, 7, 11, 11] and median(L + [7]) == 7
# sol1-eleven: 5*11 = 55, 28 + x = 55 -> 27; 55/5 = 11
assert 5 * 11 == 55 and 55 - 28 == 27 and sorted(L + [27]) == [1, 5, 11, 11, 27] and 55 / 5 == 11
assert 7 + 27 == 34

# sol2 (balance point): distances from the middle
# middle 11: 1 is ten below, 5 is six below -> sixteen below; x sixteen above 11 = 27
assert 11 - 1 == 10 and 11 - 5 == 6 and 10 + 6 == 16 and 11 + 16 == 27
# middle x: the other four balance at x -> x = 28/4 = 7
assert F(28, 4) == 7 and sum(v - 7 for v in L) == 0
# middle 5: elevens twelve above (6 + 6), the one four below -> x eight below 5 = -3
assert (11 - 5) * 2 == 12 and 5 - 1 == 4 and 12 - 4 == 8 and 5 - 8 == -3
assert sum(v - 5 for v in L + [-3]) == 0

# Traps (as spoken) -----------------------------------------------------------
assert CHOICES[0] == 7 and CHOICES[1] == 27             # one case only
# "27 is also what you'd get if you took the middle before sorting": unsorted middle of 1,5,11,11,x is 11
unsorted = L + ["x"]
assert unsorted[2] == 11 and 5 * 11 - 28 == 27
# 31 = what you'd get keeping -3: 7 + 27 - 3
assert 7 + 27 + (-3) == 31 == CHOICES[2]
# 41 = adding 7 a second time
assert 7 + 27 + 7 == 41 == CHOICES[4]
# 34 is the only choice equal to the true sum
assert [c for c in CHOICES if c == ans] == [34]

# Variant ---------------------------------------------------------------------
V = [1, 7, 12, 12]
assert sum(V) == 32                                    # "one plus seven plus twelve plus twelve, thirty-two"
assert brute(V) == [3, 8, 28]
vs = solutions(V)
assert vs == [3, 8, 28]
assert 5 * 7 == 35 and 35 - 32 == 3 and 0 < 3 <= 7 and median(V + [3]) == 7     # middle seven
assert F(32, 4) == 8 and 7 <= 8 <= 12 and median(V + [8]) == 8                    # middle x
assert 5 * 12 == 60 and 60 - 32 == 28 and median(V + [28]) == 12                  # middle twelve
assert 3 + 8 + 28 == 39
assert 8 + 28 == 36    # dropping the first case would give 36 (not spoken; noted for the builder)
print("variant answer", sum(vs))

# Pre-pause screen (no leak) ----------------------------------------------------
# Before try1 the screen shows only 1, 5, 11, 11, the unknown x as a "?" tile (never placed on the number line),
# and the five choices. No sum of shown list values equals or sits nearest the answer 34.
shown = [1, 5, 11, 11]
sums = {sum(c) for r in range(1, 5) for c in combinations(shown, r)}
assert max(sums) == 28 and 34 not in sums
nearest_choice_to_28 = min(CHOICES, key=lambda c: abs(c - 28))
assert nearest_choice_to_28 == 27  # so the 28 total must NOT appear before the pause (it would point at 27)
print("all checks pass")

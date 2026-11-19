"""Verify c1-759: ABC + DEF = GHIJ, digits 0-9 each once, no leading zero. Smallest GHIJ."""
from itertools import permutations
from collections import defaultdict

ANSWER_CHOICES = [1023, 1026, 1035, 1062, 1089]
CORRECT_INDEX = 1


def digits(n):
    return [int(c) for c in str(n)]


def carries(x, y):
    k, c = 0, 0
    while x or y:
        c = (x % 10 + y % 10 + c) >= 10
        k += c
        x //= 10
        y //= 10
    return k


# Brute force every ABC, DEF
sols = defaultdict(list)
for p in permutations(range(10), 6):
    a, b, c, d, e, f = p
    if a == 0 or d == 0:
        continue
    x, y = 100 * a + 10 * b + c, 100 * d + 10 * e + f
    s = x + y
    if s < 1000:
        continue
    if len(set(p) | set(digits(s))) == 10:
        sols[s].append((x, y))

totals = sorted(sols)
print("all possible totals:", totals)
best = totals[0]
assert best == 1026 == ANSWER_CHOICES[CORRECT_INDEX], best

# Solution 1: carry rule. top digit total = bottom digit total + 9 * carries, for every solution
for s, pairs in sols.items():
    for x, y in pairs:
        top = sum(digits(x)) + sum(digits(y))
        bottom = sum(digits(s))
        assert top == bottom + 9 * carries(x, y)
        assert top + bottom == 45
        assert carries(x, y) in (1, 3)
        assert bottom in (9, 18)
# 45 = 2*bottom + 9k: k=1 -> 18, k=2 -> 27 odd, k=3 -> 9
assert (45 - 9) / 2 == 18 and (45 - 18) % 2 == 1 and (45 - 27) / 2 == 9
# carry example in the script: 7 + 9 = 16 -> write 6, carry 1: 16 vs 6 + 1 = 7, nine less
assert 7 + 9 == 16 and 16 - (6 + 1) == 9
# G is 1: sum < 1000 + 1000
assert all(s // 1000 == 1 for s in totals)
# smallest build: G=1, H=0, last two digits add to 8 or 17; tens digit >= 2 -> 2 + 6
assert 1 + 0 + 8 == 9 and 1 + 0 + 17 == 18
cands = [n for n in range(1000, 1100) if len(set(digits(n))) == 4 and sum(digits(n)) in (9, 18)]
assert cands[0] == 1026, cands
# nothing below 1026 has 4 distinct digits AND total 9/18
for n in range(1000, 1026):
    assert len(set(digits(n))) < 4 or sum(digits(n)) not in (9, 18)
assert (437, 589) in sols[1026] and 437 + 589 == 1026
# example columns: 7+9=16, 3+8+1=12, 4+5+1=10 -> three carries
assert carries(437, 589) == 3

# Solution 2: remainder by 9
assert 100 % 9 == 1 and 10 % 9 == 1
for s, pairs in sols.items():
    for x, y in pairs:
        assert (x + y) % 9 == (45 - sum(digits(s))) % 9 == sum(digits(s)) % 9
# with G=1 the digit total is between 1+0+2+3=6 and 1+9+8+7=25
assert 1 + 0 + 2 + 3 == 6 and 1 + 9 + 8 + 7 == 25
assert [m for m in range(1, 26) if m % 9 == 0] == [9, 18]  # not 0, at most 25
assert [m for m in range(6, 26) if m % 9 == 0] == [9, 18]
assert sum(digits(1023)) == 6 and sum(digits(1026)) == 9

# Traps
# A 1023: smallest 4 distinct digits starting 1,0 -> digit total 6, impossible
assert min(n for n in range(1000, 2000) if len(set(digits(n))) == 4) == 1023
assert 1023 not in sols
# C 1035: really works but bigger (tens digit 3 instead of 2)
assert (246, 789) in sols[1035] and sum(digits(1035)) == 9 and 1035 > 1026
# story: tens digit 3 instead of 2, ones = 8 - 3 = 5
assert 8 - 3 == 5 and 1000 + 0 + 30 + 5 == 1035
# D 1062: swap last two digits of 1026, works but bigger
assert int("10" + "62") == 1062 and (473, 589) in sols[1062] and 1062 > 1026
# E 1089: smallest with digit total 18 (one carry): 1,0 and last two adding to 17 -> 8,9
assert min(n for n in sols if sum(digits(n)) == 18) == 1089
# story: 1, 0, then last two add to 17 -> 8 and 9
assert 8 + 9 == 17 and 1 + 0 + 17 == 18
assert (324, 765) in sols[1089] and carries(324, 765) == 1

# Variant: smallest GHIJ whose hundreds digit is not 0
var = min(n for n in totals if (n // 100) % 10 != 0)
assert var == 1206, var
assert 1 + 2 + 6 == 9 and 1 + 2 + 15 == 18
print("variant:", var, "examples:", sols[var][:4])
assert (347, 859) in sols[1206] and 347 + 859 == 1206
# variant build: hundreds digit not 0, not 1 (G) -> 2; last two add to 6 or 15; tens 0, ones 6
assert min(n for n in range(1100, 1300) if len(set(digits(n))) == 4 and sum(digits(n)) in (9, 18) and (n // 100) % 10 != 0) == 1206
print("all checks pass; answer", best, "example 437 + 589")

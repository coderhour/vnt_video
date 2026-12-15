"""Verify 2026-12-15-ana-misses-her-hat (amc_practice_amc10_counting_template:c2-049).
Ten students, random hat shuffle; given Ana (student 0) did not get her own hat,
expected number of students with their own hat. Answer 8/9 (choice B, index 1).
Variant: eight students, same condition -> 6/7.
"""
from fractions import Fraction as F
from itertools import permutations
import json, subprocess

def brute(n):
    """Exact E[#fixed points | p[0] != 0] by full enumeration."""
    tot = cnt = 0
    for p in permutations(range(n)):
        if p[0] == 0:
            continue
        cnt += 1
        tot += sum(1 for i in range(1, n) if p[i] == i)
    return F(tot, cnt)

def brute_ulric(n):
    """P(student 1 fixed | Ana not fixed) by enumeration."""
    cnt = good = 0
    for p in permutations(range(n)):
        if p[0] == 0:
            continue
        cnt += 1
        good += p[1] == 1
    return F(good, cnt)

# --- main question, brute force (10! = 3,628,800 shuffles) ---
ans = brute(10)
assert ans == F(8, 9), ans
choices = [F(4, 5), F(8, 9), F(9, 10), F(1), F(10, 9)]
correct_index = 1
assert choices[correct_index] == ans
assert choices.count(ans) == 1

# --- Solution 1 as spoken ---
p_ulric = F(1, 10)                      # one hat of ten
p_ana_match_given_ulric = F(1, 9)       # Ana picks from 9 left, 1 is hers
both_match = p_ulric * p_ana_match_given_ulric
assert both_match == F(1, 90)           # "one over ten times one over nine is one over ninety"
both = p_ulric - both_match             # Magnus yes, Ana no
assert both == F(1, 10) - F(1, 90) == F(8, 90)
assert F(1, 10) == F(9, 90)
assert both == p_ulric * F(8, 9)        # same value the old way (8/9 never spoken now)
p_ana_miss = F(9, 10)
assert F(8, 90) * F(10, 9) == F(80, 810) == F(8, 81)
cond = both / p_ana_miss
assert cond == F(8, 81) == brute_ulric(10)
assert cond < F(1, 10)                  # "his chance drops"
assert 9 * 8 == 72 and F(72, 81) == F(8, 9)
assert 72 % 9 == 0 and 81 % 9 == 0
assert 9 * cond == ans

# --- Solution 2 (two worlds) as spoken ---
plain = 10 * F(1, 10)
assert plain == 1
world1_avg = 1 + 9 * F(1, 9)            # Ana + other nine expect one more
assert world1_avg == 2
assert F(1, 10) * 2 == F(1, 5)
assert 1 - F(1, 5) == F(4, 5)
x = F(4, 5) / F(9, 10)
assert F(4, 5) * F(10, 9) == F(40, 45) == F(8, 9) == x == ans
assert F(1, 10) * 2 + F(9, 10) * x == 1

# --- Traps, as spoken ---
assert 9 * F(1, 10) == F(9, 10) == choices[2]          # plain 1/10 each
assert 9 * F(1, 9) == 1 == choices[3]                  # 1 of 9 hats each
assert F(1, 9) != cond                                  # real chance 8/81
assert 9 * F(8, 90) == F(4, 5) == choices[0]           # forgot to divide
assert F(1) / F(9, 10) == F(10, 9) == choices[4]       # divided plain avg
assert F(10, 9) > 1 and ans < 1                        # news lowers it
# "Ana drops to zero, others drop a little": each other's chance 8/81 < 1/10

# --- Variant: eight students ---
var = brute(8)
assert var == F(6, 7), var
assert 8 * F(1, 8) == 1
assert 1 + 7 * F(1, 7) == 2
assert F(1, 8) * 2 == F(1, 4) and 1 - F(1, 4) == F(3, 4)
assert F(3, 4) / F(7, 8) == F(6, 7) == var
assert F(1, 8) * 2 + F(7, 8) * var == 1
assert var not in choices                 # variant answer not a main choice

# --- No scale/ruler concerns: no figure drawn to scale. ---
print("main:", ans, "variant:", var, "Ulric:", cond)
print("ALL CHECKS PASS")

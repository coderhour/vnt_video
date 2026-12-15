"""verify.py for 2026-12-14-dice-sum-duel (amc_practice_amc8_counting_template:c1-956).

Ann rolls two fair dice, Bo rolls two fair dice. P(Ann's sum == Bo's sum)?
Checks the answer, both solution routes, every trap number as spoken, the hook comparison and the variant.
"""
from fractions import Fraction as F
from itertools import product
from math import comb

D = range(1, 7)

# --- bank (choices in order, from pick_question.py --show) ---
choices = [F(1, 36), F(1, 11), F(73, 648), F(1, 8), F(1, 6)]
correct_index = 2

# --- brute force over all 6^4 outcomes ---
outcomes = list(product(D, repeat=4))
assert len(outcomes) == 1296 == 36 * 36
match = sum(1 for a1, a2, b1, b2 in outcomes if a1 + a2 == b1 + b2)
assert match == 146
ans = F(match, 1296)
assert ans == F(73, 648) == choices[correct_index]
assert sum(1 for c in choices if c == ans) == 1

assert 4 + 2 == 5 + 1 == 6                              # asked example

# --- Solution 1: counts per sum, square, add ---
N = {s: sum(1 for a, b in product(D, D) if a + b == s) for s in range(2, 13)}
assert [N[s] for s in range(2, 13)] == [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]
assert N[2] == 1 and N[3] == 2 and N[7] == 6           # "two needs one and one", "three: one two, two one", peak six at seven
assert N[4] == 3 and N[4] * N[4] == 9                   # "Ann's sum is four ... three times three: nine"
assert N[7] * N[7] == 36
up = sum(N[s] ** 2 for s in range(2, 7))
assert up == 1 + 4 + 9 + 16 + 25 == 55
down = sum(N[s] ** 2 for s in range(8, 13))
assert down == 55
assert up + down + 36 == 146 == sum(v * v for v in N.values())
assert F(146, 1296) == F(73, 648) and 146 // 2 == 73 and 1296 // 2 == 648

# --- hook: matching sums vs one roll totaling five ---
five = F(N[5], 36)
assert N[5] == 4 and five == F(144, 1296)
assert 4 * 36 == 144
assert ans > five and 146 - 144 == 2                    # "matching wins, by just two"
assert five not in choices                              # hook benchmark is not a choice

# --- Solution 2: swap Bo's numbers to 7 - x, four numbers total 14, dots and sticks ---
assert sorted(7 - x for x in D) == list(D)              # still fair dice (relabeling)
assert (7 - 4, 7 - 5) == (3, 2) and 4 + 5 == 9 and 3 + 2 == 5 == 14 - 9
sum14 = sum(1 for o in outcomes if sum(o) == 14)
assert sum14 == 146
swapped = sum(1 for a1, a2, b1, b2 in outcomes if a1 + a2 + (7 - b1) + (7 - b2) == 14)
assert swapped == match == 146
extra = 14 - 4
assert extra == 10                                      # each die starts at one: ten extra dots
assert 10 + 3 == 13 and comb(13, 3) == 13 * 12 * 11 // 6 == 286
assert 10 - 6 == 4 and 4 + 3 == 7 and comb(7, 3) == 35
assert 4 * 35 == 140
assert 2 * 6 == 12 > 10                                 # two dice can't both get six extra
assert 286 - 140 == 146
# brute-force check of the dots-and-sticks count with the cap
free = sum(1 for e in product(range(11), repeat=4) if sum(e) == 10)
assert free == 286
over = sum(1 for e in product(range(11), repeat=4) if sum(e) == 10 and max(e) >= 6)
assert over == 140

# --- traps (as spoken) ---
# A: Bo copies Ann's exact pair (bank note)
exact = sum(1 for a1, a2, b1, b2 in outcomes if (a1, a2) == (b1, b2))
assert F(exact, 1296) == F(1, 36) == choices[0]
# B: eleven sums treated as equally likely (bank note)
assert len(N) == 11 and F(1, 11) == choices[1]
assert N[7] == 6 and N[2] == 1                          # "seven has six rolls, two has just one"
# D: honest comparison: one over eight is eighty-one over six hundred forty-eight, too big
assert F(1, 8) == F(81, 648) == choices[3] and 81 > 73
# E: "what you'd get if you only used the chance that Bo rolls a seven"
assert F(N[7], 36) == F(6, 36) == F(1, 6) == choices[4]

# --- variant: two spinners numbered one to five each ---
S = range(1, 6)
M = {s: sum(1 for a, b in product(S, S) if a + b == s) for s in range(2, 11)}
assert [M[s] for s in range(2, 11)] == [1, 2, 3, 4, 5, 4, 3, 2, 1]
assert 5 * 5 == 25 and 25 * 25 == 625
assert 1 + 4 + 9 + 16 == 30 and 30 + 30 + 25 == 85
vmatch = sum(1 for a1, a2, b1, b2 in product(S, repeat=4) if a1 + a2 == b1 + b2)
assert vmatch == 85
v = F(vmatch, 625)
assert v == F(17, 125) and 85 // 5 == 17 and 625 // 5 == 125
assert v not in choices and 17 not in (36, 11, 73, 648, 8, 6)

print("all checks pass: answer 73/648 (index 2), variant 17/125; hook 146 vs 144 of 1296")

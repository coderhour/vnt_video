"""Verify every number in the Conditional probability video (run: python3 verify.py).

Every probability is brute-forced by exact enumeration (Fraction), then the on-screen arithmetic is checked step by step.
"""
from fractions import Fraction as F
from itertools import product, combinations, permutations
from math import comb


def P(space, event, given=lambda o: True):
    """Exact P(event | given) over a list of (outcome, weight) pairs."""
    b = sum(w for o, w in space if given(o))
    ab = sum(w for o, w in space if given(o) and event(o))
    return ab / b


dice = [((a, b), F(1, 36)) for a, b in product(range(1, 7), repeat=2)]

# --- Hook / says / proof (own example): two dice, at least one six. Both sixes? 1/11, not 1/6 ---
atleast6 = lambda o: 6 in o
both6 = lambda o: o == (6, 6)
assert sum(1 for o, _ in dice if atleast6(o)) == 11          # the cross: row 6 + column 6, the corner once
assert 6 + 6 - 1 == 11
assert sum(1 for o, _ in dice if both6(o)) == 1
assert P(dice, both6, atleast6) == F(1, 11)
# the formula: P(A and B) / P(B) = (1/36) / (11/36); the 36 cancels
assert F(1, 36) / F(11, 36) == F(1, 11)
# "one in six" is right only if we know the FIRST die is a six (one row of 6 cells)
assert sum(1 for o, _ in dice if o[0] == 6) == 6
assert P(dice, both6, lambda o: o[0] == 6) == F(1, 6)

# --- proof2 (own example): a fair coin picks a bag. Bag one: 3 red, 1 blue. Bag two: 1 red, 1 blue. Draw one: red. ---
bags2 = {1: ['R', 'R', 'R', 'B'], 2: ['R', 'B']}
marbles = [((bag, i, c), F(1, 2) * F(1, len(ms))) for bag, ms in bags2.items() for i, c in enumerate(ms)]
assert sum(w for _, w in marbles) == 1
red = lambda o: o[2] == 'R'
assert P(marbles, lambda o: o[0] == 1, red) == F(3, 5)
# tree: multiply along each branch
assert F(1, 2) * F(3, 4) == F(3, 8) and F(1, 2) * F(1, 4) == F(1, 8)
assert F(1, 2) * F(1, 2) == F(1, 4) == F(2, 8)
assert F(3, 8) + F(1, 8) + F(2, 8) + F(2, 8) == 1             # the four ends add to one
# total probability: P(red) = sum of the red branches
assert F(3, 8) + F(2, 8) == F(5, 8) == sum(w for o, w in marbles if red(o))
assert F(3, 8) / F(5, 8) == F(3, 5)
# trap 3: counting marbles as if equally likely: 4 reds, 3 in bag one -> 3/4 (wrong: bag two's marbles are twice as likely)
assert sum(1 for ms in bags2.values() for c in ms if c == 'R') == 4
assert F(3, 4) != F(3, 5)
assert F(1, 2) * F(1, 2) == 2 * (F(1, 2) * F(1, 4))         # each bag-two marble: 1/4; each bag-one marble: 1/8

# --- Example 1 (bank amc_practice_amc10_counting_template:c1-859, d1, answer 1/3; shown without choices) ---
higher = lambda o: o[0] > o[1]          # o = (Ann, Ben)
ann6 = lambda o: o[0] == 6
assert sum(1 for o, _ in dice if higher(o)) == 15 == 1 + 2 + 3 + 4 + 5
assert [sum(1 for o, _ in dice if higher(o) and o[0] == a) for a in range(1, 7)] == [0, 1, 2, 3, 4, 5]
assert sum(1 for o, _ in dice if higher(o) and ann6(o)) == 5
assert P(dice, ann6, higher) == F(5, 15) == F(1, 3)
assert P(dice, ann6) == F(1, 6) and F(1, 3) == 2 * F(1, 6)   # knowing she's higher doubles it
# trap 1: dividing by all 36 rolls -> 5/36
assert F(5, 36) == sum(w for o, w in dice if higher(o) and ann6(o))
# trap 2: flipping the bar: P(Ann higher | Ann rolled 6) = 5/6, not 1/3
assert P(dice, higher, ann6) == F(5, 6)

# --- Example 2 (bank amc_practice_amc10_counting_template:c1-883, d3, answer D = 22/37; bank choices kept) ---
ex2_choices = [F(1, 2), F(11, 21), F(20, 37), F(22, 37), F(2, 3)]
draws = list(combinations(range(1, 10), 3))
assert len(draws) == 84 == comb(9, 3) == 9 * 8 * 7 // 6
cards = [(d, F(1, 84)) for d in draws]
prod_even = lambda d: (d[0] * d[1] * d[2]) % 2 == 0
sum_even = lambda d: sum(d) % 2 == 0
ans2 = P(cards, sum_even, prod_even)
assert ans2 == F(22, 37) == ex2_choices[3]
assert sum(1 for d in draws if not prod_even(d)) == 10 == comb(5, 3)       # all three odd
assert 84 - 10 == 74 == sum(1 for d in draws if prod_even(d))
nodd = lambda d: sum(x % 2 for x in d)
assert sum(1 for d in draws if prod_even(d) and sum_even(d) and nodd(d) == 0) == 4 == comb(4, 3)
assert sum(1 for d in draws if prod_even(d) and sum_even(d) and nodd(d) == 2) == 40 == comb(5, 2) * 4
assert comb(5, 2) == 10
assert all(nodd(d) in (0, 2) for d in draws if prod_even(d) and sum_even(d))  # even sum <=> even number of odd cards
assert 4 + 40 == 44 and F(44, 74) == F(22, 37)
# wrong choices
assert F(44, 84) == F(11, 21) == ex2_choices[1]                 # forgets the condition: divides by all 84
assert F(40, 74) == F(20, 37) == ex2_choices[2]                 # drops the three-even draws
assert ex2_choices[0] == F(1, 2)                                # guesses even and odd sums equally likely
# 2/3: treats the three kinds (one, two or three even cards) as equally likely; two kinds give an even sum
kinds = {k: sum(1 for d in draws if 3 - nodd(d) == k) for k in (1, 2, 3)}
assert kinds == {1: 40, 2: 30, 3: 4}
assert F(sum(1 for k in kinds if (3 - k) % 2 == 0), len(kinds)) == F(2, 3) == ex2_choices[4]
# (the counts 40, 30, 4 are far from equal, which is why the kinds can't be counted as equally likely)

# --- Example 3 (bank amc_practice_amc10_counting_template:c3-008, d4, answer 127/180) ---
# CHOICES CHANGED: the bank's choice C, 41/60, has no slip behind it (searched weights 1/k/k^2/k^3 x with/without
# replacement), so it is replaced by 5/6 (k^2 weights, but predicting only ONE more red). Re-sorted ascending:
ex3_choices = [F(5, 12), F(7, 12), F(127, 180), F(59, 80), F(5, 6)]      # answer C
assert ex3_choices == sorted(ex3_choices)
bags = {k: ['R'] * k + ['B'] * (4 - k) for k in range(1, 5)}
# exact enumeration: bag (1/4) x two ordered draws WITH replacement x two ordered draws WITHOUT replacement
space = []
for k, ms in bags.items():
    for i, j in product(range(4), repeat=2):
        for x, y in permutations(range(4), 2):
            space.append(((k, ms[i], ms[j], ms[x], ms[y]), F(1, 4) * F(1, 16) * F(1, 12)))
assert sum(w for _, w in space) == 1
first_two_red = lambda o: o[1] == 'R' and o[2] == 'R'
next_two_red = lambda o: o[3] == 'R' and o[4] == 'R'
ans3 = P(space, next_two_red, first_two_red)
assert ans3 == F(127, 180) == ex3_choices[2]
# step 1: two reds with replacement from bag k: (k/4)^2 = 1, 4, 9, 16 sixteenths
assert [F(k, 4) ** 2 for k in range(1, 5)] == [F(1, 16), F(4, 16), F(9, 16), F(16, 16)]
assert sum(w for o, w in space if first_two_red(o)) == F(1, 4) * F(30, 16) == F(15, 32)
assert 1 + 4 + 9 + 16 == 30
post = {k: P(space, lambda o, k=k: o[0] == k, first_two_red) for k in range(1, 5)}
assert post == {1: F(1, 30), 2: F(4, 30), 3: F(9, 30), 4: F(16, 30)}
# step 2: two reds without replacement from bag k
nr = {k: P(space, next_two_red, lambda o, k=k: o[0] == k) for k in range(1, 5)}
assert nr == {1: 0, 2: F(1, 6), 3: F(1, 2), 4: 1}
assert F(2, 4) * F(1, 3) == F(1, 6) and F(3, 4) * F(2, 3) == F(1, 2) and F(4, 4) * F(3, 3) == 1
# total probability over the updated bags
assert F(4, 30) * F(1, 6) == F(4, 180) and F(9, 30) * F(1, 2) == F(27, 180) and F(16, 30) * 1 == F(96, 180)
assert 4 + 27 + 96 == 127 and F(127, 180) == sum(post[k] * nr[k] for k in post)
from math import gcd
assert gcd(127, 180) == 1                                         # already in lowest terms
# wrong choices
assert sum(F(1, 4) * nr[k] for k in nr) == F(10, 24) == F(5, 12) == ex3_choices[0]        # skips the update
assert sum(F(k, 10) * nr[k] for k in nr) == F(35, 60) == F(7, 12) == ex3_choices[1]       # weights k (one red), not k^2
assert sum(post[k] * F(k, 4) ** 2 for k in post) == F(354, 480) == F(59, 80) == ex3_choices[3]  # puts the marble back again
assert sum(post[k] * F(k, 4) for k in post) == F(5, 6) == ex3_choices[4]                   # predicts only ONE more red
assert 1 * 1 + 4 * 2 + 9 * 3 + 16 * 4 == 100 and F(100, 120) == F(5, 6)

# --- Pro tip: independence. Two dice: knowing the first is a six doesn't change the chance the second is a six ---
assert P(dice, lambda o: o[1] == 6, lambda o: o[0] == 6) == F(1, 6) == P(dice, lambda o: o[1] == 6)

print("all checks pass")

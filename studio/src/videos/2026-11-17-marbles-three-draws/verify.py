"""Verify c1-998: bag of 4 red + 4 blue; Amy, Ben, Cal each draw 2 without replacement.
P(each gets one red and one blue) = 8/35 (choice C). Also checks both solutions, every trap and the variant."""
from fractions import Fraction as F
from itertools import permutations, combinations
from math import comb

choices = [F(1, 8), F(64, 343), F(8, 35), F(12, 35), F(4, 7)]
correct_index = 2


def brute(r, b, kids):
    """Enumerate every order of the distinct marbles; first 2 = kid 1, next 2 = kid 2, ..."""
    bag = ["R"] * r + ["B"] * b
    total = good = 0
    per_kid = [0] * kids          # orders where kids 1..k all mixed (prefix success counts)
    for p in permutations(range(r + b)):
        total += 1
        ok = True
        for k in range(kids):
            pair = {bag[p[2 * k]], bag[p[2 * k + 1]]}
            ok = ok and pair == {"R", "B"}
            if ok:
                per_kid[k] += 1
        good += ok
    return F(good, total), [F(c, total) for c in per_kid]


ans, prefix = brute(4, 4, 3)
print("brute force P =", ans, " Amy only:", prefix[0], " Amy+Ben:", prefix[1])
assert ans == F(8, 35) == choices[correct_index]

# Solution 1: one kid at a time, partner trick (first marble any colour, second must be the other colour)
amy, ben, cal = F(4, 7), F(3, 5), F(2, 3)
# same as counting pairs: mixed pairs / all pairs
assert F(4 * 4, comb(8, 2)) == amy and comb(8, 2) == 28      # 16/28
assert F(3 * 3, comb(6, 2)) == ben and comb(6, 2) == 15      # 9/15
assert F(2 * 2, comb(4, 2)) == cal and comb(4, 2) == 6       # 4/6
assert 4 * 3 * 2 == 24 and 7 * 5 * 3 == 105 and F(24, 105) == F(8, 35)
assert amy * ben * cal == F(8, 35)
# conditional chances match brute force
assert prefix[0] == amy and prefix[1] == amy * ben
# after Amy: 3 red 3 blue left (6 marbles); after Ben: 2 red 2 blue (4); after Cal: 1 red 1 blue (2)
# Hook: 8/35 vs 1/4 = 8/32 -> just below
assert F(1, 4) == F(8, 32) and F(8, 35) < F(1, 4)

# Solution 2: colour patterns. 8 spots in a row (Amy's 2, Ben's 2, Cal's 2, the last 2 left in the bag)
assert 8 * 7 * 6 * 5 == 1680 and 4 * 3 * 2 * 1 == 24 and 1680 // 24 == 70 == comb(8, 4)
pats = [set(c) for c in combinations(range(8), 4)]          # red spots
mixed_all4 = [s for s in pats if all(len(s & {2 * k, 2 * k + 1}) == 1 for k in range(4))]
mixed_first3 = [s for s in pats if all(len(s & {2 * k, 2 * k + 1}) == 1 for k in range(3))]
assert len(pats) == 70 and len(mixed_all4) == 16 == 2 ** 4
assert mixed_all4 == mixed_first3                              # 3 mixed pairs forces the last pair mixed
assert F(16, 70) == F(8, 35)

# Traps
# A: with replacement each pair is mixed half the time (RB or BR out of 4 colour pairs)
assert F(2, 4) ** 3 == F(1, 8) == choices[0]
# B: Amy's 4/7 used for all three kids (bag never changes)
assert F(4, 7) ** 3 == F(64, 343) == choices[1] and 4 ** 3 == 64 and 7 ** 3 == 343
# D: Amy and Ben only
assert amy * ben == F(12, 35) == choices[3] and 4 * 3 == 12 and 7 * 5 == 35
# E: Amy only
assert amy == choices[4]
# no trap value accidentally equals the answer
assert len(set(choices)) == 5

# Variant: 5 red + 5 blue, FOUR kids each draw two
v_parts = [F(5, 9), F(4, 7), F(3, 5), F(2, 3)]
v = v_parts[0] * v_parts[1] * v_parts[2] * v_parts[3]
assert 5 * 4 * 3 * 2 == 120 and 9 * 7 * 5 * 3 == 945 and F(120, 945) == F(8, 63)
assert v == F(8, 63)
# pattern check: 2^5 / C(10,5) = 32/252
assert comb(10, 5) == 252 and F(2 ** 5, 252) == F(8, 63)
vb, _ = brute(5, 5, 4)      # 10! = 3.6M orders, a few seconds
assert vb == F(8, 63)
print("variant (5R5B, four kids):", v)
print("all checks pass")

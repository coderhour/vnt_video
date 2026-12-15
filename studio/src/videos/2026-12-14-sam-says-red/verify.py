"""Verify every number in 2026-12-14-sam-says-red (amc_practice_amc8_counting_template:c1-996).
Bag: 4 red, 6 blue. Draw 3 without replacement. Given at least one red, P(exactly one red)?"""
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb

def groups(red, blue, k):
    bag = ['R'] * red + ['B'] * blue           # every marble its own index -> equally likely
    return [tuple(bag[i] for i in g) for g in combinations(range(len(bag)), k)]

G = groups(4, 6, 3)
piles = {r: sum(1 for g in G if g.count('R') == r) for r in range(4)}
assert len(G) == 120 and 10 * 9 * 8 == 720 and 3 * 2 * 1 == 6 and 720 // 6 == 120
assert piles == {0: 20, 1: 60, 2: 36, 3: 4}
assert 6 * 5 * 4 // 6 == 20 and 6 * 5 // 2 == 15 and 4 * 15 == 60
assert 4 * 3 // 2 == 6 and 6 * 6 == 36 and comb(4, 3) == 4
assert 20 + 60 + 36 + 4 == 120 and 120 - 20 == 100
ans = F(piles[1], 120 - piles[0])
assert ans == F(60, 100) == F(3, 5)

choices = [F(1, 3), F(1, 2), F(3, 5), F(2, 3), F(5, 6)]
correct_index = 2
assert choices.index(ans) == correct_index          # Choice C

# Solution 2: chances in order
p_none = F(6, 10) * F(5, 9) * F(4, 8)
assert p_none == F(1, 6)
p_atleast = 1 - p_none
assert p_atleast == F(5, 6)
p_red_first = F(4, 10) * F(6, 9) * F(5, 8)
assert p_red_first == F(1, 6)
# same chance for red in each of the 3 spots (ordered brute force)
bag = ['R'] * 4 + ['B'] * 6
seqs = list(permutations(range(10), 3))
for spot in range(3):
    n = sum(1 for s in seqs if [bag[i] for i in s] == ['B'] * spot + ['R'] + ['B'] * (2 - spot))
    assert F(n, len(seqs)) == F(1, 6)
p_one = 3 * p_red_first
assert p_one == F(1, 2)
assert p_one / p_atleast == F(1, 2) * F(6, 5) == F(6, 10) == ans

# Traps (as spoken)
assert F(60, 120) == F(1, 2) == choices[1]          # B: ignores Sam (bank note)
assert F(100, 120) == F(5, 6) == choices[4]         # E: at least one red (bank note)
assert F(1, 3) == choices[0]                        # A: if 1, 2, 3 reds were equally likely
assert piles[1] != piles[2] != piles[3]             # 60, 36, 4: not equal
assert 20 + 60 == 80 and F(80, 120) == F(2, 3) == choices[3]   # D: at most one red, out of all 120

# Variant: Pavel, 2 red + 4 blue, draws 3, says at least one red; P(exactly one red)?
V = groups(2, 4, 3)
vp = {r: sum(1 for g in V if g.count('R') == r) for r in range(3)}
assert len(V) == 20 == 6 * 5 * 4 // 6
assert vp == {0: 4, 1: 12, 2: 4}
assert comb(4, 3) == 4 and 20 - 4 == 16
assert 4 * 3 // 2 == 6 and 2 * 6 == 12
assert F(12, 16) == F(3, 4)
assert F(3, 4) not in choices                       # variant answer is not a main choice value

# Hook claim: Sam's sentence changes the odds
assert F(60, 120) != ans
print("all checks pass: answer 3/5 (choice C, index 2); variant 3/4")

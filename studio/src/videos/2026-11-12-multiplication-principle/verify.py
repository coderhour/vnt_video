"""Verify every number in the Multiplication principle video and its short (run: python3 verify.py).

Sources: hook, proof tree, addition-rule pizzas, traps, tips = own.
Example 1 = bank amc_practice_amc8_mock_test_template:c2-374 (d1, answer 36; choices hidden in the video).
Example 2 = bank amc_practice_amc8_counting_template:c1-675 (d2, answer 108, bank choices kept).
Example 3 = bank amc_practice_amc8_counting_template:c1-122 (d5, answer 1232; choices REPLACED with our own
            1008, 1120, 1232, 1400, 2500 so every wrong one has a checked story).
"""
from itertools import product, permutations
import random


def leaves(*counts):
    """Count the paths of a tree whose levels split into counts[0], counts[1], ... branches."""
    return len(list(product(*[range(c) for c in counts])))


# --- Hook: 3 shirts, 3 pants, 3 hats, 3 pairs of shoes = 12 things, one of each -> 81 outfits ---
shirts, pants, hats, shoes = (["s1", "s2", "s3"], ["p1", "p2", "p3"], ["h1", "h2", "h3"], ["f1", "f2", "f3"])
assert len(shirts + pants + hats + shoes) == 12
assert len(set(product(shirts, pants, hats, shoes))) == 81
assert 3 * 3 == 9 and 9 * 3 == 27 and 27 * 3 == 81          # proof L11, said as nine, twenty-seven, eighty-one
assert 3 + 3 + 3 + 3 == 12 != 81

# --- What it says: the rule on a tiny case: 2 shirts x 3 pants = 6 outfits ---
assert len(list(product(range(2), range(3)))) == 6 == 2 * 3
# the rule in general: leaves of an m-n-p tree = m * n * p
for m in range(1, 7):
    for n in range(1, 7):
        for p in range(1, 7):
            assert leaves(m, n, p) == m * n * p
# Condition: "how many" must not depend on earlier picks. Uneven tree (2 branches then 3 and 1) -> 4 leaves, not 2*3
uneven = [(a, b) for a in range(2) for b in range(3 if a == 0 else 1)]
assert len(uneven) == 4 != 2 * 3
# ... but the options may CHANGE as long as their number doesn't (Ex2 shows it): 3 then 2 of {x,y,z}, no repeat
assert len([(a, b) for a in "xyz" for b in "xyz" if b != a]) == 6 == 3 * 2

# --- Addition rule: ONE dish, 3 pizzas OR 2 pastas -> 5 (separate cases, no overlap) ---
pizzas, pastas = {"P1", "P2", "P3"}, {"Q1", "Q2"}
assert not (pizzas & pastas) and len(pizzas | pastas) == 5 == 3 + 2 and 3 * 2 == 6 != 5

# --- Proof tree: 2 shirts -> x3 pants -> 6 leaves -> x2 hats -> 12 leaves ---
assert leaves(2) == 2 and leaves(2, 3) == 6 and leaves(2, 3, 2) == 12
assert 2 * 3 == 6 and 6 * 2 == 12
# grid view: 2 rows x 3 columns = 6 cells, one per outfit (same pairs as the tree)
grid = {(r, c) for r in range(2) for c in range(3)}
assert grid == set(product(range(2), range(3))) and len(grid) == 6
# separate cases = separate trees, add: pizza tree 3 leaves + pasta tree 2 leaves
assert leaves(3) + leaves(2) == 5

# --- Example 1 (c2-374): 3 shirts, 4 pants, hat 1 / hat 2 / no hat -> 36 ---
ex1 = list(product(range(3), range(4), ["hat1", "hat2", None]))
assert len(ex1) == 36 and 3 * 4 == 12 and 12 * 3 == 36
assert len(list(product(range(3), range(4), ["hat1", "hat2"]))) == 24 == 3 * 4 * 2   # forget "no hat"
assert 3 * 4 == 12                                                                  # leave the hats out
bank_choices1 = [9, 12, 24, 36, 48]
assert bank_choices1[3] == 36   # bank correct_index 3

# --- Example 2 (c1-675): 4-digit code, digits 1..4, no two neighbours equal -> 108 ---
codes = [c for c in product(range(1, 5), repeat=4) if all(c[i] != c[i + 1] for i in range(3))]
assert len(codes) == 108 == 4 * 3 * 3 * 3
assert 4 * 3 == 12 and 12 * 3 == 36 and 36 * 3 == 108    # said: twelve, thirty-six, one hundred eight
# slot by slot the number of options is always 3 after the first, whatever came before
for c1 in range(1, 5):
    assert len([d for d in range(1, 5) if d != c1]) == 3
# the third digit CAN equal the first: 1 2 1 2 is a valid code
assert (1, 2, 1, 2) in codes
# brief's on-screen sample codes: 2 3 2 _ (4th may not be 2) and 1 4 1 3
assert (1, 4, 1, 3) in codes and [d for d in range(1, 5) if (2, 3, 2, d) in codes] == [1, 3, 4]
choices2 = [24, 81, 108, 144, 256]
assert choices2[2] == 108       # bank correct_index 2
# wrong-choice stories ("if you ..., you'd get ...")
assert len(list(product(range(1, 5), repeat=4))) == 256 == 4 ** 4                 # ignore the rule
assert len(list(permutations(range(1, 5)))) == 24 == 4 * 3 * 2 * 1               # make ALL digits different
assert (1, 2, 1, 2) not in set(permutations(range(1, 5)))                          # ... which throws out 1212
no_rule_on_2nd = [c for c in product(range(1, 5), repeat=4) if c[2] != c[1] and c[3] != c[2]]
assert len(no_rule_on_2nd) == 144 == 4 * 4 * 3 * 3                                # 2nd digit may match the 1st
assert 3 ** 4 == 81                                                                # first digit only 3 options

# --- Example 3 (c1-122): odd 4-digit numbers > 5000 with 4 different digits -> 1232 ---
def ok(n):
    s = str(n)
    return n > 5000 and n % 2 == 1 and len(set(s)) == 4


ex3 = [n for n in range(1000, 10000) if ok(n)]
assert len(ex3) == 1232
# cases by the first digit
case1 = [n for n in ex3 if str(n)[0] in "579"]
case2 = [n for n in ex3 if str(n)[0] in "68"]
assert len(case1) == 672 == 3 * 4 * 8 * 7 and len(case2) == 560 == 2 * 5 * 8 * 7
assert len(case1) + len(case2) == 1232 and 672 + 560 == 1232
assert 3 * 4 == 12 and 12 * 8 == 96 and 96 * 7 == 672
assert 2 * 5 == 10 and 10 * 8 == 80 and 80 * 7 == 560
# first digit options 5,6,7,8,9; last digit options 1,3,5,7,9
assert [d for d in range(10) if d >= 5] == [5, 6, 7, 8, 9] and [d for d in range(10) if d % 2] == [1, 3, 5, 7, 9]
# the count for the last digit depends on the first -> the plain rule breaks, split into cases
assert len([u for u in [1, 3, 5, 7, 9] if u != 5]) == 4 and len([u for u in [1, 3, 5, 7, 9] if u != 6]) == 5
# middle two: any digit not used yet: 10 - 2 = 8, then 7 (0 allowed in the middle)
assert 10 - 2 == 8 and 10 - 3 == 7
# last digit first doesn't help: the first digit's count then depends on it (they share 5, 7, 9)
assert len([f for f in [5, 6, 7, 8, 9] if f != 1]) == 5 and len([f for f in [5, 6, 7, 8, 9] if f != 7]) == 4
assert sorted(set([5, 6, 7, 8, 9]) & set([1, 3, 5, 7, 9])) == [5, 7, 9]
assert any(str(n)[1] == "0" for n in ex3)
choices3 = [1008, 1120, 1232, 1400, 2500]
assert choices3[2] == 1232
# wrong-choice stories
assert 5 * 5 * 8 * 7 == 1400                       # last digit keeps all five odd options every time
assert 5 * 4 * 8 * 7 == 1120                       # last digit gets four every time
assert len([n for n in range(5001, 10000) if n % 2]) == 2500 == 5 * 10 * 10 * 5   # forget "different digits"
assert len([n for n in ex3 if n >= 6000]) == 1008 == (2 * 4 + 2 * 5) * 8 * 7      # leave out the five-thousands
assert len([n for n in ex3 if str(n)[0] == "5"]) == 224 and 1232 - 224 == 1008

# --- Traps ---
# T1: 3 shirts + 4 pants is not 7 outfits; each shirt goes with all four pants: 12
assert 3 + 4 == 7 and len(list(product(range(3), range(4)))) == 12
# T2: one dish, 3 pizzas or 2 pastas: 5 meals, not 6
assert 3 + 2 == 5 and 3 * 2 == 6
# T3: three-digit numbers: 9 x 10 x 10 = 900, not 10 x 10 x 10 = 1000
assert len(range(100, 1000)) == 900 == 9 * 10 * 10 and 10 ** 3 == 1000
# T4: odd 3-digit numbers from digits 1..5, no repeats: last slot first: 3 x 4 x 3 = 36
t4 = [p for p in permutations(range(1, 6), 3) if p[2] % 2 == 1]
assert len(t4) == 36 == 3 * 4 * 3 and 3 * 4 == 12 and 12 * 3 == 36
# left to right, the last slot's count depends on what was used: 1,3 -> {5} ; 2,4 -> {1,3,5}
assert len([u for u in [1, 3, 5] if u not in (1, 3)]) == 1 and len([u for u in [1, 3, 5] if u not in (2, 4)]) == 3
# after the last slot (3 options), the first slot has the 4 digits left, the middle 3
assert 5 - 1 == 4 and 5 - 2 == 3

# --- Pro tip: 4 toppings, each on or off: 2^4 = 16 pizzas, including the plain one ---
tops = ["t1", "t2", "t3", "t4"]
pies = list(product([False, True], repeat=4))
assert len(pies) == 16 == 2 ** 4 == 2 * 2 * 2 * 2 and (False,) * 4 in pies
assert len({frozenset(t for t, on in zip(tops, p) if on) for p in pies}) == 16

# --- random check of the rule with changing-but-equal option counts (like Ex2), any sizes ---
random.seed(3)
for _ in range(300):
    k = random.randint(2, 5)
    L = random.randint(1, 4)
    seqs = [s for s in product(range(k), repeat=L) if all(s[i] != s[i + 1] for i in range(L - 1))]
    assert len(seqs) == k * (k - 1) ** (L - 1)

# --- Short: only long-video numbers: tree 2 x 3 = 6, x 2 = 12; Nora 3 x 4 x 3 = 36 ---
assert 2 * 3 == 6 and 6 * 2 == 12 and 3 * 4 * 3 == 36

print("all checks pass")

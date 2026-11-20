"""verify.py for 2026-11-19-red-marble-which-bag (amc_practice_amc8_counting_template:c1-992).

Bag A: 3 red, 1 blue. Bag B: 1 red, 3 blue. Pick a bag at random, draw a marble: red.
Draw a second from the same bag (no replacement). P(second red)?
Choices: 1/3, 3/8, 1/2, 5/8, 2/3 (correct_index 2).
"""
from fractions import Fraction as F
from itertools import permutations

CHOICES = [F(1, 3), F(3, 8), F(1, 2), F(5, 8), F(2, 3)]
CORRECT_INDEX = 2


def games(bags):
    """All equally likely (bag, first, second) outcomes, weighted so each bag counts 1/2."""
    out = []  # (weight, bag, first, second)
    for name, marbles in bags.items():
        orders = list(permutations(range(len(marbles)), 2))
        for i, j in orders:
            out.append((F(1, len(bags)) / len(orders), name, marbles[i], marbles[j]))
    return out


def answer(bags):
    g = games(bags)
    first = sum(w for w, _, a, _ in g if a == "R")
    both = sum(w for w, _, a, b in g if a == "R" and b == "R")
    return both / first, both, first


BAGS = {"A": "RRRB", "B": "RBBB"}
p, both, first = answer(BAGS)
assert p == F(1, 2) and CHOICES.index(p) == CORRECT_INDEX, p

# ---- Solution 1: 24 games (12 per bag; every ordered pair of marbles once)
g = games(BAGS)
assert len(g) == 24
cnt = lambda pred: sum(1 for x in g if pred(x))
assert cnt(lambda x: x[1] == "A") == 12 and cnt(lambda x: x[1] == "B") == 12
assert 12 * F(3, 4) == 9 and 9 * F(2, 3) == 6 and 12 * F(1, 4) == 3
A_red1 = cnt(lambda x: x[1] == "A" and x[2] == "R")
A_both = cnt(lambda x: x[1] == "A" and x[2] == "R" and x[3] == "R")
B_red1 = cnt(lambda x: x[1] == "B" and x[2] == "R")
B_both = cnt(lambda x: x[1] == "B" and x[2] == "R" and x[3] == "R")
assert (A_red1, A_both, B_red1, B_both) == (9, 6, 3, 0)
assert A_red1 + B_red1 == 12 and F(A_both + B_both, 12) == F(1, 2)
# link to the key idea: 6 of 24 = 1/4 (both), 12 of 24 = 1/2 (first), 1/4 / 1/2 = 1/2
assert F(6, 24) == F(1, 4) == both and F(12, 24) == F(1, 2) == first
assert F(1, 4) / F(1, 2) == F(1, 2)
assert F(1, 2) * F(3, 4) * F(2, 3) == F(1, 4)
assert F(1, 2) * F(3, 4) + F(1, 2) * F(1, 4) == F(1, 2)

# ---- Solution 2: the red marble is a clue. Equal bag sizes -> all 8 marbles equally likely (1/8 each)
assert F(1, 2) * F(1, 4) == F(1, 8)
pA = F(3, 4) * F(1, 2) / first          # P(bag A | red first)
assert pA == F(3, 4) and 1 - pA == F(1, 4) == F(1, 4)
assert pA * F(2, 3) == F(1, 2) and (1 - pA) * 0 == 0
assert pA * F(2, 3) + (1 - pA) * 0 == p

# ---- Traps (each story reproduces its choice)
# E 2/3: assume bag A for sure -> 2 red left of 3
assert F(2, 3) == CHOICES[4]
# A 1/3: keep each bag at 1/2 after seeing red
assert F(1, 2) * F(2, 3) + F(1, 2) * 0 == CHOICES[0]
# B 3/8: stop at P(bag A and red first)
assert F(1, 2) * F(3, 4) == CHOICES[1]
# D 5/8: update the bag (3/4, 1/4) but forget the first marble stays out (put it back)
assert F(3, 4) * F(3, 4) + F(1, 4) * F(1, 4) == F(10, 16) == CHOICES[3]
# note (not in script): no update AND with replacement gives 1/2*3/4 + 1/2*1/4 = 1/2 by coincidence
assert F(1, 2) * F(3, 4) + F(1, 2) * F(1, 4) == F(1, 2)

# ---- Variant: A = 4 red 1 blue, B = 2 red 3 blue -> 7/12
V = {"A": "RRRRB", "B": "RRBBB"}
pv, bv, fv = answer(V)
assert pv == F(7, 12), pv
assert F(4, 6) == F(2, 3) and F(2, 6) == F(1, 3)          # 6 red marbles, 4 in A
assert F(2, 3) * F(3, 4) == F(1, 2) and F(1, 3) * F(1, 4) == F(1, 12)
assert F(1, 2) == F(6, 12) and F(6, 12) + F(1, 12) == F(7, 12)
assert pv not in CHOICES

# ---- Monte Carlo sanity check (seeded)
import random
rng = random.Random(1)
hit = tot = 0
for _ in range(200000):
    bag = list(BAGS[rng.choice("AB")])
    rng.shuffle(bag)
    if bag[0] == "R":
        tot += 1
        hit += bag[1] == "R"
assert abs(hit / tot - 0.5) < 0.01

print("answer", p, "choice", "ABCDE"[CORRECT_INDEX], "| variant", pv, "| all checks pass")

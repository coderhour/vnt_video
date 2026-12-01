"""Checks for amc_practice_amc10_mixed_template:c2-052 (Ann waits for a 6, Bob for a 5 or 6;
expected rounds until both have stopped). Run: python3 verify.py"""
from fractions import Fraction as F
from itertools import product
import random

def exact_max(a, b, N=4000):
    # E[max] = sum_{n>=0} P(max > n) = sum 1 - (1-qa^n)(1-qb^n), qa,qb = continue chances
    qa, qb = 1 - a, 1 - b
    return sum(1 - (1 - qa**n) * (1 - qb**n) for n in range(N))

# --- main question
pa, pb = F(1, 6), F(2, 6)
EA, EB = 1 / pa, 1 / pb
assert (EA, EB) == (6, 3)
# one-player wait by "roll once, maybe start over": E = 1 + 5/6 E  ->  E = 6
assert 1 + F(5, 6) * 6 == 6 and 1 + F(4, 6) * 3 == 3

# 6x6 grid of one round (Ann's die, Bob's die)
cells = list(product(range(1, 7), repeat=2))
both = sum(1 for x, y in cells if x == 6 and y >= 5)
ann_only = sum(1 for x, y in cells if x == 6 and y < 5)
bob_only = sum(1 for x, y in cells if x < 6 and y >= 5)
neither = sum(1 for x, y in cells if x < 6 and y < 5)
assert (both, ann_only, bob_only, neither) == (2, 4, 10, 20)
p_some = F(36 - neither, 36)
assert p_some == F(4, 9)
first_stop = 1 / p_some
assert first_stop == F(9, 4)

# Solution 1: first stop, then whoever is left (dice have no memory)
extra = F(ann_only * 3 + bob_only * 6 + both * 0, 16)
assert extra == F(72, 16) == F(9, 2)
sol1 = first_stop + extra
assert sol1 == F(27, 4)
# note: 9/2 happens to equal the plain average (3+6)/2 here -- coincidence (see variant)

# Solution 2: later stop = Ann + Bob - earlier stop
sol2 = EA + EB - first_stop
assert sol2 == F(27, 4)

# State equation (cross-check): E = 1 + 20/36 E + 4/36*3 + 10/36*6 + 2/36*0
E = (1 + F(4, 36) * 3 + F(10, 36) * 6) / (1 - F(20, 36))
assert E == F(27, 4)

# Exact series and Monte Carlo
assert abs(exact_max(1/6, 2/6) - 27/4) < 1e-9
rng = random.Random(1)
def sim(stopA, stopB, faces=(6, 6), T=300000):
    tot = 0
    for _ in range(T):
        a = b = False; r = 0
        while not (a and b):
            r += 1
            if not a and stopA(rng.randint(1, faces[0])): a = True
            if not b and stopB(rng.randint(1, faces[1])): b = True
        tot += r
    return tot / T
mc = sim(lambda d: d == 6, lambda d: d >= 5)
assert abs(mc - 6.75) < 0.05, mc

choices = [F(9, 4), F(6), F(27, 4), F(15, 2), F(9)]
correct_index = 2
assert choices[correct_index] == sol1

# Trap stories
assert choices[0] == first_stop                 # A: earlier stop only
assert choices[1] == EA                         # B: Ann's wait only
assert choices[4] == EA + EB                    # E: add the waits
assert choices[3] == EB + extra                 # D: Bob's 3 used as the first-stop time, + 9/2
# bounds: answer must exceed the longer single wait and be below the sum
assert EA < sol1 < EA + EB

# --- Variant: Cara flips a coin, stops after first heads (1/2); Dan rolls a die, stops after first 5 or 6 (1/3)
pc, pd = F(1, 2), F(1, 3)
EC, ED = 1 / pc, 1 / pd
assert (EC, ED) == (2, 3)
cells2 = list(product(['H', 'T'], range(1, 7)))
c_only = sum(1 for c, d in cells2 if c == 'H' and d < 5)
d_only = sum(1 for c, d in cells2 if c == 'T' and d >= 5)
both2 = sum(1 for c, d in cells2 if c == 'H' and d >= 5)
nei2 = sum(1 for c, d in cells2 if c == 'T' and d < 5)
assert (c_only, d_only, both2, nei2) == (4, 2, 2, 4)
first2 = 1 / F(12 - nei2, 12)
assert first2 == F(3, 2)
var = EC + ED - first2
assert var == F(7, 2)
extra2 = F(c_only * ED + d_only * EC, 8)
assert extra2 == 2 and first2 + extra2 == var
assert extra2 != (EC + ED) / 2   # plain average would be wrong here
assert abs(exact_max(1/2, 1/3) - 3.5) < 1e-9
mc2 = sim(lambda c: c == 1, lambda d: d >= 5, faces=(2, 6))
assert abs(mc2 - 3.5) < 0.03, mc2

print("all checks pass:", sol1, "variant:", var, "MC:", round(mc, 3), round(mc2, 3))

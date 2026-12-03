"""Verify every number in the Pigeonhole principle video (run: python3 verify.py).

Sources:
  Hook / proof : own example (13 kids, 12 birth months; 25 kids for three in a month).
  Example 1    : amc_practice_amc8_counting_template:c1-841  (d1, ones digits 1..30)      -> 11 (no choices on screen)
  Example 2    : amc_practice_amc8_counting_template:c1-863  (d3, dice sums 3 times)      -> 23 (C)
  Example 3    : amc_practice_amc8_counting_template:c1-874  (d5, one twice another 1..20) -> 15 (D)
  Trap three   : amc_practice_amc8_counting_template:c1-971  (d1, socks 7R 5B 3G, two blue) -> 12 (used as a trap card only)
None of these is a real AMC problem.
"""
from itertools import combinations, product
from math import ceil


def fewest_to_force(k, m):
    """Pigeonhole: fewest pigeons that force m in some hole, k holes, unlimited room in each."""
    return k * (m - 1) + 1


# --- Formula: N = k(m-1) + 1 is exactly the fewest, checked by brute force on small cases ---
for k in range(1, 5):
    for m in range(1, 5):
        N = fewest_to_force(k, m)
        # N pigeons: every filling has a hole with >= m
        assert all(max(c.count(h) for h in range(k)) >= m for c in product(range(k), repeat=N))
        # N - 1 pigeons: some filling avoids it (the worst case: m-1 in each hole)
        if N - 1 >= 0:
            worst = [h for h in range(k) for _ in range(m - 1)]
            assert len(worst) == N - 1 and max([worst.count(h) for h in range(k)] or [0]) <= m - 1
# the other direction: N pigeons in k holes -> some hole has >= ceil(N/k), and that is the best promise
for k in range(1, 5):
    for N in range(1, 9):
        best = min(max(c.count(h) for h in range(k)) for c in product(range(k), repeat=N))
        assert best == ceil(N / k), (k, N)

# --- Hook / proof: 12 months ---
MONTHS = 12
assert fewest_to_force(MONTHS, 2) == 13          # 12 can all differ, the 13th must share
assert fewest_to_force(MONTHS, 3) == 12 * 2 + 1 == 25
assert 12 * 2 == 24                              # two per month: 24 kids, still no three
# tips: the divide-and-round-up direction
assert ceil(25 / 12) == 3 and 25 / 12 == 2 + 1 / 12
assert ceil(24 / 12) == 2 and 24 % 12 == 0       # exact: only two promised (2 per month is possible)

# --- Example 1 (c1-841): picks from 1..30, no repeats, sure of two with the same ones digit ---
nums = range(1, 31)
digits = sorted({n % 10 for n in nums})
assert digits == list(range(10))                 # ten holes: 0..9
worst1 = list(range(1, 11))                      # one to ten: ten different ones digits
assert len({n % 10 for n in worst1}) == 10
assert fewest_to_force(10, 2) == 10 * 1 + 1 == 11
# any 11 different numbers have at most 10 different ones digits, so two share (checked on random 11-sets)
import random
rng = random.Random(1)
for _ in range(20000):
    s = rng.sample(list(nums), 11)
    assert len({n % 10 for n in s}) <= 10
EX1 = 11

# --- Example 2 (c1-863): two dice, sums written down, sure some sum appears 3 times ---
sums = sorted({a + b for a in range(1, 7) for b in range(1, 7)})
assert sums == list(range(2, 13)) and len(sums) == 11      # eleven holes, every sum can be rolled
assert 1 + 1 == 2 and 6 + 6 == 12 and 12 - 2 + 1 == 11
assert 11 * 2 == 22                                        # worst case: every sum twice, no third
assert fewest_to_force(11, 3) == 11 * 2 + 1 == 23
EX2_CHOICES = {"A": 12, "B": 22, "C": 23, "D": 24, "E": 34}
assert EX2_CHOICES["C"] == 23
# wrong-choice stories ("what you'd get if ...")
assert fewest_to_force(11, 2) == 11 + 1 == 12              # sure of a sum TWICE
assert 22 == 23 - 1                                        # the worst case itself, one short
assert 12 * 2 == 24 and 1 not in sums                      # two each for twelve "sums" 1..12, but no roll adds to one
assert fewest_to_force(11, 4) == 11 * 3 + 1 == 34          # sure of FOUR times
# trap two: the 36 dice outcomes as holes
assert len(list(product(range(1, 7), repeat=2))) == 36 and fewest_to_force(36, 3) == 36 * 2 + 1 == 73
assert (1, 4) != (2, 3) and 1 + 4 == 2 + 3                 # two different landings, same sum
EX2 = 23

# --- Example 3 (c1-874): different numbers from 1..20, sure one is exactly twice another ---
U = range(1, 21)


def has_double(s):
    st = set(s)
    return any(2 * x in st for x in st)


PAIRS = [(1, 2), (3, 6), (4, 8), (5, 10), (7, 14), (9, 18)]
SINGLES = [11, 12, 13, 15, 16, 17, 19, 20]
boxes = [list(p) for p in PAIRS] + [[x] for x in SINGLES]
assert sorted(x for b in boxes for x in b) == list(U)      # every number in exactly one box
assert all(b[1] == 2 * b[0] for b in boxes if len(b) == 2)  # two picks from one box -> a double
for x in SINGLES:                                          # their doubles pass 20; halves 6, 8, 10 are already paired
    assert 2 * x > 20
    assert x % 2 or x // 2 in {y for p in PAIRS for y in p}   # and their halves are already in a pair
assert len(PAIRS) == 6 and len(SINGLES) == 8 and len(boxes) == 14
assert fewest_to_force(14, 2) == 14 * 1 + 1 == 15
SAFE = [1, 3, 4, 5, 7, 9] + SINGLES                        # one from each box, no doubles
assert len(SAFE) == 14 and not has_double(SAFE)
assert len({next(i for i, b in enumerate(boxes) if x in b) for x in SAFE}) == 14
# brute force over all 2^20 subsets: the biggest double-free set has 14 numbers
best = 0
for mask in range(1 << 20):
    ok = True
    m = mask
    # bit i <-> number i+1; a double of x=i+1 is 2i+2 -> bit 2i+1
    for i in range(10):
        if (m >> i) & 1 and (m >> (2 * i + 1)) & 1:
            ok = False
            break
    if ok:
        c = bin(m).count("1")
        if c > best:
            best = c
assert best == 14
EX3_CHOICES = {"A": 11, "B": 13, "C": 14, "D": 15, "E": 16}
assert EX3_CHOICES["D"] == best + 1 == 15
# wrong-choice stories
chains = {}
for x in U:
    o = x
    while o % 2 == 0:
        o //= 2
    chains.setdefault(o, []).append(x)
assert len(chains) == 10 and chains[1] == [1, 2, 4, 8, 16]   # ten chains by odd part
assert len(chains) + 1 == 11                               # 11 = chains plus one (bad boxes)
assert 1 in chains[1] and 4 in chains[1] and 4 != 2 * 1    # a chain is a bad box: 1 and 4, no double
assert all(c < 15 for c in (11, 13, 14))                   # too few: the safe pick of 14 dodges them
assert 16 > 15                                             # enough, not the fewest
EX3 = 15

# --- Trap three (c1-971): 7 red, 5 blue, 3 green socks ---
R, B, G = 7, 5, 3
assert fewest_to_force(3, 2) == 3 + 1 == 4                 # a pair of SOME color
assert R + G == 10 and R + G + 2 == 12                     # two BLUE: grab all red and green first
# brute force: fewest n so every n-sock grab holds two blue
socks = ["R"] * R + ["B"] * B + ["G"] * G
need = next(n for n in range(1, 16) if all(sum(socks[i] == "B" for i in s) >= 2 for s in combinations(range(15), n)))
assert need == 12

# rule line: the formula is the FEWEST only if every hole has room for m - 1.
# Counterexample: same drawer, sure of SIX socks of one colour: formula 3*5+1 = 16 > 15 socks; by hand 5 + 5 + 3 + 1 = 14.
assert fewest_to_force(3, 6) == 16 > R + B + G
need6 = next(n for n in range(1, 16) if all(max(sum(socks[i] == c for i in s) for c in "RBG") >= 6 for s in combinations(range(15), n)))
assert need6 == 14 == 5 + 5 + 3 + 1

print("all checks pass: Ex1", EX1, "Ex2", EX2, "(C) Ex3", EX3, "(D)")

"""Verify every number in the Expected value + linearity video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import permutations, product, combinations
from math import comb

H, Q = F(1, 2), F(1, 4)

# --- Hook / says / proof1 (own example): spinner half $0, quarter $4, quarter $12; a spin costs $5 ---
spin = {0: H, 4: Q, 12: Q}
assert sum(spin.values()) == 1                      # chances cover every case
E = sum(x * p for x, p in spin.items())
assert 0 * H == 0 and 4 * Q == 1 and 12 * Q == 3 and 0 + 1 + 3 == 4 and E == 4 < 5
# brute force over the 4 equal quarter-sectors (two quarters pay 0)
quarters = [0, 0, 4, 12]
assert F(sum(quarters), 4) == 4
# 100 ideal spins: 50 zeros, 25 fours, 25 twelves
counts = {x: 100 * p for x, p in spin.items()}
assert counts == {0: 50, 4: 25, 12: 25}
assert 50 * 0 == 0 and 25 * 4 == 100 and 25 * 12 == 300 and 0 + 100 + 300 == 400 and F(400, 100) == 4
assert 100 * 5 == 500 and F(500 - 400, 100) == 1  # pay 500, win about 400: lose about $1 a spin
# general N: sum of x * (N p) over N == sum of x p (the N cancels)
for N in [4, 8, 100, 1000, 12345]:
    assert sum(x * N * p for x, p in spin.items()) / N == E
# trap 1: plain average of the prizes ignores the chances
assert F(0 + 4 + 12, 3) == F(16, 3) > 5 and F(16, 3) != E

# --- proof2: linearity on a DEPENDENT table: two cards from {1,2,3}, no replacement, 6 equally likely orders ---
rows = list(permutations([1, 2, 3], 2))
assert rows == [(1, 2), (1, 3), (2, 1), (2, 3), (3, 1), (3, 2)]
first = [a for a, b in rows]; second = [b for a, b in rows]; total = [a + b for a, b in rows]
assert total == [3, 4, 3, 5, 4, 5]
assert sum(first) == 12 and sum(second) == 12 and sum(total) == 24 == 12 + 12
assert F(12, 6) == 2 and F(24, 6) == 4 == 2 + 2
# dependence: the second card can never equal the first (P(second = 1 | first = 1) = 0, not 1/3)
assert all(a != b for a, b in rows)
# linearity in general: any table of equally likely rows, columns add row by row
import random
random.seed(7)
for _ in range(500):
    n = random.randint(1, 10)
    t = [(random.randint(-9, 9), random.randint(-9, 9)) for _ in range(n)]
    assert F(sum(a + b for a, b in t), n) == F(sum(a for a, _ in t), n) + F(sum(b for _, b in t), n)

# --- proof3: a 0/1 score has expected value = its chance ---
for p in [F(k, 12) for k in range(13)]:
    assert 1 * p + 0 * (1 - p) == p

# --- Example 1 (bank amc_practice_amc10_mock_test_template:c1-328, d1, answer 10; choices hidden) ---
per_q = 5 * Q + (-1) * F(3, 4)
assert 5 * Q == F(5, 4) and F(5, 4) - F(3, 4) == F(2, 4) == H == per_q
assert 20 * H == 10
# exact binomial check
EL = sum(comb(20, k) * Q**k * F(3, 4)**(20 - k) * (5 * k - (20 - k)) for k in range(21))
assert EL == 10
# trap 2: count only the right answers -> 25; wrong answers cost 15 on average
assert 20 * Q * 5 == 25 and 20 * F(3, 4) * 1 == 15 and 25 - 15 == 10
assert 20 * Q == 5   # (5 = expected number right; not shown)

# --- Example 2 (bank amc_practice_amc10_mock_test_template:c1-333, d2, answer 3; CHOICES CHANGED to 3, 13/4, 4, 6, 12) ---
def ht(s):
    return sum(1 for i in range(len(s) - 1) if s[i] == 'H' and s[i + 1] == 'T')
seqs = list(product('HT', repeat=13))
assert len(seqs) == 8192
E2 = F(sum(ht(s) for s in seqs), len(seqs))
assert E2 == 3
assert 13 - 1 == 12 and H * H == Q and 12 * Q == 3
# the pairs affect each other: HT at spots i and i+1 can never both happen
assert not any(s[i:i + 2] == ('H', 'T') and s[i + 1:i + 3] == ('H', 'T') for s in seqs for i in range(11))
choices2 = [F(3), F(13, 4), F(4), F(6), F(12)]
assert choices2[0] == E2
assert 13 * Q == F(13, 4)          # 13/4: thirteen spots instead of twelve
assert 12 * H == 6                 # 6: chance 1/2 per pair
assert 12 * 1 == 12                # 12: every pair a head-then-tail
assert 12 * F(1, 3) == 4           # 4: three "kinds" HH, HT, TT, forgetting TH
assert len(set(product('HT', repeat=2))) == 4

# --- Example 3 (bank amc_practice_amc10_counting_template:c1-788, d3, answer 5/3; bank choices) ---
# distinct colour orders: choose the 2 blue positions out of 7 (21 equally likely)
orders = list(combinations(range(7), 2))
assert len(orders) == 21
E3 = F(sum(j - i - 1 for i, j in orders), len(orders))
assert E3 == F(5, 3)
# per-red claim: one labelled red R and blues B1, B2 among 7 labelled marbles: R is between them 1/3 of the time
labels = ['R', 'r2', 'r3', 'r4', 'r5', 'B1', 'B2']
mid = tot = 0
for perm in permutations(labels):
    pos = {m: k for k, m in enumerate(perm)}
    tot += 1
    if min(pos['B1'], pos['B2']) < pos['R'] < max(pos['B1'], pos['B2']):
        mid += 1
assert tot == 5040 and F(mid, tot) == F(1, 3)
# the 3 marbles R, B1, B2 alone: 6 orders, 2 with R in the middle
three = list(permutations(['R', 'B1', 'B2']))
assert len(three) == 6 and sum(1 for t in three if t[1] == 'R') == 2 and F(2, 6) == F(1, 3)
assert 5 * F(1, 3) == F(5, 3)
choices3 = [F(5, 6), F(5, 4), F(5, 3), F(5, 2), F(10, 3)]
assert choices3[2] == E3
assert F(5, 2) == 5 * F(1, 2)      # 5/2: divide by the 2 blues, not the 3 spots
assert F(10, 3) == 5 - E3          # 10/3: the reds OUTSIDE the blues
assert F(5, 6) == 5 * F(1, 6)      # 5/6: only B1 R B2 counted (1 of 6), blues can swap
assert F(5, 4) == 5 * F(1, 4)      # 5/4: would need a 1-in-4 chance

# --- Short: numbers only from the long video: spinner 0/4/12, 100 spins 50/25/25 -> 400 -> 4 < 5; Lee 1/2 x 20 = 10 ---
assert E == 4 and 20 * per_q == 10

print("all checks pass")

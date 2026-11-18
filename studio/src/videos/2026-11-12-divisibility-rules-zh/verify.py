"""Verify every number and claim in the Divisibility Rules formula video and its short (run: python3 verify.py)."""
from itertools import permutations
import random

random.seed(7)


def dsum(n):
    return sum(int(c) for c in str(n))


def alt(n):
    """Alternating digit sum from the ones digit: + ones - tens + hundreds - ..."""
    return sum((-1) ** i * int(c) for i, c in enumerate(reversed(str(n))))


# --- The rules themselves, brute force over a big range (whole numbers) ---
for n in range(0, 200000):
    s = str(n)
    last = int(s[-1])
    assert (n % 2 == 0) == (last % 2 == 0)
    assert (n % 5 == 0) == (last in (0, 5))
    assert (n % 10 == 0) == (last == 0)
    assert (n % 4 == 0) == (int(s[-2:]) % 4 == 0)
    assert (n % 8 == 0) == (int(s[-3:]) % 8 == 0)
    assert (n % 3 == 0) == (dsum(n) % 3 == 0)
    assert (n % 9 == 0) == (dsum(n) % 9 == 0)
    assert (n % 11 == 0) == (alt(n) % 11 == 0)
# alternating sum may start from either end: only the sign can change, so the test is the same
for n in range(1, 50000):
    left = sum((-1) ** i * int(c) for i, c in enumerate(str(n)))
    assert left in (alt(n), -alt(n))

# --- Hook / trick: 742 scrambled to 427; difference 315 is a multiple of 9; works for ANY scramble ---
assert sorted("742") == sorted("427") and 742 - 427 == 315 and 315 % 9 == 0 and 315 == 9 * 35
for _ in range(3000):
    n = random.randint(10, 10 ** 7)
    d = list(str(n))
    random.shuffle(d)
    m = int("".join(d))          # leading zeros allowed: still a scramble of the digits
    assert (max(n, m) - min(n, m)) % 9 == 0
# trick payoff: both digit sums 13; each = (nines) + 13; difference = 3*99 + 2*9 = 315
assert dsum(742) == 13 == dsum(427)
assert 742 == 7 * 99 + 4 * 9 + 13 and 427 == 4 * 99 + 2 * 9 + 13
assert (7 * 99 + 4 * 9) - (4 * 99 + 2 * 9) == 3 * 99 + 2 * 9 == 315

# --- What it says: tiny check 315 ---
assert 3 + 1 + 5 == 9 and 315 == 9 * 35

# --- Proof 1: 342 from blocks: 3 flats, 4 rods, 2 cubes ---
assert 342 == 3 * 100 + 4 * 10 + 2
assert 10 == 9 + 1 and 100 == 99 + 1 and 99 == 11 * 9
assert 342 == 3 * (99 + 1) + 4 * (9 + 1) + 2
assert 342 == (3 * 99 + 4 * 9) + (3 + 4 + 2)
assert 3 * 99 == 297 and 4 * 9 == 36 and 297 + 36 == 333 and 333 == 9 * 37
assert 3 + 4 + 2 == 9 and 342 == 9 * 38
assert 9 == 3 * 3  # each nine is three threes -> same proof for 3
# general statement behind the picture: n = (multiple of 9) + digit sum
for n in range(0, 100000):
    assert (n - dsum(n)) % 9 == 0

# figure tilings (brief.md): a flat minus its corner cube = 99 cubes
flat99 = {(x, y) for x in range(10) for y in range(10)} - {(9, 9)}
assert len(flat99) == 99
# as 11 nines: 9x9 core (9 rods of 9) + column x=9 (y 0..8) + row y=9 (x 0..8)
core = {(x, y) for x in range(9) for y in range(9)}
col = {(9, y) for y in range(9)}
row = {(x, 9) for x in range(9)}
assert core | col | row == flat99 and len(core) == 81 and len(col) == len(row) == 9 and 81 + 9 + 9 == 99 == 11 * 9
# as 9 elevens (proof 3): L-shape i = row y=i (x 0..9) + cube (i, 9), i = 0..8
Ls = [{(x, i) for x in range(10)} | {(i, 9)} for i in range(9)]
assert all(len(L) == 11 for L in Ls) and set().union(*Ls) == flat99 and sum(map(len, Ls)) == 99

# --- Proof 2: 4 and 8 ---
for k in range(2, 12):
    assert 10 ** k % 100 == 0 and 10 ** k % 4 == 0       # every place from hundreds up is made of flats -> fours
for k in range(3, 12):
    assert 10 ** k % 1000 == 0 and 10 ** k % 8 == 0      # every place from thousands up -> eights
assert 100 % 8 != 0                                       # a flat does NOT split into eights (12.5)
# figures: flat = four 5x5 quarters; thousand cube = eight 5x5x5 cubes
assert 4 * 5 * 5 == 100 and 8 * 5 ** 3 == 1000
assert 100 == 4 * 25 and 1000 == 10 * 100 and 1000 == 8 * 125
assert 10 % 4 != 0  # why one digit isn't enough for 4 (trap one)

# --- Proof 3: 11 ---
for k in range(0, 12):
    assert (10 ** k - (-1) ** k) % 11 == 0               # each place is a pile of elevens, one extra (+) or one short (-)
assert 10 == 11 - 1 and 100 == 99 + 1 and 99 == 9 * 11 and 1000 == 1001 - 1 and 1001 == 11 * 91
assert 10000 == 9999 + 1 and 9999 == 11 * 909   # the pattern keeps going (said as "and so on", not shown)
assert 935 == 9 * (99 + 1) + 3 * (11 - 1) + 5
assert 935 == (9 * 99 + 3 * 11) + (5 - 3 + 9)
assert 9 * 99 == 891 and 3 * 11 == 33 and 891 + 33 == 924 == 11 * 84
assert 5 - 3 + 9 == 11 and alt(935) == 11 and 935 == 11 * 85

# --- Example 1 (bank amc_practice_amc8_number_theory_template:c1-011, d1, answer 5; choices hidden) ---
ok = [d for d in range(10) if int(f"47{d}2") % 9 == 0]
assert ok == [5]
assert 4 + 7 + 2 == 13 and 13 + 0 == 13 and 13 + 9 == 22
assert [k for k in range(13, 23) if k % 9 == 0] == [18]
assert 18 - 13 == 5 and 4752 == 9 * 528
# bank choice notes (not used on screen): 3-test instead of 9 gives 2 / 8
assert [d for d in range(10) if (13 + d) % 3 == 0] == [2, 5, 8]

# --- Example 2 (bank amc_practice_amc8_number_theory_template:c1-004, d3; choices 1, 2, 3, 4, 6; answer 2) ---
pairs = [(a, b) for a in range(10) for b in range(10) if int(f"3{a}7{b}") % 36 == 0]
assert pairs == [(2, 6), (6, 2)] and len(pairs) == 2
assert 36 == 4 * 9
from math import gcd
assert gcd(4, 9) == 1
assert [x for x in range(70, 80) if x % 4 == 0] == [72, 76]
for a in range(10):
    for b in range(10):
        assert 3 + a + 7 + b == 10 + a + b
assert [12 + a for a in range(10)] == list(range(12, 22)) and [a for a in range(10) if (12 + a) % 9 == 0] == [6]
assert [16 + a for a in range(10)] == list(range(16, 26)) and [a for a in range(10) if (16 + a) % 9 == 0] == [2]
assert 3672 == 36 * 102 and 3276 == 36 * 91
# wrong choices ("if you ..., you'd get ...")
assert len(pairs[:1]) == 1                                                  # 1: stop at the first one
only_b = [(a, b) for a in range(10) for b in range(10) if b % 4 == 0 and (10 + a + b) % 9 == 0]
assert only_b == [(0, 8), (4, 4), (8, 0), (9, 8)] and len(only_b) == 4     # 4: test four on B alone
even_b = [(a, b) for a in range(10) for b in range(10) if b % 2 == 0 and (10 + a + b) % 9 == 0]
assert len(even_b) == 6                                                     # 6: only check B is even (that's the 18 test)
# 3: each good B (2 or 6) allows exactly one A, so the count is 2, never 3
for b in (2, 6):
    assert len([a for a in range(10) if (10 + a + b) % 9 == 0]) == 1

# --- Example 3 (bank amc_practice_amc8_mock_test_template:c2-136, d4; choices 9, 11, 18, 22, 99; answer 18) ---
rep = lambda k: int("1" * k)
assert min(k for k in range(1, 300) if rep(k) % 99 == 0) == 18
assert 99 == 9 * 11 and gcd(9, 11) == 1
for k in range(1, 120):
    assert dsum(rep(k)) == k
    assert alt(rep(k)) == (0 if k % 2 == 0 else 1)
    assert (rep(k) % 99 == 0) == (k % 18 == 0)
assert 0 % 11 == 0 and 1 % 11 != 0
assert min(k for k in range(1, 100) if k % 9 == 0 and k % 2 == 0) == 18
# wrong choices
assert rep(9) % 9 == 0 and rep(9) % 11 != 0          # 9: passes nine, fails eleven (9 is odd)
assert rep(11) % 9 != 0 and rep(11) % 11 != 0        # 11: fails both
assert rep(22) % 11 == 0 and rep(22) % 9 != 0        # 22: passes eleven, fails nine
assert rep(99) % 9 == 0 and rep(99) % 11 != 0 and rep(99) % 99 != 0   # 99 ones: not a multiple of 99 at all

# --- Traps ---
assert 14 % 4 != 0 and 14 % 10 == 4 and 4 % 4 == 0                   # 1: last digit 4, but 14 fails
assert 12 % 4 == 0 and 12 % 6 == 0 and 12 % 24 != 0 and gcd(4, 6) == 2  # 2: 4 and 6 share 2
for n in range(1, 100000):                                            # coprime tests DO combine
    assert (n % 36 == 0) == (n % 4 == 0 and n % 9 == 0)
    assert (n % 99 == 0) == (n % 9 == 0 and n % 11 == 0)
assert dsum(57) == 12 and 12 % 3 == 0 and 12 % 9 != 0 and 57 == 3 * 19 and 57 % 9 != 0  # 3: three vs nine

# --- Short: only long-video numbers (342 = 3 flats, 4 rods, 2 cubes; 3+4+2 = 9; 9 x 38; 47?2 -> 5) ---
assert 3 + 4 + 2 == 9 and 342 == 9 * 38 and ok == [5]

print("all checks pass")

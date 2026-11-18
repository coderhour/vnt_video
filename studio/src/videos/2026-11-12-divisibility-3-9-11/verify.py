"""Verify every number and claim in the Divisibility by 3, 9, 11 (+ 1001) video and its short (run: python3 verify.py)."""
from itertools import permutations
import random

random.seed(7)


def dsum(n):
    return sum(map(int, str(n)))


def alt(n):
    """Alternating digit sum, plus at the ones digit."""
    return sum((-1) ** i * int(ch) for i, ch in enumerate(str(n)[::-1]))


def alt_left(n):
    """Alternating sum started (wrongly, for remainders) at the leftmost digit."""
    return sum((-1) ** i * int(ch) for i, ch in enumerate(str(n)))


def blocks(n):
    """Alternating sum of 3-digit blocks, plus at the rightmost block."""
    s, sg = 0, 1
    while n:
        s += sg * (n % 1000)
        n //= 1000
        sg = -sg
    return s


# --- Hook (own): any 3-digit number written twice is divisible by 7, 11 and 13 ---
assert 7 * 11 == 77 and 77 * 13 == 1001
for abc in range(100, 1000):
    n = int(str(abc) * 2)
    assert n == abc * 1001 and n % 7 == 0 and n % 11 == 0 and n % 13 == 0
assert 452452 == 452 * 1000 + 452 == 452 * 1001 and 452452 // 7 == 64636

# --- What it says: the rules, exactly true, with remainders ---
for _ in range(20000):
    n = random.randint(1, 10 ** random.randint(1, 12))
    assert n % 9 == dsum(n) % 9 and n % 3 == dsum(n) % 3          # same remainder mod 9 and mod 3
    assert (n - alt(n)) % 11 == 0                                 # same remainder mod 11 (alt may be 0 or negative)
    assert (n % 11 == 0) == (alt(n) % 11 == 0)
    assert (n - blocks(n)) % 1001 == 0                            # 3-digit blocks alternate mod 1001
    for p in (7, 11, 13):
        assert (n % p == 0) == (blocks(n) % p == 0)
# check number 891
assert dsum(891) == 18 and 1 - 9 + 8 == 0 == alt(891) and 891 == 9 * 99 == 11 * 81

# --- Proof 1: 10 = 9 + 1 ≡ 1 (mod 9); 100 = 10·10 ≡ 1·1 (10×10 square cut 9+1 each way: all but the 1×1 corner is rows of 9) ---
assert 10 == 9 + 1 and 10 % 9 == 1 and 10 % 3 == 1 and 10 == 3 * 3 + 1
assert 10 * 10 == 9 * 9 + 9 * 1 + 1 * 9 + 1 * 1 and (9 * 9 + 9 + 9) % 9 == 0
assert all(10 ** k % 9 == 1 for k in range(30))
assert 4738 == 4 * 1000 + 7 * 100 + 3 * 10 + 8 and 4 + 7 + 3 + 8 == 22 and 22 % 9 == 4 and 4738 % 9 == 4
assert 4738 == 9 * 526 + 4

# --- Proof 2: 10 = 11 - 1 ≡ -1 (mod 11); powers alternate ---
assert 10 == 11 - 1 and all(10 ** k % 11 == (1 if k % 2 == 0 else 10) for k in range(30))
assert (-1) * (-1) == 1 and 100 % 11 == 1 and 1000 % 11 == 10
assert 8 - 3 + 7 - 4 == 8 == alt(4738) and 4738 % 11 == 8 and 4738 == 11 * 430 + 8

# --- Proof 3: 1000 = 1001 - 1 ≡ -1 (mod 1001); block test on 371294 ---
assert 1000 == 1001 - 1
assert 294 - 371 == -77 == blocks(371294) and 77 == 7 * 11 and 77 % 13 != 0
assert 371294 % 7 == 0 and 371294 % 11 == 0 and 371294 % 13 != 0
assert 371294 - (-77) == 371371 == 371 * 1001

# --- Example 1 (own, direct use; no choices): 92631 ---
n = 92631
assert 9 + 2 + 6 + 3 + 1 == 21 == dsum(n) and 21 % 3 == 0 and 21 % 9 != 0
assert n % 3 == 0 and n % 9 != 0
assert 1 - 3 + 6 - 2 + 9 == 11 == alt(n) and n % 11 == 0
assert n == 33 * 2807

# --- Example 2 (bank amc_practice_amc10_number_theory_template:c1-246, d2 / review score 3.16; answer 8, choice D) ---
good = sorted(int("".join(p)) for p in permutations("1234") if int("".join(p)) % 11 == 0)
assert len(good) == 8 and 1243 in good and 1243 == 11 * 113
for g in good:
    s = str(g)
    assert int(s[1]) + int(s[3]) == 5 == int(s[0]) + int(s[2])  # hundreds+ones (plus) = thousands+tens (minus) = 5
assert 1 + 2 + 3 + 4 == 10
pair_sums = [a + b for a, b in [(1, 2), (1, 3), (1, 4), (2, 3), (2, 4), (3, 4)]]
assert min(pair_sums) == 3 and max(pair_sums) == 7
alts = {s - (10 - s) for s in pair_sums}
assert alts == {-4, -2, 0, 2, 4} and min(alts) == 3 - 7 and max(alts) == 7 - 3
assert [x for x in range(-4, 5) if x % 11 == 0] == [0]
assert 1 + 4 == 5 == 2 + 3
assert 2 * 2 * 2 == 8
choices2 = [2, 4, 6, 8, 12]
assert choices2[3] == 8
# wrong choices
assert 1 * 2 * 2 == 4      # 4: keep one pair in the plus places (never swap which pair gets plus)
assert 2 * 1 * 1 == 2      # 2: also forget the orders inside the pairs
assert 6 == len(pair_sums)  # 6: any pair for the plus places, sums never checked (C(4,2))
assert 24 // 2 == 12 and len(list(permutations("1234"))) == 24  # 12: half of all 24 orders

# --- Example 3 (bank amc_practice_amc10_mock_test_template:c4-032, d3 / review score 5.17; answer 140, choice D) ---
pals = [int(f"{a}{b}{c}{c}{b}{a}") for a in range(1, 10) for b in range(10) for c in range(10)]
assert len(pals) == 900 == 9 * 10 * 10
div7 = [p for p in pals if p % 7 == 0]
assert len(div7) == 140
assert 235532 in pals
for a in range(1, 10):
    for b in range(10):
        for c in range(10):
            p = int(f"{a}{b}{c}{c}{b}{a}")
            left, right = 100 * a + 10 * b + c, 100 * c + 10 * b + a
            assert p == left * 1000 + right and (p - (right - left)) % 1001 == 0
            assert right - left == 99 * c - 99 * a == 99 * (c - a)
            assert (p % 7 == 0) == ((c - a) % 7 == 0)
            assert p % 11 == 0                       # bonus: every 6-digit palindrome is a multiple of 11
assert 99 % 7 != 0
diffs = [c - a for a in range(1, 10) for c in range(10)]
assert min(diffs) == -9 and max(diffs) == 8
assert [d for d in range(-9, 9) if d % 7 == 0] == [-7, 0, 7]
same = [(a, a) for a in range(1, 10)]
plus7 = [(a, a + 7) for a in range(1, 10) if a + 7 <= 9]
minus7 = [(a, a - 7) for a in range(1, 10) if a - 7 >= 0]
assert len(same) == 9 and [a for a, _ in plus7] == [1, 2] and [a for a, _ in minus7] == [7, 8, 9]
assert 9 + 2 + 3 == 14 and 14 * 10 == 140
choices3 = [90, 126, 128, 140, 150]
assert choices3[3] == 140
assert 9 * 10 == 90 and len([p for p in pals if p % 1001 == 0]) == 90   # 90: c = a only (the multiples of 1001)
assert 14 * 9 == 126                                                 # 126: b from 1 to 9 (forgot b = 0)
assert 900 // 7 == 128                                               # 128: 900 / 7 rounded down
assert 150 // 10 == 15 == 14 + 1                                     # 150: needs 15 pairs, one too many
# bonus line: every palindrome with an even number of digits is a multiple of 11 (alternating sum 0)
for _ in range(5000):
    h = str(random.randint(1, 10 ** random.randint(1, 6)))
    p = int(h + h[::-1])
    assert alt(p) == 0 and p % 11 == 0

# --- Traps ---
# Trap 1: digit sum test fails for 27: 1899 has digit sum 27 but 27 does not divide it
assert dsum(1899) == 27 and 1899 == 27 * 70 + 9 and 1899 % 27 == 9
# the digit-sum test (d | n <=> d | digit sum) holds exactly for d = 1, 3, 9 (the divisors of 10 - 1 = 9)
ok = [d for d in range(1, 200) if all((n % d == 0) == (dsum(n) % d == 0) for n in range(1, 20000))]
assert ok == [1, 3, 9]
# Trap 2: remainder by 11 must start at the ones digit: 2026
assert 6 - 2 + 0 - 2 == 2 == alt(2026) and 2026 % 11 == 2 and 2026 == 11 * 184 + 2
assert 2 - 0 + 2 - 6 == -2 == alt_left(2026) and -2 + 11 == 9 != 2026 % 11 == 2
# a correct alternating sum may be negative: add elevens (9090 -> -18 -> +22 -> 4)
assert alt(9090) == -18 and -18 + 22 == 4 == 9090 % 11
# ...but for yes/no, either end works (starting at the left only flips the sign)
for n in range(1, 200000, 7):
    assert abs(alt_left(n)) == abs(alt(n)) and ((alt_left(n) % 11 == 0) == (n % 11 == 0))

# --- Short: hook 452452 = 452 x 1001; proof 10 = 9 + 1 / 11 - 1, 4738 -> 22 -> 4 and -> 8; use = Example 1 (21, 11) ---
assert 452 * 1001 == 452452 and dsum(4738) == 22 and alt(4738) == 8 and dsum(92631) == 21 and alt(92631) == 11

# brief-only rows
assert 77 == 13 * 5 + 12 and 21 == 3 * 7 == 9 * 2 + 3 and 22 == 2 * 9 + 4 and 1 + 2 == 3 and 3 + 4 == 7
assert 1000 == 10 * 100 and (10 * 100) % 9 == 1 and (10 * 100) % 11 == 10
assert sorted(good) == [1243, 1342, 2134, 2431, 3124, 3421, 4213, 4312]

print("all checks pass")

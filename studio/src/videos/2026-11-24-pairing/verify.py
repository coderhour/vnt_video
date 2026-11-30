"""AMC 8 Core Strategies #10: Pairing and grouping. Brute-force checks for every number said in the video.
Sources: demo = amc_practice_amc8_mock_test_template:c2-941 (1 - 2 + ... - 40);
ex1 = amc_practice_amc8_mock_test_template:c2-298 (1 - 2 + ... - 100 + 101, no choices shown);
ex2 = amc_practice_amc8_mock_test_template:c2-956 (pairs of squares to 19^2 - 20^2);
ex3 (hook) = amc_practice_amc8_number_theory_template:c1-228 (product of the divisors of 144);
challenge (answered in the pinned comment: last video of the chain) = amc_practice_amc8_mock_test_template:c2-127."""
from math import prod

def alt(n):  # 1 - 2 + 3 - ... +/- n
    return sum(k if k % 2 else -k for k in range(1, n + 1))

# demo: 1 - 2 + ... + 39 - 40
pairs = [(k, k + 1) for k in range(1, 40, 2)]
assert all(a - b == -1 for a, b in pairs) and len(pairs) == 20 and 40 // 2 == 20
assert alt(40) == -20 == 20 * -1
assert 2 - 1 == 1 and 20 * 1 == 20 and 40 * -1 == -40   # trap 2 (40 pairs) and trap 3 (sign flipped)

# ex1: 1 - 2 + ... + 99 - 100 + 101
assert alt(101) == 51 == 50 * -1 + 101 and alt(100) == -50
assert len(range(1, 102)) == 101 and 101 % 2 == 1        # odd count -> one leftover

# ex2: (1^2 - 2^2) + ... + (19^2 - 20^2), choices -420 -210 -200 200 210, answer B
vals = [n * n - (n + 1) ** 2 for n in range(1, 20, 2)]
assert vals[:2] == [-3, -7] and 1 - 4 == -3 and 9 - 16 == -7 and 1 + 2 == 3 and 3 + 4 == 7
assert all(v == -(n + n + 1) for v, n in zip(vals, range(1, 20, 2)))  # one apart: squares differ by the sum
assert all((n + 1) ** 2 - n * n == n + (n + 1) for n in range(1, 100))
ex2 = sum(vals)
assert ex2 == -sum(range(1, 21)) == -(20 * 21 // 2) == -210
choices2 = [-420, -210, -200, 200, 210]
assert [c == ex2 for c in choices2] == [False, True, False, False, False]
assert 2 * ex2 == -420                                # A: every pair counted twice
assert sum(v + 1 for v in vals) == -200               # C: each pair off by one (-2 not -3, -6 not -7)
assert [v + 1 for v in vals][:2] == [-2, -6]
assert -sum(v + 1 for v in vals) == 200               # D: both slips (off by one and sign backwards)
assert -ex2 == 210                                    # E: sign backwards

# ex3: product of the divisors of 144 = 2^x 3^y, choices 6 15 30 45 90, answer D
divs = [d for d in range(1, 145) if 144 % d == 0]
assert divs == [1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 36, 48, 72, 144] and len(divs) == 15
assert (4 + 1) * (2 + 1) == 15                        # divisor-count formula, 144 = 2^4 3^2
ps = [(d, 144 // d) for d in divs if d < 144 // d]
assert ps == [(1, 144), (2, 72), (3, 48), (4, 36), (6, 24), (8, 18), (9, 16)] and len(ps) == 7
assert 12 * 12 == 144 and [d for d in divs if d * d == 144] == [12]
P = prod(divs)
assert P == 144 ** 7 * 12 == 12 ** 14 * 12 == 12 ** 15 == 2 ** 30 * 3 ** 15
assert 144 == 12 ** 2 and 12 == 2 ** 2 * 3 and 144 == 2 ** 4 * 3 ** 2
x, y = 30, 15
assert P == 2 ** x * 3 ** y and x + y == 45
choices3 = [6, 15, 30, 45, 90]
assert [c == x + y for c in choices3] == [False, False, False, True, False]
assert 4 + 2 == 6                                     # A: exponents of 144 itself
assert 144 ** 15 == 2 ** 60 * 3 ** 30 and 60 + 30 == 90  # E: 15 divisors taken as 15 pairs
assert 144 ** 8 == 12 ** 16                           # trap: 12 paired with itself, one 12 too many
assert P * P == 144 ** 15                             # tip: product = 144^(15/2)

# trap 4 (when not to): 1 + ... + 100 by the formula; 1 + 2 + 4 + 8 has no matching pairs
assert sum(range(1, 101)) == 100 * 101 // 2 == 5050 == 50 * 101
s = [1, 2, 4, 8]
from itertools import combinations
splits = [((a, b), tuple(t for t in s if t not in (a, b))) for a, b in combinations(s, 2) if a == 1]
assert all(sum(p) != sum(q) for p, q in splits) and [(sum(p), sum(q)) for p, q in splits] == [(3, 12), (5, 10), (9, 6)]

# tip 1: 1 + 2 - 3 + 4 + 5 - 6 + 7 + 8 - 9, groups of three
groups = [k + (k + 1) - (k + 2) for k in (1, 4, 7)]
assert groups == [0, 3, 6] and sum(groups) == 9 == 1 + 2 - 3 + 4 + 5 - 6 + 7 + 8 - 9
# tip 3: tiny check 1 - 2 + 3
assert 1 - 2 + 3 == 2 == -1 + 3

# challenge: sum of all three-digit palindromes, choices 45,450 49,500 49,950 54,450 99,000, answer B
pal = [n for n in range(100, 1000) if str(n) == str(n)[::-1]]
assert len(pal) == 90 and sum(pal) == 49500
partner = lambda n: int(f"{10 - n // 100}{9 - n // 10 % 10}{10 - n // 100}")
assert partner(121) == 979 and 121 + 979 == 1100
assert all(partner(n) in pal and partner(partner(n)) == n and partner(n) != n and n + partner(n) == 1100 for n in pal)
assert 90 // 2 == 45 and 45 * 1100 == 49500
print("all pairing checks pass")

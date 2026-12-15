"""Checks for 2026-12-15-neighbors-pick-a-side
(amc_practice_amc10_number_theory_template:c4-142).

For how many n, 2 <= n <= 100, are there exactly 4 integers x, 0 <= x <= n-1,
with x^2 - x divisible by n?   Bank: choice D = 56 (correct_index 3).
Run: python3 verify.py  (asserts everything the narration and screen claim)
"""


def good(n):
    return [x for x in range(n) if (x * x - x) % n == 0]


def factor(n):
    f, p = {}, 2
    while p * p <= n:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    if n > 1:
        f[n] = f.get(n, 0) + 1
    return f


def omega(n):  # number of different primes
    return len(factor(n))


def is_prime(n):
    return n > 1 and factor(n) == {n: 1}


# ---- brute force answer ----
ans = [n for n in range(2, 101) if len(good(n)) == 4]
assert len(ans) == 56
choices = [30, 32, 34, 56, 64]
assert choices.index(len(ans)) == 3  # correct_index 3 = D

# ---- the rule: number of good x = 2^(number of different primes) ----
for n in range(2, 2001):
    assert len(good(n)) == 2 ** omega(n), n
assert ans == [n for n in range(2, 101) if omega(n) == 2]

# ---- intro surprise ----
assert good(30) == [0, 1, 6, 10, 15, 16, 21, 25]
assert good(32) == [0, 1]

# ---- explore: small n ----
assert good(6) == [0, 1, 3, 4]
assert 3 * 2 == 6 and 4 * 3 == 12
assert good(8) == [0, 1]
assert good(12) == [0, 1, 4, 9]
assert factor(6) == {2: 1, 3: 1} and factor(12) == {2: 2, 3: 1} and factor(8) == {2: 3}
assert factor(30) == {2: 1, 3: 1, 5: 1} and factor(32) == {2: 5}

# ---- why: neighbors coprime, blocks pick a side ----
from math import gcd
assert all(gcd(x, x - 1) == 1 for x in range(1, 5000))
# 4 into x, 3 into x-1 -> 4 ; 3 into x, 4 into x-1 -> 9 ; both into x -> 0 ; both into x-1 -> 1
assert [x for x in range(12) if x % 4 == 0 and (x - 1) % 3 == 0] == [4]
assert [x for x in range(12) if x % 3 == 0 and (x - 1) % 4 == 0] == [9]
assert [x for x in range(12) if x % 12 == 0] == [0]
assert [x for x in range(12) if (x - 1) % 12 == 0] == [1]
# grid: columns = remainder on dividing by 4, rows = remainder on dividing by 3
cells = {}
for x in range(12):
    cells.setdefault((x % 4, x % 3), []).append(x)
assert len(cells) == 12 and all(len(v) == 1 for v in cells.values())
GRID = [[cells[(c, r)][0] for c in range(4)] for r in range(3)]
assert GRID == [[0, 9, 6, 3], [4, 1, 10, 7], [8, 5, 2, 11]]
# in every good x of 12, the block 4 sits wholly in x or wholly in x-1 (never split)
for x in good(12):
    assert x % 4 == 0 or (x - 1) % 4 == 0
    assert x % 3 == 0 or (x - 1) % 3 == 0

# ---- solution 1: list the pairs ----
pairs = {}
for n in ans:
    pairs.setdefault(tuple(sorted(factor(n))), []).append(n)
assert pairs[(2, 3)] == [6, 12, 18, 24, 36, 48, 54, 72, 96]
assert pairs[(2, 5)] == [10, 20, 40, 50, 80, 100]
assert pairs[(2, 7)] == [14, 28, 56, 98]
assert pairs[(2, 11)] == [22, 44, 88]
for q in (13, 17, 19, 23):
    assert len(pairs[(2, q)]) == 2
big = [q for (p, q) in pairs if p == 2 and q > 23]
assert big == [29, 31, 37, 41, 43, 47] and all(len(pairs[(2, q)]) == 1 for q in big)
by_small = {}
for (p, q), v in pairs.items():
    by_small[p] = by_small.get(p, 0) + len(v)
assert by_small == {2: 36, 3: 13, 5: 5, 7: 2}
assert 9 + 6 + 4 + 3 + 4 * 2 + 6 * 1 == 36
assert pairs[(3, 5)] == [15, 45, 75] and pairs[(3, 7)] == [21, 63] and pairs[(3, 11)] == [33, 99]
assert sum(len(v) for (p, q), v in pairs.items() if p == 3 and q > 11) == 6
assert 3 + 10 == 13 and 2 + 2 + 6 == 10
assert sorted(n for (p, q), v in pairs.items() if p == 5 for n in v) == [35, 55, 65, 85, 95]
assert sorted(n for (p, q), v in pairs.items() if p == 7 for n in v) == [77, 91]
assert 36 + 13 + 5 + 2 == 56

# ---- solution 2: count the leftovers ----
assert len(range(2, 101)) == 99
one = [n for n in range(2, 101) if omega(n) == 1]
primes = [n for n in range(2, 101) if is_prime(n)]
powers = [n for n in one if not is_prime(n)]
assert len(primes) == 25 and sorted(powers) == [4, 8, 9, 16, 25, 27, 32, 49, 64, 81] and len(one) == 35
three = [n for n in range(2, 101) if omega(n) == 3]
assert three == [30, 42, 60, 66, 70, 78, 84, 90]
assert 2 * 3 * 5 * 7 == 210 and not any(omega(n) >= 4 for n in range(2, 101))
assert 99 - 35 - 8 == 56

# ---- traps (what you'd get if...) ----
A = [n for n in range(2, 101) if omega(n) == 2 and all(e == 1 for e in factor(n).values())]
assert len(A) == 30 and 12 not in A and 12 in ans
def ndiv(n):
    return sum(1 for d in range(1, n + 1) if n % d == 0)
B = [n for n in range(2, 101) if ndiv(n) == 4]
assert len(B) == 32 and sorted(set(B) - set(A)) == [8, 27]
assert len(good(8)) == 2 and len(good(27)) == 2
C = [n for n in range(2, 101) if sum(factor(n).values()) == 2]
assert len(C) == 34 and sorted(set(C) - set(A)) == [4, 9, 25, 49] and len(good(9)) == 2
E = [n for n in range(2, 101) if omega(n) >= 2]
assert len(E) == 64 and sorted(set(E) - set(ans)) == three and len(good(30)) == 8

# ---- variant: n from 2 to 50, exactly four good x ----
var = [n for n in range(2, 51) if len(good(n)) == 4]
assert len(var) == 24
assert len(range(2, 51)) == 49
assert len([n for n in range(2, 51) if is_prime(n)]) == 15
assert sorted(n for n in range(2, 51) if omega(n) == 1 and not is_prime(n)) == [4, 8, 9, 16, 25, 27, 32, 49]
assert [n for n in range(2, 51) if omega(n) == 3] == [30, 42]
assert 49 - 23 - 2 == 24

print("all checks pass: answer 56 (D), variant 24")

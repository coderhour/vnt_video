"""Checks for amc_practice_amc10_number_theory_template:c2-051.
How many n in 1..100 have n(n+1)(n+2)(n+3)(n+4) = 24 * lcm(n..n+4)?  Answer 16 (choice B, index 1).
Variant: n in 1..150 with product = 12 * lcm  ->  26."""
from math import lcm, prod

def ratio(n, k=5):
    nums = range(n, n + k)
    return prod(nums) // lcm(*nums)

def v(p, m):
    e = 0
    while m % p == 0:
        m //= p; e += 1
    return e

# 1. Brute force
hits = [n for n in range(1, 101) if ratio(n) == 24]
assert len(hits) == 16, hits
choices = [8, 16, 17, 25, 33]
assert choices.index(len(hits)) == 1  # correct_index 1

# Hook / worked example: 8..12 and 12..16
assert prod(range(8, 13)) == 95040 and lcm(*range(8, 13)) == 3960 and 95040 == 24 * 3960
assert ratio(12) == 24
# n = 8 by prime counts: twos 3,1,2 (lcm keeps 3, extra 1+2=3 -> 8); threes: 9 has 2, 12 has 1 -> extra 3
assert [v(2, m) for m in (8, 10, 12)] == [3, 1, 2]
assert [v(3, m) for m in (9, 12)] == [2, 1]
assert v(5, 10) == 1 and v(11, 11) == 1

# 2. Solution 1: ratio = prod over primes of p^(sum exps - max exp)
for n in range(1, 2000):
    nums = range(n, n + 5)
    r = 1
    for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47):
        es = [v(p, m) for m in nums]
        r *= p ** (sum(es) - max(es))
    # primes >= 5: at most one multiple among five in a row -> no extra
    for p in (5, 7, 11, 13):
        assert sum(1 for m in nums if m % p == 0) <= 1
    assert r == ratio(n)
    # three-part: 3 iff n+2 is not a multiple of 3, else 1
    es3 = [v(3, m) for m in nums]
    t = 3 ** (sum(es3) - max(es3))
    assert t == (1 if (n + 2) % 3 == 0 else 3)
    if (n + 2) % 3:  # two multiples of 3 (n and n+3, or n+1 and n+4), not both multiples of 9
        assert n % 3 == 0 or (n + 1) % 3 == 0
    # two-part: odd -> 2, n = 2 mod 4 -> 4, n = 0 mod 4 -> 8
    es2 = [v(2, m) for m in nums]
    tw = 2 ** (sum(es2) - max(es2))
    assert tw == (2 if n % 2 else (8 if n % 4 == 0 else 4))
    if n % 4 == 0:  # one of n, n+4 is a multiple of 4 but not 8
        assert (v(2, n) == 2) != (v(2, n + 4) == 2)
    # condition: 4 | n and 3 does not divide n+2
    assert (ratio(n) == 24) == (n % 4 == 0 and (n + 2) % 3 != 0)

# counting in Solution 1: 25 multiples of 4, minus 9 with n+2 a multiple of 3 (4, 16, ..., 100)
m4 = [n for n in range(1, 101) if n % 4 == 0]
bad = [n for n in m4 if (n + 2) % 3 == 0]
assert len(m4) == 25 and bad == list(range(4, 101, 12)) and len(bad) == 9 and 25 - 9 == 16

# 3. Solution 2: rows of twelve; winners in columns 8 and 12; 8 full rows to 96; 97..100 none
assert [c for c in range(1, 13) if ratio(c) == 24] == [8, 12]
assert ratio(4) != 24 and (4 + 2) % 3 == 0
for n in range(1, 1000):
    assert (ratio(n) == 24) == (ratio((n - 1) % 12 + 1) == 24)
assert 8 * 12 == 96 and [n for n in range(97, 101) if ratio(n) == 24] == []
assert 8 * 2 == 16

# 4. Traps
assert len([n for n in range(1, 101) if n % 12 == 0]) == 8                         # A
wrong3 = [n for n in range(1, 101) if n % 4 == 0 and n % 3 in (0, 1)]              # C: n+2 instead of n+1
assert len(wrong3) == 17 and 4 in wrong3 and 16 in wrong3 and 8 not in wrong3 and 20 not in wrong3
assert len([n for n in range(1, 101) if n % 12 == 0]) == 8 and len([n for n in range(1, 101) if n % 12 == 4]) == 9
assert len(m4) == 25                                                                # D
assert len([n for n in range(1, 101) if n % 3 == 0]) == 33                           # E
assert all(ratio(n) == 24 for n in (8, 20, 32))

# 5. Variant: n in 1..150, product = 12 * lcm -> 26
var = [n for n in range(1, 151) if ratio(n) == 12]
assert len(var) == 26, var
assert all((ratio(n) == 12) == (n % 4 == 2 and (n + 2) % 3 != 0) for n in range(1, 2000))
assert [c for c in range(1, 13) if ratio(c) == 12] == [2, 6] and ratio(10) != 12
assert 12 * 12 == 144 and len([n for n in var if n <= 144]) == 24
assert [n for n in range(145, 151) if ratio(n) == 12] == [146, 150]
print("all checks pass: answer 16, variant 26")

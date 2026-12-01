"""Checks for 2026-11-30-million-three-factors
(amc_practice_amc10_counting_template:c5-064): ways to write 1,000,000 as an
unordered product of three positive integers. Answer 139 (choice C, index 2)."""
from math import comb, isqrt


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0] if n < 10**5 else \
        sorted({d for i in range(1, isqrt(n) + 1) if n % i == 0 for d in (i, n // i)})


def analyse(N):
    divs = divisors(N)
    ordered = [(a, b, N // (a * b)) for a in divs for b in divs if (N // a) % b == 0]
    unordered = {tuple(sorted(t)) for t in ordered}
    distinct = [t for t in unordered if len(set(t)) == 3]
    two_eq = [t for t in unordered if len(set(t)) == 2]
    all_eq = [t for t in unordered if len(set(t)) == 1]
    return ordered, unordered, distinct, two_eq, all_eq


# ---- main question ----
N = 10**6
ordered, unordered, distinct, two_eq, all_eq = analyse(N)
assert len(ordered) == 784 == comb(8, 2) ** 2
assert sum(range(1, 8)) == 28 == comb(8, 2)          # 7+6+...+1 ways to share six 2s
assert len(unordered) == 139
assert len(distinct) == 123 and len(two_eq) == 15 and len(all_eq) == 1
assert all_eq == [(100, 100, 100)]
assert (1, 1, 10**6) in two_eq
# a^2 | N  <=> a = 2^i 5^j, i, j <= 3 : 16 values, minus a = 100
sq = [a for a in divisors(N) if N % (a * a) == 0]
assert len(sq) == 16 and sorted(sq) == sorted(2**i * 5**j for i in range(4) for j in range(4))
# each type's number of orders
for t in distinct: assert sum(1 for o in ordered if tuple(sorted(o)) == t) == 6
for t in two_eq: assert sum(1 for o in ordered if tuple(sorted(o)) == t) == 3
assert sum(1 for o in ordered if o == (100, 100, 100)) == 1
# Solution 1: subtract repeats, divide by 6
assert 784 % 6 != 0 and 784 / 6 > 130 and 784 / 6 < 131
assert 15 * 3 == 45 and 784 - 45 - 1 == 738 and 738 // 6 == 123 and 738 % 6 == 0
assert 123 + 15 + 1 == 139
# Solution 2: top up every product to six copies
assert 784 + 3 * 15 + 5 * 1 == 834 and 834 // 6 == 139 and 834 % 6 == 0

# ---- wrong choices ----
choices = [123, 138, 139, 154, 784]
correct_index = 2
assert choices[correct_index] == len(unordered)
assert choices[0] == len(distinct)                 # only all-different
assert choices[1] == 123 + 15                      # forgot 100*100*100
assert choices[3] == 123 + 2 * 15 + 1              # two-equal counted twice
assert choices[4] == len(ordered)                  # ordered count

# ---- variant: 10,000 ----
V = 10**4
o, u, d, t2, t3 = analyse(V)
assert len(o) == 225 == comb(6, 2) ** 2 and sum(range(1, 6)) == 15
assert len(t2) == 9 and len(t3) == 0 and len(d) == 33
assert 225 + 3 * 9 == 252 and 252 // 6 == 42 and 252 % 6 == 0
assert len(u) == 42
assert round(V ** (1 / 3)) ** 3 != V

print("all checks pass: answer 139 (C); variant 10,000 -> 42")

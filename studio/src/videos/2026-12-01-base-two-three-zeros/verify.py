"""Checks for 2026-12-01-base-two-three-zeros (amc_practice_amc10_number_theory_template:c4-087).
For how many n, 1 <= n <= 2024, does n end in the same number of zeros in base 2 as in base 3?
Answer 811 (choice E, correct_index 4)."""


def digits(n, b):
    d = []
    while n:
        d.append(n % b)
        n //= b
    return d[::-1]


def tz(n, b):  # trailing zeros of n written in base b (by the digits themselves)
    d = digits(n, b)
    k = 0
    while d[-1 - k] == 0:
        k += 1
    return k


def v(n, p):
    k = 0
    while n % p == 0:
        n //= p
        k += 1
    return k


N = 2024
ties = [n for n in range(1, N + 1) if tz(n, 2) == tz(n, 3)]
assert len(ties) == 811
choices = [675, 788, 807, 810, 811]
assert choices.index(len(ties)) == 4  # bank correct_index = 4

# zeros at the end = power of the base's prime (checked by digits, not assumed)
for n in range(1, 5000):
    assert tz(n, 2) == v(n, 2) and tz(n, 3) == v(n, 3) and tz(n, 10) == min(v(n, 2), v(n, 5))

# Hook: 12 = 1100_2 (two zeros), 110_3 (one zero); 36 ties (thumb): 100100_2, 1100_3
assert digits(12, 2) == [1, 1, 0, 0] and digits(12, 3) == [1, 1, 0]
assert digits(36, 2) == [1, 0, 0, 1, 0, 0] and digits(36, 3) == [1, 1, 0, 0] and 36 in ties
# fewer than half tie
assert len(ties) < N // 2 == 1012
# asked: 5 = 101_2 = 12_3 ties at zero; 300 = 3 x 10 x 10
assert digits(5, 2) == [1, 0, 1] and digits(5, 3) == [1, 2] and 5 in ties
assert 300 == 3 * 10 * 10 and 12 == 2 * 2 * 3
# traps: 6 = 110_2 = 20_3 ties at one; 1296 = 6^4 ties at four
assert digits(6, 2) == [1, 1, 0] and digits(6, 3) == [2, 0]
assert 1296 == 6**4 == 16 * 81
assert digits(1296, 2) == [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0] and digits(1296, 3) == [1, 2, 1, 0, 0, 0, 0]
assert tz(1296, 2) == tz(1296, 3) == 4

# Structure: tie <=> n = 6^k * m with gcd(m, 6) = 1
def coprime6(m):
    return m % 2 and m % 3

layer = {}
for n in ties:
    k = v(n, 2)
    m = n // 6**k
    assert v(n, 3) == k and coprime6(m)
    layer[k] = layer.get(k, 0) + 1
assert layer == {0: 675, 1: 113, 2: 19, 3: 3, 4: 1}
assert 6**5 == 7776 > N

# Solution 1: blocks of six (2 good per block: 1 and 5) + leftovers
assert [r for r in range(1, 7) if coprime6(r)] == [1, 5]
def blocks(M, size=6, good=coprime6):
    full, extra = divmod(M, size)
    per = sum(1 for r in range(1, size + 1) if good(r))
    ext = [x for x in range(full * size + 1, M + 1) if good(x)]
    return full, extra, per * full, ext, per * full + len(ext)

assert blocks(2024) == (337, 2, 674, [2023], 675)
assert N // 6 == 337 and blocks(337) == (56, 1, 112, [337], 113)
assert N // 36 == 56 and blocks(56) == (9, 2, 18, [55], 19)
assert N // 216 == 9 and [m for m in range(1, 10) if coprime6(m)] == [1, 5, 7]
assert N // 1296 == 1
assert 675 + 113 + 19 + 3 + 1 == 811

# Solution 2: inclusion-exclusion per layer
def ie(M):
    return M - M // 2 - M // 3 + M // 6
assert (N // 2, N // 3, N // 6) == (1012, 674, 337)
assert 2024 - 1012 - 674 + 337 == 675
assert [ie(M) for M in (2024, 337, 56, 9, 1)] == [675, 113, 19, 3, 1]

# Trap sums (bank choice_notes)
assert 675 == layer[0]
assert 675 + 113 == 788
assert 788 + 19 == 807
assert 807 + 3 == 810

# Variant: 1..100, same zeros in base 2 and base 5 -> n = 10^k m, gcd(m,10)=1. Answer 45.
var = [n for n in range(1, 101) if tz(n, 2) == tz(n, 5)]
assert len(var) == 45
cop10 = lambda m: m % 2 and m % 5
assert [r for r in range(1, 11) if cop10(r)] == [1, 3, 7, 9]
assert sum(1 for m in range(1, 101) if cop10(m)) == 40
assert sum(1 for m in range(1, 11) if cop10(m)) == 4
assert 40 + 4 + 1 == 45
assert sorted(var) == sorted([m for m in range(1, 101) if cop10(m)] + [10 * m for m in range(1, 11) if cop10(m)] + [100])

print("all checks pass: answer 811 (E), variant 45")

"""Checks for 2026-12-01-equal-digits-2024 (amc_practice_amc10_number_theory_template:c4-084).
For how many bases b >= 2 is 2024 a numeral with at least two digits, all the same? Answer 8 (choice B)."""


def digits(n, b):
    d = []
    while n:
        d.append(n % b)
        n //= b
    return d[::-1]


def rep_bases(n, exact_len=None):
    out = []
    for b in range(2, n + 1):
        d = digits(n, b)
        if len(d) >= 2 and len(set(d)) == 1 and (exact_len is None or len(d) == exact_len):
            out.append((b, d[0], len(d)))
    return out


N = 2024
found = rep_bases(N)
assert [b for b, _, _ in found] == [45, 87, 91, 183, 252, 505, 1011, 2023], found
assert all(k == 2 for _, _, k in found)  # only two-digit ones
assert len(found) == 8
choices = [7, 8, 9, 15, 16]
assert choices.index(len(found)) == 1  # bank correct_index = 1

# Hook: 2024 in base 45 is (44)(44); 8 is fewer than ten
assert digits(2024, 45) == [44, 44] and 44 * 45 + 44 == 2024
assert len(found) < 10

# Asked: 333 in base ten has equal digits (example)
assert len(set(str(333))) == 1

# Solution 1: two digits a,a in base b = a*b + a = a(b+1); 77 = 7*11
assert 77 == 7 * 10 + 7 == 7 * 11
assert N == 2**3 * 11 * 23
divs = [d for d in range(1, N + 1) if N % d == 0]
assert divs == [1, 2, 4, 8, 11, 22, 23, 44, 46, 88, 92, 184, 253, 506, 1012, 2024]
assert len(divs) == 16 == 4 * 2 * 2
# test b+1 = 46: b = 45, a = 44 < 45 works
assert N // 46 == 44 and 44 < 45
# test b+1 = 44: b = 43, a = 46 > 42 fails
assert N // 44 == 46 and 46 > 43 - 1
good = [d for d in divs if d >= 3 and N // d < d - 1]
assert good == [46, 88, 92, 184, 253, 506, 1012, 2024]
assert all(N // d >= d - 1 for d in divs if d <= 44)  # smaller ones all fail
assert sorted(d - 1 for d in good) == [b for b, _, _ in found]
# 2023: written 1,1
assert digits(2024, 2023) == [1, 1]

# Three equal digits: a(b^2+b+1); b^2+b+1 = b(b+1)+1 is odd
for b in range(2, 100):
    assert (b * b + b + 1) % 2 == 1
odd_divs = [d for d in divs if d % 2]
assert odd_divs == [1, 11, 23, 253] and N == 8 * 253 and 253 == 11 * 23
vals = [b * b + b + 1 for b in range(2, 45)]
assert vals[:3] == [7, 13, 21]
assert 15 * 15 + 15 + 1 == 241 and 16 * 16 + 16 + 1 == 273
assert not any(v in odd_divs for v in vals)  # skips 11, 23, 253 (and is >= 7 > 1)
assert rep_bases(N, 3) == []
# Four or more digits: b^3 <= 2024 -> b <= 12
assert 12**3 <= N < 13**3
for b in range(13, N + 1):
    assert len(digits(N, b)) <= 3
table = {b: digits(N, b) for b in range(2, 13)}
assert table[2] == [1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0]
assert table[3] == [2, 2, 0, 2, 2, 2, 2]
assert table[4] == [1, 3, 3, 2, 2, 0]
assert table[5] == [3, 1, 0, 4, 4]
assert table[6] == [1, 3, 2, 1, 2]
assert table[7] == [5, 6, 2, 1]
assert table[8] == [3, 7, 5, 0]
assert table[9] == [2, 6, 8, 8]
assert table[10] == [2, 0, 2, 4]
assert table[11] == [1, 5, 8, 0]
assert table[12] == [1, 2, 0, 8]
assert all(len(set(d)) > 1 for d in table.values())

# Solution 2: pair divisors; the bigger is b+1, the smaller is the digit
pairs = [(d, N // d) for d in divs if d < N // d]
assert pairs == [(1, 2024), (2, 1012), (4, 506), (8, 253), (11, 184), (22, 92), (23, 88), (44, 46)]
assert len(pairs) == 8 == len(divs) // 2
for s, big in pairs:
    assert s < big - 1  # never next-door neighbours, so digit s < base big-1
    assert not (big < s - 1)  # the other way round always fails
assert 46 - 44 == 2

# Traps
assert len(found) - 1 == 7  # A: drop b = 2023
assert len(found) + 1 == 9  # C: allow b+1 = 44
assert len([d for d in divs if d > 1]) == 15  # D: every divisor above 1
assert len(divs) == 16  # E: every divisor

# Variant: 2025 with exactly two equal digits -> 7
V = 2025
assert V == 45**2 == 3**4 * 5**2
vd = [d for d in range(1, V + 1) if V % d == 0]
assert len(vd) == 15 == 5 * 3
vpairs = [(d, V // d) for d in vd if d < V // d]
assert vpairs == [(1, 2025), (3, 675), (5, 405), (9, 225), (15, 135), (25, 81), (27, 75)]
assert all(s < big - 1 for s, big in vpairs)
# middle 45*45: base 44, digit 45 too big
assert V // 45 == 45 and 45 > 44 - 1
vfound = rep_bases(V, 2)
assert len(vfound) == 7 == len(vpairs)
assert sorted(b for b, _, _ in vfound) == sorted(big - 1 for _, big in vpairs)
# (and with "at least two" it is also 7: no longer repdigits)
assert len(rep_bases(V)) == 7

print("all checks pass: answer 8 (B); variant 7")

# Hook (revised): base 2023 writes 2024 as (1)(1)
assert 1 * 2023 + 1 == 2024
# Solution 1, line 9: from 46 up there are 8 divisors, all work
assert [d for d in divs if d >= 46] == good and len(good) == 8
# Variant: 2025 = 45^2 = 3^4 * 5^2 -> (4+1)(2+1) = 15 divisors, 7 pairs, 7 bases
assert 2025 == 45**2 == 3**4 * 5**2
d25 = [d for d in range(1, 2026) if 2025 % d == 0]
assert len(d25) == (4 + 1) * (2 + 1) == 15
assert [b for b, _, _ in rep_bases(2025, 2)] == [p - 1 for p in d25 if p * p > 2025]
assert len(rep_bases(2025, 2)) == 7
print("all checks passed")

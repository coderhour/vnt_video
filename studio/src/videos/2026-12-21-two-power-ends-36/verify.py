"""Checks for 2026-12-21-two-power-ends-36
(amc_practice_amc10_number_theory_template:c2-074): for how many n, 1 <= n <= 1000,
is 2^n - n divisible by 100?  Choices 1, 5, 10, 20, 50; correct index 2 (10)."""

N = 1000
sols = [n for n in range(1, N + 1) if (2**n - n) % 100 == 0]  # exact big ints
assert sols == list(range(36, 1000, 100)), sols
assert len(sols) == 10
choices = [1, 5, 10, 20, 50]
assert choices[2] == len(sols)

# hook: 2^36 is over 68 billion and ends in 36
assert 2**36 == 68_719_476_736 and 2**36 > 68 * 10**9 and 2**36 % 100 == 36
# 2^1000 has over three hundred digits (302)
assert len(str(2**1000)) == 302

# ---- Solution 1: last digits first
assert (2**1 - 1) % 100 != 0                       # n = 1 fails
assert all(2**n % 4 == 0 for n in range(2, 60))    # 2^n multiple of 4 from n = 2
assert all(n % 4 == 0 for n in sols)               # so n is a multiple of 4
assert 2**4 == 16 and 2**8 == 256 and 2**12 == 4096 and 2**16 == 65536
assert all(2**n % 10 == 6 for n in range(4, 1001, 4))  # 16^k ends in 6
assert (6 * 6) % 10 == 6
# multiples of 4 ending in 6: last two digits 16, 36, 56, 76, 96
endings = sorted({n % 100 for n in range(4, 1001, 4) if n % 10 == 6})
assert endings == [16, 36, 56, 76, 96]
assert all(e % 4 != 0 for e in [6, 26, 46, 66, 86])
# doubling table of last two digits, n = 1..22
table, x = [], 1
for n in range(1, 23):
    x = (x * 2) % 100          # doubling only needs the last two digits
    table.append(x)
assert table == [2, 4, 8, 16, 32, 64, 28, 56, 12, 24, 48, 96, 92, 84, 68, 36, 72, 44, 88, 76, 52, 4]
assert 64 * 2 == 128
assert table[21] == table[1] == 4                  # 2^22 ends in 04 like 2^2
assert all(pow(2, n, 100) == pow(2, n + 20, 100) for n in range(2, 2000))  # cycle 20 from n = 2
assert all(pow(2, n, 100) != pow(2, n + k, 100) for n in [2] for k in range(1, 20))  # 20 is the shortest
# every candidate is 16 + multiple of 20, so 2^n ends like 2^16 = ...36
assert all((e - 16) % 20 == 0 for e in endings)
cands = [n for n in range(1, N + 1) if n % 4 == 0 and n % 10 == 6]
assert all(pow(2, n, 100) == 36 for n in cands)
assert len(cands) == 50                             # trap E
assert [n for n in cands if n % 100 == 36] == sols
assert sols[0] == 36 and sols[-1] == 936

# ---- Solution 2: 100 = 4 x 25
assert all(((v % 100 == 0) == (v % 4 == 0 and v % 25 == 0)) for v in range(0, 100000))
assert 1024 == 41 * 25 - 1
assert all(pow(2, n, 25) == pow(2, n + 20, 25) for n in range(0, 500))
assert all(pow(2, n, 5) == 1 for n in range(4, 1001, 4))   # 16 leaves 1 by 5
assert 16 % 5 == 1
assert [r for r in range(0, 20) if r % 4 == 0 and r % 5 == 1] == [16]
assert 65536 % 25 == 11 and pow(2, 16, 25) == 11
assert [r for r in range(100) if r % 25 == 11] == [11, 36, 61, 86]
assert [r for r in [11, 36, 61, 86] if r % 20 == 16] == [36]
# solution 2 condition reproduces the full answer
assert [n for n in range(1, N + 1) if n % 20 == 16 and n % 25 == 11] == sols

# ---- Traps
# A = 1: stop at 36 only.  B = 5: the five endings 16..96 (four fail the two-digit check)
assert sum(1 for e in endings if pow(2, e, 100) == e) == 1
# B also equals the count up to 500 (not used in narration)
# D = 20: only divisibility by 50 -> 34 sneaks in
mod50 = [n for n in range(1, N + 1) if (2**n - n) % 50 == 0]
assert len(mod50) == 20 and sorted({n % 100 for n in mod50}) == [34, 36]
assert pow(2, 34, 100) == 84 and 84 - 34 == 50 and (2**34 - 34) % 100 == 50
# E = 50: stop after the last-digit test (n multiple of 4 ending in 6 <=> n = 16 mod 20)
assert len([n for n in range(1, N + 1) if (2**n - n) % 20 == 0]) == 50
assert set(cands) == {n for n in range(1, N + 1) if n % 20 == 16}

# ---- Variant: 1 <= n <= 500, 2^n + n divisible by 100 -> 5
var = [n for n in range(1, 501) if (2**n + n) % 100 == 0]
assert var == [84, 184, 284, 384, 484] and len(var) == 5
assert all(n % 4 == 0 for n in var)
assert (6 + 4) % 10 == 0
vend = sorted({n % 100 for n in range(4, 501, 4) if n % 10 == 4})
assert vend == [4, 24, 44, 64, 84] and all((e - 4) % 20 == 0 for e in vend)
assert all(pow(2, n, 100) == 16 for n in range(4, 501, 4) if n % 10 == 4)
assert 16 + 84 == 100
print("all checks pass: answer 10 (C); variant 5")

"""Checks for 2026-12-15-share-three-threes (amc_practice_amc10_mock_test_template:c3-031).
For how many n, 1 <= n <= 180, is (n^2 - 1)(2^n + 1) divisible by 216?  Answer C, 30."""

def v(p, x):
    """number of factors p in x (x != 0)"""
    c = 0
    while x % p == 0:
        x //= p; c += 1
    return c

def ok(n, d=216):
    return (n * n - 1) * (2 ** n + 1) % d == 0

# ---- brute force -------------------------------------------------------
hits = [n for n in range(1, 181) if ok(n)]
assert len(hits) == 30
choices = [10, 20, 30, 40, 50]
correct_index = 2
assert choices[correct_index] == len(hits)

# ---- 216 = 8 * 27 ------------------------------------------------------
assert 216 == 8 * 27 == 2**3 * 3**3
# 2^n + 1 is odd for n >= 1
assert all((2**n + 1) % 2 == 1 for n in range(1, 181))
# n even -> n^2 - 1 odd -> fails;  n odd -> 8 | n^2 - 1
assert all(not ok(n) for n in range(2, 181, 2))
assert all((n * n - 1) % 8 == 0 for n in range(1, 181, 2))
# shown examples: (n-1)(n+1) consecutive evens
assert 4 * 6 == 24 and 24 % 8 == 0          # n = 5
assert 6 * 8 == 48 and 48 % 8 == 0          # n = 7

# ---- 2^n mod 3: 2,1,2,1 -> odd n: 2^n + 1 multiple of 3 -----------------
assert [2**n % 3 for n in range(1, 7)] == [2, 1, 2, 1, 2, 1]
assert all((2**n + 1) % 3 == 0 for n in range(1, 181, 2))

# ---- Case A: odd n, 3 does not divide n --------------------------------
# 2^n mod 9 cycle 2,4,8,7,5,1 (shown)
assert [2**n % 9 for n in range(1, 13)] == [2, 4, 8, 7, 5, 1] * 2
# odd n not multiple of 3 -> 2^n + 1 leaves 3 or 6 by 9 -> exactly one 3
for n in range(1, 181, 2):
    if n % 3:
        assert (2**n + 1) % 9 in (3, 6) and v(3, 2**n + 1) == 1
assert 2**1 + 1 == 3 and 2**5 + 1 == 33 == 3 * 11 and 2**7 + 1 == 129 == 3 * 43
# n not multiple of 3: exactly one of n-1, n+1 is a multiple of 3
for n in range(1, 181):
    if n % 3:
        assert ((n - 1) % 3 == 0) + ((n + 1) % 3 == 0) == 1
# so need 9 | n-1 or 9 | n+1  <->  n leaves 1 or 8 by 9
A = [n for n in range(1, 181) if n % 2 and n % 3 and ok(n)]
assert A == [n for n in range(1, 181) if n % 2 and n % 9 in (1, 8)]
assert A == [n for n in range(1, 181) if n % 18 in (1, 17)]
assert len(A) == 20
assert A[:6] == [1, 17, 19, 35, 37, 53] and A[-2:] == [163, 179]
assert len([n for n in A if n % 18 == 1]) == 10 and len([n for n in A if n % 18 == 17]) == 10
# n = 1 gives zero
assert (1 * 1 - 1) * (2 + 1) == 0
# n = 17: 16 * 18 = 288 = 32 * 9; 2^17 + 1 = 131073 = 3 * 43691
assert 16 * 18 == 288 == 32 * 9 and 2**17 + 1 == 131073 == 3 * 43691
# counterexample n = 5: 24 * 33, one 3 each -> two 3s
assert v(3, 24) == 1 and v(3, 33) == 1 and not ok(5)

# ---- Case B: odd multiple of 3 -----------------------------------------
for n in range(3, 181, 6):
    assert (n - 1) % 3 and (n + 1) % 3   # no 3 in n^2 - 1
B = [n for n in range(1, 181) if n % 2 and n % 3 == 0 and ok(n)]
assert B == list(range(9, 181, 18)) and len(B) == 10 and B[-1] == 171
assert len(range(3, 181, 6)) == 30        # all odd multiples of 3 (trap E)
# shown values
assert 2**3 + 1 == 9 and v(3, 9) == 2
assert 2**9 == 512 and 513 == 27 * 19
assert 2**15 + 1 == 32769 and 32769 % 27 == 18 and v(3, 32769) == 2
# remainders by 27 of 2^n for n = 3, 9, 15, 21, 27: times 64 each step, 64 leaves 10
assert 64 == 2 * 27 + 10
assert [2**n % 27 for n in (3, 9, 15, 21, 27)] == [8, 26, 17, 8, 26]
assert 8 * 10 == 80 and 80 % 27 == 26 and 26 * 10 % 27 == 17 and 260 == 9 * 27 + 17 and 170 == 6 * 27 + 8
# 26 = 27 - 1  ->  2^n + 1 multiple of 27 exactly at n = 9, 27, 45, ...
for n in range(3, 181, 6):
    assert ((2**n + 1) % 27 == 0) == (n % 18 == 9)

assert len(A) + len(B) == 30

# ---- Solution 2: one block of 18 --------------------------------------
# doubling table mod 27 (shown): 2,4,8,16,5,10,20,13,26,25,23,19,11,22,17,7,14,1
dbl = [2**n % 27 for n in range(1, 19)]
assert dbl == [2, 4, 8, 16, 5, 10, 20, 13, 26, 25, 23, 19, 11, 22, 17, 7, 14, 1]
assert 2**18 % 27 == 1
# whole condition repeats every 18
assert all(ok(n) == ok(n + 18) for n in range(1, 400))
block = [n for n in range(1, 19) if ok(n)]
assert block == [1, 9, 17]
assert 180 == 10 * 18 and 3 * 10 == 30
# table of 3-counts for odd n = 1..17 (shown, n = 1 -> zero)
three_n2 = {3: 0, 5: 1, 7: 1, 9: 0, 11: 1, 13: 1, 15: 0, 17: 2}
three_2n = {1: 1, 3: 2, 5: 1, 7: 1, 9: 3, 11: 1, 13: 1, 15: 2, 17: 1}
for n, c in three_n2.items():
    assert v(3, n * n - 1) == c
for n, c in three_2n.items():
    assert v(3, 2**n + 1) == c
# 2^n + 1 by 27 (from the doubling table + 1) for odd n
plus1 = {n: (dbl[n - 1] + 1) % 27 for n in range(1, 18, 2)}
assert plus1 == {1: 3, 3: 9, 5: 6, 7: 21, 9: 0, 11: 24, 13: 12, 15: 18, 17: 15}
for n in range(3, 18, 2):
    assert (three_n2[n] + three_2n[n] >= 3) == (n in (9, 17))
# n^2 - 1 values shown
assert [n * n - 1 for n in range(1, 18, 2)] == [0, 8, 24, 48, 80, 120, 168, 224, 288]

# ---- traps -------------------------------------------------------------
# A 10: only case B;  B 20: only case A
assert len(B) == 10 and len(A) == 20
# D 40: every n leaving 1 or 8 by 9, even ones too
D = [n for n in range(1, 181) if n % 9 in (1, 8)]
assert len(D) == 40
assert not ok(8) and 8 * 8 - 1 == 63   # even n: 63 is odd, no 2s
# E 50: case A + all 30 odd multiples of 3
assert 20 + 30 == 50
assert not ok(3) and (3 * 3 - 1) * (2**3 + 1) == 72 and 216 % 72 == 0 and 72 * 3 == 216

# ---- variant: (n - 1)(2^n + 1) divisible by 54, 1 <= n <= 90 ------------
def okv(n):
    return (n - 1) * (2**n + 1) % 54 == 0
V = [n for n in range(1, 91) if okv(n)]
assert 54 == 2 * 27
assert V == sorted(list(range(1, 91, 18)) + list(range(9, 91, 18)))
assert len(V) == 10
# odd n needed (2^n + 1 odd, n - 1 must be even)
assert all(not okv(n) for n in range(2, 91, 2))
# case A: 3 does not divide n -> need 9 | n - 1 (n + 1 is not a factor now)
assert [n for n in V if n % 3] == list(range(1, 91, 18))
assert [n for n in V if n % 3 == 0] == list(range(9, 91, 18))
assert not okv(17)  # 16 * (2^17 + 1): 16 has no 3
assert 90 == 5 * 18 and 2 * 5 == 10
print("all checks pass:", len(hits), hits)

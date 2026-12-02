"""verify.py for amc_practice_amc8_mixed_template:c1-383 (run: python3 verify.py)."""
N, M = 1296, 36
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
D, D36 = divs(N), divs(M)
choices = [3, 4, 8, 12, 16]; correct_index = 1

# hook: 27 divides 1296 but not 36
assert N % 27 == 0 and M % 27 != 0 and N // 27 == 48

# question
below = [d for d in D if d < M]
ans = [d for d in below if M % d != 0]
assert ans == [8, 16, 24, 27] and len(ans) == choices[correct_index] == 4

# asked: 9 divides both
assert N % 9 == 0 and M % 9 == 0

# sol1: factor pairs as spoken
pairs = [(1,1296),(2,648),(3,432),(4,324),(6,216),(8,162),(9,144),(12,108),(16,81),(18,72),(24,54),(27,48),(36,36)]
assert all(a * b == N for a, b in pairs)
assert [a for a, _ in pairs] == [d for d in D if d <= M]          # list complete
for s in (5, 10, 32): assert N % s != 0                            # skipped examples
assert all((a < M) == (b > M) for a, b in pairs)                   # one small, one big (except 36x36)
assert len(below) == 12
small36 = [d for d in D36 if d < M]
assert small36 == [1, 2, 3, 4, 6, 9, 12, 18] and len(small36) == 8 and 12 - 8 == 4

# sol2: prime powers
assert N == 2**4 * 3**4 and M == 2**2 * 3**2
v = lambda n, p: 0 if n % p else 1 + v(n // p, p)
for d in D:  # divides 36 iff at most two 2s and at most two 3s
    assert (M % d == 0) == (v(d, 2) <= 2 and v(d, 3) <= 2)
assert 2**3 == 8 and 8 * 3 == 24 and 8 * 9 == 72 > M
assert 2**4 == 16 and 16 * 3 == 48 > M
assert 3**3 == 27 and 27 * 2 == 54 > M and 3**4 == 81 > M
assert sorted({d for d in D if d < M and (v(d, 2) >= 3 or v(d, 3) >= 3)}) == ans

# traps
assert len(below) == 12                                   # 12: forgot to cross out
assert len(small36) == 8                                  # 8: counted the crossed-out ones
assert len(D) == 5 * 5 == 25 and len(D36) == 9
not36 = [d for d in D if M % d != 0]
assert len(not36) == 25 - 9 == 16                         # 16: all non-factors of 36
assert len([d for d in not36 if d > M]) == 12 and 48 in not36 and 72 in not36
assert len([d for d in ans if v(d, 2) >= 3]) == 3 and 27 == 3**3   # 3: only extra twos

# variant: 900 and 30
N2, M2 = 900, 30
assert N2 == 30 * 30 == 2**2 * 3**2 * 5**2 and M2 == 2 * 3 * 5
D2 = divs(N2)
ans2 = [d for d in D2 if d < M2 and M2 % d != 0]
assert ans2 == [4, 9, 12, 18, 20, 25] and len(ans2) == 6
assert [d for d in D2 if d % 4 == 0 and d < M2] == [4, 12, 20]
assert [d for d in D2 if d % 9 == 0 and d < M2] == [9, 18]
assert [d for d in D2 if d % 25 == 0 and d < M2] == [25]
assert min(d for d in D2 if M2 % d and d > M2) == 36     # "anything else is thirty-six or more"
assert 3 + 2 + 1 == 6
# variant must not equal a confusable: count below 30 is 13, factors of 30 below 30 is 7
assert len([d for d in D2 if d < M2]) == 13 and len([d for d in divs(M2) if d < M2]) == 7

# sol2 grid: 5x5 grid of 2^a 3^b; cells below 36 = 12
assert sum(1 for a in range(5) for b in range(5) if 2**a * 3**b < 36) == 12
print("all checks pass: answer", len(ans), ans, "variant", len(ans2), ans2)

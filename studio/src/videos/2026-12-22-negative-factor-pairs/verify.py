"""Checks for 2026-12-22-negative-factor-pairs: m^2 - 3mn + 2n^2 = 2025 (answer 14, choice B)."""
from math import isqrt


def f(m, n):
    return m * m - 3 * m * n + 2 * n * n


def divisors(N):
    return [d for d in range(1, N + 1) if N % d == 0]


def brute(N):
    # f = (m-n)(m-2n); |m-2n| >= 1 so |m-n| <= N, and n = (m-n)-(m-2n) <= 2N; m = 2(m-n)-(m-2n) <= 3N
    return sorted((m, n) for n in range(1, 2 * N + 2) for m in range(1, 3 * N + 2) if f(m, n) == N)


# --- main question
sols = brute(2025)
assert len(sols) == 14, sols
choices = [7, 14, 15, 28, 30]
assert choices[1] == len(sols)  # correct_index 1

# hook: m=2023, n=2024
assert f(2023, 2024) == 2025
assert (2023, 2024) in sols

# factoring
for m in range(-20, 21):
    for n in range(-20, 21):
        assert f(m, n) == (m - n) * (m - 2 * n)
        assert (m - n) - (m - 2 * n) == n
        assert f(m, 1) == (m - 1) * (m - 2)

# divisors
D = divisors(2025)
assert 2025 == 45 ** 2 == 3 ** 4 * 5 ** 2 and len(D) == 15 == 5 * 3
pairs = [(a, 2025 // a) for a in D if a < 2025 // a]
assert pairs == [(1, 2025), (3, 675), (5, 405), (9, 225), (15, 135), (25, 81), (27, 75)]

# positive case: A = m-n > B = m-2n > 0
pos = []
for B, A in pairs:
    n = A - B
    m = A + n
    assert f(m, n) == 2025 and m > 0 and n > 0
    pos.append((m, n))
assert (123, 48) in pos  # A=75, B=27
assert len(pos) == 7

# negative case: A = -a, B = -b, a < b; n = b - a, m = b - 2a > 0 iff b > 2a
neg = []
for a, b in pairs:
    n = b - a
    m = b - 2 * a
    assert f(m, n) == 2025 and n > 0
    assert b > 2 * a and m > 0
    neg.append((m, n))
assert neg[0] == (2023, 2024)
assert (-1 + 2024) == 2023 and (-1 - (-2025)) == 2024
assert 2 * 27 == 54 and 75 > 54
ratios = [b / a for a, b in pairs]
assert min(ratios) == 75 / 27  # tightest pair is 27, 75
assert sorted(pos + neg) == sols

# solution 2: quadratic in m. discriminant 9n^2 - 4(2n^2 - 2025) = n^2 + 8100 = k^2
ns = []
for n in range(1, 5000):
    disc = 9 * n * n - 4 * (2 * n * n - 2025)
    assert disc == n * n + 8100
    k = isqrt(disc)
    if k * k == disc:
        ns.append(n)
        assert (k - n) % 2 == 0 and (k + n) % 2 == 0
        p, q = (k - n) // 2, (k + n) // 2
        assert p * q == 2025 and n == q - p
        big, small = (3 * n + k) // 2, (3 * n - k) // 2
        assert (3 * n + k) % 2 == 0
        assert small > 0 and 8 * n * n > 8100
        assert f(big, n) == f(small, n) == 2025
assert ns == sorted(b - a for a, b in pairs) == [48, 56, 120, 216, 400, 672, 2024]
assert 8 * 48 ** 2 > 8100
assert sorted(m for m, n in sols if n == 2024) == [2023, 4049]

# traps
assert len(pos) == 7  # A
assert f(45, 0) == 2025  # C: 45x45 gives n = 0
assert len(sols) + 1 == 15
swapped = [(n, m) for m, n in sols]
assert len(set(swapped) | set(sols)) == 28 and not any(s in sols for s in swapped)  # D
assert f(48, 123) == 14850 and (48 - 123) * (48 - 246) == 14850
# E: all 15 ordered factor pairs x 2 signs = 30: 14 good, 14 negative n, 2 with n = 0
allints = []
for d in D:
    for s in (1, -1):
        A, B = s * d, s * (2025 // d)
        allints.append((2 * A - B, A - B))
assert len(allints) == 30
assert sum(1 for m, n in allints if n > 0) == 14 and sum(1 for m, n in allints if n < 0) == 14
assert sum(1 for m, n in allints if n == 0) == 2
assert sorted(p for p in allints if p[0] > 0 and p[1] > 0) == sols

# --- variant: m^2 - 3mn + 2n^2 = 60 -> 11
v = brute(60)
assert len(v) == 11, v
vp = [(a, 60 // a) for a in divisors(60) if a < 60 // a]
assert vp == [(1, 60), (2, 30), (3, 20), (4, 15), (5, 12), (6, 10)]
negok = [(a, b) for a, b in vp if b > 2 * a]
assert len(negok) == 5 and (6, 10) not in negok and 10 - 12 == -2
assert 6 + 5 == 11
print("all checks pass: answer 14, variant 11")

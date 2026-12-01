"""Checks for 2026-11-30-floor-2026-over-k (amc_practice_amc10_mock_test_template:c4-123)."""
from fractions import Fraction as F
import math

N = 2026
vals = [N // k for k in range(1, N + 1)]
distinct = set(vals)
assert len(distinct) == 89
choices = [44, 45, 88, 89, 90]
assert choices.index(len(distinct)) == 3  # bank correct_index 3 (D)

# Hook: small k (1..45) vs big k (46..2026)
small = {N // k for k in range(1, 46)}
big = {N // k for k in range(46, N + 1)}
assert len(small) == 45 and len(big) == 44 and not (small & big)
assert min(small) == 45 and big == set(range(1, 45))
assert N - 45 == 1981  # number of "big" k's

# sol1-list
assert [N // k for k in (1, 2, 3)] == [2026, 1013, 675]
assert N // 1013 == 2 and all(N // k == 1 for k in range(1014, N + 1))
assert N - 1014 + 1 == 1013 > 1000  # "over a thousand k's share ONE value"
assert 45 ** 2 == 2025 and 46 ** 2 == 2116

# sol1-drop: N/k - N/(k+1) = N/(k(k+1))
for k in range(1, N):
    assert F(N, k) - F(N, k + 1) == F(N, k * (k + 1))
assert F(N, 2) == 1013 and N - N // 2 == 1013

# sol1-small: k <= 44 -> k(k+1) <= 1980 < 2026 -> drop > 1 -> new floor
assert 44 * 45 == 1980 and F(N, 1980) > 1
for k in range(1, 45):
    assert F(N, k * (k + 1)) > 1 and N // k > N // (k + 1)
assert N // 45 == 45 and N // 44 == 46

# sol1-big: k >= 45 -> k(k+1) >= 2070 > 2026 -> drop < 1 -> floor drops by 0 or 1
assert 45 * 46 == 2070
for k in range(45, N):
    assert F(N, k * (k + 1)) < 1 and N // k - N // (k + 1) in (0, 1)
assert N // 46 == 44 and N // N == 1

# sol2: windows. value v <-> k in (N/(v+1), N/v]
def ks(v):
    return [k for k in range(1, N + 1) if N // k == v]
assert ks(10) == list(range(185, 203))
assert math.floor(F(N, 11)) == 184 and math.floor(F(N, 10)) == 202
for v in range(1, 45):
    assert F(N, v) - F(N, v + 1) == F(N, v * (v + 1)) > 1
    assert ks(v)  # every value 1..44 appears
for v in range(45, N + 1):
    assert F(N, v * (v + 1)) < 1 and len(ks(v)) <= 1
# value >= 45 only from k <= 45
assert all(N // k <= 44 for k in range(46, N + 1)) and all(N // k >= 45 for k in range(1, 46))
assert ks(45) == [45]

# traps
assert len({N // k for k in range(1, 45)}) + 44 == 88  # C: first group stops at k=44
assert 45 + 45 == 90  # E: 45 counted in both groups

# variant: n = 1000 -> 62
M = 1000
vm = {M // k for k in range(1, M + 1)}
assert len(vm) == 62
assert 31 ** 2 == 961 and 32 ** 2 == 1024
assert 30 * 31 == 930 < M and 32 * 33 == 1056 > M
sm = {M // k for k in range(1, 32)}
bg = {M // k for k in range(32, M + 1)}
assert len(sm) == 31 and min(sm) == 32 and bg == set(range(1, 32))
assert M // 31 == 32 and M // 32 == 31

# recap rule: split at s = isqrt(n); k <= s all distinct; every value below sqrt(n) appears
for n in range(1, 3000):
    s = math.isqrt(n)
    v = [n // k for k in range(1, n + 1)]
    assert len({n // k for k in range(1, s + 1)}) == s
    assert all(x in v for x in range(1, s + 1) if x * x < n)  # every value below sqrt(n) appears
    assert set(range(1, s)) <= set(v)
    # count formula
    assert len(set(v)) == (2 * s if s * (s + 1) <= n else 2 * s - 1)
print("all checks pass: 89 (D); variant 1000 -> 62")

"""Verify amc_practice_amc10_mixed_template:c1-818 (hypotenuse n from 1 to 100)."""
from math import gcd, isqrt


def is_hyp(n):
    """Brute force: some positive integers a, b with a^2 + b^2 = n^2."""
    return any(isqrt(n * n - a * a) ** 2 == n * n - a * a for a in range(1, n))


def is_prime(p):
    return p > 1 and all(p % d for d in range(2, isqrt(p) + 1))


def count(N):
    return sum(is_hyp(n) for n in range(1, N + 1))


# --- main question ---
works = [n for n in range(1, 101) if is_hyp(n)]
assert len(works) == 42
choices = [11, 20, 37, 42, 44]
assert choices.index(42) == 3  # correct_index 3 = D
assert 100 - 42 == 58          # hook: more fail (58) than work (42)

# Solution 1: Euclid recipe m^2+k^2, m>k, coprime, opposite parity
prim = sorted({m * m + k * k for m in range(2, 11) for k in range(1, m)
               if gcd(m, k) == 1 and (m - k) % 2 and m * m + k * k <= 100})
assert prim == [5, 13, 17, 25, 29, 37, 41, 53, 61, 65, 73, 85, 89, 97]
# 3-4-5 from m=2, k=1
m, k = 2, 1
assert (m * m - k * k, 2 * m * k, m * m + k * k) == (3, 4, 5)
# every primitive triple with hyp <= 100 is produced by the recipe
brute_prim = sorted({c for c in range(1, 101) for a in range(1, c)
                     if isqrt(c * c - a * a) ** 2 == c * c - a * a
                     and gcd(a, isqrt(c * c - a * a)) == 1})
assert brute_prim == prim
# every hypotenuse is a multiple of a primitive one
assert all(any(n % c == 0 for c in prim) for n in works)
assert all(not any(n % c == 0 for c in prim) for n in range(1, 101) if n not in works)
# 25, 65, 85 are multiples of 5 -> 11 base numbers, all prime, all 1 mod 4
base = [c for c in prim if c not in (25, 65, 85)]
assert all(c % 5 == 0 for c in (25, 65, 85))
assert len(base) == 11 and all(is_prime(p) and p % 4 == 1 for p in base)
assert base == [p for p in range(2, 101) if is_prime(p) and p % 4 == 1]
mult = [100 // p for p in base]
assert mult == [20, 7, 5, 3, 2, 2, 1, 1, 1, 1, 1]
assert sum(mult) == 20 + 7 + 5 + 3 + 2 + 2 + 5 == 44
# doubles: only 65 and 85
doubles = [n for n in range(1, 101) if sum(n % p == 0 for p in base) >= 2]
assert doubles == [65, 85]
assert 5 * 29 > 100 and 13 * 17 > 100
assert 44 - 2 == 42

# Solution 2: rule + sieve counting NEW cells
assert all(is_hyp(n) == any(n % p == 0 for p in base) for n in range(1, 101))
assert all(not is_hyp(p) for p in (3, 7, 11))  # remainder-3 primes alone fail
shaded, new = set(), []
for p in base:
    cells = {n for n in range(p, 101, p)}
    new.append(len(cells - shaded))
    shaded |= cells
assert new == [20, 6, 4, 3, 2, 2, 1, 1, 1, 1, 1]
assert sum(new) == 20 + 6 + 4 + 3 + 2 + 2 + 5 == 42

# --- traps ---
assert len(base) == 11                                      # A: only the primes
assert is_hyp(10) and (6, 8, 10) == (6, 8, 10) and 36 + 64 == 100
assert len([n for n in range(1, 101) if n % 5 == 0]) == 20  # B: only 3-4-5 family
assert is_hyp(13) and 25 + 144 == 169 and 13 % 5           # B misses 5-12-13
small = [p for p in base if p <= 50]                         # C: table stopped at 50
c_count = len({n for n in range(1, 101) if any(n % p == 0 for p in small)})
assert c_count == 37 and [p for p in base if p > 50] == [53, 61, 73, 89, 97]
assert sum(mult) == 44                                       # E: doubles counted twice

# --- variant: n from 1 to 70 ---
assert count(70) == 28
vb = [p for p in base if p <= 70]
assert vb == [5, 13, 17, 29, 37, 41, 53, 61]
vm = [70 // p for p in vb]
assert vm == [14, 5, 4, 2, 1, 1, 1, 1] and sum(vm) == 29
assert [n for n in range(1, 71) if sum(n % p == 0 for p in vb) >= 2] == [65]
assert 29 - 1 == 28

print("all checks pass: answer 42 (D), variant 28")

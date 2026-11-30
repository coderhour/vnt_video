"""Verify 2026-11-19-sixteen-divisors (amc_practice_amc8_number_theory_template:c1-189).

What is the smallest positive integer with exactly 16 positive divisors?
Choices A 120, B 210, C 216, D 384, E 480; bank correct_index 0 (= 120).
"""
from itertools import permutations

def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]

def ndiv(n):
    c, d = 0, 1
    while d * d <= n:
        if n % d == 0:
            c += 1 if d * d == n else 2
        d += 1
    return c

def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f

CHOICES = [120, 210, 216, 384, 480]
CORRECT_INDEX = 0

def smallest_with(k):
    n = 1
    while ndiv(n) != k:
        n += 1
    return n

# --- brute-force answer
ans = smallest_with(16)
assert ans == 120 == CHOICES[CORRECT_INDEX]
print("answer:", ans)

# --- hook: 2^15 has exactly 16 divisors and is 32768
assert 2 ** 15 == 32768 and ndiv(32768) == 16

# --- asked: six has four divisors
assert divisors(6) == [1, 2, 3, 6]

# --- recipe example: 24
assert divisors(24) == [1, 2, 3, 4, 6, 8, 12, 24]
assert factor(24) == {2: 3, 3: 1} and (3 + 1) * (1 + 1) == 8

# --- shapes of k: unordered products of whole numbers >= 2
def shapes(k, maxf=None):
    maxf = maxf or k
    if k == 1:
        return [[]]
    out = []
    for f in range(min(k, maxf), 1, -1):
        if k % f == 0:
            out += [[f] + s for s in shapes(k // f, f)]
    return out

PRIMES = [2, 3, 5, 7, 11, 13]

def shape_min(shape):
    """Smallest number of this shape, by trying every set/order of primes (not assuming the rule)."""
    best = None
    for ps in permutations(PRIMES, len(shape)):
        v = 1
        for p, f in zip(ps, shape):
            v *= p ** (f - 1)
        best = v if best is None else min(best, v)
    return best

def rule_min(shape):
    v = 1
    for p, f in zip(PRIMES, sorted(shape, reverse=True)):
        v *= p ** (f - 1)
    return v

S16 = shapes(16)
assert S16 == [[16], [8, 2], [4, 4], [4, 2, 2], [2, 2, 2, 2]], S16
mins16 = {tuple(s): shape_min(s) for s in S16}
assert all(mins16[tuple(s)] == rule_min(s) for s in S16)  # biggest powers on smallest primes
assert mins16 == {(16,): 32768, (8, 2): 384, (4, 4): 216, (4, 2, 2): 120, (2, 2, 2, 2): 210}, mins16
assert min(mins16.values()) == 120
print("shape mins (16):", mins16)

# every number with 16 divisors has one of these shapes, and none is below its shape's min
for n in range(1, 40000):
    if ndiv(n) == 16:
        sh = sorted((e + 1 for e in factor(n).values()), reverse=True)
        assert sh in S16 and n >= mins16[tuple(sh)]

# solution 1 line numbers
assert 2 ** 7 == 128 and 128 * 3 == 384
assert 3 ** 7 * 2 == 4374                     # swap: big power on 3
assert 2 ** 3 * 3 ** 3 == 8 * 27 == 216
assert 2 ** 3 * 3 * 5 == 8 * 15 == 120
assert 2 * 3 * 5 * 7 == 210
assert sorted(mins16.values()) == [120, 210, 216, 384, 32768]

# --- solution 2: divisor pairs of 120
pairs = [(d, 120 // d) for d in range(1, 11) if 120 % d == 0]
assert pairs == [(1, 120), (2, 60), (3, 40), (4, 30), (5, 24), (6, 20), (8, 15), (10, 12)]
assert [d for d in range(1, 11) if 120 % d] == [7, 9]
assert 11 * 11 > 120 and 120 % 11                      # smaller partner is always <= 10
assert 2 * len(pairs) == ndiv(120) == 16
assert min(CHOICES) == 120
print("120's pairs:", pairs)

# --- traps (as spoken)
# B: four different primes, once each
assert 2 * 3 * 5 * 7 == 210 == CHOICES[1] and ndiv(210) == 16
# trade the seven for two more twos: x7 -> x4
assert 210 // 7 * 4 == 120 and factor(120) == {2: 3, 3: 1, 5: 1} and (3 + 1) * 2 * 2 == 16
# C: four times four -> two cubed times three cubed
assert 2 ** 3 * 3 ** 3 == 216 == CHOICES[2] and ndiv(216) == 16 and 216 > 120
# D: eight times two -> two to the seventh times three
assert 2 ** 7 * 3 == 384 == CHOICES[3] and ndiv(384) == 16 and 384 > 120
# E: 480 = 2^5 * 3 * 5 -> 6 x 2 x 2 = 24 divisors
assert factor(480) == {2: 5, 3: 1, 5: 1} and 6 * 2 * 2 == 24 == ndiv(480) == len(divisors(480))
assert [ndiv(c) for c in CHOICES] == [16, 16, 16, 16, 24]
print("traps:", {c: ndiv(c) for c in CHOICES})

# --- variant: smallest with exactly 18 divisors
S18 = shapes(18)
assert S18 == [[18], [9, 2], [6, 3], [3, 3, 2]], S18
mins18 = {tuple(s): shape_min(s) for s in S18}
assert all(mins18[tuple(s)] == rule_min(s) for s in S18)
assert mins18 == {(18,): 2 ** 17, (9, 2): 768, (6, 3): 288, (3, 3, 2): 180}, mins18
assert 2 ** 17 == 131072
assert 2 ** 8 == 256 and 256 * 3 == 768
assert 2 ** 5 * 3 ** 2 == 32 * 9 == 288
assert 2 ** 2 * 3 ** 2 * 5 == 4 * 9 * 5 == 180
v = smallest_with(18)
assert v == 180 == min(mins18.values())
assert v not in CHOICES
print("variant (18 divisors):", v, mins18)

# --- sign-off teaser: smallest with 12 divisors (not revealed in the video)
assert smallest_with(12) == 60
print("all checks passed")

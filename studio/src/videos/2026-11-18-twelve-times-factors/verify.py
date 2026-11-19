"""Verify 2026-11-18-twelve-times-factors (amc_practice_amc8_mixed_template:c1-395).

Exactly one positive whole number n equals 12 times its number of positive factors. What is n?
Choices 144, 180, 216, 240, 288; correct_index 3 -> 240.
"""
from math import prod

CHOICES = [144, 180, 216, 240, 288]
CORRECT_INDEX = 3


def factors(n):
    return [f for f in range(1, n + 1) if n % f == 0]


def d(n):
    return len(factors(n))


def prime_counts(n):
    out, p = {}, 2
    while n > 1:
        while n % p == 0:
            out[p] = out.get(p, 0) + 1
            n //= p
        p += 1
    return out


def recipe(n):
    return prod(e + 1 for e in prime_counts(n).values())


# --- the answer, by brute force ---------------------------------------------------------------
# d(n) <= 2*sqrt(n) (factors pair up, one of each pair <= sqrt n), so n = 12 d(n) <= 24 sqrt(n), n <= 576.
sols = [n for n in range(1, 20001) if n == 12 * d(n)]
print("n = 12 * d(n):", sols)
assert sols == [240] == [CHOICES[CORRECT_INDEX]]
assert all(d(n) <= 2 * n ** 0.5 for n in range(1, 5000))

# --- hook: 12 has six factors, 12 = 2 * 6 ------------------------------------------------------
assert factors(12) == [1, 2, 3, 4, 6, 12] and 12 == 2 * d(12)

# --- targets: n / 12 ---------------------------------------------------------------------------
targets = {n: n // 12 for n in CHOICES}
assert all(n % 12 == 0 for n in CHOICES)
assert targets == {144: 12, 180: 15, 216: 18, 240: 20, 288: 24}

# --- Solution 1: factor pairs of 240 ----------------------------------------------------------
pairs = [(a, 240 // a) for a in range(1, 16) if 240 % a == 0]
assert pairs == [(1, 240), (2, 120), (3, 80), (4, 60), (5, 48), (6, 40), (8, 30), (10, 24), (12, 20), (15, 16)]
assert [a for a in range(1, 16) if 240 % a] == [7, 9, 11, 13, 14]
assert 16 * 16 == 256 > 240 and 15 * 16 == 240
# every factor above 15 is the big partner of a listed pair
assert all(240 // f in [a for a, _ in pairs] for f in factors(240) if f > 15)
assert 2 * len(pairs) == 20 == d(240) and 12 * 20 == 240

# --- Solution 2: the recipe -------------------------------------------------------------------
assert prime_counts(240) == {2: 4, 3: 1, 5: 1} and 2 * 2 * 2 * 2 * 3 * 5 == 240
assert 5 * 2 * 2 == 20 == recipe(240)
expected = {
    144: ({2: 4, 3: 2}, 5 * 3, 15),
    180: ({2: 2, 3: 2, 5: 1}, 3 * 3 * 2, 18),
    216: ({2: 3, 3: 3}, 4 * 4, 16),
    288: ({2: 5, 3: 2}, 6 * 3, 18),
}
for n, (pc, rec, cnt) in expected.items():
    assert prime_counts(n) == pc and rec == cnt == d(n) == recipe(n), n
    assert cnt != targets[n], n
for n in range(1, 3000):
    assert recipe(n) == d(n)
print("choice factor counts:", {n: d(n) for n in CHOICES}, "targets:", targets)

# --- traps (each story must land on its choice) -----------------------------------------------
# A: use 12 as the factor count -> 12 * 12
assert 12 * 12 == 144 == CHOICES[0]
# B: 144's real count is 15 -> 12 * 15 = 180; but 180 has 18 factors
assert 12 * d(144) == 180 == CHOICES[1] and d(180) == 18
# C: miss the pair 15 x 16 -> 9 pairs -> 18 factors -> 216
missed = [p for p in pairs if p != (15, 16)]
assert len(missed) == 9 and 12 * (2 * len(missed)) == 216 == CHOICES[2]
# E: keep listing pairs past 15 (up to 20): 16 x 15 and 20 x 12 repeat -> 12 pairs -> 24 -> 288
past = [(a, 240 // a) for a in range(1, 21) if 240 % a == 0]
assert [p for p in past if p[0] > 15] == [(16, 15), (20, 12)]
assert len(past) == 10 + 2 == 12 and 2 * 12 == 24 and 12 * 24 == 288 == CHOICES[4]

# --- variant: n = 9 d(n), choices 72, 81, 108, 144, 162 ----------------------------------------
# bound: n = 9 d(n) <= 18 sqrt(n) -> n <= 324
vsols = [n for n in range(1, 20001) if n == 9 * d(n)]
assert vsols == [108]
VCH = [72, 81, 108, 144, 162]
assert [n // 9 for n in VCH] == [8, 9, 12, 16, 18] and all(n % 9 == 0 for n in VCH)
assert prime_counts(72) == {2: 3, 3: 2} and 4 * 3 == 12 == d(72)
assert prime_counts(81) == {3: 4} and d(81) == 5
assert prime_counts(162) == {2: 1, 3: 4} and 5 * 2 == 10 == d(162)
assert d(144) == 15
assert prime_counts(108) == {2: 2, 3: 3} and 3 * 4 == 12 == d(108) and 9 * 12 == 108
assert [n for n in VCH if n == 9 * d(n)] == [108]

print("all checks pass")

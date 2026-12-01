"""Checks for amc_practice_amc10_number_theory_template:c2-066.
Q: For how many n, 1 <= n <= 1000, can 21n be written as x^2 + y^2 (integers x, y)?
Choices 2, 18, 21, 22, 47; correct_index 3 -> 22."""
from itertools import product

CHOICES = [2, 18, 21, 22, 47]
CORRECT_INDEX = 3


def sums_up_to(limit):
    s = set()
    r = int(limit ** 0.5) + 2
    for x in range(r):
        for y in range(r):
            if x * x + y * y <= limit:
                s.add(x * x + y * y)
    return s


# --- brute force the question (negatives change nothing: squares) ---
S = sums_up_to(21 * 1000)
good_n = [n for n in range(1, 1001) if 21 * n in S]
assert len(good_n) == 22, len(good_n)
assert CHOICES[CORRECT_INDEX] == 22
assert all(n % 21 == 0 for n in good_n)

# --- solution 1, step A: square remainders ---
assert sorted({k * k % 3 for k in range(3)}) == [0, 1]
assert sorted({k * k % 7 for k in range(7)}) == [0, 1, 2, 4]
# only 0+0 gives a multiple of 3 / of 7
for p in (3, 7):
    for a, b in product(range(p), repeat=2):
        if (a * a + b * b) % p == 0:
            assert a == 0 and b == 0, (p, a, b)
# pairs adding to 7 each need a non-square remainder (3, 5 or 6)
sq7 = {0, 1, 2, 4}
for a in range(1, 7):
    assert not (a in sq7 and (7 - a) in sq7)
# direct check: x^2+y^2 multiple of 21 -> 21 | x and 21 | y
for x in range(-60, 61):
    for y in range(-60, 61):
        if (x * x + y * y) % 21 == 0:
            assert x % 21 == 0 and y % 21 == 0

# --- step B: shrink: n = 21 m, m = u^2+v^2, m <= 47 ---
assert 21 * 21 == 441
assert 21 * 47 == 987 and 21 * 48 == 1008
ms = sorted(k for k in sums_up_to(47) if k >= 1)
assert ms == [1, 2, 4, 5, 8, 9, 10, 13, 16, 17, 18, 20, 25, 26, 29, 32, 34, 36, 37, 40, 41, 45], ms
assert sorted(21 * m for m in ms) == good_n

# --- step C: the addition table of squares 0..36 (rows a <= b) ---
squares = [0, 1, 4, 9, 16, 25, 36]
rows = {a: [a + b for b in squares if b >= a and 1 <= a + b <= 47] for a in squares}
assert rows[0] == [1, 4, 9, 16, 25, 36]
assert rows[1] == [2, 5, 10, 17, 26, 37]
assert rows[4] == [8, 13, 20, 29, 40]
assert rows[9] == [18, 25, 34, 45]
assert rows[16] == [32, 41]
assert rows[25] == [] and rows[36] == []
entries = sum(len(v) for v in rows.values())
assert entries == 23
allv = [v for r in rows.values() for v in r]
dups = sorted({v for v in allv if allv.count(v) > 1})
assert dups == [25]
assert len(set(allv)) == 22 == entries - 1

# --- solution 2: prime rule (primes with remainder 3 mod 4 to an even power) ---
def factor(n):
    f, p = {}, 2
    while p * p <= n:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    if n > 1:
        f[n] = f.get(n, 0) + 1
    return f

bad_primes = [p for p in range(2, 48) if all(p % q for q in range(2, p)) and p % 4 == 3]
assert bad_primes == [3, 7, 11, 19, 23, 31, 43, 47]
rule = [m for m in range(1, 48) if all(e % 2 == 0 for p, e in factor(m).items() if p % 4 == 3)]
assert rule == ms
# the rule holds on a wider range too (Fermat), checked by brute force
S2 = sums_up_to(3000)
for m in range(1, 3001):
    ok = all(e % 2 == 0 for p, e in factor(m).items() if p % 4 == 3)
    assert ok == (m in S2), m
crossed = [m for m in range(1, 48) if m not in rule]
assert len(crossed) == 25 and 47 - 25 == 22
# crossed out for 3 (odd power of 3)
cross3 = [m for m in range(1, 48) if factor(m).get(3, 0) % 2 == 1]
assert cross3 == [3, 6, 12, 15, 21, 24, 27, 30, 33, 39, 42], cross3
keep3 = [m for m in range(3, 48, 3) if m not in cross3]
assert keep3 == [9, 18, 36, 45]
rest = [m for m in crossed if m not in cross3]
assert rest == [7, 11, 14, 19, 22, 23, 28, 31, 35, 38, 43, 44, 46, 47], rest
assert len(cross3) == 11 and len(rest) == 14

# --- traps ---
# E 47: every n = 21m, m <= 47 (no sum-of-squares check); m = 3 fails
assert len(range(21, 1001, 21)) == 47
assert 21 * 63 not in S and 3 not in ms
# A 2: n multiple of 441
assert [n for n in range(1, 1001) if n % 441 == 0] == [441, 882]
assert 21 in good_n and 21 * 21 == 21 ** 2 + 0 ** 2
# B 18: forget 36 (squares only up to 25)
no36 = {a + b for a in squares[:6] for b in squares[:6] if 1 <= a + b <= 47}
assert len(no36) == 18
assert sorted(set(ms) - no36) == [36, 37, 40, 45]
# C 21: one value missed, e.g. 45 = 36 + 9
assert 45 in ms and 36 + 9 == 45 and len(ms) - 1 == 21

# --- variant: 3n = x^2 + y^2, 1 <= n <= 100 ---
S3 = sums_up_to(300)
var = [n for n in range(1, 101) if 3 * n in S3]
assert len(var) == 16, var
assert 3 * 33 == 99 and 3 * 34 == 102
vm = [m for m in ms if m <= 33]
assert vm == [1, 2, 4, 5, 8, 9, 10, 13, 16, 17, 18, 20, 25, 26, 29, 32] and len(vm) == 16
assert sorted(3 * m for m in vm) == var
print("all checks pass: answer 22, variant 16")

"""Verify 2026-11-18-divisors-720-six (amc_practice_amc8_number_theory_template:c1-167).

How many positive divisors of 720 have exactly 6 positive divisors themselves?
Choices A 2, B 3, C 4, D 5, E 6; bank correct_index 2 (= 4).
"""
from itertools import product

def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]

def ndiv(n):
    return len(divisors(n))

def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f

CHOICES = [2, 3, 4, 5, 6]
CORRECT_INDEX = 2

# --- brute force answer
six = [d for d in divisors(720) if ndiv(d) == 6]
assert six == [12, 18, 20, 45], six
assert CHOICES[CORRECT_INDEX] == len(six) == 4
print("answer:", len(six), six)

# --- hook / trap E: pairing the three primes (square one, times another) -> 6 candidates
primes = [2, 3, 5]
pairs = [p * p * q for p in primes for q in primes if p != q]
assert len(pairs) == 6 and sorted(pairs) == [12, 18, 20, 45, 50, 75]
bad = [x for x in pairs if 720 % x]
assert bad == [50, 75] and all(factor(x)[5] == 2 for x in bad)
assert factor(720)[5] == 1
print("trap E (all pairings):", len(pairs), "; 50 and 75 need two fives")

# --- intro scene / question
assert 720 % 12 == 0 and 12 * 60 == 720

# --- solution 1: twelve's divisors and the recipe
assert divisors(12) == [1, 2, 3, 4, 6, 12]
assert factor(12) == {2: 2, 3: 1} and (2 + 1) * (1 + 1) == 6
# shapes: 6 = 6 or 3x2 (factors > 1)
def mult_partitions(n, maxf=None):
    maxf = maxf or n
    if n == 1:
        return [[]]
    out = []
    for f in range(min(n, maxf), 1, -1):
        if n % f == 0:
            out += [[f] + r for r in mult_partitions(n // f, f)]
    return out
assert mult_partitions(6) == [[6], [3, 2]]
# every number with exactly 6 divisors (check to 5000) is p^5 or p^2 q
for n in range(1, 5001):
    if ndiv(n) == 6:
        e = sorted(factor(n).values())
        assert e in ([5], [1, 2]), n
assert 2 ** 5 == 32 and divisors(32) == [1, 2, 4, 8, 16, 32]
# 720 = 16 x 45 = 2^4 3^2 5
assert 16 * 45 == 720 and factor(720) == {2: 4, 3: 2, 5: 1}
assert factor(16) == {2: 4} and factor(45) == {3: 2, 5: 1}
assert 720 % 32 != 0 and 720 % (3 ** 5) and 720 % (5 ** 5)
assert [4 * 3, 4 * 5, 9 * 2, 9 * 5] == [12, 20, 18, 45]
assert all(720 % x == 0 for x in (12, 20, 18, 45))
assert 720 % 25 != 0  # five can't be the squared prime
print("solution 1: 12, 20, 18, 45")

# --- solution 2: slot table (twos+1)(threes+1)(fives+1) = 6, caps 5, 3, 2
caps = (4 + 1, 2 + 1, 1 + 1)
assert caps == (5, 3, 2)
rows = [t for t in product(range(1, 7), repeat=3) if t[0] * t[1] * t[2] == 6]
assert len(rows) == 9
has6 = [t for t in rows if 6 in t]
assert len(has6) == 3
three_last = [t for t in rows if t[2] == 3]
assert len(three_last) == 2
survive = [t for t in rows if all(t[i] <= caps[i] for i in range(3))]
assert set(rows) - set(survive) == set(has6) | set(three_last)
vals = sorted(2 ** (a - 1) * 3 ** (b - 1) * 5 ** (c - 1) for a, b, c in survive)
assert len(survive) == 4 and vals == [12, 18, 20, 45]
print("solution 2: 9 rows, -3 (six), -2 (three in last slot) ->", survive, vals)

# --- traps
# A (2): only square the prime two -> 12, 20
assert len([x for x in six if x % 4 == 0]) == 2 == CHOICES[0]
# B (3): only single prime bigger than squared prime -> miss 18
b = [p * p * q for p in primes for q in primes if q > p and 720 % (p * p * q) == 0]
assert sorted(b) == [12, 20, 45] and len(b) == CHOICES[1]
# D (5): also count 32 as if it divided 720
assert len(six) + 1 == CHOICES[3] and 720 / 32 == 22.5
# E (6): all pairings, see above
assert len(pairs) == CHOICES[4]
assert 25 * 2 == 50 and 25 * 3 == 75
print("traps: A 2, B 3, D 5, E 6 reproduced")

# --- variant: divisors of 720 with exactly EIGHT divisors
assert mult_partitions(8) == [[8], [4, 2], [2, 2, 2]]
for n in range(1, 5001):
    if ndiv(n) == 8:
        assert sorted(factor(n).values()) in ([7], [1, 3], [1, 1, 1]), n
assert 720 % (2 ** 7)  # needs seven 2s, only four
assert 720 % 27 and 720 % 125  # only two 3s, one 5: just 2 can be cubed
assert 8 * 3 == 24 and 8 * 5 == 40 and 2 * 3 * 5 == 30
v = [d for d in divisors(720) if ndiv(d) == 8]
assert sorted(v) == [24, 30, 40] and len(v) == 3, v
print("variant (720, eight divisors):", len(v), v)
print("all checks pass")

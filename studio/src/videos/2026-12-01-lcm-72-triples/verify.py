"""Verify 2026-12-01-lcm-72-triples (amc_practice_amc10_number_theory_template:c1-010).
How many ordered triples (a, b, c) of positive integers have lcm(a,b) = lcm(b,c) = lcm(c,a) = 72?
Choices 54, 63, 70, 84, 108; correct_index 2 -> 70."""
from math import lcm
from itertools import product

CHOICES = [54, 63, 70, 84, 108]
CORRECT_INDEX = 2


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def triples(N):
    D = divisors(N)  # every number must divide each pairwise lcm, so a, b, c are divisors of N
    return [t for t in product(D, repeat=3)
            if lcm(t[0], t[1]) == lcm(t[1], t[2]) == lcm(t[2], t[0]) == N]


def vp(n, p):
    k = 0
    while n % p == 0:
        n //= p
        k += 1
    return k


# --- brute force over ALL positive integers up to 72 (a number above 72 can't divide lcm = 72) ---
T = triples(72)
brute = sum(1 for a in range(1, 73) for b in range(1, 73) for c in range(1, 73)
            if lcm(a, b) == lcm(b, c) == lcm(c, a) == 72)
assert brute == len(T) == 70
assert CHOICES[CORRECT_INDEX] == 70

# hook fact: 35 ordered pairs have lcm 72 (the earlier video's question)
pairs = [(a, b) for a in range(1, 73) for b in range(1, 73) if lcm(a, b) == 72]
assert len(pairs) == 35 == (2 * 3 + 1) * (2 * 2 + 1)
assert len(T) > len(pairs)  # triples beat pairs: 70 vs 35

# --- Solution 1: prime by prime. 72 = 2^3 * 3^2 ---
assert 72 == 2**3 * 3**2
divs = divisors(72)
assert len(divs) == 12 and divs == [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72]


def exp_patterns(e):
    """exponent triples (x, y, z) in 0..e where every pair has max e"""
    return [t for t in product(range(e + 1), repeat=3)
            if max(t[0], t[1]) == max(t[1], t[2]) == max(t[2], t[0]) == e]


for e in range(1, 8):
    P = exp_patterns(e)
    # rule: at most one exponent below the top (equivalently at least two at the top)
    assert all(sum(x < e for x in t) <= 1 for t in P)
    assert len(P) == 1 + 3 * e  # all three on top (1) + one below: 3 spots x e values
assert len(exp_patterns(3)) == 10  # twos: exponents 0..3
assert len(exp_patterns(2)) == 7   # threes: exponents 0..2
# twos list for the screen: (3,3,3) + 3 spots x {0,1,2}
assert sorted(exp_patterns(3)) == sorted([(3, 3, 3)] + [tuple(v if i == s else 3 for i in range(3)) for s in range(3) for v in range(3)])

# the two primes are independent: the triple is decided by its 2-pattern and 3-pattern
assert {tuple((vp(x, 2), vp(x, 3)) for x in t) for t in T} == {
    tuple(zip(p2, p3)) for p2 in exp_patterns(3) for p3 in exp_patterns(2)}
assert 10 * 7 == 70

# --- Solution 2: someone must be 72 (pigeonhole), then cases ---
# every divisor below 72 is missing the full 8 or the full 9
for d in divs[:-1]:
    assert d % 8 != 0 or d % 9 != 0
assert all(72 in t for t in T)  # no triple avoids 72
k = {n: [t for t in T if t.count(72) == n] for n in (0, 1, 2, 3)}
assert len(k[0]) == 0 and len(k[3]) == 1
assert len(k[2]) == 3 * 11 == 33           # two 72s, the third any of the other 11 divisors
# exactly one 72: the other two are below 72 and must cover 8 and 9 between them
has8 = [d for d in divs[:-1] if d % 8 == 0]   # full 8, missing the 9
has9 = [d for d in divs[:-1] if d % 9 == 0]   # full 9, missing the 8
assert has8 == [8, 24] and has9 == [9, 18, 36]
assert len(k[1]) == 3 * (2 * 3 * 2) == 36   # where the 72 sits x (2 x 3 choices) x 2 orders
assert 1 + 33 + 36 == 70

# --- traps (what you'd get if ...) ---
assert 3 * 3 * 3 * 2 == 54 == (3 * 3) * (3 * 2)          # dropped the all-on-top case for both primes
assert 9 * 7 == 63                                       # dropped it for the twos only
assert 12 * 9 == 108 == (3 * 4) * (3 * 3)               # pick the top pair (3 ways), third anything: (3,3,3) counted 3 times
assert 12 * 7 == 84                                      # that overcount for the twos only
assert len({tuple(sorted(t)) for t in T}) == 18          # unordered count, not a choice

# --- Variant: lcm(a,b) = lcm(b,c) = lcm(c,a) = 100 = 2^2 * 5^2 -> 7 * 7 = 49 ---
V = triples(100)
assert len(V) == 49 == (1 + 3 * 2) * (1 + 3 * 2)
assert all(100 in t for t in V)
vd = divisors(100)
assert sum(1 for t in V if t.count(100) == 2) == 3 * 8 == 24
v4 = [d for d in vd[:-1] if d % 4 == 0]
v25 = [d for d in vd[:-1] if d % 25 == 0]
assert v4 == [4, 20] and v25 == [25, 50]
assert sum(1 for t in V if t.count(100) == 1) == 3 * 2 * 2 * 2 == 24
print("all checks pass: answer 70, variant 49")

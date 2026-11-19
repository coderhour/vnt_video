"""Verify 2026-11-17-product-of-three-2310 (bank amc_practice_amc8_number_theory_template:c1-145).

2310 as a product of three whole numbers, each > 1, order ignored. Choices A 10, B 15, C 25, D 60, E 150.
"""
from itertools import combinations, product
from math import comb, prod

N = 2310
CHOICES = [10, 15, 25, 60, 150]
CORRECT_INDEX = 2


def factor(n):
    out, p = [], 2
    while p * p <= n:
        while n % p == 0:
            out.append(p)
            n //= p
        p += 1
    if n > 1:
        out.append(n)
    return out


def unordered_triples(n):
    """Brute force: a <= b <= c, a*b*c = n, all > 1."""
    res = []
    for a in range(2, n + 1):
        if a ** 3 > n:
            break
        if n % a:
            continue
        for b in range(a, n // a + 1):
            if a * b * b > n:
                break
            if (n // a) % b:
                continue
            c = n // a // b
            if c >= b:
                res.append((a, b, c))
    return res


def ordered_triples(n):
    return [(a, b, n // a // b) for a in range(2, n + 1) if n % a == 0
            for b in range(2, n // a + 1) if (n // a) % b == 0 and n // a // b > 1]


def unordered_pairs(n):
    return [(a, n // a) for a in range(2, n) if n % a == 0 and a <= n // a and n // a > 1]


# --- question -------------------------------------------------------------
primes = factor(N)
assert primes == [2, 3, 5, 7, 11], primes
# the factoring steps said aloud
assert N // 10 == 231 and 10 == 2 * 5 and 231 == 3 * 77 and 77 == 7 * 11
assert 385 == 5 * 7 * 11 and 2 * 3 * 385 == N

tri = unordered_triples(N)
ans = len(tri)
assert ans == 25 and CHOICES[CORRECT_INDEX] == ans, ans
# all three factors always different (square-free, disjoint groups)
assert all(len(set(t)) == 3 for t in tri)

# --- solution 1: shapes of the prime groups -----------------------------
def shapes(k, parts):
    """partitions of k into `parts` positive parts (non-increasing)"""
    def rec(k, parts, mx):
        if parts == 0:
            return [()] if k == 0 else []
        return [(f,) + r for f in range(min(k, mx), 0, -1) for r in rec(k - f, parts - 1, f)]
    return rec(k, parts, k)

assert shapes(5, 3) == [(3, 1, 1), (2, 2, 1)]
def shape_of(t):
    return tuple(sorted((len(factor(x)) for x in t), reverse=True))
n311 = sum(shape_of(t) == (3, 1, 1) for t in tri)
n221 = sum(shape_of(t) == (2, 2, 1) for t in tri)
assert n311 == 10 == 5 * 4 // 2 == comb(5, 3)       # pick the two loners
assert n221 == 15 == 5 * 3                            # loner: 5, smallest left picks partner: 3
assert n311 + n221 == 25
# the bank's explanation says "3 x 5 = 15 ways as 3+1+1": wrong (it is 10); its total 25 is right.

# --- solution 2: primes pick boxes, then divide by 6 --------------------
total = 3 ** 5
one_box = 3
two_boxes = 3 * (2 ** 5 - 2)
assert total == 243 and two_boxes == 90 and 2 ** 5 == 32
ordered = total - one_box - two_boxes
assert ordered == 150 == len(ordered_triples(N))
assert 3 * 2 * 1 == 6 and ordered // 6 == 25 and ordered % 6 == 0
# direct box count agrees
assert sum(1 for f in product(range(3), repeat=5) if len(set(f)) == 3) == 150

# --- hook: two factors vs three factors ---------------------------------
pairs = unordered_pairs(N)
assert len(pairs) == 15 == (2 ** 5 - 2) // 2
assert 25 > 15  # three factors win

# --- traps --------------------------------------------------------------
assert CHOICES[0] == n311                   # A: only shape 3,1,1
assert CHOICES[1] == n221                   # B: only shape 2,2,1
assert CHOICES[3] == n311 * 6 == 60         # D: the 3,1,1 splits in all six orders
assert sum(1 for t in ordered_triples(N) if shape_of(t) == (3, 1, 1)) == 60
assert CHOICES[4] == ordered                # E: forgot to divide by six

# --- variant: 30030 = 2310 * 13 -----------------------------------------
V = N * 13
assert V == 30030 and factor(V) == [2, 3, 5, 7, 11, 13]
vtri = unordered_triples(V)
assert shapes(6, 3) == [(4, 1, 1), (3, 2, 1), (2, 2, 2)]
v411 = sum(shape_of(t) == (4, 1, 1) for t in vtri)
v321 = sum(shape_of(t) == (3, 2, 1) for t in vtri)
v222 = sum(shape_of(t) == (2, 2, 2) for t in vtri)
assert v411 == 15 == 6 * 5 // 2
assert v321 == 60 == 6 * (5 * 4 // 2)
assert v222 == 15 == 5 * 3
assert len(vtri) == 90 == v411 + v321 + v222
assert (3 ** 6 - 3 - 3 * (2 ** 6 - 2)) // 6 == 90

print("2310 =", " x ".join(map(str, primes)))
print("answer:", ans, "(choice C) =", n311, "+", n221)
print("ordered:", ordered, "/ 6 =", ordered // 6, "; two factors:", len(pairs))
print("traps: A", CHOICES[0], "B", CHOICES[1], "D", CHOICES[3], "E", CHOICES[4])
print("variant 30030:", len(vtri), "=", v411, "+", v321, "+", v222)
print("all checks pass")

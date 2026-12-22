"""Checks for 2026-12-21-phi-of-n-is-twelve (amc_practice_amc10_number_theory_template:c2-017).

Question: phi(n) = number of k in 1..n with gcd(k, n) = 1. For how many positive n is phi(n) = 12?
Choices 4, 5, 6, 7, 8; correct_index 2.  Run: python3 verify.py  (every claim the narration makes is asserted)
"""
from math import gcd

CHOICES = [4, 5, 6, 7, 8]
CORRECT_INDEX = 2


def phi(n):
    return sum(1 for k in range(1, n + 1) if gcd(k, n) == 1)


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


# --- brute force (phi(n) >= sqrt(n/2), so phi(n) = 12 forces n <= 288; search far past that) ---
PHI = {n: phi(n) for n in range(1, 3001)}
assert all(PHI[n] ** 2 >= n / 2 for n in PHI)
sols = [n for n in PHI if PHI[n] == 12]
assert sols == [13, 21, 26, 28, 36, 42], sols
assert CHOICES[CORRECT_INDEX] == len(sols) == 6

# --- hook: clock hops ------------------------------------------------------------
def visited(hop, size=12):
    seen, pos = set(), 0
    for _ in range(size):
        seen.add(pos)
        pos = (pos + hop) % size
    return seen

assert len(visited(5)) == 12          # hop 5: every hour
assert sorted(visited(4)) == [0, 4, 8]  # hop 4: only 12, 4, 8 -> three hours
assert [k for k in range(1, 13) if len(visited(k)) == 12] == [k for k in range(1, 13) if gcd(k, 12) == 1] == [1, 5, 7, 11]
assert phi(12) == 4

# --- Solution 1: bricks -------------------------------------------------------------
assert phi(13) == 12 and all(gcd(k, 13) == 1 for k in range(1, 13))
assert [k for k in range(1, 10) if gcd(k, 9) > 1] == [3, 6, 9] and phi(9) == 6
assert phi(8) == 4 and [k for k in range(1, 9) if k % 2 == 0] == [2, 4, 6, 8]
# prime power rule phi(p^k) = p^k - p^(k-1)
for p in [2, 3, 5, 7, 11, 13]:
    for k in range(1, 5):
        assert phi(p ** k) == p ** k - p ** (k - 1)
# glue: 21 = 3 x 7, grid of remainders, every cell exactly once, safe cells 2 x 6
cells = {}
for x in range(1, 22):
    cells.setdefault((x % 3, x % 7), []).append(x)
assert len(cells) == 21 and all(len(v) == 1 for v in cells.values())
safe = [x for x in range(1, 22) if x % 3 and x % 7]
assert len(safe) == 2 * 6 == phi(21) == 12
# multiplicative over coprime parts
for a in range(1, 60):
    for b in range(1, 60):
        if gcd(a, b) == 1:
            assert phi(a * b) == phi(a) * phi(b)
# bricks: prime powers whose phi divides 12
bricks = [q for q in range(2, 3001) if len(factor(q)) == 1 and 12 % phi(q) == 0]
assert bricks == [2, 3, 4, 5, 7, 8, 9, 13], bricks
assert {q: phi(q) for q in bricks} == {2: 1, 3: 2, 4: 2, 5: 4, 7: 6, 8: 4, 9: 6, 13: 12}
assert phi(11) == 10 and phi(16) == 8          # out: 10 and 8 don't divide 12
assert all(2 * phi(q) >= q for q in range(2, 3001) if len(factor(q)) == 1)  # a brick's phi >= half the brick
assert all(phi(q) > 12 for q in range(25, 3001) if len(factor(q)) == 1)    # nothing past 24 fits

# combos: one brick per prime, phis multiply to 12 -- enumerate every set
from itertools import combinations
base = lambda q: next(iter(factor(q)))
found = set()
for r in range(1, 5):
    for combo in combinations(bricks, r):
        if len({base(q) for q in combo}) < r:
            continue
        prod_phi = 1
        n = 1
        for q in combo:
            prod_phi *= phi(q)
            n *= q
        if prod_phi == 12:
            found.add(n)
assert sorted(found) == sols
# the spoken cases
assert 13 * 2 == 26 and 7 * 3 == 21 and 7 * 4 == 28 and 9 * 4 == 36 and 21 * 2 == 42
assert phi(7) * phi(3) == phi(7) * phi(4) == phi(9) * phi(4) == 12
assert not any(phi(q) == 3 for q in range(1, 3001))  # "no brick has phi three" (in fact no number at all)

# --- Solution 2: sort by the factors of two -----------------------------------------
odd12 = [n for n in sols if n % 2]
assert odd12 == [13, 21]
for m in range(1, 1500, 2):
    assert phi(2 * m) == phi(m)          # doubling an odd number keeps phi
assert [2 * m for m in odd12] == [26, 42]
odd6 = [m for m in range(1, 200, 2) if phi(m) == 6]
assert odd6 == [7, 9] and [4 * m for m in odd6] == [28, 36]
assert all(phi(m) % 2 == 0 for m in range(3, 3001, 2))  # phi of an odd number above one is even
assert phi(8) == 4 and not [m for m in range(1, 3001, 2) if phi(m) == 3]
assert phi(16) == 8 and 12 % 8 != 0 and phi(32) == 16
by_two = {a: [n for n in sols if factor(n).get(2, 0) == a] for a in range(6)}
assert by_two == {0: [13, 21], 1: [26, 42], 2: [28, 36], 3: [], 4: [], 5: []}
assert 2 + 2 + 2 == 6

# --- traps ---------------------------------------------------------------------------
# A (4): each prime used only once (squarefree n)
sqfree = [n for n in sols if all(e == 1 for e in factor(n).values())]
assert sqfree == [13, 21, 26, 42] and len(sqfree) == 4
assert factor(28) == {2: 2, 7: 1} and factor(36) == {2: 2, 3: 2}
# B (5): treat 4 like a prime (phi(p^k) = p^k - 1)
def wrong(n):
    v = 1
    for p, k in factor(n).items():
        v *= p ** k - 1
    return v
wrong12 = [n for n in range(1, 3001) if wrong(n) == 12]
assert wrong12 == [13, 20, 21, 26, 42] and len(wrong12) == 5
assert 4 - 1 == 3 and 3 * 4 == 12 and 20 == 4 * 5 and phi(20) == 8
assert [k for k in range(1, 5) if gcd(k, 4) == 1] == [1, 3] and phi(4) == 2
# D (7) and E (8): need extra numbers; near misses
assert phi(24) == 8 and [k for k in range(1, 25) if gcd(k, 24) == 1] == [1, 5, 7, 11, 13, 17, 19, 23]
assert phi(52) == 24 == 2 * phi(26)      # doubling an EVEN number doubles phi
assert 7 - 6 == 1 and 8 - 6 == 2

# --- variant: phi(n) = 8 -> 15, 16, 20, 24, 30 (five) -------------------------------------
v = [n for n in PHI if PHI[n] == 8]
assert v == [15, 16, 20, 24, 30], v
vbricks = [q for q in range(2, 3001) if len(factor(q)) == 1 and 8 % phi(q) == 0]
assert vbricks == [2, 3, 4, 5, 8, 16], vbricks
assert {q: phi(q) for q in vbricks} == {2: 1, 3: 2, 4: 2, 5: 4, 8: 4, 16: 8}
assert phi(3) * phi(5) == 8 and phi(4) * phi(5) == 8 and phi(3) * phi(8) == 8
assert 3 * 5 == 15 and 4 * 5 == 20 and 3 * 8 == 24 and 15 * 2 == 30
assert phi(3) * phi(4) == 4  # 3 x 4 = 12 falls short
print("all checks pass: phi(n) = 12 for", sols, "-> 6 (C); variant phi(n) = 8 ->", v, "-> 5")

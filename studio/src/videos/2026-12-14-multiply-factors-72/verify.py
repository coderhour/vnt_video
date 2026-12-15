"""Verify 2026-12-14-multiply-factors-72 (amc_practice_amc8_number_theory_template:c1-147)."""
from math import prod

def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]

def vp(n, p):
    k = 0
    while n % p == 0:
        n //= p; k += 1
    return k

choices = [5, 12, 15, 30, 60]
correct_index = 3

# --- main question: brute force
D = divisors(72)
P = prod(D)
a, b = vp(P, 2), vp(P, 3)
assert P == 2**a * 3**b
assert (a, b) == (18, 12)
assert a + b == 30 == choices[correct_index]

# intro claim: only twos and threes inside (true; says nothing about size, so no choice is ruled out)
assert P == 72**6 and all(vp(P, q) == 0 for q in (5, 7, 11, 13)) and P == 2**a * 3**b
for c in choices:                     # every choice stays possible under the hook / thumb claim
    assert any(x + y == c for x in range(c + 1) for y in range(c + 1))

# question card / sol1-build
assert 72 == 8 * 9 == 2**3 * 3**2
assert len(D) == 12 == 4 * 3
table = [[2**i * 3**j for i in range(4)] for j in range(3)]
assert table == [[1, 2, 4, 8], [3, 6, 12, 24], [9, 18, 36, 72]]
assert sorted(x for r in table for x in r) == D

# sol1-twos: column i holds numbers with exactly i twos; 3 per column
for i in range(4):
    assert all(vp(table[j][i], 2) == i for j in range(3))
assert sum(range(4)) == 6 and 6 * 3 == 18 == a
# sol1-threes: row j holds numbers with exactly j threes; 4 per row
for j in range(3):
    assert all(vp(x, 3) == j for x in table[j])
assert sum(range(3)) * 4 == 12 == b
assert 18 + 12 == 30

# sol2: six pairs, each 72
pairs = [(1, 72), (2, 36), (3, 24), (4, 18), (6, 12), (8, 9)]
assert all(x * y == 72 for x, y in pairs)
assert sorted(x for p in pairs for x in p) == D and len(pairs) == 6 == 12 // 2
assert (2**3 * 3**2)**6 == 2**18 * 3**12 == P

# brief: 180-degree rotation of the table pairs partners
for j in range(3):
    for i in range(4):
        assert table[j][i] * table[2 - j][3 - i] == 72

# traps (as spoken)
assert len(D) == 12 == choices[1]                       # B: the count
assert 3 + 2 == 5 == choices[0]                         # A: exponents of 72 itself
assert 72**12 == 2**36 * 3**24 and 36 + 24 == 60 == choices[4]   # E: forgot to halve
assert 72**3 == 2**9 * 3**6 and 9 + 6 == 15 == choices[2]        # C: halved twice (12 -> 6 -> 3)
assert 12 // 2 // 2 == 3

# --- variant: 48
V = divisors(48)
PV = prod(V)
va, vb = vp(PV, 2), vp(PV, 3)
assert PV == 2**va * 3**vb
assert 48 == 16 * 3 == 2**4 * 3
assert len(V) == 10 == 5 * 2
assert sum(range(5)) == 10 and 10 * 2 == 20 == va
assert 1 * 5 == 5 == vb
assert va + vb == 25
assert PV == 48**5 == 2**20 * 3**5   # five pairs
assert 25 not in choices

print("main:", a, b, a + b, "| variant:", va, vb, va + vb, "| product", P)
print("all checks pass")

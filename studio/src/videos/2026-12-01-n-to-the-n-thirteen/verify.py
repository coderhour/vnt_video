"""Verification for 2026-12-01-n-to-the-n-thirteen.
Question amc_practice_amc10_number_theory_template:c3-008:
For how many integers n with 1 <= n <= 156 is n^n + 1 divisible by 13?  Choices 9, 12, 16, 20, 40; bank answer index 3 (20).
"""
from math import gcd

P, N = 13, 156
choices = [9, 12, 16, 20, 40]

# Brute force
good = [n for n in range(1, N + 1) if (pow(n, n, P) + 1) % P == 0]
ans = len(good)
assert ans == 20 and choices.index(ans) == 3, ans
print("brute force:", ans, good)

# Fermat: a^12 = 1 for a = 1..12, so the exponent only matters mod 12
assert all(pow(a, 12, P) == 1 for a in range(1, P))
# n = multiple of 13 never works (0^n + 1 = 1)
assert all(n % 13 for n in good)
# CRT: n -> (n mod 13, n mod 12) is a bijection on 1..156
pairs = {(n % 13, n % 12) for n in range(1, N + 1)}
assert len(pairs) == 156

# The 12 x 12 grid: rows a = 1..12 (base remainder mod 13), columns e = 1..12 (exponent remainder mod 12, 12 stands for 0)
grid = {a: [pow(a, e, P) for e in range(1, 13)] for a in range(1, 13)}
for a in range(1, 13):
    print(f"a={a:2d}:", " ".join(f"{v:2d}" for v in grid[a]))
cells = [(a, e) for a in range(1, 13) for e in range(1, 13) if grid[a][e - 1] == 12]
assert len(cells) == 20
# each grid cell <-> exactly one n in 1..156
for a, e in cells:
    ns = [n for n in range(1, N + 1) if n % 13 == a and n % 12 == e % 12]
    assert len(ns) == 1 and ns[0] in good

# ---- Solution 1: rows. Cycle length (order) of each base; -1 (=12) appears exactly halfway through an even cycle.
order = {a: min(k for k in range(1, 13) if pow(a, k, P) == 1) for a in range(1, 13)}
print("cycle lengths:", order)
assert order == {1: 1, 2: 12, 3: 3, 4: 6, 5: 4, 6: 12, 7: 12, 8: 4, 9: 3, 10: 6, 11: 12, 12: 2}
row_counts = {}
for a in range(1, 13):
    d = order[a]
    hits = [e for e in range(1, 13) if grid[a][e - 1] == 12]
    if d % 2:
        assert hits == []
    else:
        assert pow(a, d // 2, P) == 12
        assert hits == list(range(d // 2, 13, d))
    row_counts[a] = len(hits)
print("row counts:", row_counts)
assert row_counts == {1: 0, 2: 1, 3: 0, 4: 2, 5: 3, 6: 1, 7: 1, 8: 3, 9: 0, 10: 2, 11: 1, 12: 6}
# groups: length 2 -> 6, length 4 -> 3+3, length 6 -> 2+2, length 12 -> 1 x 4, odd lengths -> 0
assert 6 + (3 + 3) + (2 + 2) + 4 * 1 == 20
# specific facts said aloud
assert pow(5, 2, P) == 12 and 25 == 13 + 12
assert pow(8, 2, P) == 12 and 64 == 4 * 13 + 12
assert pow(4, 3, P) == 12 and 64 == 4 * 13 + 12
assert pow(10, 3, P) == 12 and 1000 == 76 * 13 + 12
assert pow(3, 3, P) == 1 and 27 == 2 * 13 + 1
assert pow(9, 3, P) == 1 and 729 == 56 * 13 + 1
# powers of 2: 2 4 8 3 6 12 11 9 5 10 7 1
p2 = [pow(2, k, P) for k in range(1, 13)]
assert p2 == [2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1]
assert 2 ** 6 == 64

# ---- Solution 2: columns via the "power-of-two clock": a = 2^k, a^e = 2^(k e), -1 = 2^6, so need k*e = 6 (mod 12)
col_counts = {}
for e in range(1, 13):
    sols = [k for k in range(12) if (k * e - 6) % 12 == 0]
    hits = [a for a in range(1, 13) if grid[a][e - 1] == 12]
    assert sorted(pow(2, k, P) for k in sols) == sorted(hits)
    g = gcd(e, 12)
    assert len(sols) == (0 if e % 4 == 0 else g)
    col_counts[e] = len(hits)
print("column counts:", col_counts)
assert col_counts == {1: 1, 2: 2, 3: 3, 4: 0, 5: 1, 6: 6, 7: 1, 8: 0, 9: 3, 10: 2, 11: 1, 12: 0}
assert sum(col_counts.values()) == 20
# odd e: e has an inverse -> exactly 1 ... except 3, 9 share 3 with 12 -> 3 each
# column 6 is full of the six "odd-k" bases: 2,8,6,11,5,7 (odd powers of 2)
assert sorted(a for a in range(1, 13) if grid[a][5] == 12) == sorted(pow(2, k, P) for k in (1, 3, 5, 7, 9, 11))

# ---- Traps
assert sum(1 for e in range(1, 13) if e % 4) == 9                    # A: one per allowed column
assert 12 == 12                                                         # B: one per column
assert 20 - 4 == 16                                                     # C: miss the 4 cycle-12 bases (or column 6 seen as only 2)
assert sum(gcd(e, 12) for e in range(1, 13)) == 40                      # E: gcd summed over all columns
assert sum(gcd(e, 12) for e in range(1, 13) if e % 4) == 20

# ---- Variant: 1 <= n <= 42, n^n + 1 divisible by 7  (42 = 6 x 7)
v = [n for n in range(1, 43) if (pow(n, n, 7) + 1) % 7 == 0]
print("variant:", len(v), v)
assert len(v) == 5
order7 = {a: min(k for k in range(1, 7) if pow(a, k, 7) == 1) for a in range(1, 7)}
assert order7 == {1: 1, 2: 3, 3: 6, 4: 3, 5: 6, 6: 2}
# 6 (= -1): cycle 2, odd exponents 1,3,5 -> 3 ; 3 and 5: cycle 6, -1 at power 3 -> 1 each ; 1,2,4: odd cycles -> 0
assert [e for e in range(1, 7) if pow(6, e, 7) == 6] == [1, 3, 5]
assert [e for e in range(1, 7) if pow(3, e, 7) == 6] == [3] and [e for e in range(1, 7) if pow(5, e, 7) == 6] == [3]
assert 3 + 1 + 1 == 5
print("all checks pass")

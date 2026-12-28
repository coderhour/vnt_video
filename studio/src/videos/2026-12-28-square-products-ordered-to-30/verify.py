"""Verify 2026-12-28-square-products-ordered-to-30 (amc_practice_amc10_number_theory_template:c4-039)."""
import json
from math import gcd, isqrt
from pathlib import Path

def sq(n): return isqrt(n) ** 2 == n

def leftover(n):
    """n divided by the biggest square that divides it (square-free part)."""
    return n // max(k * k for k in range(1, isqrt(n) + 1) if n % (k * k) == 0)

def solve(N):
    return [(a, b) for a in range(1, N + 1) for b in range(1, N + 1) if sq(a * b)]

def group(N, key=leftover):
    g = {}
    for n in range(1, N + 1):
        g.setdefault(key(n), []).append(n)
    return g

def total(g): return sum(len(v) ** 2 for v in g.values())

choices = [55, 60, 68, 72, 90]
good = solve(30)
assert len(good) == 68 and choices.index(68) == 2  # correct_index 2 (choice C)

# Intro, asked
assert 6 * 24 == 12 * 12 == 144 and 6 * 6 == 36
assert (2, 8) in good and (8, 2) in good

# Solution 1
assert 18 == 9 * 2 and leftover(18) == 2 and 12 == 4 * 3 and leftover(12) == 3 and leftover(16) == 1
for a in range(1, 201):
    L = leftover(a)
    assert all(L % (p * p) for p in range(2, L + 1))
    for b in range(1, 201):
        assert sq(a * b) == (L == leftover(b))
g = group(30)
big = {k: v for k, v in g.items() if len(v) > 1}
assert big == {1: [1, 4, 9, 16, 25], 2: [2, 8, 18], 3: [3, 12, 27], 5: [5, 20], 6: [6, 24], 7: [7, 28]}
loners = [v[0] for v in g.values() if len(v) == 1]
assert loners == [10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30] and len(loners) == 13
assert sum(map(len, big.values())) == 17 == 30 - 13
assert 5 * 5 == 25 and 2 * 3 * 3 == 18 and 3 * 2 * 2 == 12
assert 25 + 18 + 12 + 13 == 68 == total(g)

# Solution 2: a = b, then different numbers sorted by the pair of squares left after dividing by the gcf
assert sum(a == b for a, b in good) == 30
fam = {}
for a, b in good:
    if a < b:
        d = gcd(a, b)
        assert sq(a // d) and sq(b // d)
        fam.setdefault((a // d, b // d), []).append((a, b))
assert gcd(12, 27) == 3 and (12 // 3, 27 // 3) == (4, 9)
assert fam.pop((1, 4)) == [(k, 4 * k) for k in range(1, 8)]
assert fam.pop((1, 9)) == [(1, 9), (2, 18), (3, 27)]
assert fam.pop((4, 9)) == [(4, 9), (8, 18), (12, 27)]
assert set(fam) == {(1, 16), (1, 25), (4, 25), (9, 16), (9, 25), (16, 25)} and all(len(v) == 1 for v in fam.values())
assert 7 + 3 + 3 + 6 == 19 and 2 * 19 == 38 and 38 + 30 == 68

# Traps
assert 68 - 13 == 55 and 10 * 10 == 100                                             # A: loners forgotten
assert total(group(30, lambda n: 25 if n == 25 else leftover(n) if leftover(n) != 25 else 0)) == 60  # B: 25 alone
assert 4 * 4 + 1 == 17 and 25 - 17 == 8 == 68 - 60
assert total(group(30, lambda n: 3 if n == 24 else leftover(n))) == 72              # D: 24 filed under 3
assert 24 == 8 * 3 == 4 * 6 and not sq(8) and leftover(24) == 6
assert 4 * 4 + 1 == 17 and 3 * 3 + 2 * 2 == 13 and 17 - 13 == 4 == 72 - 68
assert 90 == 3 * 30                                                                 # E: average of 3 partners
assert 19 + 30 == 49 == sum(a <= b for a, b in good)                                # unordered

# Variant: 1..40
v = group(40)
vb = {k: x for k, x in v.items() if len(x) > 1}
assert vb == {1: [1, 4, 9, 16, 25, 36], 2: [2, 8, 18, 32], 3: [3, 12, 27],
              5: [5, 20], 6: [6, 24], 7: [7, 28], 10: [10, 40]}
assert sum(map(len, vb.values())) == 21 and len(v) - len(vb) == 19 == 40 - 21
assert 6 * 6 == 36 and 4 * 4 == 16 and 3 * 3 == 9 and 4 * 2 * 2 == 16
assert 36 + 16 + 9 + 16 + 19 == 96 == len(solve(40)) and 96 not in choices

n = json.loads((Path(__file__).parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 58
print("all checks pass: answer 68 (C), variant 96")

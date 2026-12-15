"""verify.py for 2026-12-15-backwards-same-product (amc_practice_amc10_mock_test_template:c1-408).

AB x CD = BA x DC, all four digits 1-9 (repeats allowed): count ordered pairs (AB, CD).
Every number the narration states is recomputed here.
"""
from collections import Counter
from itertools import product

DIG = range(1, 10)
CHOICES = [81, 161, 209, 217, 243]
CORRECT_INDEX = 2


def num(x, y):
    return 10 * x + y


# --- brute force on the original condition ---------------------------------
sols = [(a, b, c, d) for a, b, c, d in product(DIG, repeat=4)
        if num(a, b) * num(c, d) == num(b, a) * num(d, c)]
ANSWER = len(sols)
assert ANSWER == 209 == CHOICES[CORRECT_INDEX]

# --- intro / asked: Juniper's example, ordered pairs -------------------------
assert 12 * 63 == 21 * 36                 # intro: typed backwards, same answer
assert (1, 2, 6, 3) in sols and (6, 3, 1, 2) in sols  # 12 with 63, 63 with 12: two ordered pairs
assert num(2, 1) == 21                    # flipping 12 gives 21

# --- Solution 1: expansion -> 99AC = 99BD -> AC = BD -------------------------
for a, b, c, d in product(DIG, repeat=4):
    lhs = (10 * a + b) * (10 * c + d)
    assert lhs == 100 * a * c + 10 * a * d + 10 * b * c + b * d   # four boxes
    rhs = (10 * b + a) * (10 * d + c)
    assert rhs == 100 * b * d + 10 * b * c + 10 * a * d + a * c   # flipped boxes
    assert (lhs == rhs) == (99 * a * c == 99 * b * d) == (a * c == b * d)
assert 1 * 6 == 2 * 3                     # Juniper: A*C = B*D

# --- Solution 1: times table cells ------------------------------------------
r = Counter(a * c for a, c in product(DIG, DIG))
assert sum(r.values()) == 81
assert r[6] == 4 and sorted((a, c) for a, c in product(DIG, DIG) if a * c == 6) == [(1, 6), (2, 3), (3, 2), (6, 1)]
assert 4 * 4 == 16                        # six: sixteen pairs
one = sorted(n for n in r if r[n] == 1)
three = sorted(n for n in r if r[n] == 3)
four = sorted(n for n in r if r[n] == 4)
two = [n for n in r if r[n] == 2]
assert one == [1, 25, 49, 64, 81]
assert three == [4, 9, 16, 36]
assert sorted((a, c) for a, c in product(DIG, DIG) if a * c == 16) == [(2, 8), (4, 4), (8, 2)]
assert four == [6, 8, 12, 18, 24]
assert len(two) == 22
assert max(r.values()) == 4
assert 5 * 1 + 22 * 2 + 4 * 3 + 5 * 4 == 81 and 5 + 44 + 12 + 20 == 81   # check line
assert (5 * 1, 22 * 4, 4 * 9, 5 * 16) == (5, 88, 36, 80)
assert 5 + 88 + 36 + 80 == 209 == sum(v * v for v in r.values())

# --- Solution 2: obvious pairs + surprises ----------------------------------
copies = {(a, b, c, d) for a, b, c, d in sols if b == a and d == c}       # e.g. 33 and 77
swaps = {(a, b, c, d) for a, b, c, d in sols if c == b and d == a}        # e.g. 47 and 74
assert (3, 3, 7, 7) in copies and (4, 7, 7, 4) in swaps
assert len(copies) == 81 == 9 * 9 and len(swaps) == 81
both = copies & swaps
assert len(both) == 9 and (2, 2, 2, 2) in both
assert 81 + 81 - 9 == 153 == len(copies | swaps)
surprises = [t for t in sols if t not in copies and t not in swaps]
assert (1, 2, 6, 3) in surprises                                         # Juniper's pair
# surprise = (A,C) and (B,D) different cells, not mirror images
for a, b, c, d in surprises:
    assert (b, d) != (a, c) and (b, d) != (c, a)
per_product = Counter(a * c for a, b, c, d in surprises)
assert all(per_product[n] == 8 for n in four)        # four-cell product: 4 cells x 2 partners
assert all(per_product[n] == 4 for n in three)       # square: 4 surprises
assert set(per_product) == set(four) | set(three)    # one- and two-cell products: none
assert 5 * 8 + 4 * 4 == 56 == len(surprises)
assert 153 + 56 == 209

# --- Common traps (worded "what you'd get if...") ----------------------------
assert sum(r.values()) == 81                          # added the cell counts instead of squaring
assert 81 * 3 == 243 and r[6] == 4 and r[25] == 1     # every product three cells
assert 209 - sum(r[n] ** 2 for n in (12, 18, 24)) == 161   # skipped 12, 18, 24
for n in (12, 18, 24):                                # "no one-times pair"
    assert r[n] == 4 and n > 9
assert 217 - 209 == 8                                 # 217 = 209 + 8: one four-cell product's 8 surprises counted twice

# --- Variant: digits 1-6 -----------------------------------------------------
D6 = range(1, 7)
vs = [t for t in product(D6, repeat=4) if num(t[0], t[1]) * num(t[2], t[3]) == num(t[1], t[0]) * num(t[3], t[2])]
VARIANT = len(vs)
assert VARIANT == 86
r6 = Counter(a * c for a, c in product(D6, D6))
assert sorted(n for n in r6 if r6[n] == 1) == [1, 9, 16, 25, 36]
assert sorted(n for n in r6 if r6[n] == 3) == [4]
assert sorted(n for n in r6 if r6[n] == 4) == [6, 12]
assert sum(1 for n in r6 if r6[n] == 2) == 10
assert [(a, c) for a, c in product(D6, D6) if a * c == 9] == [(3, 3)]
assert [(a, c) for a, c in product(D6, D6) if a * c == 16] == [(4, 4)]
assert 5 * 1 + 1 * 3 + 2 * 4 + 10 * 2 == 36
assert (5 * 1, 1 * 9, 2 * 16, 10 * 4) == (5, 9, 32, 40)
assert 5 + 9 + 32 + 40 == 86 == sum(v * v for v in r6.values())
assert VARIANT not in CHOICES

print("answer", ANSWER, "(choice index", CORRECT_INDEX, ") variant", VARIANT, "- all checks pass")

"""verify.py for 2026-12-15-clean-card-pairs (amc_practice_amc10_counting_template:c3-006)."""
from fractions import Fraction as F
from itertools import permutations, combinations
from math import factorial


def clean_pairs(row):
    pos = {c: i for i, c in enumerate(row)}
    out = []
    for a, b in combinations(sorted(row), 2):
        if pos[a] < pos[b] and all(a < row[k] < b for k in range(pos[a] + 1, pos[b])):
            out.append((a, b))
    return out


def expected(n, filt=lambda p: True):
    tot = sum(len([p for p in clean_pairs(r) if filt(p)]) for r in permutations(range(1, n + 1)))
    return F(tot, factorial(n))


# --- brute force over all 720 orders ---
E = expected(6)
choices = [F(5, 2), F(61, 20), F(71, 20), F(81, 20), F(71, 10)]
assert E == F(71, 20) == choices[2], E           # correct_index 2 -> choice C
assert sum(1 for _ in combinations(range(1, 7), 2)) == 15

# --- per-pair probability = 1/(7-d), check every pair by brute force ---
for a, b in combinations(range(1, 7), 2):
    d = b - a
    p = expected(6, lambda p, a=a, b=b: p == (a, b))
    assert p == F(1, 7 - d), (a, b, p)
# counts per difference: d pairs = 6-d, kept cards m = 7-d, free (between) = d-1
rows = {1: (5, 6, 0), 2: (4, 5, 1), 3: (3, 4, 2), 4: (2, 3, 3), 5: (1, 2, 4)}
for d, (npairs, m, free) in rows.items():
    assert npairs == 6 - d and m == 7 - d and free == d - 1
terms = [F(6 - d, 7 - d) for d in range(1, 6)]
assert terms == [F(5, 6), F(4, 5), F(3, 4), F(2, 3), F(1, 2)]
assert [t * 60 for t in terms] == [50, 48, 45, 40, 30]
assert sum(terms) == F(213, 60) == F(71, 20)

# intro hook: cards 1 and 6 clean exactly half the time
assert expected(6, lambda p: p == (1, 6)) == F(1, 2)

# worked example pair (2,5): ignore 3,4; kept 1,2,5,6: 24 orders, glued "2 5" block: 6 orders -> 1/4
kept = [1, 2, 5, 6]
orders = list(permutations(kept))
good = [o for o in orders if o.index(5) == o.index(2) + 1]
assert len(orders) == 24 and len(good) == 6 and F(len(good), len(orders)) == F(1, 4) == F(1, 7 - 3)
assert factorial(3) == 6 and factorial(4) == 24

# solution 2 (a's right neighbour): among m kept cards, P(a not last) = (m-1)/m, then b is 1 of m-1 neighbours
for m in range(2, 7):
    assert F(m - 1, m) * F(1, m - 1) == F(1, m)
# pair (2,5) in sol2: m = 4 -> 3/4 * 1/3 = 1/4
assert F(3, 4) * F(1, 3) == F(1, 4)

# example row shown in "asked": 3 1 4 2 6 5
ex = (3, 1, 4, 2, 6, 5)
cp = clean_pairs(ex)
assert (1, 6) in cp          # 4 and 2 sit between, both between 1 and 6 -> clean
assert (3, 4) not in cp      # 1 sits between 3 and 4 -> blocked
assert (5, 6) not in cp      # 6 is left of 5 -> wrong order
assert (1, 4) in cp          # neighbours, smaller on the left -> automatically clean

# solution 2 check on three cards: all 6 orders, 7 clean pairs in total, average 7/6 = 2/3 + 1/2
three = {r: len(clean_pairs(r)) for r in permutations((1, 2, 3))}
assert three == {(1, 2, 3): 3, (1, 3, 2): 1, (2, 1, 3): 1, (2, 3, 1): 1, (3, 1, 2): 1, (3, 2, 1): 0}, three
assert sum(three.values()) == 7 and expected(3) == F(7, 6) == F(2, 3) + F(1, 2)
# formula for n=3: d=1: 2 pairs * 1/3; d=2: 1 pair * 1/2
assert F(2, 3) + F(1, 2) == sum(F(3 - d, 4 - d) for d in (1, 2))

# --- traps, as spoken ---
# A 5/2: "that's what you'd get if you only counted neighbours with the smaller card on the left":
#   5 neighbour spots, each rises with chance 1/2
nb = F(sum(sum(1 for i in range(5) if r[i] < r[i + 1]) for r in permutations(range(1, 7))), 720)
assert nb == F(5, 2) == 5 * F(1, 2) == choices[0]
# B 61/20: leave out pair (1,6), worth 1/2
assert F(71, 20) - F(1, 2) == F(61, 20) == choices[1]
# D 81/20: "if you thought one and six are ALWAYS clean" (1 instead of 1/2)
assert F(71, 20) - F(1, 2) + 1 == F(81, 20) == choices[3]
# E 71/10: either order allowed -> 2/(7-d), doubles everything
assert sum(F(2 * (6 - d), 7 - d) for d in range(1, 6)) == F(71, 10) == choices[4]
def clean_either(row):
    pos = {c: i for i, c in enumerate(row)}
    n = 0
    for a, b in combinations(sorted(row), 2):
        i, j = sorted((pos[a], pos[b]))
        if all(a < row[k] < b for k in range(i + 1, j)):
            n += 1
    return n
assert F(sum(clean_either(r) for r in permutations(range(1, 7))), 720) == F(71, 10)

# --- variant: same six cards, expected number of clean pairs that include card 1 ---
V = expected(6, lambda p: p[0] == 1)
assert V == F(29, 20)
vterms = [F(1, 7 - (b - 1)) for b in range(2, 7)]
assert vterms == [F(1, 6), F(1, 5), F(1, 4), F(1, 3), F(1, 2)]
assert [t * 60 for t in vterms] == [10, 12, 15, 20, 30] and sum(vterms) == F(87, 60) == F(29, 20)

print("all checks pass: answer 71/20 (C), variant 29/20")

# sol2-check spoken derivation: pairs 1-2 and 2-3 each 1/3, pair 1-3 is 1/2 -> 1/3+1/3+1/2 = 7/6
def _pair3(a, b):
    return expected(3, lambda p: p == (a, b))
assert _pair3(1, 2) == _pair3(2, 3) == F(1, 3) and _pair3(1, 3) == F(1, 2)
assert F(1, 3) + F(1, 3) + F(1, 2) == F(7, 6) == expected(3)
print("sol2-check 1/3+1/3+1/2 = 7/6 ok")

"""Verify 2026-12-01-twin-cards-apart (amc_practice_amc10_mock_test_template:c2-013).

Cards 1,1,2,2,3,3,4,4 in a row (equal cards look alike). Count orders with no two equal neighbours.
Answer 864 (choice B). Variant: 1,1,2,2,3,3,4 -> 246.
"""
from itertools import permutations
from math import comb, factorial as F


def rows(cards):
    return set(permutations(cards))


def good(r):
    return all(a != b for a, b in zip(r, r[1:]))


def touches(r):
    return sum(1 for a, b in zip(r, r[1:]) if a == b)


CARDS = (1, 1, 2, 2, 3, 3, 4, 4)
ALL = rows(CARDS)
assert len(ALL) == 2520 == F(8) // 2**4 == 40320 // 16
ANSWER = sum(good(r) for r in ALL)
assert ANSWER == 864, ANSWER

# bank choices, correct index 1
choices = [840, 864, 1008, 1080, 1260]
assert choices.index(ANSWER) == 1

# hook: the example row is good, and the one-step subtraction gives zero
assert good((1, 2, 1, 2, 3, 4, 3, 4))
assert 2520 - 4 * 630 == 0

# ---- Solution 1: glue the twins (inclusion-exclusion) ----
def glued_count(k, pairs=4):
    # k chosen pairs glued -> (2*pairs - k) items, (pairs - k) loose pairs
    return F(2 * pairs - k) // 2 ** (pairs - k)

assert [glued_count(k) for k in range(5)] == [2520, 630, 180, 60, 24]
assert F(7) == 5040 and 5040 // 8 == 630
assert F(6) == 720 and 720 // 4 == 180
assert F(5) == 120 and 120 // 2 == 60
assert F(4) == 24
assert [comb(4, k) for k in range(5)] == [1, 4, 6, 4, 1]
# brute-force each glued count: rows where the chosen pairs touch
for k in range(5):
    chosen = set(range(1, k + 1))
    n = sum(all(any(r[i] == r[i + 1] == v for i in range(7)) for v in chosen) for r in ALL)
    assert n == glued_count(k), (k, n)
terms = [comb(4, k) * glued_count(k) for k in range(5)]
assert terms == [2520, 2520, 1080, 240, 24]
running = []
s = 0
for k, t in enumerate(terms):
    s += (-1) ** k * t
    running.append(s)
assert running == [2520, 0, 1080, 840, 864]
# net count for a row with j touching pairs: 1 - C(j,1) + C(j,2) - ... = 0 for j >= 1
for j in range(1, 5):
    assert sum((-1) ** k * comb(j, k) for k in range(j + 1)) == 0
# a row where 3 pairs touch: taken away 3 times, added back 3 times
assert comb(3, 1) == 3 and comb(3, 2) == 3

# ---- Solution 2: lay out 1,1,2,2,3,3 then drop in the two 4s ----
SIX = rows((1, 1, 2, 2, 3, 3))
assert len(SIX) == 90 == F(6) // 8
by_t = {t: sum(touches(r) == t for r in SIX) for t in range(4)}
assert by_t == {0: 30, 1: 36, 2: 18, 3: 6}, by_t
# 3 touches: three blocks -> 3! = 6
assert F(3) == 6
# 2 touches: pick the loose pair (3); [aa][bb] c c with c's apart: 4!/2 - 3! = 12 - 6 = 6
assert F(4) // 2 == 12 and 12 - 6 == 6 and 3 * 6 == 18
assert sum(good(r) for r in rows(('A', 'B', 'c', 'c'))) == 6
# 1 touch: pick the glued pair (3); [aa] b b c c with no bb, no cc: 30 - 12 - 12 + 6 = 12
assert F(5) // 4 == 30 and F(4) // 2 == 12 and F(3) == 6 and 30 - 12 - 12 + 6 == 12
assert sum(good(r) for r in rows(('A', 'b', 'b', 'c', 'c'))) == 12
assert 3 * 12 == 36
assert 90 - 6 - 18 - 36 == 30
# insertion: 7 gaps; the two 4s go in different gaps (same gap -> 44 touch)
gaps = 7
assert comb(gaps, 2) == 21
ways = {0: comb(7, 2), 1: 6, 2: 1, 3: 0}


def insert_fours(r):
    out = set()
    for i in range(7):
        for j in range(i, 7):
            row = list(r)
            row.insert(j, 4)
            row.insert(i, 4)
            out.add(tuple(row))
    return {x for x in out if good(x)}


for r in SIX:
    assert len(insert_fours(r)) == ways[touches(r)], r
total2 = sum(by_t[t] * ways[t] for t in range(4))
assert 30 * 21 == 630 and 36 * 6 == 216 and 18 * 1 == 18
assert total2 == 630 + 216 + 18 == 864
# every good 8-row arises exactly once (remove the 4s)
assert set().union(*(insert_fours(r) for r in SIX)) == {r for r in ALL if good(r)}

# ---- Traps ----
assert running[3] == 840      # A: stop before +24
assert running[2] == 1080     # D: stop after adding back glued pairs
assert 2520 // 2 == 1260      # E: exactly half of all orders
assert 1008 not in running and 1260 not in running
assert 0.34 < 864 / 2520 < 0.35  # about a third, not a half

# small check: two pairs 1,1,2,2 -> 6 - 2*3 + 2 = 2 (1212, 2121)
assert sum(good(r) for r in rows((1, 1, 2, 2))) == 2 == 6 - 2 * 3 + 2

# ---- Variant: 1,1,2,2,3,3,4 ----
V = rows((1, 1, 2, 2, 3, 3, 4))
assert len(V) == 630 == F(7) // 8
v_terms = [comb(3, k) * (F(7 - k) // 2 ** (3 - k)) for k in range(4)]
assert v_terms == [630, 540, 180, 24]
assert F(6) // 4 == 180 and F(5) // 2 == 60 and F(4) == 24
VANS = sum(good(r) for r in V)
assert VANS == 630 - 540 + 180 - 24 == 246, VANS
# cross-check with solution 2 idea: drop the single 4 into a 1,1,2,2,3,3 row
assert 30 * 7 + 36 * 1 == 246

print("answer", ANSWER, "variant", VANS, "all checks pass")

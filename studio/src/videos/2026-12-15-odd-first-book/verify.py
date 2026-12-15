"""Checks for 2026-12-15-odd-first-book (amc_practice_amc10_counting_template:c2-061).

Eight books 1..8 go to Ana, Ben, Cy; every kid gets >= 1 book; each kid's lowest book is odd.
Answer 504 (choice C). Run: python3 verify.py
"""
from itertools import product
from math import prod

KIDS = 3


def piles(a, n, k=KIDS):
    return [[b for b in range(1, n + 1) if a[b - 1] == j] for j in range(k)]


def ways(n, k=KIDS, onto=True):
    out = []
    for a in product(range(k), repeat=n):
        ps = piles(a, n, k)
        if onto and any(not p for p in ps):
            continue
        if all(min(p) % 2 == 1 for p in ps if p):
            out.append(a)
    return out


def in_order(n, starters, book2_choices=None):
    """Hand books out in order; starters open a new pile, others join an open pile."""
    total, open_piles = 1, 0
    for b in range(1, n + 1):
        if b in starters:
            open_piles += 1
        else:
            c = open_piles
            if b == 2 and book2_choices is not None:
                c = book2_choices
            total *= c
    return total


# --- main answer: brute force -------------------------------------------------
good = ways(8)
assert len(good) == 504
choices = [84, 252, 504, 759, 1008]
assert choices.index(len(good)) == 2  # choice C, matches correct_index

# surprise hook: book 2 always goes to book 1's kid
assert all(a[1] == a[0] for a in good)

# every kid's lowest book is one of 1, 3, 5, 7; book 1 is always a lowest book
starter_sets = {}
for a in good:
    s = tuple(sorted(min(p) for p in piles(a, 8)))
    starter_sets[s] = starter_sets.get(s, 0) + 1
assert set(starter_sets) == {(1, 3, 5), (1, 3, 7), (1, 5, 7)}

# --- Solution 1: in order, three cases (no names), then x 3! -----------------
case = {s: in_order(8, set(s)) for s in starter_sets}
assert case[(1, 3, 5)] == 1 * 2 * 3 * 3 * 3 == 54
assert case[(1, 3, 7)] == 1 * 2 * 2 * 2 * 3 == 24
assert case[(1, 5, 7)] == 1 * 1 * 1 * 2 * 3 == 6
for s in case:  # unnamed piles x 6 namings = brute-force count of that case
    assert case[s] * 6 == starter_sets[s]
assert sum(case.values()) == 84 and 84 * 3 * 2 * 1 == 504

# --- Solution 2: odd books first, then even books ----------------------------
# every kid holds an odd book; 4 odd books on 3 kids -> exactly one kid holds two
for a in good:
    odd_counts = sorted(sum(1 for b in p if b % 2) for p in piles(a, 8))
    assert odd_counts == [1, 1, 2]
pair_rows = {}
odds = [1, 3, 5, 7]
for i in range(4):
    for j in range(i + 1, 4):
        pair = (odds[i], odds[j])
        groups = [list(pair)] + [[o] for o in odds if o not in pair]
        mins = [min(g) for g in groups]
        evens = [sum(1 for m in mins if m < e) for e in (2, 4, 6, 8)]
        assert evens[0] == 1 and evens[3] == 3  # book 2 -> book 1's kid; book 8 -> anyone
        pair_rows[pair] = prod(evens)
assert pair_rows == {(1, 3): 6, (1, 5): 12, (1, 7): 18, (3, 5): 12, (3, 7): 18, (5, 7): 18}
assert sum(pair_rows.values()) == 84
# example in the narration: pair (1,3): book 4 -> 1 kid, book 6 -> 2 kids, book 8 -> 3 kids
assert [sum(1 for m in (1, 5, 7) if m < e) for e in (4, 6, 8)] == [1, 2, 3]

# --- traps ---------------------------------------------------------------------
# A: 84 = piles without names
assert sum(case.values()) == 84
# B: 252 = 84 x 3 (only naming book 1's owner); also = ways that leave exactly one kid out
assert 84 * 3 == 252
loose = ways(8, onto=False)
assert len(loose) == 759  # D: kids may get no book
by_empty = {}
for a in loose:
    e = KIDS - len(set(a))
    by_empty[e] = by_empty.get(e, 0) + 1
assert by_empty == {0: 504, 1: 252, 2: 3} and 504 + 252 + 3 == 759
# E: 1008 = book 2 given two choices (book 1's pile or the second pile): every case doubles
doubled = {s: in_order(8, set(s), book2_choices=2) for s in case}
assert all(doubled[s] == 2 * case[s] for s in case)
assert sum(doubled.values()) * 6 == 1008 == 2 * 504

# --- variant: 7 books, same rules ---------------------------------------------
v = ways(7)
assert len(v) == 168
vcase = {s: in_order(7, set(s)) for s in [(1, 3, 5), (1, 3, 7), (1, 5, 7)]}
assert vcase == {(1, 3, 5): 18, (1, 3, 7): 8, (1, 5, 7): 2}
assert vcase[(1, 3, 5)] == 1 * 2 * 3 * 3
assert vcase[(1, 3, 7)] == 1 * 2 * 2 * 2
assert vcase[(1, 5, 7)] == 1 * 1 * 1 * 2
assert sum(vcase.values()) == 28 and 28 * 6 == 168

print("all checks pass: 504 (C); variant 168")

#!/usr/bin/env python3
"""Verify 2026-12-28-dodge-one-color-triangles (amc_practice_amc10_counting_template:c5-102): answer 12, variant 4."""
import json
from itertools import combinations, permutations, product
from math import comb, factorial
from pathlib import Path

A, B, C, D, E = range(5)
RED, BLUE = 0, 1


def edges(n):
    return list(combinations(range(n), 2))


def one_color_free(n):
    """Every red/blue coloring of the segments on n points without a one-color triangle."""
    es = edges(n)
    idx = {e: i for i, e in enumerate(es)}
    tris = [(idx[a, b], idx[a, c], idx[b, c]) for a, b, c in combinations(range(n), 3)]
    return [dict(zip(es, bits)) for bits in product((RED, BLUE), repeat=len(es))
            if not any(bits[i] == bits[j] == bits[k] for i, j, k in tris)]


def loop(order):
    n = len(order)
    return frozenset(tuple(sorted((order[i], order[(i + 1) % n]))) for i in range(n))


def red(col):
    return frozenset(e for e, c in col.items() if c == RED)


# Answer, bank, hook
good = one_color_free(5)
assert len(edges(5)) == 10 and len(good) == 12
assert one_color_free(6) == []                       # hook: six points never escape
values = [12, 24, 60, 120, 1024]
bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json').read_text())
q = next(q for q in (bank if isinstance(bank, list) else bank['questions']) if q['id'] == 'c5-102')
assert q['choices'] == [f'\\({v}\\)' for v in values]
assert values[q['correct_index']] == len(good) and q['correct_index'] == 0   # choice A

# Solution 1: three red at A is impossible, however the other seven segments are colored
others = [e for e in edges(5) if e not in ((A, B), (A, C), (A, D))]
for bits in product((RED, BLUE), repeat=7):
    col = {(A, B): RED, (A, C): RED, (A, D): RED, **dict(zip(others, bits))}
    assert any(col[x, y] == RED for x, y in ((B, C), (B, D), (C, D))) or col[B, C] == col[B, D] == col[C, D] == BLUE
    assert col not in good
for col in good:
    for v in range(5):
        assert sorted(c for e, c in col.items() if v in e) == [RED, RED, BLUE, BLUE]
# red loop of four: every point the fifth can reach already has two red segments
four = loop([A, B, C, D])
assert all(sum(v in e for e in four) == 2 for v in (A, B, C, D))
# good colorings <-> loops of five, blue is a loop of five as well
orders = list(permutations(range(5)))
loops = {loop(o) for o in orders}
assert {red(c) for c in good} == loops
assert all(frozenset(edges(5)) - l in loops for l in loops)
assert frozenset(edges(5)) - loop([A, B, C, D, E]) == loop([A, C, E, B, D])   # pentagon -> star
assert len(orders) == 5 * 4 * 3 * 2 * 1 == 120
assert all(sum(loop(o) == l for o in orders) == 5 * 2 for l in loops)
assert 120 // 5 // 2 == 12

# Solution 2
assert comb(4, 2) == 6 and 6 * 2 == 12
for x, y in combinations((B, C, D, E), 2):
    assert sum((A, x) in l and (A, y) in l for l in loops) == 2
assert {l for l in loops if (A, B) in l and (A, C) in l} == {loop([A, B, D, E, C]), loop([A, B, E, D, C])}

# Traps
seen_directed = {min(o[i:] + o[:i] for i in range(5)) for o in orders}
assert len(seen_directed) == 24 == 120 // 5          # B: each direction counted
seen_flip = {min(o, o[::-1]) for o in orders}
assert len(seen_flip) == 60 == 120 // 2              # C: starts not removed
assert len(orders) == 120 == factorial(5)            # D
assert 2 ** 10 == 1024                               # E
for col in good:                                     # swap: a different good coloring
    swapped = {e: 1 - c for e, c in col.items()}
    assert swapped in good and swapped != col
# brief, "asked": triangle A C D uses both colors in the pentagon/star coloring
pent = loop([A, B, C, D, E])
assert (C, D) in pent and (A, C) not in pent and (A, D) not in pent

# Variant: A B red and A C blue
var = {red(c) for c in good if c[A, B] == RED and c[A, C] == BLUE}
assert len(var) == 4 == 2 * 2
assert {l for l in var if (A, D) in l} == {loop([A, B, C, E, D]), loop([A, B, E, C, D])}
assert {l for l in var if (A, E) in l} == {loop([A, B, C, D, E]), loop([A, B, D, C, E])}
assert 4 not in (len(good), 6)                       # not this answer, not the parent's variant answer

# Script limits
scenes = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())['scenes']
assert sum(len(s['lines']) for s in scenes) <= 58
print('answer 12 (A), variant 4: all checks pass')

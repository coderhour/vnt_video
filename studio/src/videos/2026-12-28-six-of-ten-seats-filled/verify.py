"""Checks for 2026-12-28-six-of-ten-seats-filled (amc_practice_amc10_mixed_template:c4-132).

10 chairs in a row, fill 6 so every empty chair is next to a filled chair. Answer 120 (choice C, index 2).
Variant: 8 chairs, fill 5: answer 40.
"""
import json
from collections import Counter
from itertools import combinations, product
from math import comb
from pathlib import Path


def blocks(n, filled):
    edges = [0, *filled, n + 1]
    return tuple(b - a - 1 for a, b in zip(edges, edges[1:]))


def good(n, filled):
    s = set(filled)
    return all(i in s or i - 1 in s or i + 1 in s for i in range(1, n + 1))


def seatings(n, k):
    return list(combinations(range(1, n + 1), k))


rows = seatings(10, 6)
ok = [r for r in rows if good(10, r)]
CHOICES = [35, 45, 120, 161, 210]
assert len(ok) == 120 and CHOICES.index(120) == 2

# blocks: 7 of them, ends hold at most 1, inside at most 2, and that is exactly the rule
for r in rows:
    b = blocks(10, r)
    assert len(b) == 7 and sum(b) == 4
    assert good(10, r) == (b[0] <= 1 and b[-1] <= 1 and max(b[1:-1]) <= 2)
assert len({blocks(10, r) for r in rows}) == len(rows)  # sizes set the row

# Solution 1: (empty ends, sorted nonzero inside sizes)
kinds = Counter((b[0] + b[-1], tuple(sorted((x for x in b[1:-1] if x), reverse=True))) for b in (blocks(10, r) for r in ok))
assert kinds == {(0, (2, 2)): 10, (0, (2, 1, 1)): 30, (0, (1, 1, 1, 1)): 5,
                 (1, (1, 1, 1)): 2 * 10, (1, (2, 1)): 2 * 20,
                 (2, (2,)): 5, (2, (1, 1)): 10}, kinds
assert comb(5, 2) == 10 and 5 * comb(4, 2) == 5 * 6 == 30 and comb(5, 4) == 5 and 10 + 30 + 5 == 45
assert comb(5, 3) == 10 and 5 * 4 == 20 and (10 + 20) * 2 == 60
assert 5 + 10 == 15 and 45 + 60 + 15 == 120

# Solution 2: all minus bad
assert len(rows) == comb(10, 4) == comb(10, 6) == 210
left = {r for r in rows if 1 not in r and 2 not in r}
right = {r for r in rows if 9 not in r and 10 not in r}
inside = {r for r in rows if max(blocks(10, r)[1:-1]) >= 3}
assert len(left) == len(right) == comb(8, 2) == 28 and len(left & right) == 1 and len(left | right) == 55
assert len(inside) == 5 * 7 == 35 and not inside & (left | right)
assert left | right | inside == set(rows) - set(ok)
assert 55 + 35 == 90 and 210 - 90 == 120 and 120 > 90  # hook: more ways follow the rule

# traps
empties = lambda r: [i for i in range(1, 11) if i not in r]
assert sum(all(b - a > 1 for a, b in zip(empties(r), empties(r)[1:])) for r in rows) == 35  # A
assert sum(1 in r and 10 in r for r in ok) == 45  # B
assert sum(max(blocks(10, r)) <= 2 for r in rows) == 161  # D: ends may hold 2 too
assert len(rows) == 210  # E

# variant: 8 chairs, fill 5
v = seatings(8, 5)
vl = {r for r in v if 1 not in r and 2 not in r}
vr = {r for r in v if 7 not in r and 8 not in r}
vi = {r for r in v if max(blocks(8, r)[1:-1]) >= 3}
assert len(v) == comb(8, 3) == 56 and len(vl) == len(vr) == 6 and not vl & vr
assert len(blocks(8, v[0])) == 6 and len(vi) == 4 and not vi & (vl | vr)
assert sum(good(8, r) for r in v) == 56 - 12 - 4 == 40

# rows drawn in brief.md
assert good(10, (2, 5, 6, 7, 9, 10)) and blocks(10, (2, 5, 6, 7, 9, 10)) == (1, 2, 0, 0, 1, 0, 0)
assert not good(10, (3, 4, 6, 7, 8, 10)) and blocks(10, (3, 4, 6, 7, 8, 10)) == (2, 0, 1, 0, 0, 1, 0)
assert left & right == {(3, 4, 5, 6, 7, 8)}
assert (3, 4, 6, 7, 9, 10) in left and (1, 5, 6, 7, 9, 10) in inside
assert (3, 4, 5, 7, 8, ) in vl and (1, 2, 6, 7, 8) in vi

n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
assert sum(len(s['lines']) for s in n['scenes']) <= 58 and len(n['title']) <= 60
print('all checks pass: 120 (C), variant 40')

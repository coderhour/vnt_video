"""Verify amc_practice_amc10_mock_test_template:c4-062 (six children point at random, P(no two point at each other))."""
import json
from fractions import Fraction as F
from itertools import combinations, product
from math import comb
from pathlib import Path


def by_matches(options):
    """options[i] = the children i may point at -> {number of mutual pairs: outcomes}."""
    out = {}
    for g in product(*options):
        k = sum(g[g[i]] == i for i in range(len(g))) // 2
        out[k] = out.get(k, 0) + 1
    return out


def disjoint(pairs, k):
    return [c for c in combinations(pairs, k) if len({x for p in c for x in p}) == 2 * k]


# ---- Main question: brute force over all 5^6 outcomes ----
n = by_matches([[j for j in range(6) if j != i] for i in range(6)])
assert sum(n.values()) == 5 ** 6 == 15625
assert n == {0: 7360, 1: 7170, 2: 1080, 3: 15}, n
ans = F(n[0], 15625)
choices = [F(2, 5), F(1472, 3125), F(59, 125), F(1, 2), F(3, 5)]
assert choices.index(ans) == 1

# The bank still says the same thing (skipped on a machine without the vnt repo)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c4-062':
                return x
            x = list(x.values())
        return next((r for y in x if (r := find(y))), None) if isinstance(x, list) else None
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 1 and '1472' in q['choices'][1]

# Solution 1: add singles, take away doubles, add back triples, flip
pairs = list(combinations(range(6), 2))
assert len(pairs) == 6 * 5 // 2 == 15
assert F(1, 5) ** 2 == F(1, 25)
assert len(disjoint(pairs, 2)) == 15 * comb(4, 2) // 2 == 90 // 2 == 45
assert len(disjoint(pairs, 3)) == 5 * 3 == 15      # Ava's partner, then the next free child's
assert disjoint(pairs, 4) == []                    # four matches need eight children
assert F(1, 25) ** 2 == F(1, 625) and F(1, 25) ** 3 == F(1, 15625)
assert comb(3, 1) == comb(3, 2) == 3               # a triple match: added 3 times, taken away 3 times
assert (F(15, 25), F(45, 625), F(15, 15625)) == (F(1875, 3125), F(225, 3125), F(3, 3125))
assert 1875 - 225 + 3 == 1653 and 3125 - 1653 == 1472
assert 1 - F(1653, 3125) == ans

# Solution 2: outcomes by number of matches
assert 45 * (5 * 5 - 1) == 45 * 24 == 1080 == n[2]
four = 5 ** 4 - 6 * 25 + 3
assert 5 ** 4 == 625 and 6 * 25 == 150 and four == 478
# brute: Ava(0)-Ben(1) match, no other match among the other four
assert four == sum(not any(g[i - 2] == j and g[j - 2] == i for i, j in combinations(range(2, 6), 2))
                   for g in product(*[[j for j in range(6) if j != i] for i in range(2, 6)]))
assert 15 * 478 == 7170 == n[1]
assert 15 + 1080 + 7170 == 8265 and 15625 - 8265 == 7360
assert (7360 // 5, 15625 // 5) == (1472, 3125)

# Traps
assert F(15, 25) == choices[4]                               # E: first add-up, no fixing, no flip
assert 1 - F(3, 5) == choices[0]                             # A: flips, no fixing
assert 1 - F(15, 25) + F(45, 625) == choices[2] == F(1475, 3125)   # C: no triples
assert 1475 - 1472 == 3
assert ans < choices[3]                                      # D: fifty-fifty guess, not equally likely

# ---- Variant: each child points at one of the two neighbours in the circle ----
v = by_matches([[(i - 1) % 6, (i + 1) % 6] for i in range(6)])
assert sum(v.values()) == 2 ** 6 == 64 and F(v[0], 64) == F(1, 32) and v[0] == 2
near = [(i, (i + 1) % 6) for i in range(6)]
assert comb(6, 2) == 15 and len(disjoint(near, 2)) == 15 - 6 == 9
assert len(disjoint(near, 3)) == 2
assert 6 * F(1, 4) == F(6, 4) == F(96, 64) and 9 * F(1, 16) == F(9, 16) == F(36, 64) and F(1, 4) ** 3 == F(1, 64)
assert F(6, 4) - F(9, 16) + F(2, 64) == F(62, 64) and 64 - 62 == 2
print('all checks pass: B = 1472/3125 (7360 of 15625); variant 1/32 (2 of 64)')

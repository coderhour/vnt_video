"""Checks for 2026-12-28-five-cards-two-records (amc_practice_amc10_counting_template:c1-799)."""
import json
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import prod
from pathlib import Path


def stars(order):
    """1-based spots that hold a record."""
    return [i + 1 for i, h in enumerate(order) if h == max(order[:i + 1])]


def dist(n):
    cnt = [0] * (n + 1)
    for p in permutations(range(1, n + 1)):
        cnt[len(stars(p))] += 1
    return cnt


ALL = list(permutations(range(1, 6)))
assert len(ALL) == 120 == 5 * 4 * 3 * 2 * 1

# --- answer
assert dist(5) == [0, 24, 50, 35, 10, 1]
ans = F(50, 120)
choices = [F(1, 5), F(1, 3), F(5, 12), F(11, 24), F(1, 2)]
assert ans == F(5, 12) and choices.index(ans) == 2 and 50 // 10 == 5 and 120 // 10 == 12

# --- Solution 1: where the 5 lands
two = [p for p in ALL if len(stars(p)) == 2]
for p in ALL:
    k = p.index(5) + 1
    assert k in stars(p) and max(stars(p)) == k          # 5 is a record, none after it
    if k > 1:                                            # the test: biggest card before the 5 comes first
        assert (len(stars(p)) == 2) == (p[0] == max(p[:k - 1]))
assert [sum(p[k] == 5 for p in ALL) for k in range(5)] == [24] * 5
by_spot = [sum(p[k] == 5 for p in two) for k in range(5)]
assert by_spot == [0, 24, 12, 8, 6] and sum(by_spot) == 50
assert [F(x, 24) for x in by_spot[1:]] == [1, F(1, 2), F(1, 3), F(1, 4)]
assert stars((3, 1, 2, 5, 4)) == [1, 4]
assert stars((1, 3, 2, 5, 4)) == [1, 2, 4]

# --- Solution 2: rank on arrival
ranks = lambda p: tuple(sorted(p[:m + 1]).index(p[m]) for m in range(5))
assert {ranks(p) for p in ALL} == set(product(*[range(m) for m in range(1, 6)]))   # one-to-one, onto
assert all(stars(p) == [m + 1 for m in range(5) if ranks(p)[m] == m] for p in ALL)
miss = [1, 2, 3, 4]                                      # spots 2..5
one = [prod(x for x in miss if x != a) for a in miss]
assert one == [24, 12, 8, 6] and sum(one) == 50
for a, v in zip(miss, one):
    assert sum(stars(p) == [1, a + 1] for p in ALL) == v
assert 1 * 3 * 4 == 12
assert ranks((2, 3, 1, 4, 5))[:3] == (0, 1, 0)           # three-card demo order

# --- traps
assert F(sum(p[0] == 5 for p in ALL), 120) == choices[0]                     # A: 5 comes first
assert all(len(stars(p)) == 1 for p in ALL if p[0] == 5) and dist(5)[1] == 24
assert F(sum(3 in stars(p) for p in ALL), 120) == choices[1]                 # B: third card is a record
two4 = [p for p in permutations(range(1, 5)) if len(stars(p)) == 2]          # D: four cards
assert [sum(p[k] == 4 for p in two4) for k in range(4)] == [0, 6, 3, 2] and F(len(two4), 24) == choices[3]
assert F(sum(2 in stars(p) for p in ALL), 120) == choices[4]                 # E: second card is a record

# --- variant: exactly three records
left = [prod(c) for c in combinations(miss, 2)]
assert sorted(left, reverse=True) == [12, 8, 6, 4, 3, 2] and sum(left) == 35 == dist(5)[3]
for a, b in combinations(miss, 2):
    assert sum(stars(p) == [1, a + 1, b + 1] for p in ALL) == 24 // (a * b)
var = F(35, 120)
assert var == F(7, 24) and var not in choices and var != F(137, 360)         # 137/360 = parent's variant

# --- other orders drawn on screen
assert stars((2, 1, 4, 5, 3)) == [1, 3, 4]
assert stars((3, 1, 4, 2, 5))[:2] == [1, 3]              # thumb

# --- script format
d = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 58
assert not [l for l in lines if len(l) > 95], [l for l in lines if len(l) > 95]
text = ' '.join(lines).lower()
assert not [w for w in ('people', 'person', 'taller', 'shortest', 'seven people', 'obviously', 'clearly', 'simply') if w in text]
print(f'all checks pass: answer 5/12 (choice C); variant 7/24; {len(lines)} lines')

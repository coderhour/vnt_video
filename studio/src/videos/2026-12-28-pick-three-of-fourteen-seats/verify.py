"""Checks for 2026-12-28-pick-three-of-fourteen-seats (amc_practice_amc10_counting_template:c1-244).

Choose 3 of 14 people evenly spaced at a round table: no two next to each other, no two directly across.
Bank answer: index 1 = 154.
"""
import json
from itertools import combinations
from math import comb
from pathlib import Path


def nb(a, b, n): return (a - b) % n in (1, n - 1)
def opp(a, b, n): return (a - b) % n == n // 2
def rule1(s, n): return not any(nb(a, b, n) for a, b in combinations(s, 2))
def rule2(s, n): return not any(opp(a, b, n) for a, b in combinations(s, 2))


N = 14
ALL = list(combinations(range(N), 3))
R1 = [s for s in ALL if rule1(s, N)]
ans = sum(rule2(s, N) for s in R1)
choices = [140, 154, 182, 210, 364]
assert ans == 154 and choices.index(ans) == 1

# --- Solution 1: gaps, then remove the across pairs
assert N - 3 == 11 and comb(10, 2) == 45 == 10 * 9 // 2
assert 14 * 45 == 630 and 630 // 3 == 210 == len(R1)
third = [k for k in range(N) if k not in (0, 7) and rule1((0, k), N) and rule1((7, k), N)]
assert third == [2, 3, 4, 5, 9, 10, 11, 12]            # four on the right, four on the left
bad = [s for s in R1 if not rule2(s, N)]
assert len(bad) == 7 * 8 == 56
assert all(sum(opp(a, b, N) for a, b in combinations(s, 2)) == 1 for s in bad)  # nothing removed twice
assert 210 - 56 == 154

# --- Solution 2: seven spokes (k and k+7), 3 spokes, each run has 2 choices of ends
for d in range(7):
    e = (d + 1) % 7
    for x in (d, d + 7):
        assert sum(nb(x, y, N) for y in (e, e + 7)) == 1
picks, ways = {}, {}
for sp in combinations(range(7), 3):
    runs = sum((d - 1) % 7 not in sp for d in sp)
    ends = sum(rule1((a, b, c), N) for a in (sp[0], sp[0] + 7) for b in (sp[1], sp[1] + 7) for c in (sp[2], sp[2] + 7))
    assert ends == 2 ** runs
    picks[runs] = picks.get(runs, 0) + 1
    ways[runs] = ways.get(runs, 0) + ends
assert picks == {3: 7, 2: 7 * 3, 1: 7}
assert ways == {3: 56, 2: 84, 1: 14} and 56 + 84 + 14 == 154
assert 7 + 21 + 7 == 35 == comb(7, 3)

# --- Figure examples used in brief.md
assert rule1((0, 3, 9), N) and rule2((0, 3, 9), N)     # the valid example; gaps 2, 5, 4
assert [3 - 0 - 1, 9 - 3 - 1, 14 - 9 - 1] == [2, 5, 4] and 2 + 5 + 4 == 11
assert nb(11, 12, N) and opp(5, 12, N)
assert rule1((0, 8, 2), N) and rule2((0, 8, 2), N) and rule1((7, 1, 9), N) and rule2((7, 1, 9), N)  # zigzag, flipped

# --- Wrong choices ("what you'd get if...")
one_side = [k for k in range(N) if k not in (0, 7) and not nb(0, k, N)]
assert len(one_side) == 10 and 210 - 7 * 10 == 210 - 70 == 140   # A: only one person's neighbors blocked
assert 7 * 4 == 28 and 210 - 28 == 182                           # C: third person on one side only
assert len(R1) == 210                                            # D: across rule forgotten
assert comb(14, 3) == 364 == len(ALL)                            # E: no rules at all

# --- Variant: 3 of 10 people
V1 = [s for s in combinations(range(10), 3) if rule1(s, 10)]
assert 10 - 3 == 7 and comb(6, 2) == 15 and 10 * 15 // 3 == 50 == len(V1)
assert [k for k in range(10) if k not in (0, 5) and rule1((0, k), 10) and rule1((5, k), 10)] == [2, 3, 7, 8]
assert 5 * 4 == 20 == sum(not rule2(s, 10) for s in V1)
assert sum(rule2(s, 10) for s in V1) == 50 - 20 == 30

# --- Script format
j = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in j['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), [l for l in lines if len(l) > 95])
print(f'all checks pass: answer 154, variant 30, {len(lines)} lines')

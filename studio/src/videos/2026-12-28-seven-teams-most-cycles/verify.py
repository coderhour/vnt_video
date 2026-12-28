"""verify.py for 2026-12-28-seven-teams-most-cycles (amc_practice_amc10_counting_template:c1-714).
Brute force over all 2^21 leagues of 7 teams and all 2^15 leagues of 6 teams (variant); cycles counted group by group.
"""
import json
from itertools import combinations, product
from math import comb
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
CHOICES = [7, 12, 14, 21, 35]
CORRECT_INDEX = 2


def all_leagues(n):
    """(wins per team, cycle count) for every league; bit k = 1 means the first team of pair k won."""
    pairs = list(combinations(range(n), 2))
    x = np.arange(1 << len(pairs), dtype=np.uint32)
    bit = {p: ((x >> k) & 1).astype(np.int8) for k, p in enumerate(pairs)}
    wins = np.zeros((n, len(x)), dtype=np.int8)
    for (a, b), t in bit.items():
        wins[a] += t
        wins[b] += 1 - t
    cyc = np.zeros(len(x), dtype=np.int16)
    for a, b, c in combinations(range(n), 3):
        ab, bc, ac = bit[a, b], bit[b, c], bit[a, c]
        cyc += (ab == bc) & (ac != ab)      # a>b>c>a, or all three reversed
    return wins, cyc


def cheapest_boss_groups(n):
    """Smallest sum of C(w,2) when the wins sum to the number of games."""
    return min(sum(comb(w, 2) for w in s) for s in product(range(n), repeat=n) if sum(s) == comb(n, 2))


# --- main question
wins, cyc = all_leagues(7)
assert cyc.max() == 14 == CHOICES[CORRECT_INDEX]
boss = sum(w.astype(np.int16) * (w - 1) // 2 for w in wins)
assert (cyc == 35 - boss).all()                                  # each non-cycle has exactly one boss
assert ((cyc == 14) == (wins == 3).all(axis=0)).all()            # 14 exactly when every team wins 3

# --- solution 1, as spoken
assert 7 * 6 * 5 == 210 and 210 // 6 == 35 == comb(7, 3)
for w in product(range(3), repeat=3):                            # 3 wins in a group: all 1s, or exactly one boss
    if sum(w) == 3 and max(w) == 2:
        assert w.count(2) == 1
assert 7 * 6 // 2 == 21 == comb(7, 2)                            # games = wins
assert [comb(k, 2) - comb(k - 1, 2) for k in (1, 2, 3, 4)] == [0, 1, 2, 3]   # price of the k-th win
assert 7 * 3 == 21 and 0 + 1 + 2 == 3 and 7 * (0 + 1 + 2) == 21
assert cheapest_boss_groups(7) == 21 and 35 - 21 == 14

# --- solution 2: team i beats the next three clockwise (0-indexed)
beats = lambda i, j: (j - i) % 7 in (1, 2, 3)
assert all(sum(beats(i, j) for j in range(7)) == 3 for i in range(7))
shapes = {}
for a, b, c in combinations(range(7), 3):
    g = tuple(sorted((b - a, c - b, 7 - c + a)))
    is_cycle = (beats(a, b) and beats(b, c) and beats(c, a)) or (beats(b, a) and beats(c, b) and beats(a, c))
    assert is_cycle == (max(g) <= 3)
    if is_cycle:
        shapes[g] = shapes.get(g, 0) + 1
assert shapes == {(1, 3, 3): 7, (2, 2, 3): 7} and 7 + 7 == 14
assert {tuple(sorted(t)) for t in product((1, 2, 3), repeat=3) if sum(t) == 7} == set(shapes)
assert {sum(t) for t in product((1, 2, 3), repeat=3) if sum(t) % 7 == 0} == {7} and 3 * 3 == 9
assert beats(0, 2) and beats(2, 4) and beats(4, 0)               # drawn: 1 > 3 > 5 > 1 (jumps 2, 2, 3)
assert beats(0, 1) and beats(1, 4) and beats(4, 0)               # drawn: 1 > 2 > 5 > 1 (jumps 1, 3, 3)
assert [j + 1 for j in range(7) if beats(0, j)] == [2, 3, 4]

# --- traps, as spoken
assert comb(7, 3) == 35                                          # 35: every group
assert 7 * 3 == 21                                               # 21: the non-cycles
assert shapes[2, 2, 3] == shapes[1, 3, 3] == 7                   # 7: only one shape
scores = [4, 4, 3, 3, 3, 2, 2]                                   # 12: a real league, not the best one
assert [comb(s, 2) for s in scores] == [6, 6, 3, 3, 3, 1, 1] and sum(scores) == 21
assert sum(comb(s, 2) for s in scores) == 23 and 35 - 23 == 12
hit = (wins == np.array(scores)[:, None]).all(axis=0)
assert hit.any() and set(cyc[hit].tolist()) == {12}

# --- variant: 6 teams, wins can't be equal
w6, c6 = all_leagues(6)
assert 6 * 5 * 4 // 6 == 20 == comb(6, 3) and 6 * 5 // 2 == 15 and 15 % 6 != 0
assert 15 - 6 - 6 == 3 and 6 * 0 + 6 * 1 + 3 * 2 == 12 == cheapest_boss_groups(6)
assert 20 - 12 == 8 == c6.max()
assert (np.sort(w6[:, c6 == 8], axis=0) == np.array([2, 2, 2, 3, 3, 3])[:, None]).all()
# drawn league: each beats the next two clockwise; 1 beats 4, 2 beats 5, 3 beats 6
b6 = lambda i, j: (j - i) % 6 in (1, 2) or (j - i == 3)
assert all(b6(i, j) != b6(j, i) for i, j in combinations(range(6), 2))
assert [sum(b6(i, j) for j in range(6) if j != i) for i in range(6)] == [3, 3, 3, 2, 2, 2]
assert sum((b6(a, b) == b6(b, c)) and (b6(a, c) != b6(a, b)) for a, b, c in combinations(range(6), 3)) == 8
assert 8 not in CHOICES and 8 != 30                              # not this answer, not the parent's variant

# --- script format
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 110
assert not any('loop' in l.lower() for l in lines)               # this question says "cycle"
print(f'ALL OK: answer 14 (index 2), variant 8, {len(lines)} lines')

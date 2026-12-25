"""Checks every number in narration.json / brief.md by brute force."""
import json
from itertools import combinations
from math import comb, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent


def v2(n):
    c = 0
    while n % 2 == 0:
        n //= 2
        c += 1
    return c


def trios(n):
    return list(combinations(range(1, n + 1), 3))


# --- main question ---
T = trios(20)
hits = [t for t in T if prod(t) % 8 == 0]
miss = [t for t in T if prod(t) % 8]
assert (len(T), len(hits), len(miss)) == (1140, 560, 580)
assert all((prod(t) % 8 == 0) == (sum(map(v2, t)) >= 3) for t in T)
G = {k: [n for n in range(1, 21) if v2(n) == k] for k in range(5)}
assert G[1] == [2, 6, 10, 14, 18] and G[2] == [4, 12, 20] and G[3] == [8] and G[4] == [16] and len(G[0]) == 10

# solution 1: the misses, by token pattern
kinds = {}
for t in miss:
    k = tuple(sorted(map(v2, t)))
    kinds[k] = kinds.get(k, 0) + 1
assert kinds == {(0, 0, 0): 120, (0, 0, 1): 225, (0, 1, 1): 100, (0, 0, 2): 135}
assert (10 * 9 * 8 // 6, 5 * 45, 10 * 10, 3 * 45) == (120, 225, 100, 135)
assert comb(10, 2) == 45 and comb(5, 2) == 10 and 1140 - 580 == 560


# solution 2: the hits, by number of evens
def by_evens(ts):
    c = [0] * 4
    for t in ts:
        c[sum(n % 2 == 0 for n in t)] += 1
    return c


assert by_evens(hits) == [0, 90, 350, 120]
bad_pairs = [p for p in combinations(range(2, 21, 2), 2) if sum(map(v2, p)) < 3]
assert len(bad_pairs) == 10 and all(v2(a) == v2(b) == 1 for a, b in bad_pairs)
assert (45 - 10) * 10 == 350 and 2 * 45 == 90

# examples and wrong choices
assert 3 * 6 * 20 == 360 == 45 * 8 and 2 * 5 * 7 == 70 and 70 % 8 and 4 * 5 * 7 == 140 and 140 % 8
assert 1140 - (120 + 225 + 100) == 695 and 1140 - 120 == 1020

# --- variant: 1 to 12 ---
V = [t for t in trios(12) if prod(t) % 8 == 0]
assert len(V) == 107 and by_evens(V) == [0, 15, 72, 20]
assert [n for n in range(1, 13) if v2(n) == 1] == [2, 6, 10] and [n for n in range(1, 13) if v2(n) >= 3] == [8]
assert (comb(6, 2) - 3) * 6 == 72 and comb(12, 3) - (20 + 45 + 18 + 30) == 107

# --- script shape ---
sc = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for s in sc for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 100, max(lines, key=len)
assert not any(ch.isdigit() for l in lines for ch in l)
print('all checks pass: 560, variant 107,', len(lines), 'lines')

"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations, permutations, product
from math import comb, dist, cos, sin, radians
from pathlib import Path

HERE = Path(__file__).resolve().parent


def good(n):
    """All f on 0..n-1 with f(f(f(x))) = x, by brute force over all n^n functions."""
    return [f for f in product(range(n), repeat=n) if all(f[f[f[x]]] == x for x in range(n))]


G = {n: good(n) for n in range(1, 7)}
six = G[6]
assert 6**6 == 46656 and len(six) == 81

# Solution 1: only loops of 1 or 3, sorted by number of loops
by_loops = {0: 0, 1: 0, 2: 0}
for f in six:
    assert all(f[x] == x or len({x, f[x], f[f[x]]}) == 3 for x in range(6))
    movers = sum(f[x] != x for x in range(6))
    assert movers % 3 == 0
    by_loops[movers // 3] += 1
assert by_loops == {0: 1, 1: 40, 2: 40}
assert 6 * 5 * 4 == 120 and 120 // 6 == comb(6, 3) == 20
splits = {frozenset([frozenset(c), frozenset(range(6)) - frozenset(c)]) for c in combinations(range(6), 3)}
assert len(splits) == 10 == 5 * 4 // 2

# Solution 2: follow number one
T = {n: len(G[n]) for n in G}
assert T == {1: 1, 2: 1, 3: 3, 4: 9, 5: 21, 6: 81}
assert T[4] == T[3] + 3 * 2 * T[1] and T[5] == T[4] + 4 * 3 * T[2] and T[6] == T[5] + 5 * 4 * T[3]
assert sum(f[0] == 0 for f in six) == 21 and sum(f[0] != 0 for f in six) == 60

# Traps: A 41, B 72, C 80, E 121
assert by_loops[0] + by_loops[1] == 41
one_stays_two_loops = sum(f[0] == 0 and f[1] != 1 for f in six)
both_stay = sum(f[0] == 0 and f[1] == 1 for f in six)
assert (one_stays_two_loops, both_stay) == (12, 9) and 60 + 12 == 72
assert by_loops[1] + by_loops[2] == 80
assert 1 + 40 + 20 * 2 * 2 == 121

# Variant: seven numbers. f must be one-to-one (f f f = identity), so permutations are enough.
seven = [f for f in permutations(range(7)) if all(f[f[f[x]]] == x for x in range(7))]
assert len(seven) == 351 == 1 + 35 * 2 + 7 * 40 == 81 + 6 * 5 * 9
assert 7 * 6 * 5 // 6 == 35

# Figures (1-based): non-examples and examples used on screen
def jumps(f, x):
    return [x, f[x], f[f[x]], f[f[f[x]]]]
assert jumps({1: 2, 2: 1}, 1) == [1, 2, 1, 2]
assert jumps({1: 2, 2: 2}, 1) == [1, 2, 2, 2]
assert jumps({1: 2, 2: 3, 3: 1}, 1) == [1, 2, 3, 1]
assert jumps({5: 1, 1: 2, 2: 3, 3: 1}, 5) == [5, 1, 2, 3]
assert (1, 2, 0, 3, 4, 5) in six and (1, 2, 0, 4, 5, 3) in six

# Hexagon discs: brief coordinates are right, and no chord runs through a third disc (r = 46)
P = {1: (480, 170), 2: (714, 305), 3: (714, 575), 4: (480, 710), 5: (246, 575), 6: (246, 305)}
for k, p in P.items():
    a = radians(-90 + 60 * (k - 1))
    assert dist(p, (480 + 270 * cos(a), 440 + 270 * sin(a))) < 1
for a, b in combinations(P, 2):
    for c in set(P) - {a, b}:
        (x1, y1), (x2, y2), (x, y) = P[a], P[b], P[c]
        assert abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / dist(P[a], P[b]) > 100

# Bank and script
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-665":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert "81" in q["choices"][q["correct_index"]]
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines)
print("ok", len(lines), "lines")

"""Checks for 2026-12-24-roll-one-two-three (amc_practice_amc10_mock_test_template:c1-364).
Expected rolls of a fair die until 1, 2 and 3 have all appeared. Answer 11 (choice C)."""
import json
from fractions import Fraction as F
from itertools import combinations, permutations, product
from pathlib import Path

CHOICES = [9, 10, 11, 12, 18]


def exact(sides, need):
    """First-step equations on the set of numbers still needed (no stage formula used)."""
    E = {frozenset(): F(0)}
    for size in range(1, len(need) + 1):
        for left in map(frozenset, combinations(need, size)):
            # E = 1 + sum over faces of E(next)/sides; faces outside `left` stay in place.
            stay = sum(f not in left for f in range(1, sides + 1))
            E[left] = (sides + sum(E[left - {f}] for f in left)) / F(sides - stay)
    return E[frozenset(need)]


assert exact(6, (1, 2, 3)) == 11 == CHOICES[2]

# Independent brute force: enumerate all rolls up to n = 7, compare P(not done after n) with the
# inclusion-exclusion tail, then add the tail P(T > n) over all n.
def tail(n):
    return 3 * F(5, 6) ** n - 3 * F(4, 6) ** n + F(3, 6) ** n


for n in range(1, 8):
    bad = sum(not {1, 2, 3} <= set(r) for r in product(range(1, 7), repeat=n))
    assert F(bad, 6 ** n) == tail(n)
assert abs(sum(float(tail(n)) for n in range(1000)) - 11) < 1e-9

# Solution 1: W = 1 + miss * W, so W = 6 / (lucky faces).
for lucky, w in ((3, 2), (2, 3), (1, 6)):
    assert w == 1 + F(6 - lucky, 6) * w == F(6, lucky)
assert 2 + 3 + 6 == 11 and 6 * 2 > 11

# Solution 2: last = sum of singles - sum of pair minimums + minimum of all three, in every game.
game = [5, 3, 6, 1, 3, 4, 2]
first = {k: game.index(k) + 1 for k in (1, 2, 3)}
assert first == {3: 2, 1: 4, 2: 7} and len(game) == 7
assert sorted(min(first[a], first[b]) for a, b in combinations((1, 2, 3), 2)) == [2, 2, 4]
assert 2 + 4 + 7 == 13 and 2 + 2 + 4 == 8 and 13 - 8 == 5 and 5 + 2 == 7
for t in permutations(range(1, 13), 3):
    assert max(t) == sum(t) - sum(min(p) for p in combinations(t, 2)) + min(t)
assert 3 * 6 - 3 * 3 + 2 == 18 - 9 + 2 == 11

# Trap cards.
assert (3 + 6, 1 + 3 + 6, 11 + 1, 6 + 6 + 6) == (9, 10, 12, 18)

# Variant: twelve-sided die until 1, 2, 3, 4 have all appeared.
assert exact(12, (1, 2, 3, 4)) == 25 == F(12, 4) + F(12, 3) + F(12, 2) + F(12, 1) == 3 + 4 + 6 + 12

# Script contract.
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass;", len(lines), "lines")

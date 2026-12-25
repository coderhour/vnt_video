"""Checks for 2026-12-24-three-friends-five-toppings (amc_practice_amc10_counting_template:c5-122)."""
import json
from collections import Counter
from itertools import combinations, product
from math import comb
from pathlib import Path

CHOICES = [60, 90, 180, 360, 1000]
CORRECT_INDEX = 2
NAMES = ["cheese", "olives", "corn", "peppers", "mushrooms"]

PAIRS = list(combinations(range(5), 2))
ALL = list(product(PAIRS, repeat=3))
GOOD = [w for w in ALL if len(set().union(*w)) == 5]
assert len(PAIRS) == 5 * 4 // 2 == 10 and len(ALL) == 1000
assert len(GOOD) == CHOICES[CORRECT_INDEX] == 180

# solution 1: one topping twice, the rest once; each (topping, pair, third pair, order) gives one way
for w in GOOD:
    assert sorted(Counter(t for p in w for t in p).values()) == [1, 1, 1, 1, 2]
built = []
for d in range(5):
    for a, b in combinations(range(3), 2):
        c = 3 - a - b
        others = [t for t in range(5) if t != d]
        thirds = list(combinations(others, 2))
        assert len(thirds) == 6
        for th in thirds:
            x, y = [t for t in others if t not in th]
            for p, q in ((x, y), (y, x)):
                w = [None] * 3
                w[a], w[b], w[c] = tuple(sorted((d, p))), tuple(sorted((d, q))), th
                built.append(tuple(w))
assert len(built) == len(set(built)) == 5 * 3 * 6 * 2 == 15 * 12 == 180 and set(built) == set(GOOD)

# solution 2: cases by how much Lily's pair matches Max's
for m in PAIRS:
    lily, ways = Counter(), Counter()
    for l in PAIRS:
        k = len(set(m) & set(l))
        n = sum(len({*m, *l, *s}) == 5 for s in PAIRS)
        assert n == {0: 4, 1: 1, 2: 0}[k]
        lily[k] += 1
        ways[k] += n
    assert lily == {0: 3, 1: 6, 2: 1} and (ways[0], ways[1], ways[2]) == (12, 6, 0)
assert 10 * (12 + 6) == 180

# traps
assert [5 * 6 * 2, 5 * 3 * 6, 180, 5 * 6 * 6 * 2, 10**3] == CHOICES

# variant: 3 friends, 3 of 8 toppings each
T = [set(c) for c in combinations(range(8), 3)]
var = 0
for a in T:
    for b in T:
        u = a | b
        var += sum(len(u | c) == 8 for c in T)
assert comb(7, 3) == 7 * 6 * 5 // 6 == 35 and comb(4, 2) == 6
assert var == 8 * 3 * 35 * 6 == 24 * 210 == 5040

# example choices in brief.md (Max, Lily, Sam)
def covers(*ps):
    return len({t for p in ps for t in p.split()} & set(NAMES)) == 5
assert covers("corn peppers", "corn mushrooms", "cheese olives")
assert covers("corn mushrooms", "corn peppers", "cheese olives")
assert not covers("cheese corn", "corn olives", "cheese olives")            # intro
assert covers("cheese olives", "corn peppers", "mushrooms cheese")          # case 1
assert covers("cheese olives", "olives corn", "peppers mushrooms")          # case 2
# variant example: letters A-H
assert set("ABC") | set("ADE") | set("FGH") == set("ABCDEFGH")

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 100
print("ok", len(lines), "lines; longest", max(map(len, lines)))

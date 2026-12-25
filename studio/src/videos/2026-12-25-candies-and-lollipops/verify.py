"""Brute-force every number in the script. Run from anywhere: python3 verify.py"""
import json
from itertools import product
from math import dist
from pathlib import Path


def splits(n):
    """Ways to share n identical items among 3 different kids: (Mia, Leo, Sam)."""
    return [t for t in product(range(n + 1), repeat=3) if sum(t) == n]


def count(candies, lollipops):
    """all ways, ways one fixed kid is empty, ways two fixed kids are empty, good ways"""
    ways = list(product(splits(candies), splits(lollipops)))
    empty = [{k for k in range(3) if c[k] + l[k] == 0} for c, l in ways]
    one = {sum(k in e for e in empty) for k in range(3)}
    two = {sum({a, b} <= e for e in empty) for a, b in ((0, 1), (0, 2), (1, 2))}
    assert len(one) == len(two) == 1 and not any(len(e) == 3 for e in empty)
    return len(ways), one.pop(), two.pop(), sum(not e for e in empty)


# --- solution 1
assert [sum(s[0] == m for s in splits(6)) for m in range(7)] == [7, 6, 5, 4, 3, 2, 1]
assert (len(splits(6)), len(splits(3))) == (28, 10)
assert sum((4, 3, 2, 1)) == 10 and 28 * 10 == 280
assert count(6, 3) == (280, 7 * 4, 1, 199)
assert 3 * 28 == 84 and 280 - 84 == 196 and 196 + 3 == 199
# the example on screen
assert sum((4, 2, 0)) == 6 and sum((0, 1, 2)) == 3

# --- solution 2: group the good ways by the lollipop pattern
by = {}
for c, l in product(splits(6), splits(3)):
    if all(a + b for a, b in zip(c, l)):
        by.setdefault(tuple(sorted(l, reverse=True)), []).append((c, l))
assert {p: (len({l for _, l in w}), len(w)) for p, w in by.items()} == {
    (1, 1, 1): (1, 28), (2, 1, 0): (6, 126), (3, 0, 0): (3, 45)}
assert (len(splits(5)), len(splits(4))) == (21, 15) == (sum(range(1, 7)), sum(range(1, 6)))
assert 28 + 6 * 21 + 3 * 15 == 199

# --- traps
assert 196 - 3 == 193
assert sum(all(c) and all(l) for c, l in product(splits(6), splits(3))) == 10 == len(splits(3)) * len(splits(0))

# --- variant: 5 candies, 2 lollipops
assert (len(splits(5)), len(splits(2))) == (21, 6)
assert count(5, 2) == (126, 6 * 3, 1, 75)
assert 3 * 18 == 54 and 126 - 54 == 72 and 72 + 3 == 75

# --- figure: the three-circle map in brief.md (icons sit in exactly the right regions)
R, C = 230, {'Mia': (790, 330), 'Leo': (1130, 330), 'Sam': (960, 610)}
inside = lambda p: {k for k, c in C.items() if dist(p, c) < R}
assert inside((960, 285)) == {'Mia', 'Leo'}  # Sam gets all
assert inside((865, 476)) == {'Mia', 'Sam'}  # Leo gets all
assert inside((1055, 476)) == {'Leo', 'Sam'}  # Mia gets all
assert inside((960, 415)) == set(C)

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-133' and 'prompt' in o:
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from find(v)
    q = next(find(json.loads(bank.read_text())))
    assert q['choices'][q['correct_index']] == r'\(199\)'
print('ok')

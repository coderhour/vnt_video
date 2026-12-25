"""Brute-force every number in the script. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations, permutations, product
from pathlib import Path


def ring(seq):
    return [frozenset((seq[i], seq[(i + 1) % len(seq)])) for i in range(len(seq))]


def seatings(n):
    """Clockwise orders with friend 1 at the top (= up to rotation) and no old neighbors together."""
    old = set(ring(range(1, n + 1)))
    return [s for s in ((1, *p) for p in permutations(range(2, n + 1))) if not old & set(ring(s))]


# --- answer, and the same count without fixing friend 1 (all 720 chair fillings / 6 rotations)
six = seatings(6)
assert len(six) == 6
old = set(ring(range(1, 7)))
assert sum(not old & set(ring(p)) for p in permutations(range(1, 7))) == 6 * 6
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-149' and 'prompt' in o:
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from find(v)
    q = next(find(json.loads(bank.read_text())))
    assert q['choices'][q['correct_index']] == r'\(6\)'

# --- solution 1: friend 1's two neighbors, one filling per case and side
cases = {(3, 4): (1, 3, 5, 2, 6, 4), (3, 5): (1, 3, 6, 4, 2, 5), (4, 5): (1, 4, 2, 6, 3, 5)}
assert list(cases) == list(combinations((3, 4, 5), 2))
for (a, b), s in cases.items():
    assert [t for t in six if (t[1], t[5]) == (a, b)] == [s]
    assert [t for t in six if (t[1], t[5]) == (b, a)] == [(1, *s[:0:-1])]  # mirror image
    assert s != (1, *s[:0:-1])

# --- solution 2: the map is two triangles + three bridges; skipping one bridge gives one loop
edges = {frozenset(e) for e in combinations(range(1, 7), 2)} - old
bridges = {frozenset(b) for b in ((1, 4), (3, 6), (2, 5))}
triangles = {frozenset(e) for t in ((1, 3, 5), (2, 4, 6)) for e in combinations(t, 2)}
assert edges == bridges | triangles and len(edges) == 9
loops = {frozenset(ring(s)) for s in six}
assert len(loops) == 3
assert {frozenset(bridges - l) for l in loops} == {frozenset({b}) for b in bridges}
skipped = {(3, 4): (3, 6), (3, 5): (1, 4), (4, 5): (2, 5)}
for c, b in skipped.items():
    assert bridges - set(ring(cases[c])) == {frozenset(b)}

# --- traps: 3 loops, one loop both ways = 2, use/skip each bridge = 8, doubled again = 12
assert len(loops) == 3 and len(six) // len(loops) == 2
assert len(list(product((0, 1), repeat=3))) == 8 and 2 * len(six) == 12

# --- variant: five friends
assert seatings(5) == [(1, 3, 5, 2, 4), (1, 4, 2, 5, 3)]
print('all checks pass: answer 6, variant 2')

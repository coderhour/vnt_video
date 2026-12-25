"""Brute-force every number in the script. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations
from math import comb
from pathlib import Path


def pairs(s):
    return [a for a in s if a + 1 in s]


def count(n, k, want=1):
    return sum(len(pairs(s)) == want for s in combinations(range(1, n + 1), k))


# --- answer, and the bank's choice
assert count(12, 4) == 252
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-241' and 'prompt' in o:
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from find(v)
    q = next(find(json.loads(bank.read_text())))
    assert '252' in q['choices'][q['correct_index']]

# --- examples in the prompt
assert [len(pairs(s)) for s in ((2, 3, 7, 10), (2, 3, 4, 9), (2, 3, 7, 8))] == [1, 2, 2]

# --- solution 1: by where the pair starts
by_start = {}
for p in range(1, 12):
    free = [x for x in range(1, 13) if x not in range(p - 1, p + 3)]
    touching = len(pairs(free))
    by_start[p] = comb(len(free), 2) - touching
    assert (len(free), touching) == ((9, 8) if p in (1, 11) else (8, 7) if p in (2, 10) else (8, 6))
    assert by_start[p] == sum(pairs(s) == [p] for s in combinations(range(1, 13), 4))
assert by_start == {1: 28, 2: 21, **{p: 22 for p in range(3, 10)}, 10: 21, 11: 28}
assert (2 * 28, 2 * 21, 7 * 22) == (56, 42, 154) and 56 + 42 + 154 == 252

# --- solution 2: block + 2 loners in 9 gaps; every build is a different valid subset
def build(blanks, gaps, block):
    """Pieces in the chosen gaps (gap g = after g blanks); piece number `block` is a pair."""
    row, piece = [], 0
    for g in range(blanks + 1):
        if g in gaps:
            row += [1] * (2 if piece == block else 1)
            piece += 1
        if g < blanks:
            row.append(0)
    return tuple(i for i, v in enumerate(row, 1) if v)


built = [build(8, g, b) for g in combinations(range(9), 3) for b in range(3)]
assert len(built) == len(set(built)) == comb(9, 3) * 3 == 84 * 3 == 252
assert set(built) == {s for s in combinations(range(1, 13), 4) if len(pairs(s)) == 1}
assert [build(8, (1, 4, 6), b) for b in range(3)] == [(2, 3, 7, 10), (2, 6, 7, 10), (2, 6, 9, 10)]

# --- traps and the hook
assert 84 * 2 == 168  # block first or last only
assert comb(12, 4) == 495 and count(12, 4, 0) == comb(9, 4) == 126 and 495 - 126 == 369
assert 0.74 < 369 / 495 < 0.75  # "about three in four picks have neighbors"

# --- variant: 3 of 10 chairs, exactly one pair side by side
assert count(10, 3) == comb(8, 2) * 2 == 56
assert {build(7, g, b) for g in combinations(range(8), 2) for b in range(2)} == \
    {s for s in combinations(range(1, 11), 3) if len(pairs(s)) == 1}
assert build(7, (1, 5), 0) == (2, 3, 8) and build(7, (1, 5), 1) == (2, 7, 8)

n = json.loads((Path(__file__).parent / 'narration.json').read_text())
assert sum(len(s['lines']) for s in n['scenes']) <= 60
print('all checks pass')

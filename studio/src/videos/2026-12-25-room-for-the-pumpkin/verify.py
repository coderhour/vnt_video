"""Checks every number in the video. Run from anywhere: python3 verify.py"""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')


def most_without_block(n):
    """Exact maximum over ALL 2^(n*n) choices: row-by-row DP on the last row's bitmask."""
    ok = [[not ((a & b) & ((a & b) >> 1)) for b in range(2**n)] for a in range(2**n)]
    best = [bin(m).count('1') for m in range(2**n)]
    for _ in range(n - 1):
        best = [bin(b).count('1') + max(best[a] for a in range(2**n) if ok[a][b]) for b in range(2**n)]
    return max(best)


def full_blocks(n, skipped):
    return [(r, c) for r, c in product(range(1, n), repeat=2)
            if not skipped & {(r, c), (r, c + 1), (r + 1, c), (r + 1, c + 1)}]


# DP agrees with plain brute force on small grids
for n in (2, 3, 4):
    cells = list(product(range(1, n + 1), repeat=2))
    brute = max(n * n - len(s) for bits in range(2**(n * n))
                if not full_blocks(n, s := {x for i, x in enumerate(cells) if bits >> i & 1}))
    assert most_without_block(n) == brute

# answer
assert most_without_block(6) == 27 == 36 - 9 == 9 * 3
def walk(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-624':
            return o
        o = list(o.values())
    return next((r for v in o if (r := walk(v))), None) if isinstance(o, list) else None
q = walk(json.loads(BANK.read_text()))
assert q['choices'][q['correct_index']] == r'\(28\)' and most_without_block(6) + 1 == 28

# figures: (row, column) from 1, row 1 on top
neat = set(product((2, 4, 6), repeat=2))
assert len(neat) == 9 and not full_blocks(6, neat)
assert all(len(neat & {(r, c), (r, c + 1), (r + 1, c), (r + 1, c + 1)}) == 1 for r, c in product(range(1, 6), repeat=2))
careless = {(1, 1), (1, 4), (1, 5), (3, 1), (3, 3), (3, 5), (5, 1), (5, 3), (5, 5)}
assert len(careless) == 9 and len({((r - 1) // 2, (c - 1) // 2) for r, c in careless}) == 9
assert full_blocks(6, careless) == [(1, 2)]
example28 = neat - {(4, 4)}
assert 36 - len(example28) == 28 and (3, 3) in full_blocks(6, example28)
assert full_blocks(6, example28) == [(3, 3), (3, 4), (4, 3), (4, 4)]
far = {(1, 1), (2, 5), (5, 2), (6, 6)}
assert len(full_blocks(6, set(product(range(1, 7), repeat=2)) - far)) == 0
thumb = {(1, 1), (1, 2), (2, 2), (2, 4), (3, 4), (3, 5), (4, 1), (5, 1), (5, 3), (5, 6), (6, 3), (6, 5)}
assert len(thumb) == 12 and not full_blocks(6, set(product(range(1, 7), repeat=2)) - thumb)

# traps
rows = set(product((2, 4, 6), range(1, 7)))
assert len(rows) == 18 and not full_blocks(6, rows) and 36 - 18 + 1 == 19
assert len(full_blocks(6, set())) == 25
assert 36 - 8 + 1 == 29

# variant: 5 x 5
v = set(product((2, 4), repeat=2))
assert most_without_block(5) == 21 == 25 - 4 and not full_blocks(5, v)

# script structure
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, max(lines, key=len)
assert sum('Vantee' in l for l in lines) == 1
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description'] and 'CHAPTERS' not in meta['description']
print('all checks pass;', len(lines), 'lines, title', len(meta['title']))

"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from itertools import combinations
from math import isqrt
from pathlib import Path

BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-104' and '1811' in o.get('prompt', ''):
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)):
                return r


def counts(total):
    """All k such that k different odd squares add to total (subset-sum over every odd square)."""
    reach = {0: {0}}
    for n in range(1, isqrt(total) + 1, 2):
        for s in sorted(reach, reverse=True):
            if s + n * n <= total:
                reach.setdefault(s + n * n, set()).update({k + 1 for k in reach[s]})
    return reach.get(total, set())


# The question
assert counts(1811) == {3}
if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    assert q['correct_index'] == 0 and q['choices'][0] == r'\(3\)'

odd = [n * n for n in range(1, 60, 2)]
tot = [sum(odd[:k]) for k in range(1, 13)]
assert tot == [1, 10, 35, 84, 165, 286, 455, 680, 969, 1330, 1771, 2300]
assert 1811 - 1771 == 40 and 21**2 == 441 and 23**2 == 529 and 1330 + 529 == 1859 == 1771 + 88
assert all(n * n % 8 == 1 for n in range(1, 1000, 2))
assert [(n * n - 1) // 8 for n in (1, 3, 5, 7, 9)] == [0, 1, 3, 6, 10]
assert 1811 == 8 * 226 + 3 and 10 % 8 == 2
assert 41**2 == 1681 and 43**2 == 1849 and 1811 - 1681 == 130 == 11**2 + 3**2
trios = [t for t in combinations(range(1, 43, 2), 3) if sum(n * n for n in t) == 1811]
assert (3, 11, 41) in trios and (1, 17, 39) in trios
print('trios', trios)

# Pinwheel: (2m+1)^2 = centre + 8 staircases of T_m cells
def pinwheel(m):
    out = []
    for flip in (False, True):
        cells = [(r, c) for r in range(m) for c in range(m + 1) if (c > r) == flip]
        for _ in range(4):
            out.append(cells)
            cells = [(c, 2 * m - r) for r, c in cells]
    return out


for m in range(1, 21):
    st = pinwheel(m)
    allc = [x for s in st for x in s]
    assert len(st) == 8 and all(len(s) == m * (m + 1) // 2 for s in st)
    assert len(set(allc)) == len(allc) and set(allc) | {(m, m)} == {(r, c) for r in range(2 * m + 1) for c in range(2 * m + 1)}
print('5x5 staircases (row, col):', pinwheel(2))

tri = [m * (m + 1) // 2 for m in range(25)]
assert tri[:12] == [0, 1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66]
assert (1811 - 11) // 8 == 225 and (1811 - 11) % 8 == 0
assert sum(tri[:11]) == 220 and sum(tri[:10]) == 165 and 165 + 66 == 231
assert not any((1811 - k) % 8 == 0 for k in range(4, 11)) and 1811 - 10 == 1801
assert 1811 - 3 == 1808 == 8 * 226 and tri[1] + tri[5] + tri[20] == 1 + 15 + 210 == 226

# Traps: 11 (1771 or >= 1859), 10 (remainder 2, and an even total), 9 (remainder 1), 7 (mod 4 agrees, mod 8 does not)
assert 7 % 4 == 1811 % 4 == 3 and 7 % 8 == 7 != 1811 % 8 and 9 % 8 == 1

# Variant
assert counts(1410) == {10} or max(counts(1410)) == 10
assert 1410 == 8 * 176 + 2 and 1410 - 1330 == 80 == 441 - 361
assert sum(n * n for n in list(range(1, 18, 2)) + [21]) == 1410 and len(list(range(1, 18, 2)) + [21]) == 10
print('variant counts', counts(1410))

here = Path(__file__).parent
n = json.loads((here / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and len(n['title']) <= 60, (len(lines), len(n['title']))
print(len(lines), 'lines; all checks pass')

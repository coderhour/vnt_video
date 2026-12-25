"""Exactly 3 HT in 10 flips = 330; variant: exactly 2 TH in 7 flips = 56. Brute force plus every number in the script."""
import json
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')


def strings(n):
    return map(''.join, product('HT', repeat=n))


def gaps(s):
    return [i + 1 for i in range(len(s) - 1) if s[i] != s[i + 1]]


rows = [s for s in strings(10) if s.count('HT') == 3]
assert len(rows) == 330

# Solution 1: four cases, by first and last letter
CASES = {'HT': (5, 126), 'TT': (6, 84), 'HH': (6, 84), 'TH': (7, 36)}
for ends, (k, n) in CASES.items():
    case = [s for s in rows if s[0] + s[-1] == ends]
    assert len(case) == n == comb(9, k) == comb(9, 9 - k)
    assert all(len(gaps(s)) == k for s in case)
assert 9 * 8 * 7 * 6 // 24 == 126 and 9 * 8 * 7 // 6 == 84 and 9 * 8 // 2 == 36
assert 126 + 84 + 84 + 36 == 330

# Solution 2: T + string + H has 7 switches in 11 gaps, one string per choice
for s in strings(10):
    assert ('T' + s + 'H').count('HT') == s.count('HT')
padded = {tuple(gaps('T' + s + 'H')) for s in rows}
assert len(padded) == 330 == comb(11, 7) and all(len(g) == 7 for g in padded)
assert all((1 in gaps('T' + s + 'H')) == (s[0] == 'H') for s in rows)
assert 11 * 10 * 9 * 8 == 7920 and 7920 // 24 == 330

# Traps
assert sum(s[0] == 'T' for s in rows) == 84 + 36 == 120
assert 11 * 10 * 9 // 6 == comb(11, 3) == 165
assert sum(s[0] == 'H' for s in rows) == 126 + 84 == 210
assert 11 * 10 * 9 * 8 * 7 // 120 == comb(11, 5) == 462

# Strips drawn on screen
SHOWN = {'HHTHTTTHHT': [2, 3, 4, 7, 9], 'THHTHTTHTT': [1, 3, 4, 5, 7, 8],
         'HTHHTHTTHH': [1, 2, 4, 5, 6, 8], 'THTHHTHTTH': [1, 2, 3, 5, 6, 7, 9]}
for s, g in SHOWN.items():
    assert s in rows and gaps(s) == g
assert gaps('T' + 'HHTHTTTHHT' + 'H') == [1, 3, 4, 5, 8, 10, 11]

# Variant: TH exactly twice in 7 flips; pad with H in front, T at the end
var = [s for s in strings(7) if s.count('TH') == 2]
assert len(var) == 56 == comb(8, 5) == 8 * 7 * 6 // 6
assert all(len(gaps('H' + s + 'T')) == 5 and ('H' + s + 'T').count('TH') == 2 for s in var)
assert 'THHTHHT' in var and gaps('H' + 'THHTHHT' + 'T') == [1, 2, 4, 5, 7]

# Bank key
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-052':
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            yield from find(v)


if BANK.exists():
    q = next(find(json.loads(BANK.read_text())))
    assert q['correct_index'] == 3 and q['choices'][3] == r'\(330\)'

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and all(len(l) <= 125 for l in lines), [l for l in lines if len(l) > 125]
print('all checks pass;', len(lines), 'lines')

"""Exactly 3 HT in 12 letters = 1716; variant: exactly 2 TH in 8 letters = 126. Brute force plus every number in the script."""
import json
import sys
from itertools import product
from math import comb, factorial, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')


def strings(n):
    return map(''.join, product('HT', repeat=n))


def gaps(s):
    return [i + 1 for i in range(len(s) - 1) if s[i] != s[i + 1]]


rows = [s for s in strings(12) if s.count('HT') == 3]
assert len(rows) == 1716

# Solution 1: switches alternate, four cases by first and last letter
assert all(s[a - 1] != s[b - 1] for s in rows for a, b in zip(gaps(s), gaps(s)[1:]))
assert min(len(gaps(s)) for s in rows) == 5
CASES = {'HT': (5, 462), 'TT': (6, 462), 'HH': (6, 462), 'TH': (7, 330)}
for ends, (k, n) in CASES.items():
    case = [s for s in rows if s[0] + s[-1] == ends]
    assert len(case) == n == comb(11, k) == comb(11, 11 - k)
    assert all(len(gaps(s)) == k for s in case)
assert 11 * 10 * 9 * 8 * 7 == 55440 and factorial(5) == 120 and 55440 // 120 == 462
assert 11 * 10 * 9 * 8 == 7920 and factorial(4) == 24 and 7920 // 24 == 330
assert 3 * 462 + 330 == 1716

# Solution 2: T + string + H has 7 switches in 13 gaps, one string per choice
assert all(('T' + s + 'H').count('HT') == s.count('HT') for s in strings(12))
padded = {tuple(gaps('T' + s + 'H')) for s in rows}
assert len(padded) == 1716 == comb(13, 7) == comb(13, 6) and all(len(g) == 7 for g in padded)
assert prod(range(8, 14)) == 1235520 and factorial(6) == 720 and 1235520 // 720 == 1716

# Traps
assert sum(s[0] == 'T' and s[-1] == 'H' for s in rows) == 330
assert sum(s[0] == 'H' and s[-1] == 'T' for s in rows) == 462
assert sum(s[-1] != 'H' for s in rows) == 462 + 462 == 924 == comb(12, 6)
assert comb(14, 7) == 3432 == 2 * 1716

# Strips drawn on screen
SHOWN = {'HHTHTTTHHHTT': [2, 3, 4, 7, 10], 'THHTHTTTHHTT': [1, 3, 4, 5, 8, 10],
         'HTTHHTHHTTHH': [1, 3, 5, 6, 8, 10], 'THTTHHTHTTHH': [1, 2, 4, 6, 7, 8, 10]}
for s, g in SHOWN.items():
    assert s in rows and gaps(s) == g
assert gaps('T' + 'HHTHTTTHHHTT' + 'H') == [1, 3, 4, 5, 8, 11, 13]

# Variant: TH exactly twice in 8 letters; pad with H in front, T at the end
var = [s for s in strings(8) if s.count('TH') == 2]
assert all(('H' + s + 'T').count('TH') == s.count('TH') for s in strings(8))
assert len(var) == 126 == comb(9, 5) == comb(9, 4) == 9 * 8 * 7 * 6 // 24
assert all(len(gaps('H' + s + 'T')) == 5 for s in var)
assert 'THTTTHHT' in var and gaps('H' + 'THTTTHHT' + 'T') == [1, 2, 3, 6, 8]


# Bank key
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-105':
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            yield from find(v)


if BANK.exists():
    q = next(find(json.loads(BANK.read_text())))
    assert q['correct_index'] == 3
    assert q['choices'] == [rf'\({c}\)' for c in (330, 462, 924, 1716, 3432)]

# Script limits
sys.path.insert(0, str(ROOT / '.claude/skills/math-explainer/scripts'))
from tts import caption
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
long = [c for c in (caption(l, True) for l in lines) if len(c) > 96]
assert len(lines) <= 58 and not long, (len(lines), long)
print('all checks pass;', len(lines), 'lines')

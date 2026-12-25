"""Checks for: how many of 1..50 are floor(k*sqrt 2) (36), and the variant with sqrt 3 (29). Exact integers only."""
import json
from fractions import Fraction as F
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')


def fl(m, k):  # floor(k*sqrt(m))
    return isqrt(m * k * k)


def hit(m, n=50):
    return {fl(m, k) for k in range(1, 10 * n)} & set(range(1, n + 1))


# answer against the bank
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-973':
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(json.loads(BANK.read_text()))
assert len(hit(2)) == 36 and q['choices'][q['correct_index']] == r'\(36\)'

# asked + walk + thumb: landings and skipped boxes
assert [fl(2, k) for k in range(1, 7)] == [1, 2, 4, 5, 7, 8]
assert sorted(set(range(1, 9)) - hit(2)) == [3, 6]
assert 16 < 9 * 2 < 25

# solution 1
assert 51**2 == 2601 and F(2601, 2) == 1300 + F(1, 2)
assert 36**2 == 1296 < F(2601, 2) < 37**2 == 1369
assert len({fl(2, k) for k in range(1, 37)}) == 36 and fl(2, 36) == 50 and fl(2, 37) == 52

# solution 2: 5 sqrt2 = sqrt50 = 7 + extra, 0 < extra < 1/14; 1 < sqrt2 < 3/2
assert 25 * 2 == 50 > 49
assert (7 + F(1, 14))**2 == 49 + 1 + F(1, 196) > 50
assert 49**2 < 2 * 35**2 < F(99, 2)**2 and fl(2, 35) == 49
assert 1 < 2 < F(3, 2)**2 == F(9, 4) and F(99, 2) + F(3, 2) == 51
assert 50**2 < 2 * 36**2 < 51**2

# traps
assert max(k for k in range(1, 99) if 2 * k * k < 50**2) == 35                 # C
assert len({fl(2, k) for k in range(0, 37)}) == 37 and fl(2, 0) == 0           # E
assert len(hit(2, 48)) == 34 and fl(2, 34) == 48                              # B
assert len([k for k in range(1, 99) if 2 * k <= 50]) == 25                     # A

# variant
assert len(hit(3)) == 29 and 2601 // 3 == 867 and 2601 % 3 == 0
assert 29**2 == 841 < 867 < 30**2 == 900
assert fl(3, 29) == 50 and fl(3, 30) == 51
assert max(k for k in range(1, 99) if 3 * k * k < 50**2) == 28

# script shape
sc = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for x in sc for l in x['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, max(lines, key=len)
print('all checks pass;', len(lines), 'lines; answers 36 and 29')

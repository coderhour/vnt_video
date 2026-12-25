"""Checks for max of x*y^2*z^3 with x+y+z=20 (147000) and the variant x^2*y^3 with x+y=12 (8575)."""
import json
import re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')


def score(x, y, z):
    return x * y**2 * z**3


# brute force: the answer, and that it is reached by one split only
allv = {(x, y, 20 - x - y): score(x, y, 20 - x - y) for x in range(1, 19) for y in range(1, 20 - x)}
assert len(allv) == 171 and max(allv.values()) == 147000
assert [t for t, v in allv.items() if v == 147000] == [(3, 7, 10)]


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-068':
            return o
        o = list(o.values())
    return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None


# all five choices are the nearby splits named in the script, in A..E order
q = find(json.loads(BANK.read_text()))
choices = [int(re.sub(r'\D', '', c)) for c in q['choices']]
splits = [(3, 8, 9), (4, 7, 9), (3, 6, 11), (4, 6, 10), (3, 7, 10)]
assert choices == [score(*t) for t in splits] and choices[q['correct_index']] == 147000
assert all(sum(t) == 20 for t in splits)

# solution 1
assert score(6, 7, 7) == 100842 and score(1, 1, 18) == 5832
p = F(20, 6)
assert p == F(10, 3) and (p, 2 * p, 3 * p) == (F(10, 3), F(20, 3), 10)
assert 2**2 * 3**3 == 108
for (x, y, z), v in allv.items():
    assert x * F(y, 2)**2 * F(z, 3)**3 == F(v, 108) and v <= 108 * p**6
assert all((m - d) * (m + d) < m * m for m in range(1, 50) for d in range(1, m))
assert (3 * 49, 4 * 36, 4 * 49, 3 * 64, 3 * 36, 11**3, 9**3) == (147, 144, 196, 192, 108, 1331, 729)


# solution 2: the limit for each z
def limit(z):
    left = 20 - z
    c = F(left, 3) * F(2 * left, 3)**2 * z**3
    assert c == F(4, 27) * (left * z)**3
    return c


for (x, y, z), v in allv.items():
    assert v <= limit(z)
assert limit(9) == limit(11) == 143748
assert all(limit(z) < 143748 for z in range(1, 19) if z not in (9, 10, 11))
assert [(20 - z) * z for z in (10, 11, 12)] == [100, 99, 96]
row = [x * (10 - x)**2 for x in range(1, 10)]
assert row == [81, 128, 147, 144, 125, 96, 63, 32, 9]

# variant
var = [x**2 * (12 - x)**3 for x in range(1, 12)]
assert max(var) == 8575 == var[5 - 1] and var.count(8575) == 1 and var[4 - 1] == 8192
assert var[:5] == sorted(var[:5]) and var[4:] == sorted(var[4:], reverse=True)
part = F(12, 5)
assert part == 2 + F(2, 5) and 2 * part == 4 + F(4, 5) and 3 * part == 7 + F(1, 5)

# script and packaging limits
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(len(n['captions'].get(l, l)) for l in lines) <= 110, max(lines, key=len)
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '147' not in json.dumps(meta)
print('all checks pass;', len(lines), 'lines; longest', max(map(len, lines)), 'chars; title', len(meta['title']))

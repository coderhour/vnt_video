"""12 lights, exactly 4 step ups (off, on) = 715; variant: 8 lights, exactly 3 step downs = 36. 0 = off, 1 = on. Brute force."""
import json
import sys
from itertools import combinations, product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
UP, DOWN = '01', '10'


def rows_of(n):
    return map(''.join, product('01', repeat=n))


def gaps(s):
    return [i + 1 for i in range(len(s) - 1) if s[i] != s[i + 1]]


def steps(s, kind):
    return [i + 1 for i in range(len(s) - 1) if s[i:i + 2] == kind]


assert len(list(rows_of(12))) == 4096
rows = [s for s in rows_of(12) if len(steps(s, UP)) == 4]
assert len(rows) == 715

# Solution 1: four cases by first and last light: (switches, left out of 11, rows)
CASES = {'01': (7, 4, 330), '00': (8, 3, 165), '11': (8, 3, 165), '10': (9, 2, 55)}
for ends, (k, out, n) in CASES.items():
    case = [s for s in rows if s[0] + s[-1] == ends]
    assert len(case) == n == comb(11, k) == comb(11, out) and k + out == 11
    assert all(len(gaps(s)) == k for s in case)
    # switches take turns
    assert all(s[g] != s[h] for s in case for g, h in zip(gaps(s), gaps(s)[1:]))
assert 11 * 10 * 9 * 8 == 7920 and 7920 / 24 == 330 and 11 * 10 * 9 / 6 == 165 and 11 * 10 / 2 == 55
assert 330 + 165 + 165 + 55 == 715

# Solution 2: on + row + off has 9 switches in 13 gaps (4 up, 5 down); every pick of 9 gives one row
padded = set()
for s in rows_of(12):
    assert len(steps('1' + s + '0', UP)) == len(steps(s, UP))
for s in rows:
    p = '1' + s + '0'
    assert len(steps(p, UP)) == 4 and len(steps(p, DOWN)) == 5
    assert p[gaps(p)[0] - 1] == '1' and p[gaps(p)[-1]] == '0'
    padded.add(tuple(gaps(p)))
assert padded == set(combinations(range(1, 14), 9)) and len(padded) == comb(13, 4) == 715
assert 13 * 12 * 11 * 10 == 17160 and 17160 / 24 == 715

# Traps
assert sum(s[0] + s[-1] == '00' for s in rows) == 165                    # A
assert sum(s[0] + s[-1] == '01' for s in rows) == 330                    # B
assert sum(s[0] == '0' for s in rows) == 330 + 165 == 495                # C
assert sum(s[0] == '1' for s in rows) == 165 + 55 == 220 and 495 + 220 == 715
assert comb(13, 8) == comb(13, 5) == 13 * 12 * 11 * 10 * 9 // 120 == 1287  # E

# Rows drawn on screen: (ups, downs, left out)
SHOWN = {'011010001101': ([1, 4, 8, 11], [3, 5, 10], [2, 6, 7, 9]),
         '001011010010': ([2, 4, 7, 10], [3, 6, 8, 11], [1, 5, 9]),
         '101101001011': ([2, 5, 8, 10], [1, 4, 6, 9], [3, 7, 11]),
         '101011010010': ([2, 4, 7, 10], [1, 3, 6, 8, 11], [5, 9])}
for s, (u, d, out) in SHOWN.items():
    assert s in rows and steps(s, UP) == u and steps(s, DOWN) == d, (s, steps(s, UP), steps(s, DOWN))
    assert sorted(set(range(1, 12)) - set(gaps(s))) == out
assert [s[0] + s[-1] for s in SHOWN] == list(CASES)
P = '1' + '011010001101' + '0'
assert steps(P, UP) == [2, 5, 9, 12] and steps(P, DOWN) == [1, 4, 6, 11, 13]
assert sorted(set(range(1, 14)) - set(gaps(P))) == [3, 7, 8, 10]

# Variant: 8 lights, exactly 3 step downs; off in front, on at the end
var = [s for s in rows_of(8) if len(steps(s, DOWN)) == 3]
assert len(var) == 36 == comb(9, 7) == 9 * 8 // 2
for s in var:
    p = '0' + s + '1'
    assert len(steps(p, DOWN)) == 3 and len(steps(p, UP)) == 4
V = '01011010'
assert V in var and steps('0' + V + '1', UP) == [2, 4, 7, 9] and steps('0' + V + '1', DOWN) == [3, 6, 8]


# Bank key
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-045':
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            yield from find(v)


if BANK.exists():
    q = next(find(json.loads(BANK.read_text())))
    assert q['correct_index'] == 3
    assert q['choices'] == [rf'\({c}\)' for c in (165, 330, 495, 715, 1287)]

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
sys.path.insert(0, str(ROOT / '.claude/skills/math-explainer/scripts'))
from tts import caption  # noqa: E402

caps = [caption(l, True) for l in lines]
assert len(lines) <= 58 and all(len(c) <= 95 for c in caps), [c for c in caps if len(c) > 95]
if '-v' in sys.argv:
    print('\n'.join(caps))
print('all checks pass;', len(lines), 'lines')

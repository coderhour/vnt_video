"""Expected blocks of >= 2 heads in 10 flips = 5/4; variant: >= 3 heads in 9 flips = 1/2. Brute force plus every number in the script."""
import json
from fractions import Fraction as F
from itertools import groupby, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')


def lists(n):
    return [''.join(p) for p in product('HT', repeat=n)]


def starts(s, k):
    """1-based start flips of maximal head runs of length >= k, read straight from the runs."""
    out, i = [], 1
    for ch, g in groupby(s):
        n = len(list(g))
        if ch == 'H' and n >= k:
            out.append(i)
        i += n
    return out


def spots(s, w):
    return [i + 1 for i in range(len(s) - len(w) + 1) if s[i:i + len(w)] == w]


ten = lists(10)
flags = [starts(s, 2) for s in ten]
assert len(ten) == 1024
total = sum(map(len, flags))
assert total == 1280 and F(total, 1024) == F(5, 4)

# Solution 1: flags per flip
per = [sum(i in f for f in flags) for i in range(1, 11)]
assert per == [256] + [128] * 8 + [0]
assert 8 * 128 == 1024 and 1024 + 256 == 1280 and F(1, 4) + 8 * F(1, 8) == F(5, 4)

# 32 x 32 dot grid in sol1-lists: dot = list, row = first five flips, H before T (0-based rows)
assert {i // 32 for i, f in enumerate(flags) if 1 in f} == set(range(8))
assert {i // 32 for i, f in enumerate(flags) if 2 in f} == set(range(16, 20))

# Solution 2: pairs minus triples, in every list
assert all(len(spots(s, 'HH')) - len(spots(s, 'HHH')) == len(f) for s, f in zip(ten, flags))
assert [(len(spots('H' * k, 'HH')), len(spots('H' * k, 'HHH'))) for k in (1, 2, 3, 4, 5)] == [(0, 0), (1, 0), (2, 1), (3, 2), (4, 3)]
assert F(sum(len(spots(s, 'HH')) for s in ten), 1024) == F(9, 4) == 9 * F(1, 4)
assert F(sum(len(spots(s, 'HHH')) for s in ten), 1024) == 1 == 8 * F(1, 8)

# Traps: A, B, D, E
assert 8 * F(1, 8) == 1 and 9 * F(1, 8) == F(9, 8)
assert F(1, 4) + 8 * F(1, 8) + F(1, 4) == F(3, 2) and 9 * F(1, 4) == F(9, 4)

# Strips drawn on screen
assert starts('HHTHTHHHTT', 2) == [1, 6]
assert spots('HHTHTHHHTT', 'HH') == [1, 6, 7] and spots('HHTHTHHHTT', 'HHH') == [6]
assert starts('THHTTHTTHH', 2) == [2, 9]
assert [len(starts(s, 2)) for s in ('HHTHTHHHTT', 'THHTHHTHHT', 'T' * 10)] == [2, 3, 0]
assert starts('HHHTTHHHH', 3) == [1, 6] and starts('THTTHTHHH', 3) == [7]

# Variant: >= 3 heads in 9 flips
nine = lists(9)
v = [starts(s, 3) for s in nine]
assert F(sum(map(len, v)), 512) == F(1, 2)
assert [F(sum(i in f for f in v), 512) for i in range(1, 10)] == [F(1, 8)] + [F(1, 16)] * 6 + [0, 0]
assert 6 * F(1, 16) == F(3, 8) and F(3, 8) + F(1, 8) == F(1, 2)


# Bank key
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c5-070':
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            yield from find(x)


if BANK.exists():
    q = next(find(json.loads(BANK.read_text())))
    assert q['correct_index'] == 2 and q['choices'][2] == r'\(\frac{5}{4}\)'

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and all(len(n['captions'].get(l, l)) <= 125 for l in lines)
assert set(n['captions']) <= set(lines), 'a reworded line needs its captions key updated'
print('all checks pass;', len(lines), 'lines')

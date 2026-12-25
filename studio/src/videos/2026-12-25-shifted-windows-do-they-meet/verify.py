"""Checks for amc_practice_amc10_counting_template:c1-970 and the video's variant. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def brute(n, shift, wait, k=20):
    """Midpoint grid from the definition: first window 0..n, second shift..shift+n (1 minute = 2k half-steps)."""
    pts = range(1, 2 * k * n, 2)
    hit = sum(abs(c - (d + 2 * k * shift)) <= 2 * k * wait for c in pts for d in pts)
    return hit / len(pts) ** 2


def tiles(n, shift, wait, b):
    """b-minute tiles -> (whole tiles per column, tiles halved by the top border, by the bottom border)."""
    whole, top, bottom = [0] * (n // b), 0, 0
    for i in range(n // b):
        for j in range(n // b):
            mid = shift + (j - i) * b  # Dan minus Cora covers mid - b .. mid + b inside this tile
            if mid == wait:
                top += 1
            elif mid == -wait:
                bottom += 1
            elif abs(mid) + b <= wait:
                whole[i] += 1
            else:
                assert mid - b >= wait or mid + b <= -wait  # all miss
    return whole, top, bottom


# main: big triangle minus tiny triangle
assert (20 - 15, 20 + 15, 40 + 15) == (5, 35, 55)  # borders: (5,20)-(40,55) and (35,20)-(40,25)
assert 35 * 35 == 1225 and 1225 - 25 == 1200 and 40 * 40 == 1600
ans = F(35 * 35 - 5 * 5, 2 * 1600)
assert ans == F(600, 1600) == F(3, 8) < F(1, 2) and abs(brute(40, 20, 15) - ans) < 0.001
assert tiles(40, 20, 15, 5) == ([0, 0, 1, 2, 3, 4, 5, 5], 7, 1) and F(20 + 4, 64) == ans

# traps
assert F(20, 64) == F(5, 16) and F(20 + 8, 64) == F(7, 16)   # B whole tiles only, D halves as wholes
assert F(20, 40) ** 2 == F(1, 4) and 22 - 10 == 12 <= 15       # A both in 5:20-5:40; 5:10 and 5:22 still meet

# variant: 3:00-3:30, 3:10-3:40, wait 10
v = F(30 * 30 - 10 * 10, 2 * 900)
assert v == F(4, 9) and abs(brute(30, 10, 10) - v) < 0.002
assert tiles(30, 10, 10, 10) == ([0, 1, 1], 3, 1) and F(2 + 2, 9) == v


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-970':
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for x in o if (r := find(x))), None)


q = find(json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json').read_text()))
assert q['correct_index'] == 2
assert q['choices'] == [r'\(\frac{%d}{%d}\)' % f for f in ((1, 4), (5, 16), (3, 8), (7, 16), (1, 2))]

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and meta['title'] == n['title']
print('ok: 3/8, variant 4/9,', len(lines), 'lines')

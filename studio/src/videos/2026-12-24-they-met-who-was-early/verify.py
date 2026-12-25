"""Checks for amc_practice_amc10_counting_template:c1-982 and the video's variant. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]


def area(n, col, row, k=60):
    """Exact share of tile (col, row) where |x - y| < 1 tile (tile = one waiting time), on a k x k sub-grid.
    Sub-squares cut by the line x - y = +-1 lie on a sub-diagonal and are cut exactly in half."""
    total = F(0)
    for i in range(k):
        for j in range(k):
            d = abs((col * k + i) - (row * k + j))  # corner difference in sub-steps
            total += 1 if d < k else F(1, 2) if d == k else 0
    return total / k**2


def meet(n):
    t = {(c, r): area(n, c, r) for c in range(n) for r in range(n)}
    assert all(v == (1 if c == r else F(1, 2) if abs(c - r) == 1 else 0) for (c, r), v in t.items())
    return t


def first_before(t, blocks):
    return sum(v for (c, r), v in t.items() if min(c, r) < blocks) / sum(t.values())


# main question: 3 blocks of 20 min
t = meet(3)
assert sum(t.values()) == 5 and sum(v for (c, r), v in t.items() if min(c, r) < 1) == 2
ans = first_before(t, 1)
assert ans == F(2, 5)
# bank's route, in square minutes
assert 60**2 - 40**2 == 2000 and 40**2 - 20**2 == 1200 and F(2000 - 1200, 2000) == ans
# solution 2: average window for the second person in the first comer's three blocks
assert F(20, 20 + 20 + 10) == ans
# independent brute force, no tiles: minute midpoints at 1/10-minute steps
N, w, e = 600, 200, 200
m = g = 0
for x in range(N):
    for y in range(N):
        if abs(x - y) < w:
            m += 1
            g += min(x, y) < e
assert abs(g / m - 0.4) < 0.002

q = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json').read_text())


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-982':
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for v in o if (r := find(v))), None)


c = find(q)
assert c['choices'][c['correct_index']] == r'\(\frac{2}{5}\)'

# trap cards
assert F(1, 1 + 1 + 1) == F(1, 3)              # A: pretends the last window never shrinks
assert F(5, 9) == sum(t.values()) / 9          # C: chance of meeting at all
assert F(3, 5) == 1 - ans                      # D: first comer after 2:20
assert F(2, 3) == F(2, 3 * 1)                  # E: 2 good tiles over the 3 whole tiles only

# variant: wait 15 min, given they meet, first arrival before 2:30
v = meet(4)
assert sum(v.values()) == 7
assert sum(a for (c, r), a in v.items() if min(c, r) >= 2) == 3
assert first_before(v, 2) == F(4, 7) == F(15 + 15, 15 + 15 + 15 + F(15, 2))

n = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
assert max(len(n['captions'].get(l, l)) for l in lines) <= 110
meta = json.loads((ROOT / 'videos' / Path(__file__).parent.name / 'meta.json').read_text())
assert len(meta['title']) <= 60
print('ok: 2/5, variant 4/7,', len(lines), 'lines')

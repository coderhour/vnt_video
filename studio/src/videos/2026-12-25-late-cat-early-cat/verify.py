"""Checks for amc_practice_amc10_counting_template:c1-978 and the video's variant. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def overlap(d, c, bark, meow):
    return min(d + bark, c + meow) - max(d, c)


def exact(n, late, early):
    """Square minus the too-late (leg n - late) and too-early (leg n - early) corners."""
    return 1 - F((n - late) ** 2 + (n - early) ** 2, 2 * n * n)


def brute(n, bark, meow, need, k=100):
    """Midpoint grid, straight from the definition of overlap (integers: 1 minute = 2k half-steps)."""
    u, pts = 2 * k, range(1, 2 * k * n, 2)
    hit = sum(overlap(d, c, bark * u, meow * u) >= need * u for d in pts for c in pts)
    return hit / len(pts) ** 2


# main question
ans = exact(8, 3, 1)
assert ans == F(27, 64) and abs(brute(8, 4, 2, 1) - ans) < 0.003
# the limits, and the intro hook: 3 late = exactly 1 minute together, 2 early = nothing
assert overlap(2, 5, 4, 2) == 1 and overlap(2, 1, 4, 2) == 1 and overlap(2, 0, 4, 2) == 0
for i in range(0, 801, 5):
    for j in range(0, 801, 5):
        assert (overlap(i, j, 400, 200) >= 100) == (-100 <= j - i <= 300)
assert F(25 + 49, 2) == 37 and 64 - 37 == 27


# solution 2: window for the cat when the dog starts at d
def window(d):
    return min(8, d + 3) - max(0, d - 1)


assert [window(d) for d in (0, 1, 5, 8)] == [3, 4, 4, 1] and all(window(d) == 4 for d in (2, 3, 4))
assert 1 * F(7, 2) + 4 * 4 + 3 * F(5, 2) == 27

# trap cards
assert exact(8, 1, 1) == F(15, 64)      # A: 1 minute both ways, 64 - 49
assert F(3 * 8, 64) == F(3, 8)          # B: window always 3 long
assert exact(8, 2, 2) == F(7, 16)       # D: 2 minutes both ways, 64 - 36 = 28
assert 1 - ans == F(37, 64)             # E: the part that fails

# variant: bark 5, meow 3, starts 0 to 6, overlap at least 1
v = exact(6, 4, 2)
assert v == F(26, 36) == F(13, 18) and abs(brute(6, 5, 3, 1) - v) < 0.003
assert F(2 * 2, 2) == 2 and F(4 * 4, 2) == 8

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-978':
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for x in o if (r := find(x))), None)


q = find(json.loads(bank.read_text()))
assert [q['choices'][i] for i in (0, 1, 3, 4)] == [r'\(\frac{15}{64}\)', r'\(\frac{3}{8}\)', r'\(\frac{7}{16}\)', r'\(\frac{37}{64}\)']
assert q['correct_index'] == 2 and q['choices'][2] == r'\(\frac{27}{64}\)'

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
assert max(len(n['captions'].get(l, l)) for l in lines) <= 105
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and 'CHAPTERS' in meta['description'] or '0:00' in meta['description']
print('ok: 27/64, variant 13/18,', len(lines), 'lines')

"""Verify 2026-12-28-ann-bo-tie-one-bike (amc_practice_amc10_algebra_template:c1-105)."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [144, 156, 168, 180, 216]
CORRECT_INDEX = 2


def times(x, L=18, ann=5, bo=3, bike=15):
    """Ann bikes x km then walks; Bo walks x km then bikes. (Ann, Bo) in minutes."""
    x = F(x)
    return 60 * (x / bike + (L - x) / ann), 60 * (x / bo + (L - x) / bike)


def ties(L, **kw):
    """Every drop point on a 1/100 km grid where they arrive together (Ann - Bo is linear, so at most one exists)."""
    return [(F(k, 100), times(F(k, 100), L, **kw)[0]) for k in range(100 * L + 1) if len(set(times(F(k, 100), L, **kw))) == 1]


# main answer
assert ties(18) == [(6, 168)]
assert CHOICES[CORRECT_INDEX] == 168

# solution 1
assert (60 / 15, 60 / 5, 60 / 3) == (4, 12, 20)
assert (9 * 4, 9 * 12, 9 * 20) == (36, 108, 180)
assert times(9) == (144, 216) and 216 - 144 == 72
for k in range(18):  # moving the bike back one km: Ann +8, Bo -16, gap -24, anywhere on the road
    a0, b0 = times(k + 1)
    a1, b1 = times(k)
    assert a1 - a0 == 8 and b0 - b1 == 16 == 20 - 4
assert F(72, 8 + 16) == 3 and 9 - 3 == 6
assert (6 * 4, 12 * 12, 6 * 20, 12 * 4) == (24, 144, 120, 48)
assert 24 + 144 == 120 + 48 == 168

# solution 2
assert 20 - 4 == 16 and 12 - 4 == 8 and 16 == 2 * 8
assert F(18, 3) == 6 and 16 * 6 == 8 * 12

# solution 3
for k in range(19):
    assert times(k) == (4 * k + 12 * (18 - k), 20 * k + 4 * (18 - k)) == (216 - 8 * k, 72 + 16 * k)
assert 216 - 72 == 144 == 24 * 6

# wrong choices
assert 12 * 12 == CHOICES[0]
assert times(F(15, 2)) == (CHOICES[1], 192)
assert F(144 + 216, 2) == CHOICES[3]
assert 18 * 12 == CHOICES[4]

# variant: 20 km, bike 12, Ann walks 3, Bo walks 4
V = dict(ann=3, bo=4, bike=12)
assert ties(20, **V) == [(12, 220)]
assert (60 / 12, 60 / 3, 60 / 4) == (5, 20, 15)
assert 15 - 5 == 10 and 20 - 5 == 15 and 10 * 3 == 15 * 2
assert F(20, 3 + 2) == 4 and 3 * 4 == 12 and 2 * 4 == 8
assert (12 * 5, 8 * 20, 12 * 15, 8 * 5) == (60, 160, 180, 40)
assert 60 + 160 == 180 + 40 == 220

# figures before the pauses are off-scale: the drawn spot must not be the tie or measure to the answer
assert times(18 * F(7, 10)) == (F(576, 5), F(1368, 5))   # main, bike drawn at 70 %: 115.2 and 273.6
assert times(20 * F(35, 100), 20, **V) == (295, 170)         # variant, bike drawn at 35 %

# script shape
sc = json.loads((HERE / 'narration.json').read_text())['scenes']
assert sum(len(s['lines']) for s in sc) <= 58
print('all checks passed: C = 168 minutes (bike at 6 km); variant 220 minutes (bike at 12 km)')

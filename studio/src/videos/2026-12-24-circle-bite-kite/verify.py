"""Checks for circle-bite-kite (amc_practice_amc10_geometry_template:c5-131)."""
import json
from math import pi, sqrt, isclose, hypot, cos, sin, radians
from pathlib import Path

HERE = Path(__file__).resolve().parent
r3 = sqrt(3)


def left_over(R, r, d, n=2400):
    """Midpoint grid count: area inside circle (0,0,R) but outside circle (d,0,r)."""
    h = 2 * R / n
    c = [-R + (i + .5) * h for i in range(n)]
    return h * h * sum(1 for x in c for y in c if x * x + y * y < R * R and (x - d) ** 2 + y * y >= r * r)


answer = 13 * pi / 6 + r3
assert isclose(left_over(r3, 1, 2), answer, abs_tol=.005)

# the bank's choices, and the wrong sums told on the trap cards
choices = [2 * pi, 13 * pi / 6, 11 * pi / 6 + r3, 13 * pi / 6 + r3 / 2, answer]
assert len({round(c, 6) for c in choices}) == 5
assert isclose(choices[0], 3 * pi - pi)
assert isclose(choices[1], 3 * pi - (pi / 2 + pi / 3))
assert isclose(choices[2], 3 * pi - (pi + pi / 6 - r3))        # slices swapped: 1/3 of the big, 1/6 of the small
assert isclose(choices[3], 3 * pi - (pi / 2 + pi / 3 - r3 / 2))  # half the kite
assert answer > 2 * pi  # the guess in the intro

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c5-131':
                return x
            x = list(x.values())
        if isinstance(x, list):
            for v in x:
                if (hit := find(v)):
                    return hit
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 4 and q['choices'][4] == r'\(\frac{13\pi}{6}+\sqrt3\)'

# solution 1: triangle A(0,0), B(2,0), P; flip B over AP -> all sides 2 -> 60 and 30 degrees
P = (1.5, r3 / 2)
assert isclose(hypot(*P), r3) and isclose(hypot(P[0] - 2, P[1]), 1) and isclose(1 + r3 ** 2, 2 ** 2)
flip = (2 * P[0] - 2, 2 * P[1])  # P is the midpoint of B and its mirror image (right angle at P)
assert isclose(hypot(*flip), 2) and isclose(hypot(flip[0] - 2, flip[1]), 2)
assert isclose(P[1] / P[0], sin(radians(30)) / cos(radians(30)))
lens = pi / 2 + pi / 3 - r3
assert isclose(lens, 5 * pi / 6 - r3) and isclose(3 * pi - lens, answer)


def slices_check(R, r, d, p):
    """kite = big slice u small slice, lens = big slice n small slice, small slice inside the kite."""
    n = 700
    hw = p[1]
    for i in range(n):
        for j in range(n):
            x, y = -.01 + (d + .02) * i / n, 1.01 * hw * j / n
            slope_a, slope_b = p[1] * x - p[0] * y, p[1] * (d - x) - (d - p[0]) * y  # > 0 inside each wedge
            if min(abs(slope_a), abs(slope_b), abs(hypot(x, y) - R), abs(hypot(x - d, y) - r)) < 1e-6:
                continue
            wa, wb = slope_a > 0, slope_b > 0
            big, small = wa and hypot(x, y) < R, wb and hypot(x - d, y) < r
            assert (wa and wb) == (big or small)
            assert (big and small) == (hypot(x, y) < R and hypot(x - d, y) < r)


slices_check(r3, 1, 2, P)

# solution 2: 300-degree slice + (kite - small slice)
assert isclose(5 / 6 * 3 * pi, 5 * pi / 2)
assert isclose(5 * pi / 2 + r3 - pi / 3, answer) and isclose(15 / 6 - 2 / 6, 13 / 6)

# variant: two circles of radius 2, centers 2 root 2 apart -> 2pi + 4
d = 2 * sqrt(2)
assert isclose(2 ** 2 + 2 ** 2, d ** 2)
slices_check(2, 2, d, (sqrt(2), sqrt(2)))
assert isclose(4 * pi - (pi + pi - 4), 2 * pi + 4)
assert isclose(3 * pi + 4 - pi, 2 * pi + 4)
assert isclose(left_over(2, 2, d), 2 * pi + 4, abs_tol=.005)

lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60
print('all checks pass;', len(lines), 'lines')

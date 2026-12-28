"""Checks for lens-two-root-three-and-two (amc_practice_amc10_geometry_template:c1-709)."""
import json
from math import pi, sqrt, isclose, hypot, atan2, degrees
from pathlib import Path

HERE = Path(__file__).resolve().parent
r3 = sqrt(3)


def overlap(R, r, d, n=2000):
    """Midpoint grid count over the big circle's box: area inside both circles."""
    h = 2 * R / n
    c = [-R + (i + .5) * h for i in range(n)]
    return h * h * sum(1 for x in c for y in c if x * x + y * y < R * R and (x - d) ** 2 + y * y < r * r)


def crossing(R, r, d):
    x = (d * d + R * R - r * r) / (2 * d)
    return x, sqrt(R * R - x * x)


answer = 10 * pi / 3 - 4 * r3
assert isclose(overlap(2 * r3, 2, 4), answer, abs_tol=.01)

# choices and the story told for each wrong one; big circle 12 pi, small circle 4 pi
choices = [answer, 10 * pi / 3 - 2 * r3, 14 * pi / 3 - 4 * r3, 16 * pi / 3 - 4 * r3, 14 * pi / 3 - 2 * r3]
assert isclose(pi * (2 * r3) ** 2, 12 * pi)
assert isclose(choices[1], 12 * pi / 6 + 4 * pi / 3 - 2 * r3)      # one triangle only
assert isclose(choices[2], 12 * pi / 3 + 4 * pi / 6 - 4 * r3)      # angles swapped
assert isclose(choices[3], 12 * pi / 3 + 4 * pi / 3 - 4 * r3)      # 120 degrees twice
assert isclose(choices[4], 12 * pi / 3 + 4 * pi / 6 - 2 * r3)      # swapped, and half the kite
# box check: about 1.5 by 3.5, area under 6; A about 3.5, the others over 7
w, tall = 2 * r3 + 2 - 4, 2 * r3
assert abs(w - 1.5) < .05 and abs(tall - 3.5) < .05 and answer < w * tall < 1.5 * 3.5 < 6
assert abs(answer - 3.5) < .05 and all(c > 7 for c in choices[1:])

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c1-709':
                return x
            x = list(x.values())
        if isinstance(x, list):
            for v in x:
                if (hit := find(v)):
                    return hit
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 0
    assert q['choices'] == [rf'\(\frac{{{a}\pi}}{{3}} - {b}\sqrt{{3}}\)' for a, b in [(10, 4), (10, 2), (14, 4), (16, 4), (14, 2)]]

# solution 1: P(0,0), Q(4,0), X = top crossing point
X = crossing(2 * r3, 2, 4)
assert isclose(X[0], 3) and isclose(X[1], r3)
assert isclose(4 + 12, 16) and isclose(hypot(*X), 2 * r3) and isclose(hypot(X[0] - 4, X[1]), 2)
flip = (2 * X[0] - 4, 2 * X[1])  # Q mirrored over PX: X is the midpoint because of the right angle
assert isclose(hypot(*flip), 4) and isclose(hypot(flip[0] - 4, flip[1]), 4)
assert isclose(degrees(atan2(X[1], X[0])), 30) and isclose(degrees(atan2(X[1], 4 - X[0])), 60)
assert isclose(12 * pi / 6, 2 * pi) and isclose(2 * pi, 6 * pi / 3) and isclose(2 * pi + 4 * pi / 3, 10 * pi / 3)
assert isclose(2 * (.5 * 2 * 2 * r3), 4 * r3)


def slices_vs_kite(R, r, d):
    """(slices cover exactly the kite, slices overlap in exactly the lens), on a grid over the figure."""
    px, py = crossing(R, r, d)
    fills = twice = True
    n = 700
    for i in range(n):
        for j in range(n):
            x, y = -.01 + (d + R + .02) * i / n, 1.01 * R * j / n
            a, b = py * x - px * y, py * (d - x) - (d - px) * y  # > 0 inside each centre's wedge
            if min(abs(a), abs(b), abs(hypot(x, y) - R), abs(hypot(x - d, y) - r)) < 1e-6:
                continue
            big, small = a > 0 and hypot(x, y) < R, b > 0 and hypot(x - d, y) < r
            fills &= (a > 0 and b > 0) == (big or small)
            twice &= (big and small) == (hypot(x, y) < R and hypot(x - d, y) < r)
    return fills, twice


assert slices_vs_kite(2 * r3, 2, 4) == (True, True)

# solution 2: the cut is x = 3, 1 from Q and 3 from P, length 2 root 3
assert isclose(4 - X[0], 1) and isclose(sqrt(2 ** 2 - 1), r3) and isclose(2 * X[1], 2 * r3)
assert isclose(.5 * 2 * r3 * 3, 3 * r3) and isclose(.5 * 2 * r3 * 1, r3)
assert isclose((2 * pi - 3 * r3) + (4 * pi / 3 - r3), answer)


def right_piece(R, x0, n=200000):
    h = (R - x0) / n
    return sum(2 * sqrt(R * R - (x0 + (i + .5) * h) ** 2) for i in range(n)) * h


assert isclose(right_piece(2 * r3, 3), 2 * pi - 3 * r3, abs_tol=1e-5)   # right piece: big slice - triangle
assert isclose(right_piece(2, 1), 4 * pi / 3 - r3, abs_tol=1e-5)        # left piece: small slice - triangle

# variant: both radii 6, centres 6 apart -> 24 pi - 18 root 3 (slices do NOT fit in the kite here)
V = crossing(6, 6, 6)
assert isclose(V[0], 3) and isclose(V[1], 3 * r3) and isclose(hypot(*V), 6)
assert isclose(degrees(atan2(V[1], V[0])), 60) and isclose(36 * pi / 3, 12 * pi)
assert isclose(.5 * 6 * r3 * 3, 9 * r3) and isclose(2 * (12 * pi - 9 * r3), 24 * pi - 18 * r3)
assert isclose(overlap(6, 6, 6), 24 * pi - 18 * r3, abs_tol=.05)
assert not slices_vs_kite(6, 6, 6)[0]

data = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in data['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(data['captions']) <= set(lines)
assert all(len(data['captions'].get(l, l)) <= 95 for l in lines)
print('all checks pass;', len(lines), 'lines')

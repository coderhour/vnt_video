"""Checks for three-lines-hug-two-circles (amc_practice_amc10_geometry_template:c1-532)."""
import json
from math import sqrt, isclose, hypot, asin, degrees, tan
from pathlib import Path

HERE = Path(__file__).resolve().parent
r3 = sqrt(3)


def hat(r, R):
    """Independent of the lesson: circles at (0,0) and (r+R,0), bisect the slope of the common tangent
    y = m x + c (c = r*sqrt(1+m^2), distance from the big center = R), cut by x = r. Returns (area, tip x, half base)."""
    d = r + R
    lo, hi = 0.0, 100.0
    for _ in range(200):
        m = (lo + hi) / 2
        c = r * sqrt(1 + m * m)
        lo, hi = (m, hi) if (m * d + c) / sqrt(1 + m * m) < R else (lo, m)
    tip, half = -c / m, m * r + c
    return half * (r - tip), tip, half


area, tip, half = hat(1, 3)
assert isclose(area, 3 * r3) and isclose(tip, -2) and isclose(half, r3)

# the bank's choices and the wrong sums on the trap cards
eq = lambda s: r3 / 4 * s * s
choices = [r3, 2 * r3, 3 * r3, 4 * r3, 6 * r3]
assert [i for i, c in enumerate(choices) if isclose(c, area)] == [2]
assert isclose(choices[0], .5 * 2 * r3 * 1)  # A: one of the three triangles around the small center
assert isclose(choices[1], 2 * half)  # B: the side of the hat
assert isclose(choices[3], eq(1 + 3))  # D: center distance used as the side
assert isclose(choices[4], 2 * r3 * 3)  # E: base times height, no 1/2

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c1-532':
                return x
            x = list(x.values())
        if isinstance(x, list):
            for v in x:
                if (hit := find(v)):
                    return hit
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 2
    assert q['choices'] == [r'\(\sqrt{3}\)'] + [rf'\({k}\sqrt{{3}}\)' for k in (2, 3, 4, 6)]

# figure coordinates in the brief: tip at the origin
dist = lambda a, b: hypot(a[0] - b[0], a[1] - b[1])
P, O1, O2, T1, T2 = (0, 0), (2, 0), (6, 0), (1.5, r3 / 2), (4.5, 1.5 * r3)
assert isclose(dist(O1, T1), 1) and isclose(dist(O2, T2), 3) and isclose(dist(P, O2), 3 * dist(P, O1))
for O, T in ((O1, T1), (O2, T2)):
    assert isclose((T[0] - O[0]) * T[0] + (T[1] - O[1]) * T[1], 0, abs_tol=1e-12)
F = (1, r3)  # small center flipped over the top line
assert isclose((F[0] + O1[0]) / 2, T1[0]) and isclose((F[1] + O1[1]) / 2, T1[1])
assert isclose(dist(P, F), 2) and isclose(dist(O1, F), 2) and isclose(dist(P, O1), 2)
assert isclose(degrees(asin(1 / 2)), 30)
# the hat: height 3, half side x with x^2 + 9 = (2x)^2
Q, Q2 = (3, r3), (3, -r3)
assert isclose(dist(P, Q), 2 * r3) and isclose(dist(Q, Q2), 2 * r3) and isclose(3 + 9, 4 * 3)
# solution 2: slid line meets the big radius at S
Z = (5, r3)
assert isclose(dist(O2, Z), 2) and isclose(dist(Z, T2), 1) and isclose(dist(O1, Z) ** 2 + 4, 16)
assert isclose(Z[1] / (Z[0] - O1[0]), T1[1] / T1[0])  # parallel to the top line
assert isclose(3 * .5 * 2 * r3 * 1, area)

# variant: radii 4 and 36 -> 108 (parent's variant is 3 and 12 -> 48)
va, vtip, vhalf = hat(4, 36)
assert isclose(va, 108) and isclose(vtip, -5) and isclose(vhalf, 12) and 36 == 9 * 4 and 4 + 36 == 40 == 8 * 5
vO1, vO2, vT1, vT2, vQ = (5, 0), (45, 0), (1.8, 2.4), (16.2, 21.6), (9, 12)
assert isclose(dist(vO1, vT1), 4) and isclose(dist(P, vT1), 3) and isclose(dist(vO2, vT2), 36) and isclose(dist(P, vT2), 27)
for O, T in ((vO1, vT1), (vO2, vT2)):
    assert isclose((T[0] - O[0]) * T[0] + (T[1] - O[1]) * T[1], 0, abs_tol=1e-9)
assert isclose(dist(P, vQ), 15) and 5 + 4 == 9 == 3 * 3 and 3 * 4 == 12 and isclose(.5 * 24 * 9, va)
assert not isclose(2 * degrees(asin(4 / 5)), 60, abs_tol=5)  # the tip there is not 60 degrees

n = json.loads((HERE / 'narration.json').read_text())
lines = [x for s in n['scenes'] for x in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
assert max(len(n['captions'].get(x, x)) for x in lines) <= 100
print('all checks pass,', len(lines), 'lines')

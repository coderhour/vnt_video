"""Checks every number in the video (c1-868). Runs from any directory."""
import json
from fractions import Fraction as Fr
from math import cos, sin, pi, hypot, sqrt, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda x, y: isclose(x, y, abs_tol=1e-7)


def shoelace(p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def search(side, k, step):
    """Independent of the script: try every E on the top and F on the right side (exact fractions on a grid),
    build the rectangle with EF = k * FG, keep it if G is on the bottom and H on the left side."""
    found = []
    pts = [Fr(i, step) for i in range(side * step + 1)]
    for t in pts:
        for s in pts:
            E, F = (t, Fr(side)), (Fr(side), s)
            v = ((F[1] - E[1]) / k, (E[0] - F[0]) / k)  # EF turned 90 degrees clockwise, divided by k
            G, H = (F[0] + v[0], F[1] + v[1]), (E[0] + v[0], E[1] + v[1])
            if E != F and G[1] == 0 and H[0] == 0 and 0 <= G[0] <= side and 0 <= H[1] <= side:
                found.append([E, F, G, H])
    return found


def by_tilt(side, k):
    """Any real tilt: the box around a k:1 rectangle is square at one tilt only; scale it to the side."""
    gap = lambda a: (k * cos(a) + sin(a)) - (k * sin(a) + cos(a))
    n = 9999
    ts = [pi / 2 * i / n for i in range(n + 1)]
    roots = [(a + b) / 2 for a, b in zip(ts, ts[1:]) if gap(a) * gap(b) <= 0]
    assert len(roots) == 1 and isclose(roots[0], pi / 4, abs_tol=1e-3)
    w = side / (k * cos(pi / 4) + sin(pi / 4))
    return k * w * w


# The question, against the bank when the vnt repo is there
sols = search(9, 2, 6)
assert sols == [[(3, 9), (9, 3), (6, 0), (0, 6)]] and shoelace(sols[0]) == 36
assert near(by_tilt(9, 2), 36)
choices = [18, 24, 27, 36, 54]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())['questions'] if q['id'] == 'c1-868')
    assert [int(c.strip('\\()')) for c in q['choices']] == choices and choices[q['correct_index']] == 36

# Solution 1: at ANY tilt the legs are x, y and 2x, 2y, top = y + 2x, right = x + 2y
d = lambda u, v: hypot(u[0] - v[0], u[1] - v[1])
for deg in range(1, 90):
    a = deg * pi / 180
    x, y = 3 * cos(a), 3 * sin(a)
    w, h = y + 2 * x, x + 2 * y
    E, F, G, H = (y, h), (w, x), (2 * x, 0), (0, 2 * y)
    assert near(d(E, F), 6) and near(d(F, G), 3) and near(d(G, H), 6) and near(d(H, E), 3)
    assert near((F[0] - E[0]) * (G[0] - F[0]) + (F[1] - E[1]) * (G[1] - F[1]), 0)
    assert near(w, h) == (deg == 45)  # "at any other tilt, the box isn't a square"
assert 3 * 3 == 9 and 81 - 9 - 36 == 36

# Solution 2: E = (-d, 4.5) and F = (4.5, f) from the center, |f| = d: same lean gives equal legs, else a square
for i in range(1, 45):
    e = i / 10
    for se in (1, -1):
        E = (se * e, 4.5)
        F, F2 = (4.5, se * e), (4.5, -se * e)
        assert near(4.5 - E[0], 4.5 - F[1])  # equal legs at B
        G2 = (-E[0], -4.5)
        assert near(d(E, F2), d(F2, G2))     # one toward B, one away: a square


def boxes(n, a):
    """Rectangle (a,n)(n,a)(n-a,0)(0,n-a) on an n by n grid: whole and half boxes, by sampling each box."""
    inside = lambda x, y: x + y >= n - a and x + y <= n + a and abs(x - y) <= n - a
    full = half = 0
    for i in range(n):
        for j in range(n):
            m = 20
            c = sum(inside(i + (u + .3) / m, j + (v + .6) / m) for u in range(m) for v in range(m)) / m / m
            full += c == 1
            half += abs(c - .5) < .06
            assert c in (0, 1) or abs(c - .5) < .06
    return full, half


assert boxes(3, 1) == (1, 6) and (1 + 6 / 2) * 9 == 36

# Traps
assert 3 * 6 == 18 and 9 * 3 == 27 and 9 * 6 == 54 and near(3 * sqrt(2) * 6 * sqrt(2), 36)
assert 24 / 2 == 12 and 3 ** 2 + 3 ** 2 == 18 != 12

# Variant: side 20, EF = 3 FG
sols = search(20, 3, 2)
assert sols == [[(5, 20), (20, 5), (15, 0), (0, 15)]] and shoelace(sols[0]) == 150
assert near(by_tilt(20, 3), 150) and 400 - 25 - 225 == 150
assert boxes(4, 1) == (2, 8) and (2 + 8 / 2) * 25 == 150

n = sum(len(s['lines']) for s in json.loads((HERE / 'narration.json').read_text())['scenes'])
assert n <= 60
print(f'ok: answer 36 (D), variant 150, {n} lines')

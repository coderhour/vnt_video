"""Checks every number in the video (c5-125). Runs from any directory."""
import json
from math import cos, sin, pi, hypot, sqrt, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda x, y: isclose(x, y, abs_tol=1e-7)


def cut(r, t):
    """Tangent line x cos t + y sin t = r cuts the top right corner (r, r) of the square: legs a (top), b (right)."""
    return r - (r - r * sin(t)) / cos(t), r - (r - r * cos(t)) / sin(t)


def area_by_search(r, hyp):
    """Independent of the algebra: turn the tangent line until the long side has the given length."""
    areas = []
    n = 20000
    f = lambda t: hypot(*cut(r, t)) - hyp
    ts = [1e-4 + (pi / 2 - 2e-4) * i / n for i in range(n + 1)]
    for lo, hi in zip(ts, ts[1:]):
        if f(lo) * f(hi) < 0:
            for _ in range(80):
                mid = (lo + hi) / 2
                lo, hi = (mid, hi) if f(lo) * f(mid) > 0 else (lo, mid)
            a, b = cut(r, lo)
            assert 0 < a < r and 0 < b < r
            areas.append(a * b / 2)
    assert len(areas) == 2 and near(*areas)  # a triangle and its mirror image
    return areas[0]


# The question, against the bank when the vnt repo is there
assert near(area_by_search(10, 9), 10)
choices = [10, 15, 20, 30, 40]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())['questions'] if q['id'] == 'c5-125')
    assert [int(c.strip('\\()')) for c in q['choices']] == choices and choices[q['correct_index']] == 10

# Figure: circle center O = (0, 0), radius 10, corner C = (10, 10)
a, b = (11 + sqrt(41)) / 2, (11 - sqrt(41)) / 2
P, Q = (10 - a, 10), (10, 10 - b)
k = (10 - a) / 9
S = (P[0] + k * (Q[0] - P[0]), P[1] + k * (Q[1] - P[1]))
T, R = (0, 10), (10, 0)
d = lambda u, v: hypot(u[0] - v[0], u[1] - v[1])
assert near(d(P, Q), 9) and near(d(S, (0, 0)), 10)
assert near(S[0] * (Q[0] - P[0]) + S[1] * (Q[1] - P[1]), 0)  # radius meets the line at a right angle
assert near(d(P, T), d(P, S)) and near(d(Q, R), d(Q, S))

# Solution 1: perimeter, then the (a+b) square
assert near(a + b + 9, 20) and near(a + b, 11) and near(a * a + b * b, 81)
assert 11 ** 2 == 121 and 121 - 81 == 40 and near(2 * a * b, 40) and near(a * b / 2, 10)

# Solution 2: 10 x 10 square minus two copies of triangle OPQ
tri = lambda u, v, w: abs((v[0] - u[0]) * (w[1] - u[1]) - (w[0] - u[0]) * (v[1] - u[1])) / 2
O = (0, 0)
assert near(tri(O, T, P), tri(O, S, P)) and near(tri(O, R, Q), tri(O, S, Q))
assert near(tri(O, P, Q), 45) and 100 - 2 * 45 == 10

# Traps: area = (a+b)^2 - 81 over 4; test choices B and D
assert near(a * b, 20) and near(2 * a * b, 40)
assert 121 - 4 * 15 == 61 and 121 - 4 * 30 == 1

# Variant: side 40, long side 17
assert near(area_by_search(20, 17), 60)
assert 40 - 17 == 23 and 23 ** 2 == 529 and 17 ** 2 == 289 and 529 - 289 == 240 and 240 // 4 == 60
assert 20 * 20 - 20 * 17 == 60 and 8 + 15 == 23 and 8 ** 2 + 15 ** 2 == 17 ** 2 and 8 * 15 / 2 == 60

n = sum(len(s['lines']) for s in json.loads((HERE / 'narration.json').read_text())['scenes'])
assert n <= 60
print(f'ok: answer 10 (A), variant 60, {n} lines')
print(f'a={a:.4f} b={b:.4f} P={P} Q={Q} S={S}')

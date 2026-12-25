"""Checks for 2026-12-24-two-turned-squares. Run from anywhere: python3 verify.py"""
import json
import math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def square(s, t):
    """Corners (y up, counterclockwise) of a side-s square centred at O, turned t radians."""
    h = s / 2
    return [(x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t))
            for x, y in [(h, h), (-h, h), (-h, -h), (h, -h)]]


def edges(p):
    return list(zip(p, p[1:] + p[:1]))


def side(a, b, p):
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])


def clip(poly, by):
    """Sutherland-Hodgman: poly inside convex `by`."""
    for a, b in edges(by):
        out = []
        for p, q in edges(poly):
            sp, sq = side(a, b, p), side(a, b, q)
            if sp >= 0:
                out.append(p)
            if sp * sq < 0:
                k = sp / (sp - sq)
                out.append((p[0] + k * (q[0] - p[0]), p[1] + k * (q[1] - p[1])))
        poly = out
    return poly


def area(p):
    return sum(a[0] * b[1] - a[1] * b[0] for a, b in edges(p)) / 2


def per(p):
    return sum(math.dist(a, b) for a, b in edges(p))


def outside(p, q):
    """Length of p's boundary outside q, by fine sampling (independent of the hidden-piece argument)."""
    n, tot = 20000, 0.0
    for a, b in edges(p):
        hit = 0
        for i in range(n):
            k = (i + .5) / n
            m = (a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1]))
            hit += any(side(c, d, m) < 0 for c, d in edges(q))
        tot += math.dist(a, b) * hit / n
    return tot


def solve(s, target):
    lo, hi = 0.0, math.pi / 4  # overlap shrinks from s^2 to the 45-degree minimum
    assert area(clip(square(s, 0), square(s, hi - 1e-9))) < target < s * s
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if area(clip(square(s, 0), square(s, mid))) > target else (lo, mid)
    t = lo
    A, B = square(s, 0), square(s, t)
    o = clip(A, B)
    assert len(o) == 8
    # Solution 1, exact
    P = F(target) / (F(1, 2) * F(s, 2))
    ans = 8 * s - P
    assert abs(per(o) - P) < 1e-6
    assert abs(outside(A, B) + outside(B, A) - ans) < 1e-2
    # Solution 2, exact: x+y+z=s, 2xy = s^2-target, x^2+y^2=z^2
    z = F(target) / (2 * s)
    assert (s - z) ** 2 == z * z + (s * s - target)
    assert 8 * (s - z) == ans and 8 * z == P
    assert all(abs(math.dist(a, b) - z) < 1e-6 for a, b in edges(o))
    # each octagon side is s/2 from O and the foot of that height lies inside the side
    for a, b in edges(o):
        L2 = math.dist(a, b) ** 2
        k = -(a[0] * (b[0] - a[0]) + a[1] * (b[1] - a[1])) / L2
        assert 0 < k < 1 and abs(side(a, b, (0, 0)) / math.sqrt(L2) - s / 2) < 1e-6
    # legs of a tip are real: roots of k^2-(s-z)k+xy
    xy, sm = F(s * s - target, 2), s - z
    d = math.sqrt(sm * sm - 4 * xy)
    x, y = (float(sm) - d) / 2, (float(sm) + d) / 2
    assert x > 0
    # along the unturned right side: tip leg, octagon side, tip leg = s
    ys = sorted([p[1] for p in o if abs(p[0] - s / 2) < 1e-6])
    assert len(ys) == 2
    ends = sorted([ys[0] + s / 2, s / 2 - ys[1]])
    assert abs(ends[0] - x) < 1e-6 and abs(ends[1] - y) < 1e-6
    # mirror through O and an octagon corner (angle t/2) swaps the two squares
    refl = [(p[0] * math.cos(t) + p[1] * math.sin(t), p[0] * math.sin(t) - p[1] * math.cos(t)) for p in A]
    assert all(min(math.dist(r, b) for b in B) < 1e-9 for r in refl)
    assert any(abs(math.atan2(p[1], p[0]) - t / 2) < 1e-6 for p in o)
    return ans, P, z, x, y, t, A, B, o


ans, P, z, x, y, t, A, B, o = solve(6, 33)
assert (ans, P, z, 6 - z) == (26, 22, F(11, 4), F(13, 4))
CH = [22, 24, 26, 48, 70]
assert CH.index(ans) == 2
assert CH[0] == P and CH[1] == 4 * 6 and CH[3] == 2 * 24 and CH[4] == 48 + P and ans - 24 == 2
bank = ROOT.parent / 'vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json'
if bank.exists():
    raw = bank.read_text()
    i = raw.index('"c2-071"')
    assert 'octagon with area' in raw[i - 4000:i + 4000]
v = solve(10, 90)
assert (v[0], v[1]) == (44, 36)

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
for l in lines:
    assert len(n['captions'].get(l, l).replace('<short pause> ', '')) <= 105, l
m = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(m['title']) <= 60 and m['title'] == n['title']

if __name__ == '__main__':
    print('answer', ans, 'P', P, 'z', z, 'x', round(x, 4), 'y', round(y, 4), 'turn', round(math.degrees(t), 3),
          '| variant', v[0], v[1], 'turn', round(math.degrees(v[5]), 3), '| lines', len(lines), 'title', len(m['title']))
    for nm, pts in (('A', A), ('B', B), ('oct', o), ('variant B', v[6 + 1]), ('variant oct', v[8])):
        k, side_px = (100, 6) if 'variant' not in nm else (60, 10)
        print(nm, f'[{k} px/unit, y DOWN, O=(0,0)]', [(round(a * k, 1), round(-b * k, 1)) for a, b in pts])

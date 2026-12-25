"""Checks every number and coordinate of this video. Exact where rational; run from anywhere."""
import json
from fractions import Fraction as F
from math import hypot, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def bisect(f, lo, hi):
    """Root of f on [lo, hi] (sign change required)."""
    assert f(lo) * f(hi) < 0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(lo) * f(mid) > 0 else (lo, mid)
    return lo


def line_dist(p, a, b):
    return abs((b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])) / hypot(b[0]-a[0], b[1]-a[1])


def blind(a, b):
    """No formulas from the lesson: find the height that admits an inscribed circle, then each center, by bisection."""
    def off(h):  # center at mid-height touches both bases; does it touch the leg?
        return line_dist((0, h/2), (a/2, h), (b/2, 0)) - h/2
    h = bisect(off, 1e-6, 10*b)
    y = bisect(lambda y: hypot(b/2, y) - hypot(a/2, h-y), -10*b, 10*b)
    return h, h/2, y


def lesson(a, b):
    """Solution 1 (exact) and solution 2 (exact)."""
    p, q = F(a, 2), F(b, 2)
    leg, w = p+q, q-p
    h = F(round(sqrt(leg**2 - w**2)))
    assert h**2 == leg**2 - w**2
    # q^2 + d^2 = p^2 + (h+d)^2, d = distance below the long base
    d = (q**2 - p**2 - h**2) / (2*h)
    assert q**2 + d**2 == p**2 + (h+d)**2
    mid = (p+q)/2
    gap2 = mid * w / h  # quarter turn: h across, w down
    assert h/2 + d == gap2
    return leg, w, h, d, mid, gap2


# --- the question
h, yi, yo = blind(2, 18)
assert isclose(h, 6) and isclose(yi, 3) and isclose(yo, -11/3) and isclose(yi-yo, 20/3)
leg, w, H, d, mid, gap = lesson(2, 18)
assert (leg, w, H, d, mid, gap) == (10, 8, 6, F(11, 3), 5, F(20, 3))
assert 10**2 - 8**2 == 36 and 81 == 37 + 12*d and 12*d == 44
assert F(5, 6)*8 == F(40, 6) == F(20, 3) and F(9, 3) + F(11, 3) == F(20, 3)
assert 6 < sqrt(37) < 6.1 < 9
# (far corner)^2 - (near corner)^2 = 44 + 12y grows going up, so sliding up does make it worse
assert all((81 + y*y) - (1 + (6-y)**2) == 44 + 12*y for y in range(-9, 10))
R2 = F(850, 9)
assert 81 + d**2 == 1 + (6+d)**2 == R2

bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json').read_text())
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c5-059' and 'choices' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)
q = find(bank)
assert q['correct_index'] == 3 and 'frac{20}{3}' in q['choices'][3]

# --- traps: A 2/3, B 3, C 11/3, E 9
assert d - 3 == F(2, 3) and H/2 == 3 and F(18, 2) == 9

# --- variant 16, 64
h, yi, yo = blind(16, 64)
assert isclose(h, 32) and isclose(yi, 16) and isclose(yo, 1) and isclose(yi-yo, 15)
assert lesson(16, 64) == (40, 24, 32, -1, 20, 15)
assert 40**2 - 24**2 == 32**2 and F(20, 32)*24 == 15 and 16 + 1 == 17
assert 32**2 + 1 == 8**2 + 31**2 == 1025

# --- figures (pixels in brief.md): P(x, y) = (ox + s*x, oy - s*y)
def px(ox, oy, s, x, y):
    return round(ox + s*float(x)), round(oy - s*float(y))
def fits(ox, oy, s, cy, R):
    assert ox-s*R > 60 and ox+s*R < 980 and oy-s*(cy+R) > 140 and oy-s*(cy-R) < 850
main = (480, 360, 34)
fits(*main, -11/3, sqrt(R2))
assert [px(*main, *p) for p in [(-1, 6), (1, 6), (9, 0), (-9, 0), (0, 3), (0, -d), (5, 3), (0, 0)]] == \
    [(446, 156), (514, 156), (786, 360), (174, 360), (480, 258), (480, 485), (650, 258), (480, 360)]
zoom = (490, 640, 48)
assert [px(*zoom, *p) for p in [(-1, 6), (1, 6), (9, 0), (-9, 0), (0, 3)]] == \
    [(442, 352), (538, 352), (922, 640), (58, 640), (490, 496)]
var = (480, 490, 10)
fits(*var, 1, sqrt(1025))
assert [px(*var, *p) for p in [(-8, 32), (8, 32), (32, 0), (-32, 0), (0, 16), (0, 1), (20, 16)]] == \
    [(400, 170), (560, 170), (800, 490), (160, 490), (480, 330), (480, 480), (680, 330)]
# inner circle's touch point on the right leg: 1 from the top corner, 9 from the bottom one
t = (1 + F(1, 10)*8, 6 - F(1, 10)*6)
assert t == (F(9, 5), F(27, 5)) and t[0]**2 + (t[1]-3)**2 == 9
# quarter turn of the leg from its middle: 6 left, 8 down, passing through the outer center
assert 8*(-6) + (-6)*(-8) == 0 and (5 - F(5, 6)*6, 3 - F(5, 6)*8) == (0, -d)

# --- script limits
scenes = json.loads((HERE/'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 100
meta = json.loads((ROOT/'videos'/HERE.name/'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description']
print('all checks pass;', len(lines), 'lines; longest', max(map(len, lines)), '; title', len(meta['title']))

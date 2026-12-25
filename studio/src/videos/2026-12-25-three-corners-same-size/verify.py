"""Checks every number in the video. Run from anywhere: python3 verify.py"""
import json
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
eq = lambda a, b: isclose(a, b, abs_tol=1e-9)
r5, r3 = sqrt(5), sqrt(3)


def shoelace(*p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def areas(w, h, be, df):
    """A(0,0) B(w,0) C(w,h) D(0,h); returns ABE, ECF, FDA, AEF."""
    A, B, C, D, E, F = (0, 0), (w, 0), (w, h), (0, h), (w, be), (df, h)
    return shoelace(A, B, E), shoelace(E, C, F), shoelace(F, D, A), shoelace(A, E, F)


def solve(w, h, k):
    """Independent numeric search: ABE = FDA fixes DF from BE; bisect BE until ECF = k * ABE (ECF - k*ABE falls as BE grows)."""
    lo, hi = 0.0, float(h)
    for _ in range(200):
        be = (lo + hi) / 2
        a, c, _, _ = areas(w, h, be, w * be / h)
        lo, hi = (be, hi) if c > k * a else (lo, be)
    return be, w * be / h


# answer
be, df = solve(6, 4, 1)
abe, ecf, fda, aef = areas(6, 4, be, df)
x = (3 - r5) / 2
assert eq(be, 4 * x) and eq(df, 6 * x) and eq((1 - x) ** 2, x) and eq(x * x - 3 * x + 1, 0)
assert eq(abe, ecf) and eq(ecf, fda) and eq(abe, 12 * x) and eq(abe, 18 - 6 * r5) and eq(aef, 18 * r5 - 30)
assert (3 + r5) / 2 > 2
vals = [18 - 6 * r5, 18 * r5 - 30, 12 * r5 - 12, 30 - 6 * r5, 6 * r5 + 6]


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-149':
            return o
        o = list(o.values())
    return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None


q = find(json.loads(BANK.read_text()))
val = lambda s: eval(s.strip('\\()').replace('\\sqrt5', '*r5'))
assert all(eq(val(c), v) for c, v in zip(q['choices'], vals)) and q['correct_index'] == vals.index(min(vals, key=lambda v: abs(v - aef))) == 1

# test with midpoints
assert areas(6, 4, 2, 3)[:3] == (6, 3, 6)

# solution 2
P = 36 - 12 * r5
overlap = be * df
assert eq(6 * be, P) and eq(4 * df, P) and eq((4 - be) * (6 - df), P)
assert eq(3 * P - 24, overlap) and eq(P * P, 24 * overlap) and eq(P * P, 72 * P - 576)
assert 36 * 36 - 576 == 720 == 144 * 5 and eq((P - 36) ** 2, 720) and 36 + 12 * r5 > 24 and eq(P / 2, vals[0])

# traps
corner = abe
assert 3 * corner > 12 > aef and all(v > 12 for v in vals[2:])
assert eq(24 - 2 * corner, vals[2]) and eq(24 - corner, vals[4]) and eq(12 + corner, vals[3]) and eq(corner, vals[0])
assert 12 * 2 - 12 == 12 and 30 - 6 * 3 == 12 and 6 * 2 + 6 == 18  # C and E: root 5 > 2; D: root 5 < 3

# variant: 5 by 4, ECF = 2 * ABE = 2 * FDA
vb, vd = solve(5, 4, 2)
a, c, d, m = areas(5, 4, vb, vd)
y = 2 - r3
assert eq(vb, 4 * y) and eq(vd, 5 * y) and eq(a, 10 * y) and eq(d, 10 * y) and eq(c, 20 * y) and eq(y * y - 4 * y + 1, 0)
assert eq(a + c + d, 80 - 40 * r3) and eq(m, 40 * r3 - 60) and 2 + r3 > 1

# figure pixels in brief.md (130 px per unit, A at (120, 750))
px = lambda u, v: (round(120 + 130 * u), round(750 - 130 * v))
assert (px(6, be), px(df, 4), px(5, vb), px(vd, 4)) == ((900, 551), (418, 230), (770, 611), (294, 230))

# script structure
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and not set(nar['captions']) - set(lines)
assert max(len(nar['captions'].get(l, l)) for l in lines) <= 100
assert sum('Vantee' in l for l in lines) == 1 and len(nar['title']) <= 60
print('all checks pass;', len(lines), 'lines')

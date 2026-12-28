"""Verify amc_practice_amc8_mixed_template:c1-823: dog on a 10 m leash tied to P, the middle of a 12 m side of a 12 x 4 shed.
Answer 58 pi (C, index 2). Variant shed 16 x 7, leash 14 -> 116 pi.
Brute force: fine grid, shortest leash path around the shed (straight, or through 1 or 2 corners), cells within the leash length."""
import json, math, re
import numpy as np

BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json'


def find(o, i):
    if isinstance(o, dict):
        if o.get('id') == i:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r:
                return r


q = find(json.load(open(BANK)), 'c1-823')
CH = [int(re.search(r'\d+', c).group()) for c in q['choices']]
assert CH == [50, 54, 58, 66, 100] and q['correct_index'] == 2


def visible(X, Y, qx, qy, W, H, e=1e-9):
    """segment (X,Y)->(qx,qy) misses the open shed (-W/2..W/2) x (-H..0)"""
    dx, dy = qx - X, qy - Y
    t0, t1, ok = np.zeros_like(X), np.ones_like(X), np.ones(X.shape, bool)
    for p, r in ((-dx, X + W / 2 - e), (dx, W / 2 - e - X), (-dy, Y + H - e), (dy, -e - Y)):
        par = np.abs(p) < 1e-15
        ok &= ~(par & (r < 0))
        s = np.where(par, 0.0, r / np.where(par, 1.0, p))
        t0 = np.where(~par & (p < 0), np.maximum(t0, s), t0)
        t1 = np.where(~par & (p > 0), np.minimum(t1, s), t1)
    return ~(ok & (t0 < t1))


def reach(W, H, L, step=0.02):
    """P = (0, 0) on the front wall y = 0; front is y > 0."""
    g = np.arange(-L - 1, L + 1, step) + step / 2
    X, Y = np.meshgrid(g, g)
    h = W / 2
    best = np.full(X.shape, np.inf)
    for (cx, cy), d0 in {(0., 0.): 0, (h, 0.): h, (-h, 0.): h, (h, -H): h + H, (-h, -H): h + H}.items():
        d = d0 + np.hypot(X - cx, Y - cy)
        best = np.where(visible(X, Y, cx, cy, W, H) & (d < best), d, best)
    inside = (abs(X) < h) & (Y < 0) & (Y > -H)
    m = (best <= L) & ~inside
    a = step * step / math.pi                   # areas in units of pi
    front, side = m & (Y > 0), m & (Y < 0) & (Y > -H)
    behind = m & (Y < -H)
    return [z.sum() * a for z in (m, front, side & (X > 0), side & (X < 0), behind, m & (X > 0))]


tot, front, right, left, behind, half = reach(12, 4, 10)
print('main', [round(v, 2) for v in (tot, front, right, left, behind, half)])
for v, want in ((tot, 58), (front, 50), (right, 4), (left, 4), (behind, 0), (half, 29)):
    assert abs(v - want) < 0.08
assert CH[2] == 58
# spoken steps
assert 10 * 10 == 100 and 100 / 2 == 50 and 12 / 2 == 6 and 10 - 6 == 4 and 4 * 4 / 4 == 4 and 50 + 4 + 4 == 58
assert 10 - 6 == 4 == 4                          # leftover = the short wall: just touches the back corner
assert 100 / 4 == 25 and 25 + 4 == 29 and 2 * 29 == 58
# traps
assert 50 == CH[0] and 50 + 4 == CH[1] and 4 * 4 / 2 == 8 and 50 + 8 + 8 == CH[3] and 100 == CH[4]
# pre-pause: slack leash, dog standing IDLE_D shed-metres from P. Reading that distance as the leash:
IDLE_D = 6.6
for g in (IDLE_D ** 2 / 2, IDLE_D ** 2, IDLE_D ** 2 / 2 + 2 * (IDLE_D - 6) ** 2 / 4):
    assert min(CH, key=lambda c: abs(c - g)) != 58, g
# variant
vt, vf, vr, vl, vb, _ = reach(16, 7, 14)
print('variant', [round(v, 2) for v in (vt, vf, vr, vl, vb)])
for v, want in ((vt, 116), (vf, 98), (vr, 9), (vl, 9), (vb, 0)):
    assert abs(v - want) < 0.12
assert 14 * 14 == 196 and 196 / 2 == 98 and 16 / 2 == 8 and 14 - 8 == 6 < 7 and 36 / 4 == 9 and 2 * 9 == 18 and 98 + 18 == 116
# px figures: main 35 px/m, variant 26 px/m, both with P = (480, 490), front is up; full circle (trap E) ends above the captions
assert (480 - 350, 480 + 350, 490 - 350, 490 + 140, 490 + 350) == (130, 830, 140, 630, 840)
assert (480 - 14 * 26, 480 + 14 * 26, 490 - 14 * 26, 490 + 7 * 26) == (116, 844, 126, 672)
print('OK 58 pi (C), variant 116 pi')

"""c1-718: cone (slant 12, base radius 3) rolls around its fixed tip. Turns about its own center line before it is back?
Counted as: how often a painted stripe is down on the table again. Simulated in 3D. Variant: slant 20, base 8 across."""
import math, re
from fractions import Fraction as F

import json, os
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
_L = {s['id']: s['lines'] for s in _n['scenes']}


def said(scene, i, *bits):
    """Every computed value must be in the shown caption of that line (numbers converted by the shared caption code)."""
    import sys
    sys.path.insert(0, '/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts')
    import tts
    t = _L[scene][i]; c = _n['captions'].get(t) or tts.caption(t, True)
    for b in bits:
        assert re.search(r'(?<![\d/])' + re.escape(str(b)) + r'(?![\d/])', c), (scene, i, b, c)


CH = [2, 3, 4, 6, 8]; CORRECT = 2


def simulate(L, r, n=40000):
    """Roll without slipping: each instant is a rotation about the contact line (its points are at rest).
    Tip at the origin; follow the rim end of the stripe with Rodrigues' rotation. Count its touchdowns in one trip round."""
    a = math.asin(r / L); dth = 2 * math.pi / n
    # axis point at distance d: height d sin a, horizontal distance d cos a -> w * d sin a = dth * d cos a
    dphi = dth * math.cos(a) / math.sin(a)
    p = [L, 0.0, 0.0]; z = []
    for k in range(n):
        th = (k + .5) * dth; u = (math.cos(th), math.sin(th), 0.0); c, s = math.cos(-dphi), math.sin(-dphi)
        d = sum(x * y for x, y in zip(u, p))
        cr = (u[1]*p[2]-u[2]*p[1], u[2]*p[0]-u[0]*p[2], u[0]*p[1]-u[1]*p[0])
        p = [p[i]*c + cr[i]*s + u[i]*d*(1-c) for i in range(3)]; z.append(p[2])
    assert min(z) > -1e-2                                   # the stripe never goes under the table
    downs = [k for k in range(1, n) if z[k] < 1e-2 and z[k] <= z[k-1] and z[k] < z[(k+1) % n]]
    if math.dist(p, (L, 0, 0)) < .05 and not (downs and downs[-1] > n - 50): downs.append(n)
    assert math.dist(p, (L, 0, 0)) < .05                    # home exactly after one trip
    return len(downs)


ans = simulate(12, 3); var = simulate(20, 4)
assert ans == CH[CORRECT] == 4 and var == 5
path, rim = 2 * 12, 2 * 3
assert F(path, rim) == ans and F(rim, path) == F(1, 4)      # slice of the unrolled paper = a quarter circle (90 degrees)
said('question', 2, 12, 3); said('question', 4, *CH)
said('sol1-path', 4, f'{path}π'); said('sol1-turn', 0, f'{rim}π'); said('sol1-turn', 3, ans); said('sol2', 5, ans)
# traps
assert F(path // 2, rim) == CH[0]; said('traps', 0, CH[0], f'{path//2}π', f'{rim}π')
assert F(2 * 24, rim) == CH[4]; said('traps', 2, CH[4], 24)
assert CH[1] == 3; said('traps', 4, CH[1], f'{3*rim}π'); assert 3 * rim < path
assert CH[3] == 2 * 3; said('traps', 5, CH[3], f'{6*rim}π'); assert 6 * rim > path
# variant
assert F(40, 8) == var == F(20, 4); said('variant', 1, 20, 8); said('variant-answer', 0, 4, '8π'); said('variant-answer', 1, 20, '40π'); said('variant-answer', 3, var)
# pre-pause cone, off scale: slant 420 px, base radius 160 px; variant 420 / 130 px
v = 420 / 160; assert min(CH, key=lambda c: abs(c - v)) != ans, v
assert abs(420 / 130 - var) > 1
# true-scale top view, 25 px per cm (brief): base centre at L cos^2 a, ellipse half-width r sin a along, r across
a = math.asin(3 / 12); assert abs(12 * math.cos(a)**2 - 11.25) < 1e-9 and abs(3 * math.sin(a) - .75) < 1e-9
# added by the checker
said('sol1-path', 2, 12); said('sol1-path', 3, 12); said('sol1-turn', 2, f'{rim}π', f'{path}π'); said('sol2', 3, 12, f'{path}π'); said('sol2', 2, f'{rim}π')
said('traps', 3, 24, 12); said('variant-answer', 2, '40π', '8π'); said('variant-answer', 4, 20, 4)
assert simulate(24, 3) == CH[4]                                # trap E done as told: a path of radius 24
print('OK: 4 turns; variant 5')

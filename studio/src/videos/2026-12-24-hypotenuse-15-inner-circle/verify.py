"""c1-801: perimeter of a right triangle with hypotenuse 15 and inside circle of radius 3."""
import json
from math import hypot, isqrt, isclose
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'
d = json.load(open(BANK)); q = next(x for x in (d['questions'] if isinstance(d, dict) else d) if x['id'] == 'c1-801')
CH = [int(c.strip('\\()')) for c in q['choices']]; assert CH == [18, 30, 33, 36, 42]


def inradius(a, b):
    """numeric, no tangent-piece formula: the circle centred (t, t) touches both legs; find t whose distance to the hypotenuse is t"""
    lo, hi = 0., min(a, b) / 2
    for _ in range(100):
        t = (lo + hi) / 2
        lo, hi = (t, hi) if (a*b - b*t - a*t) / hypot(a, b) > t else (lo, t)
    return lo


from math import sin, cos, pi


def perims(c, r, n=20000):
    """scan every right triangle with hypotenuse c (angle 0..45 degrees), bisect where the inside radius crosses r"""
    f = lambda t: inradius(c*cos(t), c*sin(t)) - r
    out, prev = [], None
    for i in range(1, n // 10 + 1):
        t = pi/4 * i / (n // 10); v = f(t)
        if prev is not None and prev[1] < 0 <= v:
            lo, hi = prev[0], t
            for _ in range(60):
                m = (lo + hi) / 2; lo, hi = (m, hi) if f(m) < 0 else (lo, m)
            out.append((c*sin(hi), c*cos(hi), c + c*sin(hi) + c*cos(hi)))
        prev = (t, v)
    return out


P = perims(15, 3); print(P); assert len(P) == 1
assert isclose(P[0][0], 9, abs_tol=1e-6) and isclose(P[0][1], 12, abs_tol=1e-6)
assert [i for i, c in enumerate(CH) if isclose(c, P[0][2], abs_tol=1e-6)] == [q['correct_index']] == [3]
# solution 1 and 2
assert 3 + 15 == 18 and 2*18 == 36
assert (3*3, 3*4, 3*5) == (9, 12, 15) and 9*9 + 12*12 == 15*15 and (9-3, 12-3) == (6, 9) and 6+9 == 15 and 9+12+15 == 36
# six pieces from coordinates: square corner (0,0), top (0,9), right (12,0), center (3,3); foot of the center on the long side
k = (9*12 - 9*3 - 12*3) / 15**2; F = (3 + k*9, 3 + k*12)
x, y = hypot(F[0], F[1] - 9), hypot(F[0] - 12, F[1])
assert isclose(x, 9-3) and isclose(y, 12-3) and isclose(x + y, 15) and isclose(2*(3 + x + y), 36)
# traps as spoken
assert CH[2] == 15 + 15 + 3                  # one piece of 3
assert CH[1] == 2*15                         # square corner forgotten
assert CH[0] == 3 + 15                       # one piece per corner
assert CH[4] == 30 + 4*3 and 4*3 == 12       # all four sides of the little square
# variant: hypotenuse 50, radius 10
W = perims(50, 10); assert len(W) == 1 and isclose(W[0][2], 120, abs_tol=1e-6)
assert 10+50 == 60 and 2*60 == 120 and 30**2 + 40**2 == 50**2 and 30+40+50 == 120 and isclose(inradius(30, 40), 10)
# recap rule on many right triangles
assert all(isclose(a+b+hypot(a, b), 2*(hypot(a, b) + inradius(a, b))) for a in range(1, 40) for b in range(1, 40))
# off-scale figure before the pause: legs 220 and 660 px
w, h = 660, 220; R = inradius(w, h); per = w + h + hypot(w, h); print('r px', R)
for ruler in (hypot(w, h)/15, R/3):
    e = per / ruler; n = min(CH, key=lambda c: abs(c - e)); print('ruler gives', round(e, 1), 'nearest', n); assert n != 36
print('ok')

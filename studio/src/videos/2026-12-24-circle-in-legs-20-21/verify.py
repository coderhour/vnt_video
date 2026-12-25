"""c1-794: radius of the circle inside a right triangle with legs 20 and 21."""
import json
from math import hypot, isqrt, isclose
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'
d = json.load(open(BANK)); q = next(x for x in (d['questions'] if isinstance(d, dict) else d) if x['id'] == 'c1-794')
CH = [int(c.strip('\\()')) for c in q['choices']]; assert CH == [3, 6, 9, 10, 12]


def inradius(a, b):
    """numeric, no tangent-piece formula: the circle centred (t, t) touches both legs; find t whose distance to the hypotenuse is t"""
    lo, hi = 0., min(a, b) / 2
    for _ in range(100):
        t = (lo + hi) / 2
        lo, hi = (t, hi) if (a*b - b*t - a*t) / hypot(a, b) > t else (lo, t)
    return lo


r = inradius(20, 21)
assert [i for i, c in enumerate(CH) if isclose(c, r)] == [q['correct_index']] == [1]
# solution 1
assert 20**2 == 400 and 21**2 == 441 and 400 + 441 == 841 == 29*29
assert 20 + 21 == 41 and 41 - 29 == 12 and 12 / 2 == 6 and (20-6) + (21-6) == 29
def pieces(a, b):
    """tangent pieces from coordinates: C (0,0), legs to (b,0) and (0,a); foot of the center on the long side"""
    t = inradius(a, b); c = hypot(a, b); k = (a*b - a*t - b*t) / c**2; F = (t + k*a, t + k*b)
    return a - t, hypot(F[0], F[1] - a), b - t, hypot(F[0] - b, F[1])
p = pieces(20, 21); assert isclose(p[0], p[1]) and isclose(p[2], p[3]) and isclose(p[0] + p[2], 29)    # equal pieces from each corner cover the long side
# solution 2
assert 20*21/2 == 210 and 20+21+29 == 70 and 70/2 == 35 and 210/35 == 6
# traps as spoken
left = lambda c: (20-c, 21-c, 41-2*c)
two_r = 41 - 29
assert two_r == CH[4] and two_r / 4 == CH[0] and 29 - 20 == CH[2] and 20 / 2 == CH[3]
assert left(9) == (11, 12, 23) and left(10) == (10, 11, 21) and 21 < 23 < 29
assert [c for c in CH if left(c)[2] == 29] == [6]
# variant 24, 32
assert isclose(inradius(24, 32), 8) and 24**2 == 576 and 32**2 == 1024 and 576+1024 == 1600 == 40*40
assert 24+32 == 56 and 56-40 == 16 and 16/2 == 8
# recap rule a + b = c + 2r on many right triangles
assert all(isclose(a+b, hypot(a, b) + 2*inradius(a, b)) for a in range(1, 40) for b in range(1, 40))
# off-scale figure before the pause: 20-leg 300 px, 21-leg 660 px
w, h = 660, 300; R = inradius(w, h); print('r px', R)
for ruler in (h/20, w/21):
    e = R / ruler; n = min(CH, key=lambda c: abs(c - e)); print('ruler gives', round(e, 1), 'nearest', n); assert n != 6
print('ok', r)

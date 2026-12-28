"""Verify amc_practice_amc8_geometry_template:c1-168: wheel r=2 rolls once around the OUTSIDE of a fixed circle R=10.
Answer 6 (C, index 2). Variant r=3, R=21 -> 8. The roll is simulated (no-slip solved numerically), never assumed."""
import json, re
from math import cos, sin, pi, tau, hypot, isclose

BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'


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


q = find(json.load(open(BANK)), 'c1-168')
CH = [int(re.sub(r'\D', '', c)) for c in q['choices']]
assert CH == [4, 5, 6, 10, 12] and q['correct_index'] == 2


def roll(R, r, inside=False, glued=False, n=20000):
    """Centre goes clockwise from the top. Returns (signed clockwise turns, times the arrow is back to 'down', centre path length)."""
    d = R - r if inside else R + r
    c = lambda t: (d * sin(t), d * cos(t))
    th = path = 0.0                                # clockwise spin so far; the arrow starts pointing at the contact point
    back = 0
    for i in range(n):
        t0, t1, tm = i * tau / n, (i + 1) * tau / n, (i + .5) * tau / n
        (x0, y0), (x1, y1) = c(t0), c(t1)
        path += hypot(x1 - x0, y1 - y0)
        s = 1 if inside else -1                    # contact direction from the wheel's centre
        k = (s * r * sin(tm), s * r * cos(tm))

        def slip(w):                               # slide of the touching point along the track for a clockwise spin step w
            vx, vy = x1 - x0 + w * k[1], y1 - y0 - w * k[0]
            return vx * cos(tm) - vy * sin(tm)
        if glued:
            w = tau / n                            # same rim point stays in contact: arrow direction = contact direction
        else:                                      # slip is linear in w: solve slip(w) = 0
            w = -slip(0) / (slip(1) - slip(0))
        new = th + w
        if int(abs(new) / tau + 1e-6) > int(abs(th) / tau + 1e-6):
            back += 1
        th = new
    return th / tau, back, path


t, back, path = roll(10, 2)
assert isclose(t, 6, abs_tol=1e-5) and back == 6 == CH[2] and isclose(path, 24 * pi, abs_tol=1e-4)   # clockwise like the centre
assert 2 * 2 == 4 and 10 + 2 == 12 and 2 * 12 == 24 and 24 / 4 == 6
# solution 2: rims 20pi / 4pi = 5; the glued trip turns the arrow exactly once, same way (positive = clockwise)
g, gb, _ = roll(10, 2, glued=True)
assert isclose(g, 1, abs_tol=1e-9) and gb == 1 and 2 * 10 == 20 and 20 / 4 == 5 and 5 + 1 == 6
assert t > 0 and g > 0                          # both clockwise, like the centre: that's why the trip ADDS a turn
t1, _, p1 = roll(10, 1)
assert isclose(path / tau, 12, abs_tol=1e-4)     # trap E: the right path over a radius-1 rim
# traps as spoken
assert 20 / 4 == CH[1] and 2 * (10 - 2) == 16 and 16 / 4 == CH[0]
ti, bi, pi_ = roll(10, 2, inside=True)
assert isclose(ti, -4, abs_tol=1e-5) and bi == 4 and isclose(pi_, 16 * pi, abs_tol=1e-4)
assert 24 / 2 == CH[4] and 20 / 2 == CH[3] and 2 * 1 == 2
# variant
t, back, path = roll(21, 3)
assert isclose(t, 8, abs_tol=1e-5) and back == 8 and isclose(path, 48 * pi, abs_tol=1e-3)
assert 21 + 3 == 24 and 2 * 3 == 6 and 48 / 6 == 8 and 21 / 3 + 1 == 8


# pre-pause figures are OFF-scale: drawn radii (px), true labels
def readings(Rp, rp, R, r):
    for name, L in (('path', Rp + rp), ('edge', Rp)):
        yield name + '/drawn wheel', L / rp
        yield name + ', big radius as ruler', L / Rp * R / r
        yield name + ', small radius as ruler', L / rp * r / r


for k, v in readings(190, 130, 10, 2):
    print('question', k, round(v, 2)); assert min(CH, key=lambda c: abs(c - v)) != 6
for k, v in readings(180, 110, 21, 3):
    print('variant', k, round(v, 2)); assert abs(v - 8) > 0.9
# true-scale figure after the pause: 25 px per unit, centre (500, 474)
assert 474 - 14 * 25 == 124 and 474 + 14 * 25 == 824 and 500 - 14 * 25 == 150 and 500 + 14 * 25 == 850   # clear of the chapter pill (y < 114)
# floor scene: radius 100 px rolls 628 px in one turn
assert round(tau * 100) == 628
print('OK 6 (C), variant 8')

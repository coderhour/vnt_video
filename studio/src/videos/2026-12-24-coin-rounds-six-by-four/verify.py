"""c2-522: path of the center of a radius-1 coin rolling around the outside of a 6 by 4 rectangle = 20 + 2 pi.
The center path is measured from scratch as the curve at distance r from the rectangle. Variant: radius 2, 10 by 3."""
import math, re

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


PI = math.pi
CH = [(20, 1), (20, 2), (20, 4), (28, 2), (28, 4)]; CORRECT = 1
val = lambda c: c[0] + c[1] * PI


def center_path(w, h, r, n=40000):
    """Shoot a ray from the middle at each angle, bisect for the point at distance r from the rectangle, add up the steps."""
    def dist(x, y): return math.hypot(max(abs(x) - w/2, 0), max(abs(y) - h/2, 0))
    pts = []
    for k in range(n):
        t = 2 * PI * k / n; c, s = math.cos(t), math.sin(t); lo, hi = 0, w + h + r
        for _ in range(45):
            m = (lo + hi) / 2
            if dist(m * c, m * s) < r: lo = m
            else: hi = m
        pts.append((lo * c, lo * s))
    return sum(math.dist(pts[i], pts[i-1]) for i in range(n))


L = center_path(6, 4, 1); assert abs(L - val(CH[CORRECT])) < 1e-4
assert [i for i, c in enumerate(CH) if abs(val(c) - L) < .01] == [CORRECT]
Lv = center_path(10, 3, 2); assert abs(Lv - (26 + 4 * PI)) < 1e-4
said('question', 1, 1, 6, 4)
s = 2 * (6 + 4); said('sol1-sides', 2, 6, 4, s); said('sol1-corners', 5, '2π'); said('sol1-total', 1, s, '2π')
assert 6 < 2 * PI < 7 and 26 < L < 27; said('sol1-total', 2, 6, 26)
big = 2 * (8 + 6); assert big == 28 and big - 4 * 2 * 1 == s
said('sol2', 1, 8, 6, big); said('sol2', 3, 4 * 2); said('sol2', 4, big, 8, s, '2π'); assert L < big; said('sol2', 6, big)
# traps
said('traps', 0, 20, 'π'); assert CH[0] == (s, 1)              # half a circle of radius 1 = pi
said('traps', 1, 20, '4π'); assert CH[2] == (s, 2 * 2)
assert s + 4 * 2 == 28 and CH[3] == (28, 2); said('traps', 2, 28, '2π', 2)
assert CH[4] == (28, 4); said('traps', 4, 28, '4π')
# variant
assert 10 + 3 + 10 + 3 == 26; said('variant', 0, 2, 10, 3); said('variant-answer', 0, 10, 3, 26); said('variant-answer', 1, 2, '4π'); said('variant-answer', 3, 26, '4π')


def rulers(w, h, r, W, H, rr):
    p = 2 * (W + H) + 2 * PI * rr
    return [p / W * w, p / H * h, p / rr * r]


for v in rulers(6, 4, 1, 400, 280, 120):                       # pre-pause figure, off scale
    assert min(range(5), key=lambda i: abs(val(CH[i]) - v)) != CORRECT, v
for v in rulers(10, 3, 2, 420, 160, 110): assert abs(v - Lv) > 2, (v, Lv)
# added by the checker
said('sol1-sides', 1, 6); said('sol2', 3, 2, 1, 4)


def split_path(w, h, r, n=40000):
    """Same path, walked by position: steps beside a side (straight) and steps round a corner point, measured apart."""
    st = co = 0; prev = None
    for k in range(n + 1):
        t = 2 * PI * k / n; c, s = math.cos(t), math.sin(t); lo, hi = 0, w + h + r
        for _ in range(45):
            m = (lo + hi) / 2
            if math.hypot(max(abs(m*c) - w/2, 0), max(abs(m*s) - h/2, 0)) < r: lo = m
            else: hi = m
        p = (lo * c, lo * s)
        if prev:
            d = math.dist(p, prev); mid = ((p[0]+prev[0])/2, (p[1]+prev[1])/2)
            if abs(mid[0]) > w/2 and abs(mid[1]) > h/2: co += d
            else: st += d
        prev = p
    return st, co


for args, want in (((6, 4, 1), (20, 2*PI)), ((10, 3, 2), (26, 4*PI))):
    assert all(abs(x - y) < .01 for x, y in zip(split_path(*args), want)), args
print('OK: 20 + 2 pi; variant 26 + 4 pi')

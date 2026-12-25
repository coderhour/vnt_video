"""Verify c2-440: a triangle up and a triangle down in a square; the part inside neither. Exact slices."""
from fractions import Fraction as F


def tri_up(w, h, t, y):   # base on the bottom, tip at (t, h): the interval at height y
    return t*y/h, w - (w-t)*y/h


def areas(w, h, t):
    """up, down, overlap, empty left, empty right. Every width is linear on each half of the height, so trapezoids are exact."""
    def widths(y):
        a, b = tri_up(w, h, t, y)
        c, d = tri_up(w, h, t, h - y)
        lo, hi = max(a, c), min(b, d)
        return [b-a, d-c, max(F(0), hi-lo), min(a, c), w - max(b, d)]
    ys = [F(0), F(h, 2), F(h)]
    out = [F(0)]*5
    for y0, y1 in zip(ys, ys[1:]):
        p, q, m = widths(y0), widths(y1), widths((y0+y1)/2)
        for i in range(5):
            assert m[i] == (p[i]+q[i])/2       # linear, so the trapezoid is exact
            out[i] += (p[i]+q[i])/2*(y1-y0)
    return out


choices = [F(1, 6), F(1, 4), F(1, 3), F(1, 2), F(3, 4)]
up, down, over, left, right = areas(F(6), F(6), F(3))
assert up == down == 18 and up+down == 36 and over == 9 and up+down-over == 27
assert left == right == F(9, 2) and 36-27 == 9 == left+right and F(9, 36) == choices[1]
for s in (1, 10, 24):                         # the size does not matter
    a = areas(F(s), F(s), F(s, 2)); assert (a[3]+a[4])/s**2 == F(1, 4)
# diamond: crossing halfway up, 3 wide there, 6 tall
a, b = tri_up(F(6), F(6), F(3), F(3)); assert b-a == 3 and a == F(3, 2)
assert tri_up(F(6), F(6), F(3), F(6)) == (3, 3)
assert 2*F(3*3, 2) == 9
# grid check
N = 400
ins = lambda x, y: x > y/2 and x < 1-y/2
c = sum(1 for i in range(N) for j in range(N) if not ins((i+.5)/N, (j+.5)/N) and not ins((i+.5)/N, 1-(j+.5)/N))
assert abs(c/N**2 - .25) < .005
# solution 2: full side times half the other side, over 2, is a fourth of any w by h rectangle
for w, h in ((3, 6), (4, 10), (8, 10)):
    assert F(w)*F(h, 2)/2 == F(h)*F(w, 2)/2 == F(w*h, 4)
# traps
assert F(27, 36) == choices[4] and F(18, 36) == choices[3]
assert choices[2]*36 == 12 and choices[0]*36 == 6
assert F(6-3, 2) == F(3, 2) and F(6, 2)*F(3, 2) == F(9, 2) and 3 < F(9, 2) < 6
# variant
v = areas(F(12), F(10), F(4))
assert v[3] == 10 == F(4*10, 4) and v[4] == 20 == F(8*10, 4) and v[3]+v[4] == 30 == 120-(v[0]+v[1]-v[2])
print('OK', (left+right)/36, v[3]+v[4])

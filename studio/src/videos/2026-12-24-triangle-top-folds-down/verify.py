"""Verify amc_practice_amc8_geometry_template:c1-957 and its variant. Run: python3 verify.py"""
from fractions import Fraction as F
CH = [40, 48, 56, 64, 72]; IDX = 1

def folded(b, h, c, apex):
    """exact: (whole, bottom piece, flap, overlap, tip, covered). Widths are linear between the breakpoints, so trapezoids are exact.
    apex = x of the top corner; base on y = 0; fold line y = c; flap folded down."""
    paper = lambda y: (F(apex)*y/h, b - F(b - apex)*y/h) if 0 <= y <= h else None
    flap = lambda y: paper(2*c - y)                                  # mirror image of the part above the line
    wid = lambda s: s[1] - s[0] if s else F(0)
    def area(f, lo, hi, n=8):
        ys = [lo + (hi - lo)*F(k, n) for k in range(n + 1)]
        return sum((f(p) + f(q))/2*(q - p) for p, q in zip(ys, ys[1:]))
    c = F(c); lo = 2*c - h
    for k in range(101):                                             # flap stays on the paper between base and line
        y = c*k/100; P, Q = paper(y), flap(y)
        if Q: assert P[0] <= Q[0] <= Q[1] <= P[1]
    whole = area(lambda y: wid(paper(y)), F(0), F(h)); bottom = area(lambda y: wid(paper(y)), F(0), c)
    top = whole - bottom
    tip = area(lambda y: wid(flap(y)), lo, F(0)); over = area(lambda y: wid(flap(y)), F(0), c)
    assert top == tip + over
    return whole, bottom, top, over, tip, bottom + tip, wid(paper(c)), wid(flap(F(0))), -lo

for apex in (5, 6, 3):                                               # the bank figure's top corner is at 5 of 12
    whole, bottom, top, over, tip, cov, wf, wt, ht = folded(12, 12, 4, apex)
    assert (whole, bottom, top, over, tip, cov) == (72, 40, 32, 24, 8, 48)
    assert (wf, wt, ht) == (8, 4, 4) and cov == CH[IDX] == whole - over
assert (8 + 4)/2 == 6 and 6*4 == 24
# traps
assert bottom == CH[0] and whole - tip == CH[3] and whole == CH[4] and whole - top/2 == CH[2] and top/2 == 16
assert ht*2 == 8 and wt*2 == wf and tip/top == F(1, 4)
# variant
for apex in (8, 10):
    v = folded(20, 10, 4, apex)
    assert v == (100, 64, 36, 32, 4, 68, 12, 4, 2)
# figure coordinates in brief.md: top corner at x = 5
L = lambda y: F(5)*y/12
Rt = lambda y: 12 - F(7)*y/12
assert (L(4), Rt(4), L(8), Rt(8)) == (F(5, 3), F(29, 3), F(10, 3), F(22, 3))
# off-scale figure before the pause: base 6 units drawn for height 5. Reading with the base as ruler / with the heights as ruler:
off_base, off_height = 48*F(5, 6), 48*F(6, 5)
near = lambda v: min(CH, key=lambda c: abs(c - v))
assert near(off_base) == 40 and near(off_height) == 56
print('OK: 48 (B), variant 68')

"""Verify 2026-11-19-rectangle-three-triangles (amc_practice_amc8_geometry_template:c1-316).

Rectangle ABCD (A bottom-left, B bottom-right, C top-right, D top-left, maths y up).
E on BC, F on DC. Areas ABE = 15, ECF = 9, ADF = 12. Area of AEF = 24 (choice C, index 2).
Exact arithmetic with Fractions; shoelace areas on real coordinates.
"""
from fractions import Fraction as F
import random

CHOICES = [18, 21, 24, 27, 36]
CORRECT_INDEX = 2


def area(*pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(F(s)) / 2


def build(w, h, be, df):
    A, B, C, D = (0, 0), (w, 0), (w, h), (0, h)
    E, Fp = (w, be), (df, h)
    return dict(ABE=area(A, B, E), ECF=area(E, C, Fp), ADF=area(A, D, Fp),
                AEF=area(A, E, Fp), rect=F(w) * h)


def solve_all(abe, adf, ecf):
    """All rectangles (up to the stretch) for given corner areas: rect + box = sum of doubles, rect * box = product."""
    s = 2 * (abe + adf + ecf)
    p = (2 * abe) * (2 * adf)
    roots = [r for r in range(1, s) if r * (s - r) == p]
    return s, p, roots


# ---------- the question: brute force over rectangles of width 10 (the stretch lets us fix it) ----------
# brute force: grid search over rational heights h and positions, width 10
sols = []
for h10 in range(1, 400):           # h = h10/10
    h = F(h10, 10)
    be = F(2 * 15, 10)               # 10*BE/2 = 15
    if not (0 < be < h):
        continue
    df = F(2 * 12) / h               # h*DF/2 = 12
    if not (0 < df < 10):
        continue
    if (10 - df) * (h - be) / 2 == 9:
        sols.append((h, be, df))
assert sols == [(6, 3, 4)], sols
r = build(10, 6, 3, 4)
assert (r["ABE"], r["ECF"], r["ADF"]) == (15, 9, 12)
assert r["rect"] == 60 and r["AEF"] == 24
assert CHOICES[CORRECT_INDEX] == r["AEF"]
print("answer:", r["AEF"], "choice", "ABCDE"[CORRECT_INDEX])

# the answer doesn't depend on the width: any width w works with h = 60/w, BE = 30/w, DF = 24/h
for w in [F(3), F(5), F(10), F(12), F(15, 2), F(20)]:
    h = 60 / w
    rr = build(w, h, 30 / w, 24 / h)
    assert (rr["ABE"], rr["ECF"], rr["ADF"], rr["AEF"]) == (15, 9, 12, 24), (w, rr)
# and the algebraic family: rect S with S^2 - 72 S + 720 = 0 -> 60 or 12 (12 < 36 impossible)
s, p, roots = solve_all(15, 12, 9)
assert (s, p, roots) == (72, 720, [12, 60])

# ---------- Solution 1: stretch, then pick a friendly rectangle ----------
# stretch x2 wide, /2 tall keeps every area (corner triangles: one horizontal leg, one vertical leg)
w0, h0 = F(10), F(6)
st = build(2 * w0, h0 / 2, F(3) / 2, 2 * F(4))
assert (st["ABE"], st["ECF"], st["ADF"], st["AEF"], st["rect"]) == (15, 9, 12, 24, 60)
for k in [F(1, 3), F(2), F(7, 5)]:
    st = build(k * w0, h0 / k, F(3) / k, k * F(4))
    assert (st["ABE"], st["ECF"], st["ADF"], st["AEF"], st["rect"]) == (15, 9, 12, 24, 60)
# AB = 10: 10*BE/2 = 15 -> BE = 3
assert F(10) * 3 / 2 == 15
# guess BC = 4: 4*DF/2 = 12 -> DF = 6; EC = 4-3 = 1, FC = 10-6 = 4, ECF = 1*4/2 = 2
assert F(4) * 6 / 2 == 12 and 4 - 3 == 1 and 10 - 6 == 4 and F(1 * 4, 2) == 2
assert build(10, 4, 3, 6)["ECF"] == 2
# BC = 6: 6*DF/2 = 12 -> DF = 4; EC = 6-3 = 3, FC = 10-4 = 6, ECF = 3*6/2 = 9
assert F(6) * 4 / 2 == 12 and 6 - 3 == 3 and 10 - 4 == 6 and F(3 * 6, 2) == 9
# "taller makes both legs longer, shorter makes both shorter": EC = h-3 and FC = 10-24/h both increase for h > 3
prev = None
for h100 in range(301, 5000):
    h = F(h100, 100)
    ec, fc = h - 3, 10 - 24 / h
    if prev:
        assert ec > prev[0] and fc > prev[1]
    prev = (ec, fc)
    if fc > 0:
        val = ec * fc / 2
        assert (val < 9) == (h < 6) and (val > 9) == (h > 6)
# area 10*6 = 60; 15+9+12 = 36; 60-36 = 24
assert 10 * 6 == 60 and 15 + 9 + 12 == 36 and 60 - 36 == 24

# ---------- Solution 2: double into strips ----------
# bottom strip AB x BE = 30, left strip AD x DF = 24, corner box FC x EC = 18, overlap box DF x BE = y
assert 10 * 3 == 30 and 6 * 4 == 24 and 6 * 3 == 18 and 4 * 3 == 12
# strips + corner box cover the rectangle, overlap counted twice: rect = 30 + 24 + 18 - box
assert 30 + 24 + 18 == 72 and 60 + 12 == 72
# random general check of rect + box = 72 and rect * box = 720 on any valid rectangle
random.seed(1)
for _ in range(50):
    w = F(random.randint(20, 200), 10)
    h = 60 / w
    be, df = 30 / w, 24 / h
    assert w * h + be * df == 72 and (w * h) * (be * df) == 720
# rect * box = (AB*AD)(BE*DF) = (AB*BE)(AD*DF) = 30*24 = 720
assert 30 * 24 == 720 and 60 * 12 == 720
# two numbers adding to 72, multiplying to 720: only 60 and 12 (checked for all reals by the quadratic)
pairs = [(a, 72 - a) for a in range(0, 73) if a * (72 - a) == 720]
assert pairs == [(12, 60), (60, 12)]
assert 72 ** 2 - 4 * 720 == 48 ** 2      # discriminant: roots (72 +- 48)/2 = 60, 12, no others
# rectangle holds the three corners: > 36, so 60
assert 60 > 36 > 12
# the box also matches Solution 1's BE x DF = 3 x 4 = 12
assert 3 * 4 == 12

# ---------- traps ----------
# E 36: sum of the three corner triangles
assert 15 + 12 + 9 == 36 == CHOICES[4]
# E 36 again: forgetting the overlap box -> rect = 30+24+18 = 72, 72 - 36 = 36
assert 30 + 24 + 18 - 36 == 36
# A 18: half of 36
assert 36 // 2 == 18 == CHOICES[0]
# A, B, D tested: rect = choice + 36, box = 72 - rect, rect * box != 720
tests = {}
for c in (18, 21, 27):
    rect = c + 36
    box = 72 - rect
    tests[c] = (rect, box, rect * box)
assert tests == {18: (54, 18, 972), 21: (57, 15, 855), 27: (63, 9, 567)}, tests
assert all(v[2] != 720 for v in tests.values())
# and the right one passes
assert (24 + 36) * (72 - 60) == 720
# also 36 fails the test: rect 72, box 0
assert (36 + 36) * (72 - 72) != 720
print("traps:", tests)

# ---------- variant: ABE = 8, ADF = 9, ECF = 5 -> AEF = 14 ----------
s, p, roots = solve_all(8, 9, 5)
assert (2 * 8, 2 * 9, 2 * 5) == (16, 18, 10)
assert s == 16 + 18 + 10 == 44 and p == 16 * 18 == 288 and roots == [8, 36]
assert 8 + 9 + 5 == 22 and 8 < 22 < 36 and 36 - 22 == 14
v = build(4, 9, 4, 2)                     # one real rectangle: 4 by 9, BE = 4, DF = 2
assert (v["ABE"], v["ADF"], v["ECF"], v["AEF"], v["rect"]) == (8, 9, 5, 14, 36)
assert 36 + 8 == 44 and 36 * 8 == 288
# brute force the variant at width 4 too
vs = []
for h10 in range(1, 400):
    h = F(h10, 10)
    be = F(2 * 8, 4)
    df = F(2 * 9) / h
    if 0 < be < h and 0 < df < 4 and (4 - df) * (h - be) / 2 == 5:
        vs.append(h)
assert vs == [9], vs
# variant is not a scaled copy of the question (different shape fractions)
assert (F(30, 60), F(24, 60)) != (F(16, 36), F(18, 36))
assert 14 not in CHOICES
print("variant answer:", 14)

# ---------- off-scale figures shown before the pauses ----------
def measured(p, q, labels):
    """p = BE/BC and q = DF/DC as DRAWN. Estimate AEF with every ruler a kid might use: scale from each single corner
    area, each pair of corners (sum of labels / sum of drawn fractions) and all three together."""
    from itertools import combinations
    fr = [p / 2, q / 2, (1 - p) * (1 - q) / 2]
    aef = (1 - p * q) / 2
    return [sum(labels[i] for i in c) * aef / sum(fr[i] for i in c)
            for r in (1, 2, 3) for c in combinations(range(3), r)]

nearest = lambda x, cs: min(cs, key=lambda c: abs(c - x))
# true fractions of the question: BE/BC = 1/2, DF/DC = 2/5 (the bank SVG is drawn TO SCALE: don't use its E, F)
assert measured(F(1, 2), F(2, 5), (15, 12, 9)) == [24] * 7
P_DRAW, Q_DRAW = F(65, 100), F(55, 100)
est = measured(P_DRAW, Q_DRAW, (15, 12, 9))
for x in est:
    assert nearest(x, CHOICES) != 24 and abs(x - 24) >= 4, (x, est)
print("main figure off-scale estimates:", [round(float(x), 1) for x in est], "->", [nearest(x, CHOICES) for x in est])
# variant figure: true BE/BC = 4/9, DF/DC = 1/2; drawn 0.60, 0.65
VP, VQ = F(60, 100), F(65, 100)
vest = measured(VP, VQ, (8, 9, 5))
assert all(abs(x - 14) >= 2 for x in vest), vest
print("variant figure off-scale estimates:", [round(float(x), 1) for x in vest])
# screen coords of the off-scale figure (bank viewBox: A(32,164) B(252,164) C(252,32) D(32,32))
E_svg = (252, 164 - float(P_DRAW) * 132)
F_svg = (32 + float(Q_DRAW) * 220, 32)
print("off-scale E, F in bank SVG units:", E_svg, F_svg)

print("verify: all checks pass")

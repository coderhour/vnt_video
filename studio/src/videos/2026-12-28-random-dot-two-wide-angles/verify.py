"""Verify amc_practice_amc10_counting_template:c1-937 (random dot, two wide angles) and its variant.

Rectangle A=(0,0), B=(4,0), C=(4,2), D=(0,2), P random inside.
Main: P(APB > 90 and CPD > 90) = pi/3 - root3/4 (choice D, index 3).
Variant: P(at least one > 90) = pi/6 + root3/4.
"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
PI, S3, W, H, R = math.pi, math.sqrt(3), 4, 2, 2


def eq(a, b, tol=1e-12):
    assert abs(a - b) < tol, (a, b)


def angle(p, u, v):
    a, b = (u[0] - p[0], u[1] - p[1]), (v[0] - p[0], v[1] - p[1])
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))))


A, B, C, D = (0, 0), (W, 0), (W, H), (0, H)
apb = lambda p: angle(p, A, B)
cpd = lambda p: angle(p, C, D)

# ---------- brute force from the angles themselves (no circles) ----------
n = 600
both = either = first = in_lens = slices_union = slices_both = rhombus_n = 0
for i in range(2 * n):
    for j in range(n):
        x, y = (i + .5) * W / (2 * n), (j + .5) * H / n
        a, c = apb((x, y)) > 90, cpd((x, y)) > 90
        both += a and c
        either += a or c
        first += a
        # Solution 2: 120-degree slices from M1 (2,0) and M2 (2,2), rhombus M1 X M2 Y
        s1 = math.hypot(x - 2, y) < R and y > abs(x - 2) / S3
        s2 = math.hypot(x - 2, y - 2) < R and 2 - y > abs(x - 2) / S3
        rh = y > abs(x - 2) / S3 and 2 - y > abs(x - 2) / S3
        assert (s1 or s2) == (a and c)      # the two slices together fill the lens exactly
        assert (s1 and s2) == rh            # and overlap exactly in the rhombus
N = 2 * n * n
both, either, first = both / N, either / N, first / N
main, variant = PI / 3 - S3 / 4, PI / 6 + S3 / 4
print(f'main {main:.5f} brute {both:.5f} | variant {variant:.5f} brute {either:.5f}')
eq(both, main, 1e-3)
eq(either, variant, 1e-3)
eq(first * W * H, 2 * PI, 1e-2)             # half circle, all inside the rectangle

# ---------- Thales points used on screen ----------
for p in [(.4, 1.2), (.8, 1.6), (3.2, 1.6)]:
    eq(apb(p), 90, 1e-9)
assert apb((.4, .5)) > 90 > apb((.4, 1.8))
assert apb((2, 1)) > 90 and cpd((2, 1)) > 90

# ---------- Solution 1 ----------
eq(R, W / 2)
eq(H, R)                                    # centers 2 apart = one radius
M1, M2, X, Y = (2, 0), (2, 2), (2 - S3, 1), (2 + S3, 1)
for m in (M1, M2):
    for e in (X, Y):
        eq(math.dist(m, e), 2)              # both circles pass X and Y; M1 M2 X equilateral
eq(math.dist(M1, M2), 2)
assert 0 < X[0] and Y[0] < W                # lens fits in the width; its height runs 0 to 2
assert 2 ** 2 - 1 ** 2 == 3
eq(math.dist(X, Y), 2 * S3)
eq(angle(M1, M2, X), 60, 1e-9)
eq(angle(M1, X, Y), 120, 1e-9)
sl, tri = 4 * PI / 3, S3
eq(PI * R ** 2, 4 * PI)
eq(4 * PI * 120 / 360, sl)
eq(.5 * 2 * S3 * 1, tri)
seg = sl - tri
lens = 2 * seg
eq(lens, 8 * PI / 3 - 2 * S3)
assert W * H == 8
eq(lens / 8, main)
assert round(100 * main) == 61

# ---------- Solution 2 ----------
eq(.5 * 2 * S3, S3)                         # equilateral triangle: base 2, height root 3
rhombus = 2 * S3
eq(.5 * math.dist(M1, M2) * math.dist(X, Y), rhombus)
eq(2 * sl - rhombus, lens)

# ---------- choices and trap stories ----------
choices = [PI / 3 - S3 / 2, PI / 6 - S3 / 8, PI / 4 - S3 / 8, PI / 3 - S3 / 4, PI / 3 - S3 / 8]
assert [i for i, c in enumerate(choices) if abs(c - both) < 1e-3] == [3]
eq(choices[0], 2 * (sl - 2 * S3 * 1) / 8)   # A: triangle area without the one half
eq(choices[1], seg / 8)                     # B: one segment
eq(choices[2], (2 * PI - tri) / 8)          # C: a half circle minus one triangle
eq(choices[4], (2 * sl - tri) / 8)          # E: only one triangle taken away

# ---------- variant ----------
eq(4 * PI - 8 * PI / 3, 4 * PI / 3)
union = 2 * 2 * PI - lens
eq(union, 4 * PI / 3 + 2 * S3)
eq(union / 8, variant)
assert all(abs(variant - c) > .01 for c in choices)

# ---------- the script itself ----------
s = json.loads((HERE / 'narration.json').read_text())
lines = [l for sc in s['scenes'] for l in sc['lines']]
assert len(lines) <= 58
assert set(s['captions']) <= set(lines)
assert max(len(s['captions'].get(l, l)) for l in lines) <= 95
print(len(lines), 'lines; all checks passed')

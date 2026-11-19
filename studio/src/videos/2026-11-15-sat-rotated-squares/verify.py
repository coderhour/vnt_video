"""Verify every number in the SAT rotated-squares video (run: python3 verify.py).

Figure (feet, centre at the origin, y up):
  flat stone   |x| <= 5, |y| <= 5               corners (±5, ±5)
  turned stone |x| + |y| <= 5√2                 corners (±5√2, 0), (0, ±5√2)   (5√2 ≈ 7.071)
  overlap      regular octagon, corners (±5, ±(5√2−5)), (±(5√2−5), ±5)          (5√2−5 ≈ 2.071)
Variant: flat stone as above, turned stone |x| + |y| <= 6 (diagonals 12 ft), overlap corners (±5, ±1), (±1, ±5).
"""
import json
import math
from pathlib import Path

import sympy as sp

r2 = sp.sqrt(2)
HERE = Path(__file__).parent


def clip(poly, inside, cross):
    """Sutherland-Hodgman: clip polygon by one half-plane."""
    out = []
    for i in range(len(poly)):
        p, q = poly[i], poly[(i + 1) % len(poly)]
        if inside(q):
            if not inside(p):
                out.append(cross(p, q))
            out.append(q)
        elif inside(p):
            out.append(cross(p, q))
    return out


def overlap_poly(half_side, half_diag):
    """Exact overlap polygon of the flat square |x|,|y|<=half_side and the turned square |x|+|y|<=half_diag."""
    poly = [(half_diag, 0), (0, half_diag), (-half_diag, 0), (0, -half_diag)]
    for ax in (0, 1):
        for sgn in (1, -1):
            def inside(p, ax=ax, sgn=sgn):
                return sgn * p[ax] <= half_side

            def cross(p, q, ax=ax, sgn=sgn):
                t = (sgn * half_side - p[ax]) / (q[ax] - p[ax])
                return (sp.nsimplify(p[0] + t * (q[0] - p[0])), sp.nsimplify(p[1] + t * (q[1] - p[1])))
            poly = clip(poly, inside, cross)
    return poly


def shoelace(poly):
    return sp.simplify(abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(poly, poly[1:] + poly[:1]))) / 2)


def grid_area(half_side, half_diag, n=2000):
    """Brute force: count midpoints of an n x n grid on [-half_diag, half_diag]^2."""
    L = 2 * half_diag
    h = L / n
    hits = 0
    for i in range(n):
        x = -half_diag + (i + 0.5) * h
        if abs(x) > half_side:
            continue
        # y-range inside both: |y| <= min(half_side, half_diag - |x|)
        ymax = min(half_side, half_diag - abs(x))
        hits += 2 * math.floor(ymax / h + 0.5)  # cells whose midpoints fall in [-ymax, ymax] (symmetric)
    return hits * h * h


q = json.loads((HERE / "question.json").read_text())
assert q["correct_index"] == 2

# --- Main question ---
diag = sp.sqrt(10**2 + 10**2)
assert diag == 10 * r2                                  # diagonal of a 10-ft square: ten root two
tip = diag / 2
assert tip == 5 * r2                                     # centre -> corner of turned stone: five root two
d = tip - 5
assert d == 5 * r2 - 5                                   # how far each corner pokes out
assert 2.07 < float(d) < 2.08
tri = sp.expand(sp.Rational(1, 2) * (2 * d) * d)          # cut is 2d long, height d -> area d^2
assert tri == sp.expand(d**2) == 75 - 50 * r2
assert sp.expand(d**2) == sp.expand(50 - 50 * r2 + 25)   # said: fifty, minus fifty root two, plus twenty-five
four = sp.expand(4 * tri)
assert four == 300 - 200 * r2
ans = sp.expand(100 - four)
assert ans == 200 * r2 - 200
poly = overlap_poly(sp.Integer(5), 5 * r2)
assert len(poly) == 8
assert sp.simplify(shoelace(poly) - ans) == 0
assert abs(grid_area(5, 5 * math.sqrt(2)) - float(ans)) < 0.05
verts = {(sp.nsimplify(p[0]), sp.nsimplify(p[1])) for p in poly}
assert verts == {(sx * 5, sy * d) for sx in (1, -1) for sy in (1, -1)} | {(sx * d, sy * 5) for sx in (1, -1) for sy in (1, -1)}
# tip triangle of the turned stone (right side): (5√2, 0), (5, d), (5, -d); right angle at the tip, 45-45-90
A, B, C = (5 * r2, 0), (5, d), (5, -d)
v1, v2 = (B[0] - A[0], B[1] - A[1]), (C[0] - A[0], C[1] - A[1])
assert sp.simplify(v1[0] * v2[0] + v1[1] * v2[1]) == 0      # right angle at the tip
assert sp.simplify(v1[0]**2 + v1[1]**2 - 2 * d**2) == 0     # legs are d root two (NOT d)
# flat stone's own corner triangle gives the same area (symmetry): legs 10 - 5√2
leg = 5 - d
assert sp.expand(leg) == 10 - 5 * r2 and sp.expand(leg**2 / 2) == tri
assert 2.9 < float(leg) < 3.0                             # Desmos: "legs of almost three"

# Solution 2: regular octagon, 8 slices, base 2d, height 5 (both stones' sides are 5 from the centre)
side = 2 * d
assert sp.expand(side) == 10 * r2 - 10
edges = [sp.sqrt((p[0] - q_[0])**2 + (p[1] - q_[1])**2) for p, q_ in zip(poly, poly[1:] + poly[:1])]
assert all(sp.simplify(e - side) == 0 for e in edges)    # all 8 sides equal
slice_ = sp.expand(sp.Rational(1, 2) * side * 5)
assert slice_ == 25 * r2 - 25
assert sp.expand(8 * slice_) == ans
assert sp.expand(20 * side) == ans                       # eight halves of five = twenty
# turned stone's side lies at distance 5 from the centre: line x + y = 5√2
assert sp.simplify(5 * r2 / r2) == 5

# Solution 3: Desmos decimals of the choices + corner estimate
choices = [300 - 200 * r2, 800 * r2 - 1100, 200 * r2 - 200, 100 * r2 - 50]
approx = [round(float(c_)) for c_ in choices]
assert approx == [17, 31, 83, 91]
assert round(float(d), 2) == 2.07                        # Desmos shows the cut at about two on the side
assert round(float(leg**2 / 2)) == 4                     # each corner about four
assert round(float(4 * leg**2 / 2)) == 17                # four corners about seventeen
assert round(100 - float(4 * leg**2 / 2)) == 83

# --- Traps ---
assert choices[2] == ans
# A: stopped at the four corners
assert choices[0] == four
# B: used 10√2 - 10 as the height (forgot to halve)
D = 10 * r2 - 10
assert sp.expand(D**2) == 300 - 200 * r2
assert sp.expand(100 - 4 * D**2) == choices[1]
# D: d^2 / 2 each (treated d as a leg)
assert sp.expand(4 * d**2 / 2) == 150 - 100 * r2
assert sp.expand(100 - 4 * d**2 / 2) == choices[3]
# sanity: a circle of radius 5 fits in both stones -> overlap > 25π ≈ 78.5 rules out A and B
assert 78 < float(25 * sp.pi) < 79 and round(float(25 * sp.pi)) == 79
assert float(choices[0]) < float(25 * sp.pi) and float(choices[1]) < float(25 * sp.pi)
assert float(ans) > float(25 * sp.pi) and float(choices[3]) > float(25 * sp.pi)   # D passes it, needs the slip story
# circle really is inside both: inscribed in the flat stone (radius 5) and in the turned one (distance to side 5)
assert all(abs(5 * math.cos(t)) + abs(5 * math.sin(t)) <= 5 * math.sqrt(2) + 1e-12 for t in [k * math.pi / 180 for k in range(360)])
# and the overlap is less than the whole stone
assert float(ans) < 100

# --- Variant: flat stone 10 ft, turned stone with 12-ft diagonals, same centre ---
vt = sp.Integer(6)                                       # half-diagonal
v_area_turned = sp.Rational(12 * 12, 2)
assert v_area_turned == 72                               # diagonal squared over two (half of 144)
side_v = sp.sqrt(v_area_turned)
assert side_v == 6 * r2 and sp.expand((side_v * r2)) == 12
vd = vt - 5
assert vd == 1                                           # each corner pokes out one foot
v_ans = v_area_turned - 4 * vd**2
assert v_ans == 68
assert side_v < 10 and v_area_turned < 100 and vt < 5 * r2   # the turned stone is SMALLER than in the main question
assert vt > 5                                            # its corners still poke out past the flat stone
vpoly = overlap_poly(sp.Integer(5), vt)
assert len(vpoly) == 8 and shoelace(vpoly) == 68
assert abs(grid_area(5, 6) - 68) < 0.05
assert {(sp.nsimplify(p[0]), sp.nsimplify(p[1])) for p in vpoly} == \
    {(sx * 5, sy * 1) for sx in (1, -1) for sy in (1, -1)} | {(sx * 1, sy * 5) for sx in (1, -1) for sy in (1, -1)}
# cross-check from the flat stone: corners with legs 4, area 8 each -> 100 - 32 = 68
assert 100 - 4 * sp.Rational(4 * 4, 2) == 68
# variant traps: d^2/2 -> 70 ; forgot to halve (12 - 10 = 2) -> 72 - 16 = 56 ; started from 100 -> 96
assert v_area_turned - 4 * sp.Rational(1, 2) == 70
assert v_area_turned - 4 * 2**2 == 56
assert 100 - 4 * vd**2 == 96
print("all checks pass")

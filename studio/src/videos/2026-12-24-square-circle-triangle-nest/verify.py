"""Verify 2026-12-24-square-circle-triangle-nest (amc_practice_amc8_geometry_template:c1-806): answer 50 (B), variant 32"""
import json, math
from fractions import Fraction as F
B = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"
Q = next(q for q in json.load(open(B))["questions"] if q["id"] == "c1-806")
near = lambda a, b: abs(a - b) < 1e-9
nums = lambda q: [int(c.strip("\\()")) for c in q["choices"]]
C = nums(Q); assert C == [25, 50, 100, 150, 300]

def incircle(a, b):
    """Right angle at (0,0). Bisection, no formula: the r whose centre (r, r) is exactly r from the long side."""
    c = math.hypot(a, b); lo, hi = 0.0, min(a, b) / 2
    for _ in range(100):
        r = (lo + hi) / 2
        d = (a * b - b * r - a * r) / c            # distance of (r, r) to the line x/a + y/b = 1
        lo, hi = (r, hi) if d > r else (lo, r)
    return lo, c

def square(r, turn=0.3):
    """Shoelace area of a square with corners on the circle."""
    P = [(r * math.cos(turn + k * math.pi / 2), r * math.sin(turn + k * math.pi / 2)) for k in range(4)]
    assert near(math.dist(P[0], P[2]), 2 * r)      # the diagonal passes through the centre
    return abs(sum(P[i][0] * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * P[i][1] for i in range(4))) / 2

r, c = incircle(20, 15)
assert near(r, 5) and near(c, 25) and near(square(r), 50) and C[Q["correct_index"]] == 50 and Q["correct_index"] == 1
# solution 1: 15 + 20 = 35, 35 - 25 = 10 = two radii; two triangles base 10, height 5
assert 15 + 20 == 35 and 35 - 25 == 10 and near(2 * r, 10) and (15 - 5) + (20 - 5) == 25 and F(10 * 5, 2) == 25 and 2 * 25 == 50
# solution 2: slices, box, fold (each corner triangle of the box has legs 5, 5; each quarter of the square too)
assert F(15 * 20, 2) == 150 and 15 + 20 + 25 == 60 and 60 // 2 == 30 and 30 * 5 == 150
assert 10 * 10 == 100 and 4 * F(5 * 5, 2) == 50 == 100 - 50
# box folded in: each corner triangle of the box, reflected over the square's side, has its tip at the centre
for sx in (-1, 1):
    for sy in (-1, 1):
        p, q, tip = (5 * sx, 0), (0, 5 * sy), (5 * sx, 5 * sy)
        assert (p[0] + q[0] - tip[0], p[1] + q[1] - tip[1]) == (0, 0) and math.dist(p, q) ** 2 - 50 < 1e-9
# traps
assert 5 * 5 == C[0] and 4 * F(5 * 5, 2) == 50            # A; four half-squares fill the square
assert 10 * 10 == C[2] and F(15 * 20, 2) == C[3] and 15 * 20 == C[4] == 2 * 150
# variant 9, 40, 41
r2, c2 = incircle(40, 9)
assert near(c2, 41) and near(r2, 4) and 9 + 40 == 49 and 49 - 41 == 8 and F(8 * 4, 2) == 16 and near(square(r2), 32)
# off-scale figures before the pauses: a ruler on any labelled side must not suggest the answer
def ruler(H, V, labels):
    rr, cc = incircle(H, V); return [2 * (rr * l / px) ** 2 for l, px in zip(labels, (H, V, cc))]
m = ruler(900, 315, (20, 15, 25)); assert all(min(C, key=lambda x: abs(x - v)) != 50 for v in m), m
mv = ruler(900, 450, (40, 9, 41)); assert all(abs(v - 32) > 7 for v in mv), mv
assert abs(incircle(900, 315)[0] - 130.7) < .1 and abs(incircle(900, 450)[0] - 171.9) < .1
print("all checks pass: 50 (B); variant 32; rulers", m, mv)

"""Checks for amc_practice_amc10_geometry_template:c5-078 (circles tangent to x=0, y=0, 3x+4y=12)."""
from fractions import Fraction as F
import itertools, math


def tangent_circles(a, b, c):
    """All circles tangent to x=0, y=0 and a x + b y = c (exact, by sign cases)."""
    n = math.isqrt(a * a + b * b)
    assert n * n == a * a + b * b
    out = set()
    for sx, sy in itertools.product((1, -1), repeat=2):
        # center (sx r, sy r); distance |a sx r + b sy r - c| / n = r
        k = a * sx + b * sy
        for sign in (1, -1):  # k r - c = sign * n r
            if k - sign * n == 0:
                continue
            r = F(c, k - sign * n)
            if r > 0:
                assert abs(k * r - c) == n * r
                out.add((sx * r, sy * r, r))
    return sorted(out, key=lambda t: t[2])


circ = tangent_circles(3, 4, 12)
print("circles:", circ)
assert [c[2] for c in circ] == [1, 2, 3, 6]
assert (1, 1, 1) in circ and (6, 6, 6) in circ and (-2, 2, 2) in circ and (3, -3, 3) in circ
assert sum(c[2] for c in circ) == 12

# brute-force numeric search: grid of centers, check none missed (r = |x| = |y| forced by axes)
found = []
for i in range(-4000, 4001):
    x = i / 200
    for y in (x, -x):
        r = abs(x)
        if r == 0:
            continue
        d = abs(3 * x + 4 * y - 12) / 5
        if abs(d - r) < 1e-9:
            found.append((x, y, r))
assert sorted(set(round(t[2], 6) for t in found)) == [1, 2, 3, 6], found

# quadrant III: 7r + 12 = 5r has no positive root
assert all(7 * r + 12 != 5 * r for r in range(1, 1000))

# bank answer
choices = [1, 6, 11, 12, 15]
assert choices[3] == 12  # correct_index 3

# Solution 1 equal-tangent equations (O=(0,0), B=(4,0), A=(0,3), AB=5)
r = 1; assert (4 - r) + (3 - r) == 5           # incircle
r = 6; assert (r - 4) + (r - 3) == 5           # across AB
r = 2; assert 4 + r == 5 + (3 - r)             # across OA (left)
r = 3; assert 3 + r == 5 + (4 - r)             # across OB (below)
# touch points really lie where the narration says
def touch_on_line(cx, cy, r, a=3, b=4, c=12):
    t = (a * cx + b * cy - c) / (a * a + b * b)
    return (cx - a * t, cy - b * t)
px, py = touch_on_line(-2, 2, 2); assert py > 3 and px < 0        # beyond A on line AB
px, py = touch_on_line(3, -3, 3); assert px > 4 and py < 0        # beyond B
px, py = touch_on_line(6, 6, 6); assert 0 < px < 4 and 0 < py < 3  # on segment AB
assert math.isclose(math.dist((0, 3), touch_on_line(-2, 2, 2)), 1)           # A to touch = 3 - r
assert math.isclose(math.dist((4, 0), touch_on_line(-2, 2, 2)), 6)  # B to touch = 4 + r

# Solution 2 sign cases
assert abs(7 * 6 - 12) == 5 * 6 and abs(7 * 1 - 12) == 5 * 1
assert abs(2 - 12) == 5 * 2
assert 3 + 12 == 5 * 3

# Trap sums
assert 2 + 3 + 6 == 11 and 1 + 2 + 3 == 6 and 1 + 2 + 3 + 6 < 15

# Bonus: four radii sum = perimeter for every right triangle (s-c, s-a, s-b, s)
for p in range(2, 30):
    for q in range(1, p):
        a, b, c = p * p - q * q, 2 * p * q, p * p + q * q
        s = F(a + b + c, 2)
        rs = [s - c, s - a, s - b, s]
        circ2 = tangent_circles(a, b, a * b)  # line a x + b y = a b: intercepts (b,0),(0,a)
        assert sorted(x[2] for x in circ2) == sorted(rs)
        assert sum(rs) == a + b + c
assert sum(c[2] for c in circ) == 3 + 4 + 5

# Variant: x=0, y=0, 5x+12y=60 -> 5-12-13 triangle, B=(12,0), A=(0,5)
v = tangent_circles(5, 12, 60)
print("variant:", v)
assert sorted(c[2] for c in v) == [2, 3, 10, 15]
r = 2; assert (12 - r) + (5 - r) == 13
r = 15; assert (r - 12) + (r - 5) == 13
r = 3; assert 12 + r == 13 + (5 - r)
r = 10; assert 5 + r == 13 + (12 - r)
assert 2 + 15 + 3 + 10 == 30 == 5 + 12 + 13
print("all checks pass")

# brief coordinates of the touch points on line AB
for (cx, cy, rr), (tx, ty) in [((1, 1, 1), (1.6, 1.8)), ((6, 6, 6), (2.4, 1.2)),
                               ((-2, 2, 2), (-0.8, 3.6)), ((3, -3, 3), (4.8, -0.6))]:
    px, py = touch_on_line(cx, cy, rr)
    assert math.isclose(px, tx) and math.isclose(py, ty), (px, py)
print("touch points ok")

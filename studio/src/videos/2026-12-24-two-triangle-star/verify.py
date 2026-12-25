"""Verify c1-528: area of the star made by an equilateral triangle (side 9) and its half turn. Plus the variant and every spoken number."""
from math import sqrt, dist, isclose as eq
from fractions import Fraction as F

s3 = sqrt(3)
choices = [27 * s3, 81 * s3 / 2, 54 * s3, 81 * s3, 108 * s3]
correct_index = 0


def area(p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def clip(p, q):
    """convex p intersected with convex counterclockwise q"""
    for a, b in zip(q, q[1:] + q[:1]):
        out = []
        for u, v in zip(p, p[1:] + p[:1]):
            cu, cv = cross(a, b, u), cross(a, b, v)
            if cu >= -1e-12:
                out.append(u)
            if cu * cv < -1e-18:
                t = cu / (cu - cv)
                out.append((u[0] + t * (v[0] - u[0]), u[1] + t * (v[1] - u[1])))
        p = out
    return p


def star(s):
    up = [(0.0, 0.0), (float(s), 0.0), (s / 2, s * s3 / 2)]
    c = (s / 2, s * s3 / 6)
    down = [(2 * c[0] - x, 2 * c[1] - y) for x, y in up]
    mid = clip(up, down)
    return up, down, mid, area(up) + area(down) - area(mid)


up, down, mid, S = star(9)
assert min(range(5), key=lambda i: abs(choices[i] - S)) == correct_index and eq(S, choices[0])

# solution 1: crossings cut each side in thirds; the middle is a hexagon with sides 3; 12 equal pieces
assert len(mid) == 6 and all(eq(dist(a, b), 3) for a, b in zip(mid, mid[1:] + mid[:1]))
on_base = sorted(x for x, y in mid if abs(y) < 1e-9)
assert [round(x, 9) for x in on_base] == [3, 6]
center = (4.5, 9 * s3 / 6)
assert all(eq(dist(center, p), 3) for p in mid)
small = 9 * s3 / 4
assert eq(area(mid), 6 * small) and eq(S - area(mid), 6 * small) and 6 + 6 == 12
assert F(9) - F(3, 2)**2 == F(27, 4) and eq(sqrt(27 / 4), 3 * s3 / 2) and eq(3 * (3 * s3 / 2) / 2, small)
assert eq(12 * small, 3 * 9 * s3)
# solution 2
assert 1 + 3 + 5 == 9 and eq(area(up), 9 * small) and eq(area(up), 81 * s3 / 4) and F(12, 9) == 1 + F(3, 9) == F(4, 3)
assert eq(area(up) / 3, 27 * s3 / 4) and eq(4 * area(up) / 3, S)
# traps
assert eq(area(up) + area(down), choices[1]) and all(c > choices[1] for c in choices[2:]) and S < choices[1]
assert eq(12 * (3 * 3 * s3 / 2), choices[2])                 # half forgotten
assert eq(9**2 * s3, choices[3]) and eq(area(up), 9**2 * s3 / 4)
assert eq(12 * 3**2 * s3, choices[4])                        # over four forgotten

# variant: side 12
V = star(12)[3]
assert 4**2 - 2**2 == 12 and eq(sqrt(12), 2 * s3) and eq(4 * 2 * s3 / 2, 4 * s3) and eq(V, 12 * 4 * s3) and eq(V, 48 * s3)
assert all(eq(dist(a, b), 4) for m in [star(12)[2]] for a, b in zip(m, m[1:] + m[:1]))
print("OK: 27*sqrt(3) (choice A); variant 48*sqrt(3)")

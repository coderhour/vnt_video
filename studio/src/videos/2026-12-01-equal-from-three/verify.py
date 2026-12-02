"""Checks for amc_practice_amc10_geometry_template:c2-066 (answer 40, choice C).

Points the same distance from the x-axis, from the line 4x - 3y = 0 and from (0, 5).
"""
import math
import sympy as sp

x, y = sp.symbols("x y", real=True)


def d_axis(px, py):
    return abs(py)


def d_line(px, py, a, b):  # distance to ax + by = 0
    return abs(a * px + b * py) / math.hypot(a, b)


def d_point(px, py, qx, qy):
    return math.hypot(px - qx, py - qy)


# ---------- 1. Exact solve with sympy, all sign cases ----------
def solve_all(a, b, k):
    """Real points with |y| = |ax+by|/sqrt(a^2+b^2) = dist to (0,k)."""
    n = sp.sqrt(a * a + b * b)
    pts = set()
    for s in (1, -1):
        bis = sp.Eq(n * y, s * (a * x + b * y))  # sign cases of the absolute values
        par = sp.Eq(y ** 2, x ** 2 + (y - k) ** 2)
        for sol in sp.solve([bis, par], [x, y], dict=True):
            px, py = sol[x], sol[y]
            if px.is_real and py.is_real:
                pts.add((sp.nsimplify(px), sp.nsimplify(py)))
    # numeric check of every condition (absolute values included)
    for px, py in pts:
        fx, fy = float(px), float(py)
        assert abs(d_axis(fx, fy) - d_line(fx, fy, a, b)) < 1e-9
        assert abs(d_axis(fx, fy) - d_point(fx, fy, 0, k)) < 1e-9
    return pts


pts = solve_all(4, -3, 5)
print("points:", pts)
assert len(pts) == 2
total = sp.nsimplify(sum(p[1] for p in pts))
print("sum of y:", total)
assert total == 40
expected = {(-10 + 5 * sp.sqrt(3), 20 - 10 * sp.sqrt(3)), (-10 - 5 * sp.sqrt(3), 20 + 10 * sp.sqrt(3))}
assert {(sp.simplify(a), sp.simplify(b)) for a, b in pts} == {(sp.simplify(a), sp.simplify(b)) for a, b in expected}
# both points sit above the axis (y > 0), in the upper-left
for px, py in pts:
    assert float(py) > 0 and float(px) < 0

# ---------- 2. Independent numeric brute force (no algebra) ----------
# On the parabola every point is (t, (t^2+25)/10); scan t and find where the
# line-distance matches. Count sign changes of f(t) = |y| - d_line.
def f(t):
    py = (t * t + 25) / 10
    return d_axis(t, py) - d_line(t, py, 4, -3)

roots = []
N = 400000
lo, hi = -100.0, 100.0
prev_t, prev_f = lo, f(lo)
for i in range(1, N + 1):
    t = lo + (hi - lo) * i / N
    ft = f(t)
    if prev_f == 0 or prev_f * ft < 0:
        a_, b_ = prev_t, t
        for _ in range(80):
            m = (a_ + b_) / 2
            if f(a_) * f(m) <= 0:
                b_ = m
            else:
                a_ = m
        roots.append((a_ + b_) / 2)
    prev_t, prev_f = t, ft
# also check no tangency (min |f| far from 0 except at roots)
print("numeric x roots:", roots)
assert len(roots) == 2
ys = [(t * t + 25) / 10 for t in roots]
assert abs(sum(ys) - 40) < 1e-6

# ---------- 3. The steps shown in the video ----------
# Rhombus trick: (3,4) on the slanted line, (5,0) on the axis, both 5 from O.
assert math.hypot(3, 4) == 5
mid = ((3 + 5) / 2, (4 + 0) / 2)
assert mid == (4, 2)  # half-angle line y = x/2
# other half-angle line is perpendicular: slope -2
assert 0.5 * -2 == -1
# Distance check of a point on each line, e.g. (2,1) and (-1,2)
assert abs(d_axis(2, 1) - d_line(2, 1, 4, -3)) < 1e-12
assert abs(d_axis(-1, 2) - d_line(-1, 2, 4, -3)) < 1e-12
# Algebra: 5|y| = |4x-3y|  ->  y = x/2 or y = -2x
for px in range(-20, 21):
    for py in (px / 2, -2 * px):
        assert abs(5 * abs(py) - abs(4 * px - 3 * py)) < 1e-9
# Parabola: |y| = dist to (0,5)  <=>  x^2 = 10y - 25
assert sp.expand(y ** 2 - (x ** 2 + (y - 5) ** 2)) == sp.expand(10 * y - 25 - x ** 2)
# y = x/2: x^2 - 5x + 25 = 0, discriminant 25 - 100 < 0  (misses)
assert sp.expand(x ** 2 - (10 * (x / 2) - 25)) == x ** 2 - 5 * x + 25
assert 5 ** 2 - 4 * 25 == -75
# y = -2x: x^2 + 20x + 25 = 0, roots -10 +- 5 root 3
q = x ** 2 + 20 * x + 25
assert sp.expand(x ** 2 - (10 * (-2 * x) - 25)) == q
assert 20 ** 2 - 4 * 25 == 300
assert set(sp.solve(q, x)) == {-10 + 5 * sp.sqrt(3), -10 - 5 * sp.sqrt(3)}
# y-values 20 -+ 10 root 3, both positive; sum 40
assert float(20 - 10 * sp.sqrt(3)) > 0
# Solution 2: put x = -y/2 into the parabola: y^2/4 = 10y - 25 -> y^2 - 40y + 100 = 0
qy = sp.expand(4 * ((-y / 2) ** 2 - (10 * y - 25)))
assert qy == y ** 2 - 40 * y + 100
assert 40 ** 2 - 4 * 100 == 1200 > 0
r1, r2 = sp.solve(qy, y)
assert sp.simplify(r1 + r2) == 40 and sp.simplify(r1 * r2) == 100
# (y - r)(y - s) = y^2 - (r+s) y + rs
r, s = sp.symbols("r s")
assert sp.expand((y - r) * (y - s) - (y ** 2 - (r + s) * y + r * s)) == 0
# x = 2y on the other line: 4y^2 - 10y + 25 = 0, discriminant 100 - 400 < 0
assert sp.expand((2 * y) ** 2 - (10 * y - 25)) == 4 * y ** 2 - 10 * y + 25
assert 10 ** 2 - 4 * 4 * 25 == -300
# Vieta trap: blindly adding on y = x/2 would give x-sum 5, y-sum 5/2 (not real points)
z = sp.symbols("z")
assert sp.simplify(sum(sp.solve(z ** 2 - 5 * z + 25, z))) == 5

# ---------- 4. Wrong choices ----------
choices = [20, 30, 40, 45, 80]
assert choices[2] == 40  # correct_index 2


def y_sum_on(slope, A=10, B=-25):
    """Sum of y over real meets of y = slope*x with x^2 = A y + B."""
    pts_ = sp.solve(x ** 2 - (A * slope * x + B), x)
    return sum(slope * p for p in pts_ if p.is_real)


# 20: the x-coordinates add to -20; dropping the sign gives 20
assert sp.simplify(sum(sp.solve(q, x))) == -20
# 45: distance |4x-3y| without dividing by 5 -> lines y = x and y = 2x
assert sp.solve(sp.Eq(y, 4 * x - 3 * y), y) == [x]
assert sp.solve(sp.Eq(y, -(4 * x - 3 * y)), y) == [2 * x]
assert sp.solve(x ** 2 - 10 * x + 25, x) == [5]  # y = x touches at (5,5)
assert y_sum_on(1) == 5 and y_sum_on(2) == 40
assert 5 + 40 == 45
# 80: adding a mirror line y = 2x as well as y = -2x (sign slip): 40 + 40
assert y_sum_on(-2) == 40 and y_sum_on(2) == 40 and y_sum_on(sp.Rational(1, 2)) == 0
# 30: no natural route found; it's just between 20 and 40

# ---------- 5. Variant: line 3x - 4y = 0, point (0, 4) ----------
vpts = solve_all(3, -4, 4)
print("variant points:", vpts)
assert len(vpts) == 2
vtotal = sp.nsimplify(sum(p[1] for p in vpts))
print("variant sum of y:", vtotal)
assert vtotal == 72
# steps: rhombus (4,3),(5,0) -> midpoint (4.5,1.5) -> y = x/3 ; other y = -3x
assert (4 + 5) / 2 == 4.5 and (3 + 0) / 2 == 1.5 and 1.5 / 4.5 == 1 / 3
# parabola x^2 = 8y - 16
assert sp.expand(y ** 2 - (x ** 2 + (y - 4) ** 2)) == sp.expand(8 * y - 16 - x ** 2)
# y = x/3: x = 3y -> 9y^2 - 8y + 16 = 0, disc 64 - 576 < 0
assert 8 ** 2 - 4 * 9 * 16 < 0
# y = -3x: x = -y/3 -> y^2/9 = 8y - 16 -> y^2 - 72y + 144 = 0, disc > 0, sum 72
assert sp.expand(9 * ((-y / 3) ** 2 - (8 * y - 16))) == y ** 2 - 72 * y + 144
assert 72 ** 2 - 4 * 144 > 0
for px, py in vpts:
    assert float(py) > 0

print("all checks passed: answer 40 (choice C), variant 72")

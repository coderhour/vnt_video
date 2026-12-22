"""Checks for 2026-12-22-diamond-dots-real-or-fake.

Question amc_practice_amc10_algebra_template:c6-073:
How many ordered pairs of integers (x, y) satisfy |x - 2y| + |2x - y| <= 6?
Choices 25, 29, 33, 37, 85; correct_index 2 -> 33.
"""
from fractions import Fraction as F

R = range(-40, 41)


def count(f, k):
    return sum(1 for x in R for y in R if f(x, y) <= k)


g = lambda x, y: abs(x - 2 * y) + abs(2 * x - y)
pts = {(x, y) for x in R for y in R if g(x, y) <= 6}
# the region is bounded well inside R
assert all(abs(x) <= 4 and abs(y) <= 4 for x, y in pts)
assert len(pts) == 33
choices = [25, 29, 33, 37, 85]
assert choices[2] == 33

# Hook: (3,3) passes, (2,-2) fails though closer to the origin
assert g(3, 3) == 6 and g(2, -2) == 12
assert 2 * 2 + 2 * 2 < 3 * 3 + 3 * 3

# ---- Solution 1: u = x - 2y, v = 2x - y ----
diamond = [(u, v) for u in range(-6, 7) for v in range(-6, 7) if abs(u) + abs(v) <= 6]
assert len(diamond) == 85
rows = [sum(1 for u, v in diamond if v == r) for r in range(6, -7, -1)]
assert rows == [1, 3, 5, 7, 9, 11, 13, 11, 9, 7, 5, 3, 1] and sum(rows) == 85
for x in range(-5, 6):
    for y in range(-5, 6):
        u, v = x - 2 * y, 2 * x - y
        assert u + v == 3 * (x - y)
        assert F(2 * v - u, 3) == x and F(v - 2 * u, 3) == y  # inverse map
# fake dot example u=1, v=0 -> x = -1/3, y = -2/3
assert F(2 * 0 - 1, 3) == F(-1, 3) and F(0 - 2 * 1, 3) == F(-2, 3)
# u+v multiple of 3 => x, y whole: 2v-u = 2(u+v) - 3u, v-2u = (u+v) - 3u
for u, v in diamond:
    assert 2 * v - u == 2 * (u + v) - 3 * u and v - 2 * u == (u + v) - 3 * u
real = [(u, v) for u, v in diamond if (u + v) % 3 == 0]
# one-to-one: real (u,v) <-> solution (x,y)
assert {((2 * v - u) // 3, (v - 2 * u) // 3) for u, v in real} == pts
per_line = {k: sum(1 for u, v in real if u + v == k) for k in (-6, -3, 0, 3, 6)}
assert per_line == {-6: 7, -3: 6, 0: 7, 3: 6, 6: 7}
assert [(u, 3 - u) for u in range(-1, 5)] == [(u, v) for u, v in real if u + v == 3]
assert sum(per_line.values()) == 33

# ---- Solution 2: |A|+|B| = max(|A+B|, |A-B|) ----
for a in range(-20, 21):
    for b in range(-20, 21):
        assert abs(a) + abs(b) == max(abs(a + b), abs(a - b))
assert (abs(5) + abs(1), abs(5 + 1), abs(5 - 1)) == (6, 6, 4)
assert (abs(5) + abs(-1), abs(5 + -1), abs(5 - -1)) == (6, 4, 6)
for x in range(-9, 10):
    for y in range(-9, 10):
        A, B = x - 2 * y, 2 * x - y
        assert A + B == 3 * x - 3 * y and A - B == -x - y
        assert (g(x, y) <= 6) == (abs(x - y) <= 2 and abs(x + y) <= 6)
diag = {d: sorted((x, y) for x, y in pts if x - y == d) for d in range(-2, 3)}
assert [len(diag[d]) for d in range(-2, 3)] == [7, 6, 7, 6, 7]
assert diag[0][0] == (-3, -3) and diag[0][-1] == (3, 3)
assert diag[1][0] == (-2, -3) and diag[1][-1] == (3, 2)
assert diag[2][0] == (-2, -4) and diag[2][-1] == (4, 2)
assert diag[-2][0] == (-4, -2) and diag[-2][-1] == (2, 4)
# corners of the slanted rectangle
assert {(4, 2), (2, 4), (-2, -4), (-4, -2)} <= pts
# hook callback
assert (3 - 3, 3 + 3) == (0, 6) and 2 - (-2) == 4

# ---- Traps ----
# E 85: every diamond dot, fakes included
assert len(diamond) == 85
# D 37: odd diagonals run to x+y = +-7 -> 7+8+7+8+7; but (4,3) scores 7
assert 7 + 8 + 7 + 8 + 7 == 37 and count(g, 7) == 37
assert (abs(4 - 6), abs(8 - 3)) == (2, 5) and g(4, 3) == 7
# B 29: drop the four corner dots -> 5+6+7+6+5; but (4,2) scores 0+6 = 6
assert 5 + 6 + 7 + 6 + 5 == 29 == 33 - 4
assert (abs(4 - 4), abs(8 - 2)) == (0, 6)
# A 25: plain diamond |x|+|y| <= 3; (3,3) passes but is outside it
assert count(lambda x, y: abs(x) + abs(y), 3) == 25
assert abs(3) + abs(3) == 6 > 3 and g(3, 3) <= 6

# ---- Variant: |x - 3y| + |3x - y| <= 8 ----
h = lambda x, y: abs(x - 3 * y) + abs(3 * x - y)
vpts = {(x, y) for x in R for y in R if h(x, y) <= 8}
assert len(vpts) == 23
for x in range(-9, 10):
    for y in range(-9, 10):
        A, B = x - 3 * y, 3 * x - y
        assert A + B == 4 * x - 4 * y and A - B == -2 * x - 2 * y
        assert (h(x, y) <= 8) == (abs(x - y) <= 2 and abs(x + y) <= 4)
assert [sum(1 for x, y in vpts if x - y == d) for d in range(-2, 3)] == [5, 4, 5, 4, 5]
# variant via u,v: u+v = 4(x-y), real dots = diamond |u|+|v|<=8 with the inverse whole
vd = [(u, v) for u in range(-8, 9) for v in range(-8, 9) if abs(u) + abs(v) <= 8
      and (3 * v - u) % 8 == 0 and (v - 3 * u) % 8 == 0]
assert len(vd) == 23

print("all checks pass: answer 33 (C), variant 23")

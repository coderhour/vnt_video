"""Checks for amc_practice_amc10_mock_test_template:c4-053 (x^3+y^3+3xy=1, |x|,|y|<=100)."""
from fractions import Fraction
import random

def sols(lhs, rhs, R):
    return [(x, y) for x in range(-R, R + 1) for y in range(-R, R + 1) if lhs(x, y) == rhs]

# --- main question: brute force ---
S = sols(lambda x, y: x**3 + y**3 + 3*x*y, 1, 100)
assert len(S) == 201
choices = [199, 200, 201, 202, 401]
assert choices.index(len(S)) == 2  # correct_index 2

line = [(x, y) for (x, y) in S if x + y == 1]
off = [(x, y) for (x, y) in S if x + y != 1]
assert len(line) == 200 and off == [(-1, -1)]
# line runs from x=-99 (y=100) to x=100 (y=-99); does NOT hit the box corners
xs = sorted(x for x, _ in line)
assert xs[0] == -99 and xs[-1] == 100 and (-99, 100) in line and (100, -99) in line
assert (-100, 101) not in line and (-100, 100) not in S  # corner not a solution
# lone point is not on the line
assert -1 + -1 != 1

# --- identities (checked on random integers) ---
for _ in range(2000):
    x, y, a, b, c = (random.randint(-50, 50) for _ in range(5))
    # cube of a sum
    assert (x + y)**3 == x**3 + y**3 + 3*x*y*(x + y)
    # s^3 - 1 factor
    s = x + y
    assert s**3 - 1 == (s - 1) * (s*s + s + 1)
    # rewritten equation: x^3+y^3+3xy-1 == (s-1)(s^2+s+1-3xy)
    assert x**3 + y**3 + 3*x*y - 1 == (s - 1) * (s*s + s + 1 - 3*x*y)
    # s^2+s+1-3xy == x^2 - xy + y^2 + x + y + 1
    assert s*s + s + 1 - 3*x*y == x*x - x*y + y*y + x + y + 1
    # doubled = sum of three squares
    assert 2*(x*x - x*y + y*y + x + y + 1) == (x - y)**2 + (x + 1)**2 + (y + 1)**2
    # discriminant of x^2 + (1-y)x + (y^2+y+1) in x
    assert (1 - y)**2 - 4*(y*y + y + 1) == -3*(y + 1)**2
    # general identity
    assert a**3 + b**3 + c**3 - 3*a*b*c == (a + b + c) * (a*a + b*b + c*c - a*b - b*c - c*a)
    assert 2*(a*a + b*b + c*c - a*b - b*c - c*a) == (a - b)**2 + (b - c)**2 + (c - a)**2
    # with c = -1 this is our equation
    assert x**3 + y**3 + (-1)**3 - 3*x*y*(-1) == x**3 + y**3 + 3*x*y - 1

# second factor zero only at (-1,-1) (real check on the grid)
Z = [(x, y) for x in range(-100, 101) for y in range(-100, 101) if x*x - x*y + y*y + x + y + 1 == 0]
assert Z == [(-1, -1)]
# with y = -1 the quadratic in x is (x+1)^2
for x in range(-20, 21):
    assert x*x + 2*x + 1 == (x + 1)**2 == x*x + (1 - (-1))*x + (1 - 1 + 1)

# sanity small points shown on screen
for p in [(0, 1), (1, 0), (2, -1), (-1, 2), (5, -4), (-1, -1)]:
    assert p[0]**3 + p[1]**3 + 3*p[0]*p[1] == 1
assert 5**3 + (-4)**3 + 3*5*(-4) == 125 - 64 - 60 == 1
assert (-1)**3 + (-1)**3 + 3*(-1)*(-1) == -1 - 1 + 3 == 1

# --- traps ---
assert 100 - (-99) == 199                          # fence-post slip, no lone point -> 199
assert 100 - (-99) + 1 == 200                      # line only -> 200
assert len(range(-100, 101)) + 1 == 202            # all 201 x without checking y, + lone point
assert 1 - (-100) == 101 > 100                     # x=-100 forces y=101: out of the box
assert 2 * 200 + 1 == 401                          # "ordered = double" then + lone point
# swapping a line point stays on the line and in range (no doubling)
L = set(line)
assert all((y, x) in L for (x, y) in L)

# --- variant: x^3 + y^3 + 6xy = 8, |x|,|y| <= 50 ---
V = sols(lambda x, y: x**3 + y**3 + 6*x*y, 8, 50)
assert len(V) == 100
vl = [p for p in V if p[0] + p[1] == 2]
assert len(vl) == 99 and [p for p in V if p[0] + p[1] != 2] == [(-2, -2)]
assert min(x for x, _ in vl) == -48 and max(x for x, _ in vl) == 50
assert 50 - (-48) + 1 == 99
for _ in range(500):
    x, y = random.randint(-50, 50), random.randint(-50, 50)
    assert x**3 + y**3 + 6*x*y - 8 == x**3 + y**3 + (-2)**3 - 3*x*y*(-2)
    assert x**3 + y**3 + 6*x*y - 8 == (x + y - 2) * (x*x + y*y + 4 - x*y + 2*x + 2*y)
    assert 2*(x*x + y*y + 4 - x*y + 2*x + 2*y) == (x - y)**2 + (x + 2)**2 + (y + 2)**2
assert (-2)**3 + (-2)**3 + 6*4 == 8
print("all checks pass: answer 201 (choice C); variant 100")

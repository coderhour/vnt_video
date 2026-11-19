"""Verify every number and claim in the Pick's theorem + shoelace formula video (run: python3 verify.py).

Example sources (Vantee quiz bank, AMC 10; never presented as real AMC problems):
  Example 1 = amc_practice_amc10_mock_test_template:c1-282 (d1), shown WITHOUT choices: area of (1,1), (7,3), (3,6) = 13.
  Example 2 = amc_practice_amc10_mixed_template:c1-438 (d3): dots strictly inside (0,0), (9,3), (3,8) = 30, choice (B).
  Example 3 = amc_practice_amc10_geometry_template:c1-949 (d4): (0,0), (n,1), (1,n) has 190 inside -> n = 20, choice (B).
"""
from fractions import Fraction as F
from math import gcd
import itertools


def shoelace2(pts):
    """Twice the signed area: sum of x_i*y_{i+1} - x_{i+1}*y_i (corners in order, first repeated at the end)."""
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return s


def down_up(pts):
    """The 'laces': down products x_i*y_{i+1} and up products x_{i+1}*y_i, as shown in the column."""
    ring = pts + pts[:1]
    down = [ring[i][0] * ring[i + 1][1] for i in range(len(pts))]
    up = [ring[i + 1][0] * ring[i][1] for i in range(len(pts))]
    return down, up


def on_segment(p, a, b):
    (x, y), (x1, y1), (x2, y2) = p, a, b
    if (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) != 0:
        return False
    return min(x1, x2) <= x <= max(x1, x2) and min(y1, y2) <= y <= max(y1, y2)


def inside_strict(p, poly):
    """Even-odd ray cast; p assumed not on the boundary."""
    x, y = p
    c = False
    n = len(poly)
    for i in range(n):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % n]
        if (y1 > y) != (y2 > y):
            xi = x1 + F(y - y1) * (x2 - x1) / (y2 - y1)
            if x < xi:
                c = not c
    return c


def brute(poly):
    """(I, B) by checking every lattice point in the bounding box."""
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    I = B = 0
    for x in range(int(min(xs)) - 1, int(max(xs)) + 2):
        for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
            if any(on_segment((x, y), poly[i], poly[(i + 1) % len(poly)]) for i in range(len(poly))):
                B += 1
            elif inside_strict((x, y), poly):
                I += 1
    return I, B


def edge_dots(poly):
    """B by the gcd rule: each side splits into gcd(run, rise) equal hops."""
    return sum(gcd(abs(b[0] - a[0]), abs(b[1] - a[1])) for a, b in zip(poly, poly[1:] + poly[:1]))


def pick(poly):
    I, B = brute(poly)
    return I + F(B, 2) - 1


# --- Hook figure: tilted quadrilateral (0,1), (4,0), (5,3), (2,5): 13 inside, 5 on the edge, area 14.5 ---
HOOK = [(0, 1), (4, 0), (5, 3), (2, 5)]
assert brute(HOOK) == (13, 5) and edge_dots(HOOK) == 5
assert [gcd(4, 1), gcd(1, 3), gcd(3, 2), gcd(2, 4)] == [1, 1, 1, 2]     # the extra edge dot is (1, 3)
assert on_segment((1, 3), (2, 5), (0, 1))
assert 13 + F(5, 2) - 1 == F(29, 2) == abs(F(shoelace2(HOOK), 2))
assert down_up(HOOK) == ([0, 12, 25, 2], [4, 0, 6, 0]) and 39 - 10 == 29 and shoelace2(HOOK) == 29   # counterclockwise
INSIDE_HOOK = sorted(p for p in itertools.product(range(7), range(7)) if not any(on_segment(p, HOOK[i], HOOK[(i + 1) % 4]) for i in range(4)) and inside_strict(p, HOOK))
assert len(INSIDE_HOOK) == 13
print("hook inside dots:", INSIDE_HOOK)

# --- What it says: the 4-by-3 right triangle (0,0), (4,0), (0,3) checks both formulas: area 6 ---
T = [(0, 0), (4, 0), (0, 3)]
assert brute(T) == (3, 8)                       # inside (1,1), (1,2), (2,1); edge 5 + 3 + ... = 8
assert sorted(p for p in itertools.product(range(5), range(4)) if 3 * p[0] + 4 * p[1] < 12 and p[0] > 0 and p[1] > 0) == [(1, 1), (1, 2), (2, 1)]
assert 3 + F(8, 2) - 1 == 6 == F(4 * 3, 2)
assert down_up(T) == ([0, 12, 0], [0, 0, 0]) and shoelace2(T) == 12 and F(12, 2) == 6
# edges: bottom gcd(4,0) = 4 hops (5 dots), slant (-4, 3) gcd 1 (no dots between), left gcd(0,3) = 3 hops
assert [gcd(4, 0), gcd(4, 3), gcd(0, 3)] == [4, 1, 3] and 4 + 1 + 3 == 8

# --- Edge dots rule (gcd): a side 9 across and 3 up hops 3 times: (3,1), (6,2) between, gcd(9,3) = 3 ---
assert gcd(9, 3) == 3
assert [p for p in itertools.product(range(10), range(4)) if on_segment(p, (0, 0), (9, 3))] == [(0, 0), (3, 1), (6, 2), (9, 3)]

# --- Proof 1 (shoelace): triangle O, P = (a, b), Q = (c, d) drawn with P = (5, 1), Q = (2, 4). Box minus 3 triangles ---
a, b, c, d = 5, 1, 2, 4
box = a * d
t1, t2, t3 = F(a * b, 2), F(c * d, 2), F((a - c) * (d - b), 2)
assert box == 20 and (t1, t2, t3) == (F(5, 2), 4, F(9, 2))
assert box - t1 - t2 - t3 == 9 == F(a * d - b * c, 2)
assert brute([(0, 0), (5, 1), (2, 4)]) == (7, 6) and 7 + F(6, 2) - 1 == 9  # same 9 by Pick
# symbolic identity on a grid of values (with a > c, d > b, the drawn case)
for a_, b_, c_, d_ in itertools.product(range(0, 7), repeat=4):
    lhs = a_ * d_ - F(a_ * b_, 2) - F(c_ * d_, 2) - F((a_ - c_) * (d_ - b_), 2)
    assert (a_ - c_) * (d_ - b_) == a_ * d_ - a_ * b_ - c_ * d_ + b_ * c_
    assert lhs == F(a_ * d_ - b_ * c_, 2)
# fan: any polygon around the origin = sum of triangles O P_i P_{i+1}, each (x_i y_{i+1} - x_{i+1} y_i)/2
FAN = [(3, -1), (4, 3), (-1, 4), (-3, 0), (-1, -3)]    # convex, contains O, counterclockwise
assert inside_strict((0, 0), FAN)
pieces = [F(p[0] * q[1] - q[0] * p[1], 2) for p, q in zip(FAN, FAN[1:] + FAN[:1])]
assert all(x > 0 for x in pieces) and sum(pieces) == F(shoelace2(FAN), 2) == pick(FAN)
assert [2 * x for x in pieces] == [13, 19, 12, 9, 10] and sum(pieces) == F(63, 2)
# origin outside: the same pentagon shifted +5 in x; the two edges facing O give negative slices, the total is unchanged
SH = [(x + 5, y) for x, y in FAN]
assert SH == [(8, -1), (9, 3), (4, 4), (2, 0), (4, -3)] and not inside_strict((0, 0), SH)
assert [p[0] * q[1] - q[0] * p[1] for p, q in zip(SH, SH[1:] + SH[:1])] == [33, 24, -8, -6, 20] and 33 + 24 - 8 - 6 + 20 == 63
# works anywhere: shifting the shape doesn't change the shoelace area
for dx, dy in itertools.product(range(-5, 6), repeat=2):
    assert shoelace2([(x + dx, y + dy) for x, y in FAN]) == shoelace2(FAN)

# --- Proof 2 (Pick): rectangle, gluing, half a rectangle ---
# rectangle w x h: inside (w-1)(h-1), edge 2w + 2h, Pick count = wh
for w in range(1, 12):
    for h in range(1, 12):
        R = [(0, 0), (w, 0), (w, h), (0, h)]
        assert brute(R) == ((w - 1) * (h - 1), 2 * w + 2 * h)
        assert (w - 1) * (h - 1) + F(2 * w + 2 * h, 2) - 1 == w * h
# drawn rectangle 5 x 3: 8 inside, 16 on the edge, 8 + 8 - 1 = 15
assert brute([(0, 0), (5, 0), (5, 3), (0, 3)]) == (8, 16) and 8 + 8 - 1 == 15
# gluing: two lattice polygons sharing one whole edge with k dots (ends included): Pick counts add
def P(I, B): return I + F(B, 2) - 1
for I1, B1, I2, B2, k in itertools.product(range(4), range(3, 7), range(4), range(3, 7), range(2, 4)):
    if k > min(B1, B2):
        continue
    I = I1 + I2 + (k - 2); Bn = B1 + B2 - 2 * k + 2
    assert P(I, Bn) == P(I1, B1) + P(I2, B2)
# drawn glue: 3 x 2 rectangle [0,3]x[0,2] + 2 x 2 rectangle [3,5]x[0,2], shared edge x = 3 has k = 3 dots
L, Rr, U = [(0, 0), (3, 0), (3, 2), (0, 2)], [(3, 0), (5, 0), (5, 2), (3, 2)], [(0, 0), (5, 0), (5, 2), (0, 2)]
assert brute(L) == (2, 10) and brute(Rr) == (1, 8) and brute(U) == (4, 14)
assert P(2, 10) == 6 and P(1, 8) == 4 and P(4, 14) == 10 == 6 + 4
# the middle dot (3,1): half + half -> one whole inside dot; end dots (3,0), (3,2): 4 halves -> 2 halves (lose 1); -1 -1 -> -1 (gain 1)
# half a rectangle: the diagonal cuts a w x h rectangle into two copies (half-turn), so each Pick count = wh/2
for w in range(1, 10):
    for h in range(1, 10):
        Tr = [(0, 0), (w, 0), (0, h)]; Tr2 = [(w, h), (0, h), (w, 0)]
        assert brute(Tr) == brute(Tr2) and pick(Tr) == F(w * h, 2)
# drawn: 6 x 4 rectangle, diagonal gcd 2 -> one dot on it, the triangle has area 12
assert brute([(0, 0), (6, 0), (0, 4)]) == (7, 12) and 7 + 6 - 1 == 12
# any lattice triangle = box minus right triangles: check Pick on every small lattice triangle
for p, q, r in itertools.combinations(list(itertools.product(range(5), range(5))), 3):
    if shoelace2([p, q, r]) == 0:
        continue
    assert pick([p, q, r]) == abs(F(shoelace2([p, q, r]), 2))
# random-ish non-convex lattice polygons too
for poly in [[(0, 0), (9, 0), (9, 6), (5, 3), (0, 6)], [(0, 0), (4, 0), (4, 4), (2, 1), (0, 4)], [(0, 0), (6, 0), (8, 4), (3, 7), (-1, 3)]]:
    assert pick(poly) == abs(F(shoelace2(poly), 2))

# --- Example 1 (c1-282): area of (1,1), (7,3), (3,6) ---
E1 = [(1, 1), (7, 3), (3, 6)]
down, up = down_up(E1)
assert down == [3, 42, 3] and sum(down) == 48 and up == [7, 9, 6] and sum(up) == 22 and 48 - 22 == 26 and F(26, 2) == 13
# Pick check: B = 3 corners + (4,2), I = 12, 12 + 2 - 1 = 13
assert brute(E1) == (12, 4) and edge_dots(E1) == 4 and gcd(6, 2) == 2 and gcd(4, 3) == 1 and gcd(2, 5) == 1
assert on_segment((4, 2), (1, 1), (7, 3))
assert 12 + F(4, 2) - 1 == 13
print("ex1: area 13, I = 12, B = 4")

# --- Example 2 (c1-438): dots strictly inside (0,0), (9,3), (3,8); choices 29, 30, 31, 32, 35 -> 30 (B) ---
E2 = [(0, 0), (9, 3), (3, 8)]
down, up = down_up(E2)
assert down == [0, 72, 0] and up == [0, 9, 0] and 72 - 9 == 63
A2 = F(63, 2)
assert [gcd(9, 3), gcd(6, 5), gcd(3, 8)] == [3, 1, 1] and edge_dots(E2) == 5
assert brute(E2) == (30, 5)
assert A2 - F(5, 2) + 1 == 30 == F(63 - 5, 2) + 1 == 29 + 1
# wrong choices
assert A2 - F(5, 2) - 1 == 28          # minus one instead of plus one (not a choice)
assert A2 - F(5, 2) == 29              # (A) 29: forgot the +1
assert A2 - F(3, 2) + 1 == 31          # (C) 31: only the 3 corners as edge dots
assert A2 + F(5, 2) + 1 == 35          # (E) 35: added half the edge dots
assert 32 > A2 and 35 > A2             # (D), (E) more than the area: impossible
# inside dots are always fewer than the area: I = A - B/2 + 1 <= A - 1/2 since B >= 3
for poly in [E1, E2, T, HOOK, FAN]:
    I, B = brute(poly)
    assert B >= 3 and I < abs(F(shoelace2(poly), 2))
print("ex2: area 63/2, B = 5, I = 30")

# --- Example 3 (c1-949): (0,0), (n,1), (1,n) has 190 inside -> n = 20; choices 19, 20, 21, 28, 38 ---
for n in range(2, 45):
    E3 = [(0, 0), (n, 1), (1, n)]
    assert shoelace2(E3) == n * n - 1
    assert [gcd(n, 1), gcd(n - 1, n - 1), gcd(1, n)] == [1, n - 1, 1]
    assert edge_dots(E3) == n + 1
    if n <= 30:
        assert brute(E3) == (n * (n - 1) // 2, n + 1)
    assert F(n * n - 1, 2) - F(n + 1, 2) + 1 == F(n * n - n - 2, 2) + 1 == F(n * (n - 1), 2)
assert [n for n in range(2, 1000) if n * (n - 1) == 380] == [20] and 20 * 19 == 380
assert brute([(0, 0), (20, 1), (1, 20)]) == (190, 21)
vals = {n: n * (n - 1) // 2 for n in (19, 20, 21, 28, 38)}
assert vals == {19: 171, 20: 190, 21: 210, 28: 378, 38: 703}
assert 19 * 20 // 2 == 190           # (A) 19 is what n(n+1)/2 = 190 gives (wrong neighbour)
# pre-pause figure: drawn with n = 5 (generic), never 20
assert brute([(0, 0), (5, 1), (1, 5)]) == (10, 6)
print("ex3: I = n(n-1)/2, n = 20")

# --- Traps ---
# 1. corners out of order: (0,0), (8,2), (6,8), (1,6) [bank c1-287] has area 40; swapping the last two
#    corners, (0,0), (8,2), (1,6), (6,8), walks a bow-tie and the shoelace gives 9
Q = [(0, 0), (8, 2), (6, 8), (1, 6)]
Qbad = [(0, 0), (8, 2), (1, 6), (6, 8)]
assert shoelace2(Q) == 80 and F(80, 2) == 40 and pick(Q) == 40
assert down_up(Q) == ([0, 64, 36, 0], [0, 12, 8, 0]) and 100 - 20 == 80
assert down_up(Qbad) == ([0, 48, 8, 0], [0, 2, 36, 0]) and 56 - 38 == 18
assert shoelace2(Qbad) == 18 and F(18, 2) == 9
# 2. forgetting the half: 26 instead of 13 (Example 1)
# 3. corners off the dots: square (0.5,0.5)-(2.5,2.5), area 4, I = 4, B = 0 -> Pick says 3, wrong
Sq = [(F(1, 2), F(1, 2)), (F(5, 2), F(1, 2)), (F(5, 2), F(5, 2)), (F(1, 2), F(5, 2))]
I = sum(1 for x in range(0, 4) for y in range(0, 4) if F(1, 2) < x < F(5, 2) and F(1, 2) < y < F(5, 2))
B = sum(1 for x in range(0, 4) for y in range(0, 4) if any(on_segment((x, y), Sq[i], Sq[(i + 1) % 4]) for i in range(4)))
assert (I, B) == (4, 0) and I + F(B, 2) - 1 == 3 != 4 == abs(F(shoelace2(Sq), 2))

# --- Ex2 drawn edge dots: (3,1), (6,2) on the side to (9,3) ---
assert [p for p in itertools.product(range(10), range(9)) if on_segment(p, (0, 0), (9, 3))] == [(0, 0), (3, 1), (6, 2), (9, 3)]
# --- Diagonal-cut figure: 6 x 4 rectangle, diagonal (0,4)-(6,0) passes (3,2); both halves count 12 ---
assert on_segment((3, 2), (0, 4), (6, 0))
assert brute([(0, 0), (6, 0), (0, 4)]) == brute([(6, 4), (0, 4), (6, 0)]) == (7, 12)

# --- Pro tip: a lattice polygon's area is always a whole number or a half (2A = 2I + B - 2 is a whole number) ---
for p, q, r in itertools.combinations(list(itertools.product(range(4), range(4))), 3):
    assert (2 * abs(F(shoelace2([p, q, r]), 2))).denominator == 1

print("all checks pass")

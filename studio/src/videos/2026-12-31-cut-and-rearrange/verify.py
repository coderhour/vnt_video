"""AMC 8 Core Strategies #11: Cut and rearrange. Recomputes every number said and every coordinate of brief.md.
Sources: hook + demo = own (bite and bump); ex1 = own, idea of amc_practice_amc8_mixed_template:c1-709 (lawn with paths; ours winds);
ex2 = own (longest side 10, legs differ by 4); ex3 = own wording of a classic dissection (corners joined to midpoints);
traps and tips = own; challenge = own numbers, shape of amc_practice_amc8_mixed_template:c1-854 (garden area not given)."""
from fractions import Fraction as F
from math import dist, isclose, pi, sin, sqrt


def area(p):
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2


def px(fig, p):
    x0, y0, k = {"R": (200, 730, 70), "L": (140, 780, 44), "T": (280, 800, 56), "S": (330, 710, 46)}[fig]
    return round(x0 + k * p[0], 1), round(y0 - k * p[1], 1)


def integrate(width, y0, y1, n=200_000):
    h = (y1 - y0) / n
    return h * sum(width(y0 + (i + .5) * h) for i in range(n))


# demo, figure R: 10 x 6, half-circle bite at (0,3), bump at (10,3), radius 3
half = lambda y: sqrt(9 - (y - 3) ** 2)
assert isclose(integrate(lambda y: (10 + half(y)) - half(y), 0, 6), 60) and 10 * 6 == 60
assert px("R", (0, 0)) == (200, 730) and px("R", (10, 6)) == (900, 310) and px("R", (13, 3)) == (1110, 520) and px("R", (3, 3)) == (410, 520)
# the bump moved 10 left is exactly the bite: same half circle, x from 0 to half(y)
assert all(isclose((10 + half(y)) - 10, half(y)) for y in (.5, 1, 2, 3, 4.5))

# ex1, figure L: lawn 20 x 12, path from f(y) to f(y) + 2
f = lambda y: 9 + 2 * sin(pi * y / 6)
grass = integrate(lambda y: f(y) + (20 - (f(y) + 2)), 0, 12)
assert isclose(grass, 216) and 20 - 2 == 18 and 18 * 12 == 216
assert all(0 < f(12 * i / 500) and f(12 * i / 500) + 2 < 20 for i in range(501))
assert isclose(min(f(12 * i / 400) for i in range(401)), 7) and isclose(max(f(12 * i / 400) for i in range(401)), 11)
assert px("L", (0, 0)) == (140, 780) and px("L", (20, 12)) == (1020, 252) and px("L", (18, 0)) == (932, 780)

# ex2, figure T: legs p, q with p - q = 4 and longest side 10
p, q = sqrt(46) + 2, sqrt(46) - 2
assert isclose(p - q, 4) and isclose(p * p + q * q, 100) and isclose(p * q / 2, 21)
V = (5 + .4 * sqrt(46), 4.2)
tri = [(0, 0), (10, 0), V]
assert isclose(dist(tri[0], V), p) and isclose(dist(tri[1], V), q) and isclose(area(tri), 21)
turn = lambda pt: (10 - pt[1], pt[0])  # quarter turn anticlockwise about (5, 5)
copies = [tri]
for _ in range(3):
    copies.append([turn(c) for c in copies[-1]])
hole = [c[2] for c in copies]
for i in range(4):
    a, b, c = hole[i - 1], hole[i], hole[(i + 1) % 4]
    assert isclose(dist(a, b), 4)                                                      # every side of the hole is 4
    assert isclose((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1]), 0, abs_tol=1e-9)  # right angles
    v0, v2, prev = copies[i][0], copies[i][2], copies[i - 1][2]
    assert isclose(dist(v0, prev) + dist(prev, v2), dist(v0, v2)) and isclose(dist(v0, prev), q)    # short leg lies on neighbour's long leg
assert isclose(area(hole), 16) and isclose(4 * area(tri) + area(hole), 100)
assert [px("T", h) for h in hole] == [(711.9, 564.8), (604.8, 368.1), (408.1, 475.2), (515.2, 671.9)]
assert px("T", (10, 10)) == (840, 240) and px("T", (5, 5)) == (560, 520)
assert (180 - 90, 10 * 10, 4 * 4, 100 - 16, F(84, 4)) == (90, 100, 16, 84, 21)
assert (F(100, 4), F(100 + 16, 4), 2 * 21, 4 * 21) == (25, 29, 42, 84)                # wrong choices B, C, D, E

# ex3, figure S: square of side 10, corners joined to midpoints
A, B, C_, D = (0, 0), (10, 0), (10, 10), (0, 10)
M, N, P, Q = (5, 0), (10, 5), (5, 10), (0, 5)


def meet(a, b, c, d):
    t = F((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0]), (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]))
    return a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])


K, L, R_, U = meet(A, N, D, M), meet(A, N, B, P), meet(B, P, C_, Q), meet(C_, Q, D, M)
assert (K, L, R_, U) == ((4, 2), (8, 4), (6, 8), (2, 6))
mid = [K, L, R_, U]
assert area(mid) == 20 and F(area(mid)) / 100 == F(1, 5)
assert [turn(x) for x in (A, N, K, L)] == [B, P, L, R_]                               # quarter turn: AN -> BP, AK -> BL
d2 = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
assert d2(A, K) == d2(K, L) == d2(L, B) == 20                                         # the two purple halves, and the side at B
halfturn = lambda pt, c: (2 * c[0] - pt[0], 2 * c[1] - pt[1])
little, neighbor = [A, M, K], [M, B, L, K]
assert halfturn(A, M) == B and halfturn(K, M) == (6, -2)
new = [K, L, B, (6, -2)]
assert all(d2(new[i], new[(i + 1) % 4]) == 20 for i in range(4)) and d2(new[0], new[2]) == d2(new[1], new[3]) == 40
assert area(little) == 5 and area(neighbor) == 15 and area(new) == 20
assert 1 + 4 + 4 == 9 and area(mid) + 4 * area(little) + 4 * area(neighbor) == 100    # nine pieces fill the square
tips = [halfturn(k, m) for k, m in ((K, M), (L, N), (R_, P), (U, Q))]
assert tips == [(6, -2), (12, 6), (4, 12), (-2, 4)]
assert [px("S", t) for t in tips] == [(606, 802), (882, 434), (514, 158), (238, 526)]
assert [px("S", t) for t in mid] == [(514, 618), (698, 526), (606, 342), (422, 434)]
assert [px("S", t) for t in (A, B, C_, D, M, N, P, Q)] == [(330, 710), (790, 710), (790, 250), (330, 250), (560, 710), (790, 480), (560, 250), (330, 480)]
assert F(area(little)) / 100 == F(1, 20) and 1 - F(1, 5) == F(4, 5)                   # wrong choices A, E
assert 20 < 5 * 5 and F(5 * 5, 100) == F(1, 4)                                        # wrong choice D: half as wide

# traps
assert 2 * (10 + 6) == 32 and 3 * pi > 6
assert F(1, 2) + F(1, 4) + F(1, 4) == 1                                               # trap 2: one half and two quarters
covered = sum(1 for x in range(20) for y in range(12) if 8 <= x < 10 or 5 <= y < 7)   # trap 3: two straight paths, 2 wide
assert 240 - covered == 180 == 18 * 10 and 240 - 24 - 40 != 180
# tips: rows of an equilateral triangle cut n by n
assert all(sum(2 * r - 1 for r in range(1, n + 1)) == n * n for n in range(1, 30))
assert 20 * 12 == 240 and 2 * 12 == 24 and 240 - 24 == 216

# challenge: path 2 wide around a rectangle with perimeter 50
paths = {(F(w, 4) + 4) * (29 - F(w, 4)) - F(w, 4) * (25 - F(w, 4)) for w in range(1, 100)}
assert paths == {116} and 50 * 2 == 100 and 4 * 2 * 2 == 16
# 84 = path drawn inside, 100 = no corners, 108 = 2 per corner, 132 = outer perimeter x 2
assert (100 - 16, 100, 100 + 4 * 2, (50 + 8 * 2) * 2) == (84, 100, 108, 132)
# figures as drawn (kit.tsx, s4.tsx): every move ends without gap or overlap
corners = lambda ps: sorted((round(x, 9), round(y, 9)) for x, y in ps)
for i, t in enumerate(copies[1:]):                                                    # ex2: each copy = one more quarter turn, no stretch
    assert all(isclose(dist(t[a], t[b]), dist(tri[a], tri[b])) for a, b in ((0, 1), (1, 2), (0, 2)))
plus = [mid, new]
for _ in range(3):
    plus.append([turn(c) for c in plus[-1]])
assert [area(s) for s in plus] == [20] * 5 and sum(map(area, plus)) == 100            # ex3: five equal squares = the whole square
assert corners([(x + 2, y - 4) for x, y in mid]) == corners(new)                      # the sliding copy lands on the new square
grass4 = [(0, 0, 8, 5, 0, 0), (10, 0, 20, 5, 2, 0), (0, 7, 8, 12, 0, 2), (10, 7, 20, 12, 2, 2)]  # trap 3: 2 left, 2 down
cells = [(x - dx, y - dy) for a, b, c, d, dx, dy in grass4 for x in range(a, c) for y in range(b, d)]
assert sorted(cells) == [(x, y) for x in range(18) for y in range(10)]                # each cell exactly once
print("cut and rearrange: all checks pass")

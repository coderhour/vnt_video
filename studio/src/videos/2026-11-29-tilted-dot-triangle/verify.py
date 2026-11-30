"""verify.py for 2026-11-29-tilted-dot-triangle (amc_practice_amc8_geometry_template:c1-399).
4x4 dots (coords 0..3), triangle corners on dots, no horizontal or vertical side. Largest area?"""
from fractions import Fraction as F
from itertools import combinations

def area(a, b, c):
    return F(abs((b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1])), 2)

def legal(t):
    return all(p[0] != q[0] and p[1] != q[1] for p, q in combinations(t, 2))

def grid(n):
    return [(x, y) for x in range(n) for y in range(n)]

CHOICES = [F(3), F(7, 2), F(4), F(9, 2), F(5)]
CORRECT_INDEX = 2

# --- main question, brute force
tris = list(combinations(grid(4), 3))
legal_areas = [area(*t) for t in tris if legal(t) and area(*t) > 0]
best = max(legal_areas)
assert best == 4 == CHOICES[CORRECT_INDEX]
assert CHOICES.count(best) == 1
print("largest legal area:", best, "choices index", CHOICES.index(best))
print("legal areas found:", sorted(set(legal_areas)))

# asked: no horizontal/vertical side <=> all rows and columns distinct (by definition of legal())

# --- sol1: bounding box. legal triangle with 3x3 box -> one corner at a box corner
for t in tris:
    if not legal(t) or area(*t) == 0:
        continue
    xs = [p[0] for p in t]; ys = [p[1] for p in t]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    # at most half its box (sol1-box L4) and box at most 3x3
    assert area(*t) <= F(w * h, 2)
    if (w, h) != (3, 3):
        assert w * h <= 6 and area(*t) <= 3   # "a smaller box, like 2x3, area 6 -> 3 at most"
    # one triangle corner sits in a box corner (pigeonhole)
    corners = {(min(xs), min(ys)), (min(xs), max(ys)), (max(xs), min(ys)), (max(xs), max(ys))}
    assert any(p in corners for p in t)

# box minus leftover pieces, with corner (0,0), top (a,3), right (3,b)
def pieces(a, b):
    return [F(3 * a, 2), F(3 * b, 2), F((3 - a) * (3 - b), 2)]

expect = {(2, 2): ([3, 3, F(1, 2)], F(5, 2)),
          (1, 2): ([F(3, 2), 3, 1], F(7, 2)),
          (2, 1): ([3, F(3, 2), 1], F(7, 2)),
          (1, 1): ([F(3, 2), F(3, 2), 2], F(4))}
for (a, b), (pc, ar) in expect.items():
    assert pieces(a, b) == pc, (a, b, pieces(a, b))
    assert 9 - sum(pc) == ar == area((0, 0), (a, 3), (3, b))
    assert legal(((0, 0), (a, 3), (3, b)))
assert sum(pieces(1, 1)) == 5 and 9 - 5 == 4            # "five in all", "nine minus five"
assert 9 - sum(pieces(1, 2)) == F(7, 2)                # "three and a half is left"
# sliver: (0,0),(3,3) and third inside
assert area((0, 0), (3, 3), (1, 1)) == 0  # inside on the diagonal: no triangle
for p in [(1, 2), (2, 1)]:
    assert area((0, 0), (3, 3), p) == F(3, 2) and legal(((0, 0), (3, 3), p))
# with corner at (0,0) in the 3x3 box, the listed cases are every legal triangle
cases = set()
for t in tris:
    if legal(t) and (0, 0) in t and area(*t) > 0:
        xs = [p[0] for p in t]; ys = [p[1] for p in t]
        if max(xs) == 3 and max(ys) == 3:
            cases.add(area(*t))
assert cases == {F(5, 2), F(7, 2), F(4), F(3, 2)}, cases

# --- sol2: gap formula 2*area = box - g1*g2 (any box w x h, corner (0,0), top (g1,h), right (w,g2))
for w in range(1, 6):
    for h in range(1, 6):
        for g1 in range(0, w + 1):
            for g2 in range(0, h + 1):
                assert 2 * area((0, 0), (g1, h), (w, g2)) == w * h - g1 * g2
# doubled pieces = rectangles 3*g1, 3*g2, (3-g1)(3-g2): cover the box once plus the g1*g2 patch twice
for g1 in range(4):
    for g2 in range(4):
        assert 3*g1 + 3*g2 + (3-g1)*(3-g2) == 9 + g1*g2
assert F(9 - 0, 2) == F(9, 2)        # gap zero -> 4.5
assert not legal(((0, 0), (0, 3), (3, 1)))   # zero gap = upright side
assert 9 - 1 == 8 and F(8, 2) == 4

# --- traps
all_areas = [area(*t) for t in tris]
assert max(all_areas) == F(9, 2)                                  # D: biggest if rule ignored
assert all(not legal(t) for t in tris if area(*t) == F(9, 2))     # every 4.5 triangle has a level/upright side
assert area((0, 0), (3, 0), (1, 3)) == F(9, 2) and not legal(((0, 0), (3, 0), (1, 3)))  # "like this one"
assert 9 - F(3, 2) - F(3, 2) - F(3, 2) == F(9, 2)                 # misread top-right piece as 1.5
assert F(2 * 2, 2) == 2                                           # that piece: sides 2 and 2 -> 2
assert F(5) > F(9, 2) and max(all_areas) < 5                      # E: more than half of 9; nothing reaches it
assert area((0, 0), (1, 3), (3, 2)) == F(7, 2)                    # B: top one, right two
assert F(2 * 3, 2) == 3                                           # A: half of a 2x3 box
assert 4 > 3

# --- variant: 5x5 dots, same rule
tris5 = list(combinations(grid(5), 3))
best5 = max(area(*t) for t in tris5 if legal(t))
assert best5 == F(15, 2), best5
assert 16 - 1 == 15
print("variant largest:", best5)

# --- intro figure example triangle (legal, area not a choice, not max)
EX = ((0, 1), (2, 2), (1, 3))
assert legal(EX) and area(*EX) not in CHOICES and area(*EX) < best
assert min(CHOICES, key=lambda c: abs(c - area(*EX))) != best      # nearest choice is not the answer
for P, Q, R in [(EX[0], EX[1], EX[2]), (EX[1], EX[0], EX[2]), (EX[2], EX[0], EX[1])]:
    assert (Q[0]-P[0])*(R[0]-P[0]) + (Q[1]-P[1])*(R[1]-P[1]) != 0   # no accidental right angle
print("intro example area:", area(*EX))
print("all checks passed")

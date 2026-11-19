"""Verify c1-355: P on diagonal AC of parallelogram ABCD; lines through P parallel to the sides
cut it into 4 parallelograms; corners A and C have areas 9 and 16. Area of ABCD? (answer 49, choice C)."""
from fractions import Fraction as F
import math

def pieces(t, S):
    """P = A + t*(C - A). Corner pieces (A, B, C, D) of a parallelogram of area S."""
    return (t * t * S, t * (1 - t) * S, (1 - t) ** 2 * S, t * (1 - t) * S)

def shoelace(pts):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]))) / 2

# --- bank figure (SVG coords): P sits at 3/7 of the diagonal, so the figure is exact
A, B, C, D = (0.0, 164.2), (191.6, 164.2), (260.0, 0.0), (68.4, 0.0)
assert abs(82.1 / 191.6 - 3 / 7) < 1e-3 and abs((164.2 - 93.8) / 164.2 - 3 / 7) < 1e-3
P = (A[0] + 3 / 7 * (C[0] - A[0]), A[1] + 3 / 7 * (C[1] - A[1]))
assert abs(P[0] - (82.1 + (164.2 - 93.8) * 68.4 / 164.2)) < 0.2 and abs(P[1] - 93.8) < 0.1
S_fig = shoelace([A, B, C, D])
unit = S_fig / 49
a_piece = shoelace([A, (82.1, 164.2), P, (29.3, 93.8)]) / unit
c_piece = shoelace([P, (220.9, 93.8), C, (150.5, 0.0)]) / unit
b_piece = shoelace([(82.1, 164.2), B, (220.9, 93.8), P]) / unit
d_piece = shoelace([(29.3, 93.8), P, (150.5, 0.0), D]) / unit
print("figure pieces (in units of S/49):", [round(v, 2) for v in (a_piece, b_piece, c_piece, d_piece)])
assert all(abs(x - y) < 0.05 for x, y in zip((a_piece, b_piece, c_piece, d_piece), (9, 12, 16, 12)))

# --- brute force: search t in (0,1) and S so that corner A = 9 and corner C = 16
sols = set()
for n in range(1, 2002):  # 2002 = 7 * 286, so t = 3/7 is on the grid
    t = F(n, 2002)
    S = F(9) / (t * t)
    if (1 - t) ** 2 * S == 16:
        sols.add(S)
assert sols == {49}, sols
# exact algebra: sqrt(S) = 3 + 4
t = F(3, 7); S = F(49)
assert pieces(t, S) == (9, 12, 16, 12)
# uniqueness: 9/t^2 = 16/(1-t)^2 has one root in (0,1): 3(1-t) = 4t -> t = 3/7
assert 3 * (1 - t) == 4 * t
print("area of ABCD =", S)
choices = [25, 37, 49, 50, 64]
assert choices.index(S) == 2  # correct_index 2

# --- solution 1: tiles. Tile = ABCD / 7 scaled, area 1. 9 piece = 3x3, 16 piece = 4x4, whole 7x7.
assert 3 * 3 == 9 and 4 * 4 == 16 and (3 + 4) ** 2 == 49 and 3 * 4 == 12
# shrinking about A: copy of ABCD with factor k has area k^2 S; k = AP/AC = 3/7 -> 9
assert t * t * S == 9 and (1 - t) ** 2 * S == 16

# --- solution 2: halves + products, for ANY P on the diagonal B piece == D piece
for n in range(1, 100):
    tt = F(n, 100)
    a, b, c, d = pieces(tt, F(1))
    assert b == d                          # equal halves
    assert a * c == b * d                  # products match
    # halves: triangle ABC = a/2 + c/2 + b = S/2
    assert a / 2 + c / 2 + b == F(1, 2) and a / 2 + c / 2 + d == F(1, 2)
# product rule holds for any interior point (x widths, h heights), not only on the diagonal
for x, y, h, k in [(1, 2, 3, 5), (2, 7, 1, 4)]:
    assert (x * h) * (y * k) == (y * h) * (x * k)
assert 9 * 16 == 144 and 12 * 12 == 144 and 9 + 16 + 12 + 12 == 49

# --- hook: slide P anywhere on the diagonal -> the two side pieces always match (checked above)

# --- traps
assert 9 + 16 == 25                         # A: forgot both side pieces
assert 9 + 16 + 12 == 37                    # B: only one side piece
half = F(9 + 16, 2); assert half == F(25, 2)
assert 9 + 16 + 2 * half == 50              # D: side pieces "halfway" between 9 and 16 (12.5 > 12)
assert half > 12
assert 4 * 16 == 64                         # E: P taken as the midpoint -> whole = double-size copy of 16 piece
assert pieces(F(1, 2), F(64)) == (16, 16, 16, 16)  # ...but then the A piece would be 16, not 9
print("traps:", 25, 37, 50, 64)

# --- variant: corner A = 16, piece at B = 20. Whole?
# B == D = 20; B*D = A*C -> C = 400/16 = 25; total = 16 + 25 + 20 + 20 = 81
Cv = F(20 * 20, 16); assert Cv == 25
tot = 16 + Cv + 20 + 20; assert tot == 81
# tiles check: 16 = 4x4, 25 = 5x5, whole 9x9 = 81, side piece 4x5 = 20
assert (4 + 5) ** 2 == 81 and 4 * 5 == 20
# brute force the variant over t (t = 4/9 is on this grid)
found = set()
for n in range(1, 900):
    tt = F(n, 900)
    Sv = F(16) / (tt * tt)
    if tt * (1 - tt) * Sv == 20:
        found.add(Sv)
assert found == {81}, found
assert 81 not in choices and Cv != 49
print("variant answer =", tot)
print("all checks pass")

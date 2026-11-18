"""Verify every number in the slope / distance / midpoint formula video (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product
import math


def slope(p, q):
    return F(q[1] - p[1], q[0] - p[0])


def mid(p, q):
    return (F(p[0] + q[0], 2), F(p[1] + q[1], 2))


def d2(p, q):
    return (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2


# --- Hook: two perpendicular lines, neither flat -> slopes multiply to -1 (proof figure lines) ---
# --- What it says: P(1,1), Q(7,9): run 6, rise 8 ---
P, Q = (1, 1), (7, 9)
assert (Q[0] - P[0], Q[1] - P[1]) == (6, 8)
assert slope(P, Q) == F(8, 6) == F(4, 3)
assert slope(Q, P) == F(4, 3)              # order doesn't matter if both subtractions use the same order
assert d2(P, Q) == 36 + 64 == 100 and math.isqrt(100) == 10
assert d2(P, Q) == d2(Q, P)                # squares hide the sign
assert mid(P, Q) == (4, 5)                 # half the run (3) and half the rise (4) from P
assert (P[0] + 3, P[1] + 4) == (4, 5)
assert F(1 + 7, 2) == 4 and F(1 + 9, 2) == 5
# downhill line: negative rise -> negative slope (e.g. (1,9) to (7,1))
assert slope((1, 9), (7, 1)) == F(-4, 3)

# --- Why it's true: quarter turn (counterclockwise) of the staircase about S ---
S = (3, 1)
R, T = (6, 1), (6, 3)                      # run 3 to R, rise 2 to T; slope 2/3
assert slope(S, T) == F(2, 3)
rot = lambda v: (-v[1], v[0])              # quarter turn counterclockwise
Rp = (S[0] + rot((3, 0))[0], S[1] + rot((3, 0))[1])
Tp = (S[0] + rot((3, 2))[0], S[1] + rot((3, 2))[1])
assert Rp == (3, 4) and Tp == (1, 4)       # run 3 now points up, rise 2 now points left
assert (Tp[0] - S[0], Tp[1] - S[1]) == (-2, 3)
assert slope(S, Tp) == F(3, -2) == F(-3, 2)
assert F(2, 3) * F(-3, 2) == -1
assert (3 * -2 + 2 * 3) == 0               # dot product 0: really perpendicular
# general: run a, rise b (both nonzero): slope b/a -> a/(-b) = -a/b, product -1
for a, b in product([x for x in range(-9, 10) if x], repeat=2):
    ra, rb = rot((a, b))
    assert (ra, rb) == (-b, a)
    assert F(b, a) * F(rb, ra) == -1
# condition: a vertical line has run 0 -> no slope (division by zero); flat x vertical are perpendicular
try:
    slope((4, 0), (4, 6)); raise AssertionError
except ZeroDivisionError:
    pass

# --- Example 1 (bank amc_practice_amc10_geometry_template:c1-873, d1): midpoint of (-3,8),(7,-2), distance to origin ---
A1, B1 = (-3, 8), (7, -2)
assert -3 + 7 == 4 and F(4, 2) == 2 and 8 + -2 == 6 and F(6, 2) == 3
M = mid(A1, B1)
assert M == (2, 3)
assert d2((0, 0), M) == 4 + 9 == 13       # answer sqrt 13 (bank choice A, correct_index 0)
# trap: forgetting to halve -> (4, 6) -> sqrt 52 = 2 sqrt 13
assert d2((0, 0), (4, 6)) == 52 == 4 * 13

# --- Example 2 (bank amc_practice_amc10_geometry_template:c1-408, d3): A(0,0) B(10,0) C(4,6), orthocenter H, area ABH ---
A, B, C = (0, 0), (10, 0), (4, 6)
assert (C[0] - B[0], C[1] - B[1]) == (-6, 6)   # six left, six up
mBC = slope(B, C)
assert mBC == F(6, -6) == -1
mAlt = -1 / mBC
assert mAlt == 1                               # flip and change sign; -1 * 1 = -1
# altitude from C is vertical x = 4 (AB is on the x-axis); altitude from A is y = x  ->  H = (4,4)
H = (4, 4)
assert H[1] == H[0] and H[0] == C[0]
# third altitude (from B, perpendicular to AC) passes through H too
mAC = slope(A, C)
assert mAC == F(3, 2) and slope(B, H) == F(-2, 3) and mAC * slope(B, H) == -1
# H inside the triangle (acute triangle)
for (u, v, w) in [(A, B, C), (B, C, A), (C, A, B)]:
    du = (v[0] - u[0], v[1] - u[1]); dw = (w[0] - u[0], w[1] - u[1])
    assert du[0] * dw[0] + du[1] * dw[1] > 0
area = F(1, 2) * 10 * 4
assert area == 20                              # bank correct_index 3 -> 20
assert F(1, 2) * 10 * 6 == 30                  # trap: whole triangle (C's height 6)

# --- Example 3 (own; fold idea from bank c1-827): rectangle 8 wide, 4 tall, fold corner A onto opposite corner C ---
A3, C3 = (0, 0), (8, 4)
M3 = mid(A3, C3)
assert M3 == (4, 2) and F(0 + 8, 2) == 4 and F(0 + 4, 2) == 2
assert slope(A3, C3) == F(4, 8) == F(1, 2)
mc = -1 / slope(A3, C3)
assert mc == -2
E_bot = (M3[0] + 1, M3[1] - 2)                 # one right, two down
E_top = (M3[0] - 1, M3[1] + 2)                 # one left, two up
assert E_bot == (5, 0) and E_top == (3, 4)     # on the bottom (y=0) and top (y=4) edges, inside 0..8
# every crease point is equally far from A and C (the crease is the perpendicular bisector)
assert d2(A3, E_bot) == d2(C3, E_bot) == 25   # 5 from A, 5 from C (run 3, rise 4 to C)
assert (C3[0] - E_bot[0], C3[1] - E_bot[1]) == (3, 4)
assert d2(A3, E_top) == d2(C3, E_top) == 25
# the fold (reflection over the crease) really sends A to C
dx, dy = E_top[0] - E_bot[0], E_top[1] - E_bot[1]
t = F((A3[0] - E_bot[0]) * dx + (A3[1] - E_bot[1]) * dy, dx * dx + dy * dy)
foot = (E_bot[0] + t * dx, E_bot[1] + t * dy)
assert (2 * foot[0] - A3[0], 2 * foot[1] - A3[1]) == C3
# fold animation: flap A(0,0),(5,0),(3,4),D(0,4) reflects to C(8,4),(5,0),(3,4),D'(24/5, 32/5)
Dt = (E_bot[0] + F((0 - 5) * dx + (4 - 0) * dy, 20) * dx, E_bot[1] + F((0 - 5) * dx + (4 - 0) * dy, 20) * dy)
assert (2 * Dt[0] - 0, 2 * Dt[1] - 4) == (F(24, 5), F(32, 5))
# a generic crease point (4.5, 1) for the 'equally far' visual: on y = -2x + 10, same distance to A and C
assert -2 * F(9, 2) + 10 == 1 and d2(A3, (F(9, 2), 1)) == d2(C3, (F(9, 2), 1))
# crease length: run 2 (well, -2), rise 4
assert (E_top[0] - E_bot[0], E_top[1] - E_bot[1]) == (-2, 4)
assert d2(E_bot, E_top) == 4 + 16 == 20 == 4 * 5   # sqrt 20 = 2 sqrt 5
assert abs(math.sqrt(20) - 2 * math.sqrt(5)) < 1e-12

# --- Traps ---
assert F(6, 8) != slope(P, Q)                  # run over rise: 6/8 = 3/4, wrong
assert F(-1, 2) * 2 == -1 and -2 * 2 != -1     # perpendicular to slope 2 is -1/2, not -2
assert F(9 - 1, 1 - 7) == F(-4, 3) != slope(P, Q)  # mixed order -> wrong sign
print("all checks pass")

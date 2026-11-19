"""Verify c2-487: fold rectangle ABCD (AB=32, BC=24) so A lands on C; length of the fold.
Maths coords, y up: A(0,0) B(32,0) C(32,24) D(0,24)."""
from fractions import Fraction as Fr
from math import isclose, sqrt

CHOICES = [15, 20, 24, 30, 40]
CORRECT_INDEX = 3

def reflect(p, a, b, c):
    """Reflect point p across line a*x + b*y = c."""
    x, y = p
    d = (a * x + b * y - c) / Fr(a * a + b * b)
    return (x - 2 * a * d, y - 2 * b * d)

def crease(W, H):
    """Fold of a W x H rectangle taking A(0,0) onto C(W,H): points equidistant from A and C,
    i.e. 2Wx + 2Hy = W^2 + H^2. Returns its ends E (on AB) and F (on CD) by brute-force search
    over a fine grid of points on the boundary, then exactly."""
    a, b, c = 2 * W, 2 * H, W * W + H * H
    # brute force: boundary points (step 1/100) equidistant from A and C
    hits = []
    N = 100
    for k in range(0, W * N + 1):
        x = Fr(k, N)
        for y in (Fr(0), Fr(H)):
            if x * x + y * y == (x - W) ** 2 + (y - H) ** 2:
                hits.append((x, y))
    E = (Fr(c, a), Fr(0))                    # y = 0
    F = (Fr(c - b * H, a), Fr(H))            # y = H
    assert E in hits and F in hits, (hits, E, F)
    assert 0 <= E[0] <= W and 0 <= F[0] <= W
    # the fold really maps A to C
    assert reflect((Fr(0), Fr(0)), a, b, c) == (Fr(W), Fr(H))
    return E, F

def dist(p, q):
    return sqrt(float((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2))

W, H = 32, 24
E, F = crease(W, H)
fold = dist(E, F)
print("E =", E, " F =", F, " fold =", fold)
assert E == (25, 0) and F == (7, 24)
assert isclose(fold, 30)
assert CHOICES[CORRECT_INDEX] == 30

# --- Solution 1: AE = EC = x, (32-x)^2 + 24^2 = x^2
assert 32 ** 2 == 1024 and 2 * 32 == 64 and 24 ** 2 == 576
assert 1024 + 576 == 1600 and Fr(1600, 64) == 25
x = 25
assert (32 - x) ** 2 + 24 ** 2 == x ** 2       # 7, 24, 25
assert 32 - 25 == 7 and 7 ** 2 + 24 ** 2 == 49 + 576 == 625 == 25 ** 2
# half-turn about the center (16,12) swaps A<->C and maps the crease to itself: E -> F
assert (W - E[0], H - E[1]) == F
CF, DF = W - F[0], F[0]
assert CF == 25 and DF == 7
G = (F[0], 0)                                  # foot of F on AB
AG, GE, FG = G[0], E[0] - G[0], H
assert AG == 7 and GE == 25 - 7 == 18 and FG == 24
assert 18 ** 2 + 24 ** 2 == 324 + 576 == 900 == 30 * 30

# --- Solution 2: similar triangles at the middle M of AC
AC = sqrt(W * W + H * H)
assert 32 == 8 * 4 and 24 == 8 * 3 and isclose(AC, 8 * 5) and isclose(AC, 40)
M = (Fr(W, 2), Fr(H, 2))
a, b, c = 2 * W, 2 * H, W * W + H * H
assert a * M[0] + b * M[1] == c                       # M is on the crease
# crease direction (-H, W) is perpendicular to AC (W, H)
assert (-H) * W + W * H == 0
AM = AC / 2
assert isclose(AM, 20)
ME, MF = dist(M, E), dist(M, F)
assert Fr(24, 32) == Fr(3, 4)
assert isclose(ME, 20 * 3 / 4) and isclose(ME, 15) and isclose(MF, 15)
assert isclose(ME + MF, 30)
# angle AME is right
assert (E[0] - M[0]) * (0 - M[0]) + (E[1] - M[1]) * (0 - M[1]) == 0

# --- Traps
# A 15 = ME (half the crease); B 20 = AM (half the diagonal)
assert isclose(ME, 15) and isclose(AM, 20)
# C 24: folding left edge onto right edge (crease x = 16) is 24 long and sends A to B, not C
assert reflect((Fr(0), Fr(0)), 1, 0, 16) == (32, 0)          # = B
# E 40: a diagonal. Fold along AC: A stays put. Fold along BD (3x + 4y = 96): A lands above the paper
assert isclose(dist((0, 0), (W, H)), 40) and isclose(dist((W, 0), (0, H)), 40)
Ap = reflect((Fr(0), Fr(0)), 3, 4, 96)
print("A folded over BD lands at", tuple(float(t) for t in Ap))
assert Ap[1] > H and Ap != (W, H)
# the crease misses every corner (hook)
corners = [(0, 0), (W, 0), (W, H), (0, H)]
assert all(a * px + b * py != c for px, py in corners)
# the crease is not a diagonal
assert {E, F} != {(0, 0), (W, H)} and {E, F} != {(W, 0), (0, H)}

# --- Variant: AB = 18, BC = 12, fold A onto C; how long is AE?
W2, H2 = 18, 12
E2, F2 = crease(W2, H2)
print("variant: E =", E2, " F =", F2)
assert E2 == (13, 0)
assert 18 ** 2 == 324 and 2 * 18 == 36 and 12 ** 2 == 144 and 324 + 144 == 468
assert Fr(468, 36) == 13
assert (18 - 13) ** 2 + 12 ** 2 == 13 ** 2 and 5 ** 2 + 12 ** 2 == 169
# variant D' and figure helpers for the builder
print("fold flap: D reflected over the crease lands at",
      tuple(float(t) for t in reflect((Fr(0), Fr(H)), a, b, c)))
print("all checks passed: answer", CHOICES[CORRECT_INDEX], "(choice D); variant AE = 13")

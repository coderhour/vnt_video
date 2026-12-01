"""Verification for 2026-12-01-sliced-corner-64-cubes
(amc_practice_amc10_mixed_template:c1-985).

A 4x4x4 cube of 64 unit cubes. A flat cut passes through the three corners that share an edge with corner A.
How many unit cubes are cut into two pieces?  Answer 16 (choice B, index 1).
Variant: 5x5x5 cube, same cut -> 25.
Run: python3 verify.py  (asserts; prints figure coordinates for the builder)
"""
from fractions import Fraction as F
from itertools import product
import random

CHOICES = [10, 16, 19, 22, 31]
CORRECT_INDEX = 1


def plane_through(P, Q, R):
    """Normal n and constant d with n.X = d for the plane through P, Q, R."""
    u = [Q[i] - P[i] for i in range(3)]
    v = [R[i] - P[i] for i in range(3)]
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    return n, sum(n[i] * P[i] for i in range(3))


def cut_cubes(N):
    """Brute force: unit cube is split into two pieces iff it has corners strictly on both sides."""
    n, d = plane_through((N, 0, 0), (0, N, 0), (0, 0, N))
    out = []
    for i, j, k in product(range(N), repeat=3):
        vals = [n[0] * (i + a) + n[1] * (j + b) + n[2] * (k + c) - d for a, b, c in product((0, 1), repeat=3)]
        if min(vals) < 0 < max(vals):
            out.append((i, j, k))
    return out, n, d


def touched_cubes(N):
    """Cubes the plane meets at all (including only a corner)."""
    out = []
    for i, j, k in product(range(N), repeat=3):
        vals = [(i + a) + (j + b) + (k + c) - N for a, b, c in product((0, 1), repeat=3)]
        if min(vals) <= 0 <= max(vals):
            out.append((i, j, k))
    return out


# ---- Main question --------------------------------------------------------------------------
cut, n, d = cut_cubes(4)
assert n[0] == n[1] == n[2] and d == 4 * n[0]          # the cut is x + y + z = 4 ("score four")
assert len(cut) == 16 == CHOICES[CORRECT_INDEX]

# Monte-Carlo-free double check: piece volumes strictly positive on both sides (sample a fine grid inside each cube)
def splits(i, j, k, N=4, m=6):
    lo = hi = False
    for a, b, c in product(range(m), repeat=3):
        s = i + j + k + (a + b + c + 1.5) / m
        lo |= s < N
        hi |= s > N
    return lo and hi
assert sorted(c for c in product(range(4), repeat=3) if splits(*c)) == sorted(cut)

# Solution 2: corner scores. Low score (nearest corner) = i+j+k, far corner = low + 3. Cut iff low in {2, 3}.
assert all(2 <= sum(c) <= 3 for c in cut)
assert sorted(cut) == sorted(c for c in product(range(4), repeat=3) if sum(c) in (2, 3))
by_low = {s: sum(1 for c in product(range(4), repeat=3) if sum(c) == s) for s in range(10)}
assert by_low[2] == 6 and by_low[3] == 10 and by_low[1] == 3 and by_low[4] == 12 and by_low[0] == 1
# score-2 breakdown: (2,0,0) x3, (1,1,0) x3; score-3: (3,0,0) x3, (2,1,0) x6, (1,1,1) x1
assert sorted(c for c in product(range(4), repeat=3) if sum(c) == 2) == sorted(
    [(2, 0, 0), (0, 2, 0), (0, 0, 2), (1, 1, 0), (1, 0, 1), (0, 1, 1)])
s3 = [c for c in product(range(4), repeat=3) if sum(c) == 3]
assert sum(1 for c in s3 if sorted(c) == [0, 0, 3]) == 3
assert sum(1 for c in s3 if sorted(c) == [0, 1, 2]) == 6
assert sum(1 for c in s3 if sorted(c) == [1, 1, 1]) == 1
# Examples used in sol2: cube (1,1,0) corners score 2..5 -> cut; cube (1,0,0) corners 1..4 -> only touched
assert (1, 1, 0) in cut and (1, 0, 0) not in cut and (1, 0, 0) in touched_cubes(4)
corner_scores = lambda c: sorted(sum(c) + a + b + e for a, b, e in product((0, 1), repeat=3))
assert corner_scores((1, 1, 0)) == [2, 3, 3, 3, 4, 4, 4, 5]
assert corner_scores((1, 0, 0)) == [1, 2, 2, 2, 3, 3, 3, 4]       # only ONE corner scores four

# Solution 1: layers. Layer k (k = 0 bottom): the cut lies above the strip 3-k <= x+y <= 4-k (top view).
# Squares (i,j) whose inside meets the strip: i+j = 2-k or 3-k.
layer = [sum(1 for c in cut if c[2] == k) for k in range(4)]
assert layer == [7, 5, 3, 1] and sum(layer) == 16
for k in range(4):
    strip = sorted((i, j) for i, j in product(range(4), repeat=2) if i + j in (2 - k, 3 - k))
    assert strip == sorted((c[0], c[1]) for c in cut if c[2] == k)
# bottom layer = diagonal of 3 (i+j=2) + diagonal of 4 (i+j=3)
assert sum(1 for i, j in product(range(4), repeat=2) if i + j == 2) == 3
assert sum(1 for i, j in product(range(4), repeat=2) if i + j == 3) == 4
# the cut on the bottom face is the diagonal x+y=4; one unit up it is x+y=3 (front edge: (4,0,0) -> (0,0,4))
for z in (F(0), F(1), F(2), F(3)):
    assert (4 - z) + 0 + z == 4
# squares just beside the strip only touch the cut at ONE point (bottom layer: i+j=1 and i+j=4)
for i, j in product(range(4), repeat=2):
    if i + j in (1, 4):
        corners = [(i + a) + (j + b) + c for a, b, c in product((0, 1), repeat=3)]
        assert corners.count(4) == 1 and (min(corners) == 4 or max(corners) == 4)
assert 7 + 5 + 3 + 1 == 16 == 4 ** 2

# Traps
touched = touched_cubes(4)
assert len(touched) == 31 == by_low[1] + by_low[2] + by_low[3] + by_low[4] == 3 + 6 + 10 + 12   # E
assert 16 + by_low[1] == 19                                                                    # C
assert by_low[3] == 10                                                                         # A
assert by_low[3] + 2 * by_low[2] == 22                                                         # D
assert sorted(CHOICES) == [10, 16, 19, 22, 31]

# ---- Variant: 5x5x5, same cut -------------------------------------------------------------
cut5, n5, d5 = cut_cubes(5)
assert len(cut5) == 25
assert [sum(1 for c in cut5 if c[2] == k) for k in range(5)] == [9, 7, 5, 3, 1]
assert sum(1 for i, j in product(range(5), repeat=2) if i + j == 3) == 4
assert sum(1 for i, j in product(range(5), repeat=2) if i + j == 4) == 5
b5 = {s: sum(1 for c in product(range(5), repeat=3) if sum(c) == s) for s in range(13)}
assert b5[3] == 10 and b5[4] == 15 and 10 + 15 == 25
assert all(sum(c) in (3, 4) for c in cut5)
# pattern: n x n x n gives n^2
for N in range(2, 9):
    assert len(cut_cubes(N)[0]) == N * N

# ---- Figure coordinates (oblique, NOT isometric: no hidden corner lands on a visible one) ----
EX, EY, EZ = (78, -32), (-62, -38), (0, -98)   # px per unit along the three edges from A
A0 = (500, 840)


def P(x, y, z, a0=A0, s=1.0):
    return (round(a0[0] + s * (x * EX[0] + y * EY[0] + z * EZ[0]), 1),
            round(a0[1] + s * (x * EX[1] + y * EY[1] + z * EZ[1]), 1))


pts = {}
for c in product((0, 4), repeat=3):
    pts[c] = P(*c)
assert len(set(pts.values())) == 8, "two cube corners project to the same point"
# view direction is not inside the cut plane, so the cut triangle shows as a real triangle
X4, Y4, Z4 = P(4, 0, 0), P(0, 4, 0), P(0, 0, 4)
area2 = (Y4[0] - X4[0]) * (Z4[1] - X4[1]) - (Z4[0] - X4[0]) * (Y4[1] - X4[1])
assert abs(area2) > 50000
# the hidden back-bottom corner (4,4,0) does not coincide with Z4
assert P(4, 4, 0) != Z4
random.seed(0)

if __name__ == "__main__":
    print("answer 16 (B); layers", layer, "; low scores", {k: by_low[k] for k in range(1, 5)})
    print("variant 25; layers", [9, 7, 5, 3, 1])
    print("4x4x4 corners:")
    for c, p in sorted(pts.items()):
        print("  ", c, p)
    for name, c in [("A", (0, 0, 0)), ("X4", (4, 0, 0)), ("Y4", (0, 4, 0)), ("Z4", (0, 0, 4)),
                    ("(3,0,1)", (3, 0, 1)), ("(0,3,1)", (0, 3, 1)), ("(0,0,1)", (0, 0, 1))]:
        print("  ", name, P(*c))
    s5 = 0.8
    print("5x5x5 (scale 0.8, A at (500,840)):")
    for c in [(0, 0, 0), (5, 0, 0), (0, 5, 0), (0, 0, 5), (5, 5, 5), (5, 0, 5), (0, 5, 5), (5, 5, 0)]:
        print("  ", c, P(*c, s=s5))
    print("all checks passed")

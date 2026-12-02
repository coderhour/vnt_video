"""verify.py for amc_practice_amc8_geometry_template:c1-388 (slanted parallelogram, lattice points inside).
Brute force + every number the narration states."""
from fractions import Fraction as F
from math import gcd

def cross(o, a, b):
    return (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0])

def classify(P, pt):
    """+1 strictly inside, 0 on boundary, -1 outside (convex polygon, CCW)."""
    s = [cross(P[i], P[(i+1) % len(P)], pt) for i in range(len(P))]
    if all(v > 0 for v in s): return 1
    if all(v >= 0 for v in s): return 0
    return -1

def shoelace(P):
    return F(abs(sum(P[i][0]*P[(i+1)%len(P)][1] - P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))), 2)

def brute(P):
    xs = [p[0] for p in P]; ys = [p[1] for p in P]
    inside = edge = 0
    for x in range(min(xs), max(xs)+1):
        for y in range(min(ys), max(ys)+1):
            c = classify(P, (x, y))
            inside += c == 1; edge += c == 0
    return inside, edge

# ---------- main question ----------
P = [(0, 0), (6, 3), (8, 8), (2, 5)]  # CCW
assert (0+8, 0+8) == (6+2, 3+5), "parallelogram: diagonals share a midpoint (4,4)"
choices = [17, 20, 21, 23, 24]; correct_index = 2
I, B = brute(P)
A = shoelace(P)
assert (I, B, A) == (21, 8, 24), (I, B, A)
assert choices[correct_index] == I == 21
assert A == 6*5 - 3*2 == 24  # bank's cross product

# Solution 1: columns x = 1..7 (narration: edges per column, dots per column)
def bottom(x): return F(x, 2) if x <= 6 else 3 + F(5, 2)*(x-6)
def top(x):    return F(5, 2)*x if x <= 2 else 5 + F(x-2, 2)
cols = {}
for x in range(1, 8):
    ys = [y for y in range(0, 9) if classify(P, (x, y)) == 1]
    assert ys == [y for y in range(0, 9) if bottom(x) < y < top(x)]
    cols[x] = ys
assert [len(cols[x]) for x in range(1, 8)] == [2, 3, 4, 3, 4, 3, 2]
assert 2+3+4+3+4+3+2 == 21
assert (bottom(1), top(1)) == (F(1, 2), F(5, 2)) and cols[1] == [1, 2]
assert (bottom(2), top(2)) == (1, 5) and cols[2] == [2, 3, 4]
assert classify(P, (2, 1)) == 0 and classify(P, (2, 5)) == 0  # "those two dots sit right on the edges"
assert (bottom(3), top(3)) == (F(3, 2), F(11, 2)) and cols[3] == [2, 3, 4, 5]
assert (bottom(4), top(4)) == (2, 6) and cols[4] == [3, 4, 5]
# rises: bottom edge 1 per 2 across, top edge 5 per 2 across (left part)
assert bottom(2) - bottom(0) == 1 and top(2) - top(0) == 5
# half-turn symmetry about (4,4): column 8-k mirrors column k
for x in range(1, 8):
    assert sorted(8 - y for y in cols[x]) == cols[8 - x]
for x in range(0, 9):
    for y in range(0, 9):
        assert classify(P, (x, y)) == classify(P, (8-x, 8-y))

# Solution 2: box 8x8 = 64, cut pieces below: triangle 9, rectangle 6, triangle 5 = 20; above the same
assert 8*8 == 64
assert F(6*3, 2) == 9 and 2*3 == 6 and F(2*5, 2) == 5 and 9+6+5 == 20
assert 64 - 2*20 == 24 == A
# edge dots by steps: gcd
steps = [gcd(abs(P[(i+1)%4][0]-P[i][0]), abs(P[(i+1)%4][1]-P[i][1])) for i in range(4)]
assert steps == [3, 1, 3, 1] and sum(steps) == 8 == B
assert [(2*k, k) for k in range(4)] == [(0, 0), (2, 1), (4, 2), (6, 3)]  # "two across, one up, three times"
# Pick: A = I + B/2 - 1  ->  I = A - B/2 + 1
assert A == I + F(B, 2) - 1
assert 24 - 4 + 1 == 21

# Traps (as spoken)
assert A == 24                        # area as the answer
assert 24 - 4 == 20                   # drop the plus one
assert 24 - 8 + 1 == 17               # subtract all edge dots, not half
assert 24 - F(4, 2) + 1 == 23         # only the four corners as edge dots (24 - 2 + 1)
assert B - 4 == 4                     # "the long sides hide two more dots each"
long_extra = [steps[0]-1, steps[2]-1]; assert long_extra == [2, 2]
assert sorted(choices) == sorted({17, 20, 21, 23, 24})

# Pre-pause figure: coordinates given exactly; figure has no labelled length used as a ruler.
# Pre-pause figure shows axes + ticks + corner labels only (no dot grid), so nothing to count at a glance.

# ---------- variant ----------
V = [(0, 0), (4, 2), (6, 7), (2, 5)]
assert (0+6, 0+7) == (4+2, 2+5)
vI, vB = brute(V); vA = shoelace(V)
assert (vI, vB, vA) == (14, 6, 16), (vI, vB, vA)
assert 6*7 == 42
assert F(4*2, 2) == 4 and 2*2 == 4 and F(2*5, 2) == 5 and 4+4+5 == 13 and 2*13 == 26
assert 42 - 26 == 16
vsteps = [gcd(abs(V[(i+1)%4][0]-V[i][0]), abs(V[(i+1)%4][1]-V[i][1])) for i in range(4)]
assert vsteps == [2, 1, 2, 1] and 2+1+2+1 == 6 == vB
assert 16 - 3 + 1 == 14 == vI
print("OK: answer 21 (choice C, index 2), B=8, area 24; columns", [len(cols[x]) for x in range(1, 8)],
      "; variant 14 (area 16, B=6)")

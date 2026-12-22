"""Verify amc_practice_amc10_mock_test_template:c2-091.
Tetrahedron ABCD, AB=6, CD=8, lines AB and CD perpendicular, shortest distance 5. Volume = 40 (choice C)."""
from fractions import Fraction as F
import itertools, random, math

def sub(p, q): return tuple(a - b for a, b in zip(p, q))
def cross(u, v): return (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])
def dot(u, v): return sum(a*b for a, b in zip(u, v))
def vol(A, B, C, D): return abs(F(dot(sub(B, A), cross(sub(C, A), sub(D, A))), 6))
def length(u): return math.sqrt(dot(u, u))

def tet(ab, cd, gap, p, s, a0=0):
    """AB on the x-axis starting at x=a0; line CD = {(p, t, gap)}, C at t=s."""
    A = (a0, 0, 0); B = (a0 + ab, 0, 0)
    C = (p, s, gap); D = (p, s + cd, gap)
    return A, B, C, D

# 1. Every placement of the two sticks (slide AB, slide CD, any p) gives 40: brute force on a grid.
vols = set()
for a0, p, s in itertools.product(range(-8, 9), range(-8, 9), range(-12, 9)):
    vols.add(vol(*tet(6, 8, 5, p, s, a0)))
assert vols == {40}, vols

# Same check with the distance computed, not assumed: random rotations would only make it messier, so
# check the general formula V = |AB x CD . AC| / 6 = AB*CD*gap*sin/6 on random skew pairs.
random.seed(1)
for _ in range(2000):
    A, B, C, D = [tuple(random.uniform(-5, 5) for _ in range(3)) for _ in range(4)]
    u, v, w = sub(B, A), sub(D, C), sub(C, A)
    n = cross(u, v)
    gap = abs(dot(w, n)) / length(n)
    sin = length(n) / (length(u) * length(v))
    V = abs(dot(sub(B, A), cross(sub(C, A), sub(D, A)))) / 6
    assert abs(V - length(u) * length(v) * gap * sin / 6) < 1e-9

# 2. Hook figure: left and right (CD slid by 4) have the same volume.
left = tet(6, 8, 5, 2, -3)    # A(0,0,0) B(6,0,0) C(2,-3,5) D(2,5,5)
right = tet(6, 8, 5, 2, 1)    # C(2,1,5) D(2,9,5)
assert vol(*left) == vol(*right) == 40

# 3. Solution 1 (slide to the easy spot): A=(2,0,0) B=(8,0,0) C=(2,0,5) D=(2,8,5).
A, B, C, D = (2, 0, 0), (8, 0, 0), (2, 0, 5), (2, 8, 5)
assert dot(sub(C, A), sub(B, A)) == 0 and dot(sub(C, A), sub(D, C)) == 0 and dot(sub(B, A), sub(D, C)) == 0
area_ACD = F(1, 2) * 5 * 8
assert area_ACD == 20
assert F(1, 3) * area_ACD * 6 == vol(A, B, C, D) == 40
# Sliding keeps triangle ACD's area (A to line CD distance) and B's height to plane ACD
for s in range(-10, 10):
    A0, B0, C0, D0 = tet(6, 8, 5, 2, s)
    n = cross(sub(C0, A0), sub(D0, A0))
    # A is not under the line here: distance from A to line CD = sqrt(2^2 + 5^2), the same for every s
    assert dot(n, n) == (8 * 8) * (2 * 2 + 5 * 5)          # |n| = 2 * area(ACD): area never changes
    assert vol(A0, B0, C0, D0) == 40

# 4. Solution 2 (slice): start figure, plane x=2 through CD, perpendicular to AB, meets AB at P=(2,0,0).
A, B, C, D = left
P = (2, 0, 0)
Q = (2, 0, 5)                                   # foot of the gap on CD
assert dot(sub(Q, P), sub(B, A)) == 0 and dot(sub(Q, P), sub(D, C)) == 0 and length(sub(Q, P)) == 5
area_PCD = F(abs(cross(sub(C, P), sub(D, P))[0]), 2)   # triangle lies in x=2: area from the x-component
assert length(cross(sub(C, P), sub(D, P))) == 40 and area_PCD == 20
PA, PB = 2, 4
assert PA + PB == 6
assert vol(A, P, C, D) + vol(P, B, C, D) == F(1, 3) * 20 * PA + F(1, 3) * 20 * PB == 40
assert F(1, 6) * 6 * 8 * 5 == 40
# The foot P (x = p) can fall outside segment AB; then sliding AB along its line (volume unchanged, check 1)
# puts P between A and B, and the two-pyramid sum works.
for p in (-3, 9, 12):
    A, B, C, D = tet(6, 8, 5, p, -3)
    assert not (A[0] <= p <= B[0])                       # P outside AB: the plane misses the tetrahedron
    a0 = p - 2                                           # slide AB so that PA = 2, PB = 4
    A, B, C, D = tet(6, 8, 5, p, -3, a0)
    P = (p, 0, 0)
    assert A[0] <= p <= B[0]
    assert vol(A, P, C, D) + vol(P, B, C, D) == vol(A, B, C, D) == 40

# 5. Answer vs bank
choices = [20, 32, 40, 48, 80]
correct_index = 2
assert choices[correct_index] == 40

# 6. Trap stories (worded "what you'd get if...")
assert F(1, 2) * 8 * 5 == 20                  # A: the slice's area, not a volume
assert F(1, 6) * 6 * 8 * 4 == 32              # B: would need a gap of 4
assert 6 * 8 == 48                            # D: six times eight, no gap, no one sixth
assert F(1, 3) * 6 * 8 * 5 == 80              # E: one third instead of one sixth (forgot the triangle's 1/2)

# 7. Variant: AB=4, CD=9, perpendicular, gap 7 -> 42
assert {vol(*tet(4, 9, 7, p, s, a0)) for a0, p, s in itertools.product(range(-5, 6), repeat=3)} == {42}
assert 4 * 9 == 36 and 36 * 7 == 252 and F(252, 6) == 42
print("all checks pass: volume 40, variant 42")

"""Verify amc_practice_amc10_mock_test_template:c2-086.
Parallelogram ABCD, AB=10, BC=6, angle ABC=60 deg. The four angle bisectors meet in a rectangle. Area?
Answer: 4*sqrt(3) (choice B, index 1). Variant: AB=14, BC=8, 60 deg -> 9*sqrt(3).
"""
import math, random

S3 = math.sqrt(3)
EPS = 1e-9


def close(a, b, eps=1e-9):
    return abs(a - b) < eps


def unit(v):
    n = math.hypot(*v)
    return (v[0] / n, v[1] / n)


def add(p, q, k=1.0):
    return (p[0] + k * q[0], p[1] + k * q[1])


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


def meet(p, d, q, e):
    """Intersection of lines p + s d and q + t e."""
    det = d[0] * (-e[1]) - d[1] * (-e[0])
    rx, ry = q[0] - p[0], q[1] - p[1]
    s = (rx * (-e[1]) - ry * (-e[0])) / det
    return add(p, d, s)


def para(a, b, angB_deg):
    """A=(0,0), B=(a,0); angle ABC = angB; C above AB; D = A + (C - B)."""
    A, B = (0.0, 0.0), (float(a), 0.0)
    t = math.radians(180 - angB_deg)
    C = (a + b * math.cos(t), b * math.sin(t))
    D = sub(C, (a, 0.0))
    return A, B, C, D


def bisector_dir(V, P, Q):
    return unit(add(unit(sub(P, V)), unit(sub(Q, V))))


def inner(a, b, ang):
    A, B, C, D = para(a, b, ang)
    bA, bB = bisector_dir(A, B, D), bisector_dir(B, A, C)
    bC, bD = bisector_dir(C, B, D), bisector_dir(D, C, A)
    P = meet(A, bA, B, bB)   # A and B bisectors
    S = meet(B, bB, C, bC)   # B and C bisectors
    Q = meet(C, bC, D, bD)   # C and D bisectors
    R = meet(D, bD, A, bA)   # D and A bisectors
    return (A, B, C, D), (R, P, S, Q)


def shoelace(pts):
    n = len(pts)
    return abs(sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))) / 2


# ---- main question ----
(A, B, C, D), (R, P, S, Q) = inner(10, 6, 60)
assert close(dist(A, B), 10) and close(dist(B, C), 6)
ang = lambda V, X, Y: math.degrees(math.acos(
    ((X[0]-V[0])*(Y[0]-V[0]) + (X[1]-V[1])*(Y[1]-V[1])) / (dist(V, X) * dist(V, Y))))
assert close(ang(B, A, C), 60) and close(ang(A, B, D), 120)
print("A B C D =", A, B, C, D)
print("R P S Q =", R, P, S, Q)
# coordinates used in the brief
for X, want in [(C, (7, 3*S3)), (D, (-3, 3*S3)), (P, (2.5, 2.5*S3)), (S, (5.5, 1.5*S3)),
                (Q, (4.5, 0.5*S3)), (R, (1.5, 1.5*S3))]:
    assert close(X[0], want[0]) and close(X[1], want[1]), (X, want)
# it is a rectangle: all four corner angles 90
quad = [R, P, S, Q]
for i in range(4):
    assert close(ang(quad[i], quad[i-1], quad[(i+1) % 4]), 90, 1e-7)
area = shoelace(quad)
assert close(area, 4 * S3)
choices = [2*S3, 4*S3, 8, 6*S3, 12]
assert [i for i, c in enumerate(choices) if close(c, area)] == [1]
print("area =", area, "= 4 root 3 -> choice B (index 1)")

# ---- solution 1: corner 30-60-90 triangles ----
assert close(ang(P, A, B), 90)                       # right angle at P in triangle ABP
assert close(dist(A, P), 5) and close(dist(B, P), 5*S3)
assert close(dist(A, R), 3) and close(dist(D, R), 3*S3)
assert close(dist(B, S), 3*S3) and close(dist(C, S), 3)
# R between A and P, S between B and P
assert close(dist(A, R) + dist(R, P), dist(A, P))
assert close(dist(B, S) + dist(S, P), dist(B, P))
assert close(dist(R, P), 5 - 3) and close(dist(P, S), 5*S3 - 3*S3)
assert close(dist(R, P) * dist(P, S), 4*S3)
# guess-first hook: parallelogram area 30 root 3; rectangle is more than one tenth (exactly 2/15)
height = D[1]
assert close(height, 3*S3)
big = shoelace([A, B, C, D])
assert close(big, 30*S3) and close(big, 10*height)
assert area > big / 10 and close(area / big, 2/15)
print("parallelogram =", big, "ratio =", area/big)

# ---- solution 2: isosceles triangles, diagonal RS = AB - BC ----
bA = bisector_dir(A, B, D)
E = meet(A, bA, D, sub(C, D))                       # A's bisector hits line DC
assert close(E[1], D[1]) and D[0] < E[0] < C[0]
assert close(ang(A, E, B), 60) and close(ang(E, A, D), 60)   # angle EAB = angle AED (alternate)
assert close(dist(D, E), 6) and close(dist(D, A), 6)
assert close(R[0], (A[0]+E[0])/2) and close(R[1], (A[1]+E[1])/2)   # R = midpoint of AE
bC = bisector_dir(C, B, D)
G = meet(C, bC, A, sub(B, A))                       # C's bisector hits AB
assert close(G[1], 0) and close(dist(B, G), 6) and close(G[0], 4)
assert close(S[0], (C[0]+G[0])/2) and close(S[1], (C[1]+G[1])/2)   # S = midpoint of CG
assert close(dist(A, G), 4) and close(dist(E, C), 4)
assert close(R[1], S[1]) and close(dist(R, S), 10 - 6)              # RS parallel to AB, = 4
assert close(dist(P, Q), 4)                                         # other diagonal too
assert close(ang(R, P, S), 60) and close(ang(P, R, S), 90)   # angle PRS = 60, right angle at P
assert close(4 * math.cos(math.radians(60)), 2) and close(4 * math.sin(math.radians(60)), 2*S3)

# ---- traps ----
assert close(4 * 2, 8)                       # C: diagonal x short side
assert close(0.5 * 2 * 2*S3, 2*S3)           # A: one triangle RPS only
assert close(3 * 2*S3, 6*S3)                 # D: AR = 3 used as a side
assert close((2*S3) ** 2, 12)                # E: square with side 2 root 3

# ---- general rule: inner rectangle diagonal = |a - b| for random parallelograms ----
random.seed(1)
for _ in range(2000):
    a, b = random.uniform(1, 20), random.uniform(1, 20)
    t = random.uniform(10, 170)
    if abs(a - b) < 1e-3:
        continue
    _, (r, p, s, q) = inner(a, b, t)
    assert close(dist(r, s), abs(a - b), 1e-6) and close(dist(p, q), abs(a - b), 1e-6)

# ---- the rectangle lies inside the parallelogram (needs AB <= 2 BC) ----
def inside(pt, quad):
    sgn = None
    for i in range(4):
        a, b = quad[i], quad[(i + 1) % 4]
        cr = (b[0]-a[0])*(pt[1]-a[1]) - (b[1]-a[1])*(pt[0]-a[0])
        if abs(cr) < 1e-9:
            continue
        if sgn is None:
            sgn = cr > 0
        elif (cr > 0) != sgn:
            return False
    return True


for X in (R, P, S, Q):
    assert inside(X, [A, B, C, D]), X

# ---- variant: AB = 14, BC = 8, angle 60 -> 9 root 3 ----
(A2, B2, C2, D2), (R2, P2, S2, Q2) = inner(14, 8, 60)
for X in (R2, P2, S2, Q2):
    assert inside(X, [A2, B2, C2, D2]), X
assert not all(inside(X, list(inner(11, 5, 60)[0])) for X in inner(11, 5, 60)[1])   # old 11/5 variant: P falls outside
assert close(dist(R2, S2), 14 - 8)
assert close(dist(A2, P2), 7) and close(dist(A2, R2), 4) and close(dist(R2, P2), 3)
assert close(dist(B2, P2), 7*S3) and close(dist(B2, S2), 4*S3) and close(dist(P2, S2), 3*S3)
E2 = meet(A2, bisector_dir(A2, B2, D2), D2, sub(C2, D2))
assert close(dist(A2, E2), 8) and dist(A2, P2) <= dist(A2, E2)          # P before E: inside
assert close(R2[0], (A2[0]+E2[0])/2) and close(R2[1], (A2[1]+E2[1])/2)  # R = midpoint of AE still
assert close(shoelace([R2, P2, S2, Q2]), 9*S3)
print("variant area =", shoelace([R2, P2, S2, Q2]), "= 9 root 3")
print("all checks pass")

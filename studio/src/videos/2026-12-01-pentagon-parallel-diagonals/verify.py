"""Verify amc_practice_amc10_geometry_template:c2-068 (pentagon, every diagonal parallel to a side).

Run: python3 verify.py   (asserts; prints a summary)
"""
import math
import random

phi = (1 + math.sqrt(5)) / 2
s5 = math.sqrt(5)

choices = [(3 * s5 - 3) / 2, (3 + s5) / 2, (3 + 3 * s5) / 2, (9 + 3 * s5) / 2, (5 + 5 * s5) / 2]
correct_index = 2


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def add(p, q):
    return (p[0] + q[0], p[1] + q[1])


def mul(p, k):
    return (p[0] * k, p[1] * k)


def cross(u, v):
    return u[0] * v[1] - u[1] * v[0]


def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


def par(u, v):
    return abs(cross(u, v)) < 1e-9 * (1 + math.hypot(*u) * math.hypot(*v))


def convex(poly):
    n = len(poly)
    signs = []
    for i in range(n):
        a, b, c = poly[i], poly[(i + 1) % n], poly[(i + 2) % n]
        signs.append(cross(sub(b, a), sub(c, b)))
    if not (all(s > 0 for s in signs) or all(s < 0 for s in signs)):
        return False
    # same turn direction is not enough: a pentagram also turns one way, but twice around.
    turn = 0.0
    for i in range(n):
        a, b, c = poly[i], poly[(i + 1) % n], poly[(i + 2) % n]
        u, v = sub(b, a), sub(c, b)
        turn += math.atan2(cross(u, v), u[0] * v[0] + u[1] * v[1])
    return abs(abs(turn) - 2 * math.pi) < 1e-6


def solve_DE(A, B, C):
    """Brute-force-ish: D on the line through A parallel to BC, E on the line through C parallel to AB.
    D = A + s(C-B), E = C + t(A-B). Solve AC || DE and EB || CD (two equations, s,t) by a fine
    grid scan + Newton, keep every convex solution, then check the 5th condition BD || EA."""
    def F(s, t):
        D = add(A, mul(sub(C, B), s))
        E = add(C, mul(sub(A, B), t))
        return cross(sub(C, A), sub(E, D)), cross(sub(B, E), sub(D, C)), D, E

    sols = []
    for s0 in [x / 4 for x in range(-20, 21)]:
        for t0 in [x / 4 for x in range(-20, 21)]:
            s, t = s0, t0
            for _ in range(60):
                f1, f2, _, _ = F(s, t)
                h = 1e-7
                a11 = (F(s + h, t)[0] - f1) / h
                a12 = (F(s, t + h)[0] - f1) / h
                a21 = (F(s + h, t)[1] - f2) / h
                a22 = (F(s, t + h)[1] - f2) / h
                det = a11 * a22 - a12 * a21
                if abs(det) < 1e-14:
                    break
                s -= (f1 * a22 - f2 * a12) / det
                t -= (a11 * f2 - a21 * f1) / det
            f1, f2, D, E = F(s, t)
            if abs(f1) < 1e-9 and abs(f2) < 1e-9 and convex([A, B, C, D, E]):
                if not any(abs(s - q[0]) < 1e-6 and abs(t - q[1]) < 1e-6 for q in sols):
                    sols.append((s, t, D, E))
    return sols


# 1. Brute force: many random pentagons with AB = 2, BC = 3 and a random angle at B.
random.seed(1)
for trial in range(25):
    ang = random.uniform(0.3, math.pi - 0.3)
    B = (0.0, 0.0)
    A = (2.0, 0.0)
    C = (3 * math.cos(ang), 3 * math.sin(ang))
    sols = solve_DE(A, B, C)
    # (the only other solution is the star pentagram, with ratio k = -1/phi: the negative root)
    assert len(sols) == 1, (ang, sols)  # convex pentagon is unique once A, B, C are fixed
    s, t, D, E = sols[0]
    P5 = [A, B, C, D, E]
    # all five parallel conditions
    assert par(sub(C, A), sub(E, D))
    assert par(sub(D, B), sub(A, E))
    assert par(sub(E, C), sub(B, A))
    assert par(sub(A, D), sub(C, B))
    assert par(sub(B, E), sub(D, C))
    AD = dist(A, D)
    assert abs(AD - 3 * phi) < 1e-8, AD
    # every diagonal / parallel side = phi
    for (d1, d2, s1, s2) in [(A, C, D, E), (B, D, E, A), (C, E, A, B), (D, A, B, C), (E, B, C, D)]:
        assert abs(dist(d1, d2) / dist(s1, s2) - phi) < 1e-8
    # Solution 1 pieces: P = AD ∩ CE, ABCP parallelogram, PD/PA = PE/PC = DE/AC
    u, v = sub(D, A), sub(E, C)
    lam = cross(sub(C, A), v) / cross(u, v)
    P = add(A, mul(u, lam))
    assert abs(dist(A, P) - 3) < 1e-8 and abs(dist(C, P) - 2) < 1e-8
    assert abs(dist(P, D) / dist(P, A) - dist(D, E) / dist(A, C)) < 1e-9
    assert abs(dist(P, E) / dist(P, C) - dist(D, E) / dist(A, C)) < 1e-9
    assert abs(dist(P, D) - 3 / phi) < 1e-8  # PD = 3/phi = (3 root5 - 3)/2
    # Solution 2: the pentagon is the affine image of a regular pentagon
    R = [(math.cos(math.pi / 2 + 2 * math.pi * k / 5), math.sin(math.pi / 2 + 2 * math.pi * k / 5)) for k in range(5)]
    # affine map sending R[0],R[1],R[2] -> A,B,C
    import itertools  # noqa
    (x0, y0), (x1, y1), (x2, y2) = R[0], R[1], R[2]
    M = [[x1 - x0, x2 - x0], [y1 - y0, y2 - y0]]
    det = M[0][0] * M[1][1] - M[0][1] * M[1][0]
    Minv = [[M[1][1] / det, -M[0][1] / det], [-M[1][0] / det, M[0][0] / det]]
    N = [[B[0] - A[0], C[0] - A[0]], [B[1] - A[1], C[1] - A[1]]]
    L = [[sum(N[i][k] * Minv[k][j] for k in range(2)) for j in range(2)] for i in range(2)]

    def f(p):
        q = sub(p, R[0])
        return (A[0] + L[0][0] * q[0] + L[0][1] * q[1], A[1] + L[1][0] * q[0] + L[1][1] * q[1])
    assert dist(f(R[3]), D) < 1e-8 and dist(f(R[4]), E) < 1e-8

# regular pentagon: diagonal / side = phi (side 1)
assert abs(dist(R[0], R[2]) / dist(R[0], R[1]) - phi) < 1e-12
# k - 1 = 1/k  <=>  k^2 = k + 1, positive root
k = phi
assert abs(k - 1 - 1 / k) < 1e-12 and abs(k * k - (k + 1)) < 1e-12
assert abs((1 - s5) / 2) < 1 and (1 - s5) / 2 < 0  # the other root is negative

ans = 3 * phi
best = min(range(5), key=lambda i: abs(choices[i] - ans))
assert best == correct_index and abs(choices[best] - ans) < 1e-12
print("AD =", ans, "-> choice", "ABCDE"[best])

# Wrong choices
assert abs(choices[0] - 3 / phi) < 1e-12          # A: divide by k instead of multiply (= PD)
assert abs(choices[1] - phi ** 2) < 1e-12 and abs(choices[1] - (phi + 1)) < 1e-12  # B: k + 1 = k^2, no factor 3 (BC never used)
assert abs(choices[3] - (3 + 3 * phi)) < 1e-12    # D: AP + (k * BC) = 3 + 3k, i.e. PD taken as 3k
assert abs(choices[4] - 5 * phi) < 1e-12          # E: k times (AB + BC) = 5k
assert choices[0] < 3 and choices[1] < 3          # A, B shorter than BC = AP < AD: impossible
for i, c in enumerate(choices):
    print("ABCDE"[i], round(c, 4))

# Variant: same kind of pentagon, BD = 6. How long is side EA?  EA = 6/k = 6(k-1) = 3 root5 - 3
random.seed(7)
for trial in range(10):
    ang = random.uniform(0.3, math.pi - 0.3)
    A, B = (2.0, 0.0), (0.0, 0.0)
    C = (3 * math.cos(ang), 3 * math.sin(ang))
    s, t, D, E = solve_DE(A, B, C)[0]
    scale = 6 / dist(B, D)
    assert abs(dist(E, A) * scale - (3 * s5 - 3)) < 1e-8
var = 6 * (phi - 1)
assert abs(var - (3 * s5 - 3)) < 1e-12 and abs(var - 6 / phi) < 1e-12
print("variant EA =", var, "= 3 root5 - 3")
print("all checks passed")

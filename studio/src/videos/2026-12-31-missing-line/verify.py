"""AMC 10 Core Strategies #1: Draw the missing line. Coordinate checks for every number said and every figure in brief.md.
Sources: hook + demo = classic puzzle (rectangle in a quarter circle), own numbers;
ex1 = amc_practice_amc10_geometry_template:c1-489 (touching circles 9 and 4 on a line, no choices here);
ex2 = own example (quadrilateral, angles 60, 90, 90; BC = 10, CD = 4);
ex3 = own example (right angles at A and C, AB = AD, BC = 3, CD = 11);
challenge = amc_practice_amc10_geometry_template:c1-085 (circle through A and B, tangent to CD; one choice changed)."""
from math import acos, cos, degrees, dist, hypot, isclose, radians, sin, sqrt

R3 = sqrt(3)


def eq(a, b):
    assert isclose(a, b, abs_tol=1e-6), (a, b)


def ang(p, v, q):  # angle at v
    a, b = (p[0] - v[0], p[1] - v[1]), (q[0] - v[0], q[1] - v[1])
    return degrees(acos((a[0] * b[0] + a[1] * b[1]) / hypot(*a) / hypot(*b)))


def area(*ps):
    return abs(sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(ps, ps[1:] + ps[:1]))) / 2


def px(p, ox, oy, k):  # maths point -> screen, as in brief.md
    return (round(ox + k * p[0], 1), round(oy - k * p[1], 1))


def fits(*ps):  # inside the frame, above the captions
    assert all(60 <= x <= 1860 and 130 <= y <= 860 for x, y in ps), ps


# hook / demo: rectangle O P Q R in a quarter circle of radius 10; the diagonal PR = OQ = 10 wherever Q is
for deg in range(5, 90):
    Q = (10 * cos(radians(deg)), 10 * sin(radians(deg)))
    eq(dist((Q[0], 0), (0, Q[1])), 10)
    eq(dist((0, 0), Q), 10)
eq(dist((0, 0), (8, 6)), 10)
demo = [px(p, 560, 800, 60) for p in [(0, 0), (8, 0), (8, 6), (0, 6), (10, 0), (0, 10)]]
assert demo == [(560, 800), (1040, 800), (1040, 440), (560, 440), (1160, 800), (560, 200)]
fits(*demo)

# ex1: circles of radius 9 and 4 on the line y = 0, touching each other; find AB without assuming 12
lo, hi = 0.0, 50.0
for _ in range(200):
    m = (lo + hi) / 2
    lo, hi = (m, hi) if dist((0, 9), (m, 4)) < 9 + 4 else (lo, m)
eq(lo, 12)
A, B, O1, O2, K = (0, 0), (12, 0), (0, 9), (12, 4), (0, 4)
T = (108 / 13, 72 / 13)
eq(dist(O1, O2), 13); eq(dist(O1, T), 9); eq(dist(O2, T), 4)  # touching point on the centre line
eq(dist(O1, K), 9 - 4); eq(dist(K, O2), dist(A, B)); eq(ang(O1, K, O2), 90)
assert 9 - 4 == 5 and 9 + 4 == 13 and 13 ** 2 - 5 ** 2 == 144 == 12 ** 2
s1 = [px(p, 460, 820, 36) for p in (A, B, O1, O2, K, T)]
assert s1 == [(460, 820), (892, 820), (460, 496), (892, 676), (460, 676), (759.1, 620.6)]
fits(*s1, (460 - 324, 496 - 324), (892 + 144, 676))

# ex2: angle A = 60, B = D = 90, BC = 10, CD = 4
A, B, C, D, E = (0, 0), (6 * R3, 0), (6 * R3, 10), (4 * R3, 12), (6 * R3, 18)
eq(ang(B, A, D), 60); eq(ang(A, B, C), 90); eq(ang(C, D, A), 90); eq(dist(B, C), 10); eq(dist(C, D), 4)
eq(ang(A, D, E), 180); eq(ang(B, C, E), 180)  # E is on both stretched sides
eq(ang(A, E, B), 30); eq(ang(C, D, E), 90); eq(ang(D, C, E), 60)
eq(dist(C, E), 8); eq(dist(D, E), 4 * R3); eq(dist(B, E), 18); eq(18 / R3, 6 * R3); eq(dist(A, B), 6 * R3)
eq(area(A, B, E), 54 * R3); eq(6 * R3 * 18 / 2, 54 * R3)
eq(area(C, D, E), 8 * R3); eq(4 * 4 * R3 / 2, 8 * R3)
ex2 = {"A": 8, "B": 46, "C": 54, "D": 62, "E": 92}  # times root 3
assert [k for k, v in ex2.items() if isclose(v * R3, area(A, B, C, D))] == ["B"]
assert ex2["A"] == 8 and ex2["C"] == 54 and ex2["D"] == 54 + 8
eq(6 * R3 * 18 - 4 * 4 * R3, 92 * R3)  # both halves forgotten
s2 = [px(p, 240, 820, 36) for p in (A, B, C, D, E)]
assert s2 == [(240, 820), (614.1, 820), (614.1, 460), (489.4, 388), (614.1, 172)]
fits(*s2)

# ex3: right angles at A and C, AB = AD, BC = 3, CD = 11. A found independently: apex of the right isosceles
# triangle on BD, on the side of BD away from C (ABCD convex)
B, C, D = (0, 3), (0, 0), (11, 0)
mid = (5.5, 1.5)
cand = [(mid[0] + s * 1.5, mid[1] + s * 5.5) for s in (1, -1)]
A = max(cand, key=lambda p: dist(p, C))
assert A == (7, 7)
E, F = (0, 7), (7, 0)
eq(ang(B, A, D), 90); eq(ang(B, C, D), 90); eq(dist(A, B), dist(A, D))
eq(ang(A, F, D), 90); eq(ang(A, E, B), 90)
eq(ang(E, A, B) + ang(B, A, F), 90); eq(ang(F, A, D) + ang(B, A, F), 90); eq(ang(E, A, B), ang(F, A, D))
eq(dist(A, E), dist(A, F)); eq(dist(B, E), dist(D, F))
s, x = (11 + 3) / 2, (11 - 3) / 2
eq(s, dist(A, F)); eq(x, dist(D, F)); assert 11 + 3 == 14 and s == 7
ex3 = {"A": 7, "B": sqrt(65), "C": 7 * sqrt(2), "D": sqrt(130), "E": 14}
assert [k for k, v in ex3.items() if isclose(v, dist(A, C))] == ["C"]
assert list(ex3.values()) == sorted(ex3.values())
eq(ex3["B"], dist(A, B)); eq(ex3["D"], dist(B, D)); assert 3 ** 2 + 11 ** 2 == 130 and ex3["E"] == 2 * s
# the quarter turn about A (clockwise on screen) takes triangle ADF onto ABE
turn = lambda p: (A[0] + (p[1] - A[1]), A[1] - (p[0] - A[0]))
assert turn(D) == B and turn(F) == E
M = (5.5, 0)  # trap 1: the middle of CD is not F
assert M != F
s3 = [px(p, 200, 780, 60) for p in (A, B, C, D, E, F, M)]
assert s3 == [(620, 360), (200, 600), (200, 780), (860, 780), (200, 360), (620, 780), (530, 780)]
fits(*s3)

# challenge: A(0,0) B(24,0) C(24,8) D(0,8); circle through A, B, tangent to y = 8
r = 208 / 16
centre = (12, 8 - r)
eq(dist(centre, (0, 0)), r); eq(dist(centre, (24, 0)), r); eq(8 - centre[1], r)
assert r == 13 and 12 ** 2 + (r - 8) ** 2 == r ** 2 and 12 ** 2 + 8 ** 2 == 208
ch = [5, 8, 12, 13, 26]  # 5 = r - 8, 8 = BC, 12 = half of AB, 26 = the diameter
assert ch.index(r) == 3 and ch[0] == r - 8 and ch[2] == 24 / 2 and ch[4] == 2 * r

# what the build draws: kit.tsx keeps the points and scales above; Q, T and S sit higher (Q also further left) to clear two-line captions
kit = open(__file__.replace("verify.py", "kit.tsx")).read()
R = R3
for name, (ox, oy, k), pts in [
    ("mQ", (400, 760, 60), [(0, 0), (8, 0), (8, 6), (0, 6), (10, 0), (0, 10)]),
    ("mT", (460, 784, 36), [(0, 0), (12, 0), (0, 9), (12, 4), (0, 4), (0, 18), (-9, 9), (16, 4)]),
    ("mH", (240, 820, 36), [(0, 0), (6 * R, 0), (6 * R, 10), (4 * R, 12), (6 * R, 18)]),
    ("mS", (210, 690, 60), [(7, 7), (0, 3), (0, 0), (11, 0), (0, 7), (7, 0)]),
]:
    assert f"{name} = map({ox}, {oy}, {k})" in kit, name
    fits(*[px(p, ox, oy, k) for p in pts])
eq(sqrt(13 ** 2 - 5 ** 2), 12)  # TT.B in kit.tsx
for lit in ("Math.sqrt(13 ** 2 - 5 ** 2)", "lerp(TT.O1, TT.O2, 9 / 13)", "C: [6 * R3, 10], D: [4 * R3, 12], E: [6 * R3, 18]", "S_ = (11 + 3) / 2",
            "A: [S_, S_], B: [0, 3], C: [0, 0], D: [11, 0], E: [0, S_], F: [S_, 0], M: [11 / 2, 0]", "TH = Math.atan2(6, 8)"):
    assert lit in kit, lit

print("missing line: all checks pass")

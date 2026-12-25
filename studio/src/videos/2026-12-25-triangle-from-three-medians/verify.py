"""Checks for 2026-12-25-triangle-from-three-medians (medians 10, 17, 21 -> area 112). Run from anywhere."""
import json
from fractions import Fraction as F
from math import acos, degrees, dist, hypot, isclose, sqrt
from pathlib import Path


def sides(ma, mb, mc):
    """Side lengths from medians: a = 2/3 sqrt(2mb^2 + 2mc^2 - ma^2)."""
    f = lambda k, m, n: 2 / 3 * sqrt(2 * m * m + 2 * n * n - k * k)
    return f(ma, mb, mc), f(mb, ma, mc), f(mc, ma, mb)


def heron(a, b, c):
    s = (a + b + c) / 2
    return sqrt(s * (s - a) * (s - b) * (s - c))


def build(ma, mb, mc):
    """B at the origin, C on the x-axis, A above."""
    a, b, c = sides(ma, mb, mc)
    x = (a * a + c * c - b * b) / (2 * a)
    return (x, sqrt(c * c - x * x)), (0.0, 0.0), (a, 0.0)


def area(*p):
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2


mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
same = lambda p, q: dist(p, q) < 1e-9
eq = lambda x, y: isclose(x, y, abs_tol=1e-9)

# question: rebuild the triangle from its medians, measure the medians and the area
A, B, C = build(10, 17 + 4, 17)
D, E, Fm = mid(B, C), mid(A, C), mid(A, B)
assert eq(dist(A, D), 10) and eq(dist(B, E), 21) and eq(dist(C, Fm), 17)
T = area(A, B, C)
assert eq(T, 112)
CHOICES = [84, 98, 112, 126, 168]
assert CHOICES.index(round(T)) == 2
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-084" and "choices" in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "medians" in q["prompt"] and q["correct_index"] == 2 and "112" in q["choices"][2]

# solution 1
G = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
for corner, m in ((A, D), (B, E), (C, Fm)):
    assert eq(dist(corner, G), 2 * dist(G, m)) and eq(dist(corner, G) + dist(G, m), dist(corner, m))
assert eq(dist(D, E), dist(A, B) / 2) and eq(area(G, D, E), area(G, A, B) / 4)
assert eq(area(G, B, C), T / 3)
P = (2 * D[0] - G[0], 2 * D[1] - G[1])  # G after a half turn about D; C lands on B
assert same((2 * D[0] - C[0], 2 * D[1] - C[1]), B)
assert eq(area(G, B, P), T / 3)
assert eq(dist(B, G), 21 * 2 / 3) and eq(dist(B, P), 17 * 2 / 3) and eq(dist(G, P), 10 * 2 / 3)
assert 6**2 + 8**2 == 10**2 and 8**2 + 15**2 == 17**2 and 6 + 15 == 21
assert F(1, 2) * 21 * 8 == 84 and 24 * 14 * 7 * 3 == 84**2 and 10 + 17 + 21 == 48
assert F(2, 3) ** 2 == F(4, 9) and 3 * F(4, 9) == F(4, 3) and F(4, 3) * 84 == 112

# solution 2
H = (2 * E[0] - Fm[0], 2 * E[1] - Fm[1])
assert eq(dist(D, H), 21) and eq(dist(A, H), 17) and eq(area(A, D, H), 84)
assert same(mid(B, H), mid(D, E)) and same(mid(A, C), mid(Fm, H))  # BDHE, AFCH parallelograms
M = mid(D, H)
assert same(M, mid(E, C)) and eq(dist(A, M), dist(A, C) * 3 / 4)
assert eq(area(A, D, C), T / 2) and eq(area(A, D, M), T * 3 / 8) and eq(area(A, M, H), T * 3 / 8)
assert 84 / 3 == 28 and 28 * 4 == 112

# the 3/4 rule holds for other medians too
for t in [(3, 4, 5), (9, 12, 15), (13, 14, 15), (5, 5, 6), (7, 8, 12)]:
    assert eq(heron(*t), area(*build(*t)) * 3 / 4)

# traps
assert 84 * F(3, 2) == 126 and 21 * 8 == 168 and F(3, 4) * 98 == F(147, 2) < 74

# variant 10, 13, 13
V = build(10, 13, 13)
assert eq(area(*V), 80) and eq(heron(10, 13, 13), 60) and 5**2 + 12**2 == 13**2 and F(4, 3) * 60 == 80

# figure must not suggest a right angle that is not there (figure coordinates are printed for the brief)
def ang(p, q, r):
    u, v = (p[0] - q[0], p[1] - q[1]), (r[0] - q[0], r[1] - q[1])
    return degrees(acos((u[0] * v[0] + u[1] * v[1]) / hypot(*u) / hypot(*v)))
for t in [(A, G, B), (B, G, C), (A, G, C), (B, A, C), (A, D, C), (B, P, G), (D, A, H), (A, M, H), (A, D, H)]:
    assert abs(ang(*t) - 90) > 5, (t, ang(*t))

if __name__ == "__main__":
    for n, p in dict(A=A, B=B, C=C, D=D, E=E, F=Fm, G=G, P=P, H=H, M=M).items():
        print(n, f"({p[0]:.3f}, {p[1]:.3f})")
    print("all checks pass")

"""Checks for 2026-12-28-medians-10-10-12-mirror-line (medians 10, 10, 12 -> area 64). Run from anywhere."""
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


def area(*p):
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2


def ang(p, q, r):
    u, v = (p[0] - q[0], p[1] - q[1]), (r[0] - q[0], r[1] - q[1])
    return degrees(acos((u[0] * v[0] + u[1] * v[1]) / hypot(*u) / hypot(*v)))


mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
same = lambda p, q: dist(p, q) < 1e-9
eq = lambda x, y: isclose(x, y, abs_tol=1e-9)

# question: the medians fix the sides (formula), and the drawn triangle really has them
A, B, C = (0, 12), (-16 / 3, 0), (16 / 3, 0)
D, E, Fm = mid(B, C), mid(A, C), mid(A, B)
assert eq(dist(A, D), 12) and eq(dist(B, E), 10) and eq(dist(C, Fm), 10)
for got, want in zip(sides(12, 10, 10), (dist(B, C), dist(A, C), dist(A, B))):
    assert eq(got, want)
T = area(A, B, C)
assert eq(T, 64) and eq(heron(*sides(12, 10, 10)), 64)
CHOICES = [36, 48, 64, 72, 96]
assert CHOICES.index(round(T)) == 2
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-121" and "choices" in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "medians" in q["prompt"] and q["correct_index"] == 2
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES

# solution 1
G = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
for corner, m in ((A, D), (B, E), (C, Fm)):
    assert eq(dist(corner, G), 2 * dist(G, m)) and eq(dist(corner, G) + dist(G, m), dist(corner, m))
assert eq(dist(D, E), dist(A, B) / 2) and eq(area(G, D, E), area(G, A, B) / 4)
assert eq(dist(G, B), dist(G, C)) and eq(ang(G, D, B), 90)
assert F(12, 3) == 4 and eq(dist(G, D), 4) and F(2, 3) * 10 == F(20, 3) and eq(dist(G, B), 20 / 3)
assert 12**2 + 16**2 == 20**2 and (12, 16, 20) == tuple(4 * k for k in (3, 4, 5))
assert F(20, 3) ** 2 - F(12, 3) ** 2 == F(16, 3) ** 2 and eq(dist(B, D), 16 / 3)
assert 2 * F(16, 3) == F(32, 3) and F(1, 2) * F(32, 3) * 12 == 6 * F(32, 3) == 64

# solution 2
H = (2 * E[0] - Fm[0], 2 * E[1] - Fm[1])
assert eq(dist(Fm, E), dist(B, C) / 2) and eq(dist(E, H), dist(B, D)) and eq(dist(E, H), dist(D, C))
assert eq(dist(D, H), 10) and eq(dist(A, H), 10) and eq(area(A, D, H), 48)
assert same(mid(B, H), mid(D, E)) and same(mid(A, C), mid(Fm, H)) and same(mid(D, H), mid(C, E))
assert 6**2 + 8**2 == 10**2 and F(1, 2) * 12 * 8 == 48 and eq(dist(H, mid(A, D)), 8)
M = mid(D, H)
assert eq(dist(A, M), dist(A, C) * 3 / 4)
assert eq(area(A, D, C), T / 2) and eq(area(A, D, M), T * 3 / 8) and eq(area(A, M, H), T * 3 / 8)
assert F(6, 8) == F(3, 4) and 48 / 3 == 16 and 4 * 16 == 64 == 48 * F(4, 3)

# "any three medians": the 3/4 rule for every small integer triple that forms a triangle
for a in range(1, 13):
    for b in range(a, 13):
        for c in range(b, min(a + b, 13)):
            assert eq(heron(a, b, c), heron(*sides(a, b, c)) * 3 / 4)

# traps
assert F(3, 4) * 48 == 36 and F(3, 2) * 48 == 72 and 12 * 8 == 96

# variant 16, 17, 17 (parent's was 10, 13, 13 -> 80)
assert 8**2 + 15**2 == 17**2 and F(1, 2) * 16 * 15 == 120 and 120 / 3 == 40 and 4 * 40 == 160
assert eq(heron(16, 17, 17), 120) and eq(heron(*sides(16, 17, 17)), 160)
VA, VB, VC = (0, 16), (-10, 0), (10, 0)
assert eq(dist(VA, mid(VB, VC)), 16) and eq(dist(VB, mid(VA, VC)), 17) and eq(area(VA, VB, VC), 160)

# figure: no angle that only LOOKS right (the true ones are at D and where FH crosses AD)
for t in [(B, G, C), (A, G, B), (B, A, C), (A, B, C), (A, M, H), (A, M, D), (D, E, H), (A, H, D), (B, E, C), (B, E, A), (A, D, H)]:
    assert abs(ang(*t) - 90) > 5, (t, ang(*t))

# the figure before the pause (MQ) and on the thumb is off-scale: no labelled median, used as a ruler, lands nearest 64
for mq in (lambda p: (375 + 54 * p[0] - 2 * p[1], 690 - 34 * p[1]), lambda p: (340 + 54 * p[0] - 2 * p[1], 530 - 34 * p[1])):
    for p, q, n in ((A, D, 12), (B, E, 10), (C, Fm, 10)):
        ruler = area(mq(A), mq(B), mq(C)) / (dist(mq(p), mq(q)) / n) ** 2
        assert min(CHOICES, key=lambda c: abs(c - ruler)) != 64, ruler

# script shape
nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and lines.count("Hi, I'm Vantee.") == 1

if __name__ == "__main__":
    for n, p in dict(A=A, B=B, C=C, D=D, E=E, F=Fm, G=G, H=H, M=M).items():
        print(n, f"({p[0]:.3f}, {p[1]:.3f})")
    print(len(lines), "lines; longest", max(map(len, lines)))
    print("all checks pass")

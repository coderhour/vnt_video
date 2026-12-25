"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b: math.isclose(a, b, abs_tol=1e-9)
dist = math.dist


def cross(p, u, q, v):
    """Point where line p + s*u meets line q + t*v."""
    det = u[0] * v[1] - u[1] * v[0]
    s = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / det
    return (p[0] + s * u[0], p[1] + s * u[1])


def area(*p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def to_line(p, a, b):
    return 2 * area(p, a, b) / dist(a, b)


def build(ab, bc, ca):
    """Coordinates only: bisector direction = sum of the unit vectors along the two sides, no bisector theorem."""
    x = (ab**2 + bc**2 - ca**2) / (2 * bc)
    A, B, C = (x, math.sqrt(ab**2 - x**2)), (0.0, 0.0), (float(bc), 0.0)
    way = lambda p, q, r: tuple((q[i] - p[i]) / dist(p, q) + (r[i] - p[i]) / dist(p, r) for i in (0, 1))
    u, v = way(A, B, C), way(B, A, C)
    return dict(A=A, B=B, C=C, D=cross(A, u, B, (1, 0)), E=cross(B, v, C, (A[0] - C[0], A[1])), I=cross(A, u, B, v))


def share(m, names):
    return area(*(m[n] for n in names)) / area(m["A"], m["B"], m["C"])


m, v = build(4, 5, 6), build(15, 10, 15)
seg = lambda f, s: dist(f[s[0]], f[s[1]])

# answer, against the bank's choices (copied from c1-348)
choices, correct_index = [F(17, 45), F(2, 5), F(19, 45), F(4, 9), F(7, 15)], 2
assert near(share(m, "CDIE"), choices[correct_index])

# solution 1
for f in (m, v):
    r = [to_line(f["I"], f[a], f[b]) for a, b in ("AB", "BC", "CA")]
    assert near(r[0], r[1]) and near(r[1], r[2])
assert 4 + 5 + 6 == 15
assert near(share(m, "AIB"), 4 / 15) and near(share(m, "BIC"), 5 / 15) and near(share(m, "CIA"), 6 / 15)
assert near(to_line(m["D"], m["A"], m["B"]), to_line(m["D"], m["C"], m["A"]))
assert near(share(m, "ABD") / share(m, "ADC"), 4 / 6)
assert near(seg(m, "BD"), 2) and near(seg(m, "DC"), 3)
assert near(seg(m, "CE"), F(10, 3)) and near(seg(m, "EA"), F(8, 3)) and 5 * F(6, 9) == 5 * F(2, 3) == F(10, 3)
assert near(share(m, "DIC"), 3 / 15) and near(share(m, "CIE"), F(10, 3) / 15)
assert 3 + F(10, 3) == F(19, 3) and F(19, 3) / 15 == F(19, 45)

# solution 2
assert near(share(m, "BCE"), 5 / 9) and near(share(m, "ABD"), 2 / 5) and near(share(m, "BID"), 2 / 15)
assert near(seg(m, "AI") / seg(m, "ID"), 4 / 2) and near(seg(m, "ID") / seg(m, "AD"), 1 / 3)
assert F(1, 3) * F(2, 5) == F(2, 15) == F(6, 45) and F(5, 9) == F(25, 45) and F(5, 9) - F(2, 15) == F(19, 45)

# traps
assert (3 + 6 * F(4, 9)) / 15 == choices[0]
assert near(share(m, "CIA"), choices[1]) and F(6, 15) == choices[1]
assert near(share(m, "ABE"), choices[3])
assert F(3 + (6 - 2), 15) == choices[4]

# variant
assert 15 + 10 + 15 == 40 and near(seg(v, "DC"), 5) and near(seg(v, "CE"), 6) and near(seg(v, "EA"), 9)
assert near(share(v, "CDIE"), F(11, 40))

# script limits, and captions that match a real line
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(l) <= 100 for l in lines), [l for l in lines if len(l) > 100]
assert set(nar["captions"]) <= set(lines), set(nar["captions"]) - set(lines)

for name, f, k, x0, y0 in (("main", m, 145, 130, 740), ("variant", v, 42, 230, 750)):
    print(name, {n: tuple(round(c, 3) for c in p) for n, p in f.items()})
    print("  screen", {n: (round(x0 + k * p[0]), round(y0 - k * p[1])) for n, p in f.items()}, "r", round(to_line(f["I"], f["B"], f["C"]), 3))
    for a, b in ("AB", "BC", "CA"):  # feet of the drops from I
        P, Q = f[a], f[b]
        t = ((f["I"][0] - P[0]) * (Q[0] - P[0]) + (f["I"][1] - P[1]) * (Q[1] - P[1])) / dist(P, Q)**2
        g = [P[i] + t * (Q[i] - P[i]) for i in (0, 1)]
        print("  foot on", a + b, (round(x0 + k * g[0]), round(y0 - k * g[1])))
D, A, B, C = m["D"], m["A"], m["B"], m["C"]
for a, b in ((A, B), (A, C)):  # feet of the drops from D
    t = ((D[0] - a[0]) * (b[0] - a[0]) + (D[1] - a[1]) * (b[1] - a[1])) / dist(a, b)**2
    assert 0 < t < 1
    print("  D foot", (round(130 + 145 * (a[0] + t * (b[0] - a[0]))), round(740 - 145 * (a[1] + t * (b[1] - a[1])))))
print("OK,", len(lines), "lines")

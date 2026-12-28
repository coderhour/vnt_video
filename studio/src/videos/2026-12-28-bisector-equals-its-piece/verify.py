"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math
from fractions import Fraction as Fr
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b: math.isclose(a, b, abs_tol=1e-9)
dist = math.dist


def angle(p, v, q):
    a, b = [(z[0] - v[0], z[1] - v[1]) for z in (p, q)]
    return math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b))


def tri(ab, bc, ac):
    """B = origin, C on the x-axis, A above it."""
    x = (ab**2 + bc**2 - ac**2) / (2 * bc)
    return (x, math.sqrt(ab**2 - x**2)), (0.0, 0.0), (float(bc), 0.0)


def solve(f, lo, hi):
    """All sign changes of f on a fine grid, refined by bisection."""
    out, n = [], 20000
    xs = [lo + (hi - lo) * (i + 0.5) / n for i in range(n)]
    for a, b in zip(xs, xs[1:]):
        if f(a) * f(b) < 0:
            for _ in range(80):
                m = (a + b) / 2
                a, b = (m, b) if f(a) * f(m) > 0 else (a, m)
            out.append(a)
    return out


def foot(A, B, C):
    """Where the bisector of angle A meets BC (B = origin, C on the x-axis), from directions only."""
    u, v = [((P[0] - A[0]) / dist(A, P), (P[1] - A[1]) / dist(A, P)) for P in (B, C)]
    w = (u[0] + v[0], u[1] + v[1])
    return A[0] - A[1] * w[0] / w[1], 0.0


# the question, from coordinates alone: AD = DC (no similar triangles, no bisector ratio)
choices, correct_index = [Fr(24, 5), Fr(27, 4), Fr(15, 2), Fr(17, 2), Fr(27, 2)], 2  # copied from c1-346


def gap(ac):
    A, B, C = tri(6, 9, ac)
    D = foot(A, B, C)
    return dist(A, D) - dist(D, C)


roots = solve(gap, 3, 15)
assert len(roots) == 1 and near(roots[0], choices[correct_index])
assert [near(gap(float(c)), 0) for c in choices if 3 < c < 15] == [False, False, True, False, False]

A, B, C = tri(6, 9, 7.5)
D, g = foot(A, B, C), angle(A, C, B)
# solution 1
assert near(angle(B, A, D), g) and near(angle(D, A, C), g) and near(angle(B, A, C), 2 * g)
assert near(dist(B, D), 4) and near(dist(D, C), 5) and near(dist(A, D), 5)
for small, whole in (((A, B), (B, C)), ((B, D), (A, B)), ((A, D), (A, C))):
    assert near(dist(*small) / dist(*whole), 2 / 3)
assert Fr(6, 9) == Fr(2, 3) and Fr(2, 3) * 6 == 4 and 9 - 4 == 5 and Fr(2, 3) * Fr(15, 2) == 5 and 5 * 3 == 15
# solution 2
F = tuple(A[i] * 13.5 / 6 for i in (0, 1))
assert near(dist(A, F), dist(A, C)) and near(angle(A, F, C), g) and near(angle(A, C, F), g)
assert near(angle(B, A, C) + angle(C, A, F), math.pi)
assert near(dist(B, C) / dist(A, B), dist(B, F) / dist(B, C)) and near(dist(B, F), 13.5)
assert 9 * 9 == 81 == 6 * Fr(27, 2) and Fr(12, 2) == 6 and Fr(27, 2) - Fr(12, 2) == Fr(15, 2)
# traps
assert choices[4] == Fr(81, 6)
assert choices[1] == choices[4] / 2 != 6
assert near(dist(A, D) / dist(B, D), 5 / 4) and near(dist(A, C) / dist(A, B), 5 / 4)
assert choices[0] == 6 * Fr(4, 5) and choices[0] < 6 < choices[2]
assert 6 + choices[3] == Fr(29, 2) and 6 * Fr(29, 2) == 87 != 81
# variant: BD = 9, DC = AD = 7, AB = ?  (AC is not given; the bisector fixes it)


def split(ab):
    """angle BAD - angle DAC for BD 9, AD = DC = 7, AB = ab"""
    P, Q, R = tri(ab, 9, 7)  # P = A, Q = B, R = D
    return angle(Q, P, R) - angle(R, P, (16.0, 0.0))


roots = solve(split, 2, 16)
assert len(roots) == 1 and near(roots[0], 12) and 9 + 7 == 16 and 9 * 16 == 144 == 12**2
Av, Bv, Cv = tri(12, 16, 28 / 3)
Dv = foot(Av, Bv, Cv)
assert near(Dv[0], 9) and near(dist(Av, Dv), 7)
assert near(12 / 16, 9 / 12)
# figure coordinates in brief.md
r3 = lambda p: tuple(round(v, 3) for v in p)
assert r3(A) == (3.375, 4.961) and r3(D) == (4, 0) and r3(F) == (7.594, 11.162) and r3(Av) == (9.778, 6.957)
deg = lambda *t: [round(math.degrees(x), 1) for x in t]
assert deg(angle(B, A, C), angle(A, B, C), g, angle(A, D, B), angle(B, C, F)) == [82.8, 55.8, 41.4, 82.8, 82.8]
assert deg(angle(Bv, Av, Cv), angle(Av, Bv, Cv), angle(Av, Cv, Bv)) == [96.4, 35.4, 48.2]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines) and len(set(lines)) == len(lines)
assert not [l for l in lines if len(n["captions"].get(l, l)) > 95], [l for l in lines if len(n["captions"].get(l, l)) > 95]
print("ok", len(lines), "lines")

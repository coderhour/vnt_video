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


def tri(ab, ac, bc):
    """A = origin, B on the x-axis, C above it."""
    x = (ab**2 + ac**2 - bc**2) / (2 * ab)
    return (0.0, 0.0), (float(ab), 0.0), (x, math.sqrt(ac**2 - x**2))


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


def excess(ab, ac, bc):
    A, B, C = tri(ab, ac, bc)
    return angle(A, B, C) - 2 * angle(A, C, B)


# the question, from the angles alone (no bisector, no similar triangles)
choices, correct_index = [2 * math.sqrt(5), 4.5, 5, 2 * math.sqrt(13), 9], 2  # copied from c5-073
roots = solve(lambda bc: excess(4, 6, bc), 2, 10)
assert len(roots) == 1 and near(roots[0], choices[correct_index])

A, B, C = tri(4, 6, 5)
g = angle(A, C, B)
# solution 1: D from the angle bisector of B, coordinates only
D = tuple(A[i] + (C[i] - A[i]) * 4 / 9 for i in (0, 1))
assert near(angle(A, B, D), g) and near(angle(D, B, C), g)
assert near(dist(A, D), 8 / 3) and near(dist(D, C), 10 / 3) and near(dist(D, B), 10 / 3)
for small, whole in (((A, B), (A, C)), ((A, D), (A, B)), ((D, B), (B, C))):
    assert near(dist(*small) / dist(*whole), 2 / 3)
assert Fr(2, 3) * 4 == Fr(8, 3) and 6 - Fr(8, 3) == Fr(10, 3) and Fr(2, 3) * 5 == Fr(10, 3)
# solution 2
F = (9.0, 0.0)
assert near(dist(B, F), dist(B, C)) and near(angle(B, F, C), g) and near(angle(B, C, F), g)
assert near(dist(A, C) / dist(A, B), dist(A, F) / dist(A, C)) and 6 * 6 == 4 * 9 and 9 - 4 == 5
# traps
assert near(choices[0]**2, 6**2 - 4**2) and choices[0] != 4      # right angle at B -> 45-45-90 -> BC = AB
assert near(choices[3]**2, 6**2 + 4**2) and not near(choices[3], 2 * 4)  # right angle at A -> 30-60-90 -> BC = 2 AB
assert choices[4] == dist(A, F)
assert 4 * (4 + choices[1]) == 34 != 36
# variant: AB = 9, BC = 16, AC = ?
roots = solve(lambda ac: excess(9, ac, 16), 7, 25)
assert len(roots) == 1 and near(roots[0], 15) and 9 * (9 + 16) == 225 == 15**2
# figure coordinates in brief.md
r3 = lambda p: tuple(round(v, 3) for v in p)
assert r3(C) == (3.375, 4.961) and r3(D) == (1.5, 2.205)
Av, Bv, Cv = tri(9, 15, 16)
assert r3(Cv) == (2.778, 14.741)
assert [round(math.degrees(t), 1) for t in (angle(B, A, C), angle(A, B, C), g)] == [55.8, 82.8, 41.4]
assert [round(math.degrees(t), 1) for t in (angle(Bv, Av, Cv), angle(Av, Bv, Cv), angle(Av, Cv, Bv))] == [79.3, 67.1, 33.6]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(set(lines)) == len(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines)
print("ok", len(lines), "lines")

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
choices, correct_index = [8, 11, 12, 14, 16], 2  # copied from c5-014
roots = solve(lambda ac: excess(9, ac, 7), 2, 16)
assert len(roots) == 1 and near(roots[0], choices[correct_index])

A, B, C = tri(9, 12, 7)
g = angle(A, C, B)
# solution 1: D from the angle bisector of B (AD : DC = AB : BC), coordinates only
D = tuple(A[i] + (C[i] - A[i]) * 9 / 16 for i in (0, 1))
assert near(angle(A, B, D), g) and near(angle(D, B, C), g)
x = 12
assert near(dist(A, D), 81 / x) and near(dist(D, C), 63 / x) and near(dist(D, B), 63 / x)
for small, whole in (((A, B), (A, C)), ((A, D), (A, B)), ((D, B), (B, C))):
    assert near(dist(*small) / dist(*whole), 9 / x)
assert 9 * 9 == 81 and 9 * 7 == 63 and 81 + 63 == 144 == x * x and Fr(144, x) == x and 2 * 9 == 18 != x
# solution 2
F = (16.0, 0.0)
assert near(dist(B, F), dist(B, C)) and near(angle(B, F, C), g) and near(angle(B, C, F), g)
assert near(dist(A, C) / dist(A, B), dist(A, F) / dist(A, C)) and 9 + 7 == 16 and 9 * 16 == 144
# traps
assert choices[0] == (7 + 9) / 2 and choices[0] < 9 and angle(A, B, C) > g
assert 9**2 + 7**2 == 130 and round(math.sqrt(130), 1) == 11.4 and round(math.sqrt(130)) == choices[1]  # right angle at B -> 45-45-90 -> BC = AB
assert choices[3] == 2 * 7 and 14 * 14 == 196 != 144
assert choices[4] == dist(A, F) == 9 + 7  # AC = AB + BC: flat
# variant: AB = 16, AC = 20, BC = ?
roots = solve(lambda bc: excess(16, 20, bc), 4, 36)
assert len(roots) == 1 and near(roots[0], 9) and 20 * 20 == 400 == 16 * 25 and 25 - 16 == 9
# figure coordinates in brief.md
r3 = lambda p: tuple(round(v, 3) for v in p)
assert r3(C) == (9.778, 6.957) and r3(D) == (5.5, 3.913)
Av, Bv, Cv = tri(16, 20, 9)
assert r3(Cv) == (17.969, 8.782)
assert near(angle(Bv, (25.0, 0.0), Cv), angle(Av, Cv, Bv))
assert [round(math.degrees(t), 1) for t in (angle(B, A, C), angle(A, B, C), g)] == [35.4, 96.4, 48.2]
assert [round(math.degrees(t), 1) for t in (angle(Bv, Av, Cv), angle(Av, Bv, Cv), angle(Av, Cv, Bv))] == [26.0, 102.6, 51.3]

# figures before the pause (MP, VP in Composition.tsx): B = 2C is true, but neither labelled side works as a ruler
def off(ab, u):
    return ab * (4 * u * u - 1), 2 * u * ab  # BC, AC when cos C = u and B = 2C


bc, ac = off(9, 0.62)
assert near(excess(9, ac, bc), 0)
assert all(min(choices, key=lambda k: abs(k - r)) != 12 for r in (ac, ac * 7 / bc))  # 9 as ruler: 11.2, 7 as ruler: 16.1
bc, ac = off(16, 0.66)
assert near(excess(16, ac, bc), 0)
assert all(abs(r - 9) > 2 for r in (bc, bc * 20 / ac))  # 11.9 and 11.3

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines) and len(set(lines)) == len(lines)
assert all(len(n["captions"].get(l, l)) <= 95 for l in lines)
print("ok", len(lines), "lines")

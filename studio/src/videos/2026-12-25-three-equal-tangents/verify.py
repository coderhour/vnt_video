"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from math import dist, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def tan2(p, c):
    """Tangent length squared from p to circle c = (cx, cy, r)."""
    return (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 - c[2] ** 2


def equal_points(circles, n=20, step=4):
    """Brute force: every point on a fine grid with three equal tangents, P outside all circles."""
    out = []
    for i in range(-n * step, n * step + 1):
        for j in range(-n * step, n * step + 1):
            p = (F(i, step), F(j, step))
            t = [tan2(p, c) for c in circles]
            if t[0] == t[1] == t[2] and t[0] > 0:
                out.append((p, t[0]))
    return out


def solve(a, b, c):
    """a at the origin, b on the x axis, c on the y axis: the two linear equations, so P is unique."""
    x = F(b[0] ** 2 + a[2] ** 2 - b[2] ** 2, 2 * b[0])
    y = F(c[1] ** 2 + a[2] ** 2 - c[2] ** 2, 2 * c[1])
    return x, y


def touch(p, c):
    """Both tangent points from p to circle c."""
    d2 = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2
    k, h = c[2] ** 2 / d2, c[2] * sqrt(d2 - c[2] ** 2) / d2
    dx, dy = p[0] - c[0], p[1] - c[1]
    return [(c[0] + k * dx - s * h * dy, c[1] + k * dy + s * h * dx) for s in (1, -1)]


def has(points, q):
    return any(isclose(a, q[0], abs_tol=.005) and isclose(b, q[1], abs_tol=.005) for a, b in points)


# main question
A, B, C = (0, 0, 3), (8, 0, 3), (0, 9, 6)
P = (4, 3)
assert solve(A, B, C) == P
assert equal_points([A, B, C]) == [(P, 16)]
choices = [3, 4, 5, 6, 7]
assert choices[1] ** 2 == 16
# sol1-y: -9 = -18y + 81 - 36
assert 81 - 36 == 45 and 45 + 9 == 54 == 18 * 3
# checks and traps
assert 4**2 + 3**2 == 25 and 25 - 9 == 16
assert 4**2 + 6**2 - 36 == 16
assert dist(P, A[:2]) == dist(P, B[:2]) == 5
assert isclose(dist(P, C[:2]), sqrt(52)) and sqrt(52) > 5
# solution 2: A and C touch at (0,3); y = 3 touches all three circles; P is the middle of a stretch of 8
assert dist(A[:2], C[:2]) == A[2] + C[2] == 9
for c in (A, B, C):
    assert abs(3 - c[1]) == c[2]
assert dist(P, (0, 3)) == dist(P, (8, 3)) == 4
# the figure's tangent points (brief.md)
assert has(touch(P, A), (0, 3)) and has(touch(P, A), (2.88, -.84))
assert has(touch(P, B), (8, 3)) and has(touch(P, B), (5.12, -.84))
assert has(touch(P, C), (0, 3)) and has(touch(P, C), (5.538, 6.692))
for c in (A, B, C):
    for t in touch(P, c):
        assert isclose(dist(t, P), 4) and isclose(dist(t, c[:2]), c[2])

# variant
VA, VB, VC = (0, 0, 1), (12, 0, 5), (0, 10, 1)
Q = (5, 5)
assert solve(VA, VB, VC) == Q
assert equal_points([VA, VB, VC]) == [(Q, 49)]
assert 144 - 25 == 119 and 119 + 1 == 120 == 24 * 5
assert 25 + 25 - 1 == 49 and 7**2 + 5**2 - 25 == 49
for c in (VA, VB, VC):
    for t in touch(Q, c):
        assert isclose(dist(t, Q), 7)
    if __name__ == "__main__":
        print("variant touch points", c, [tuple(round(v, 3) for v in t) for t in touch(Q, c)])

# script and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [ln for s in n["scenes"] for ln in s["lines"]]
assert len(lines) <= 60
assert max(map(len, lines)) <= 112, max(lines, key=len)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("ok", len(lines), "lines", sum(map(len, lines)), "chars")

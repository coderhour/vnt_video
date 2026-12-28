"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from math import pi, sqrt, hypot, isclose, acos, degrees
from pathlib import Path

HERE = Path(__file__).resolve().parent
r3 = sqrt(3)
eq = lambda a, b: isclose(a, b, abs_tol=1e-9)


def grid(region, x0, x1, y0, y1, n=1500):
    """Midpoint-rule area of a region given as a predicate."""
    dx, dy = (x1 - x0) / n, (y1 - y0) / n
    return dx * dy * sum(region(x0 + (i + .5) * dx, y0 + (j + .5) * dy) for i in range(n) for j in range(n))


def inside(poly, x, y):
    s = [(b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) for a, b in zip(poly, poly[1:] + poly[:1])]
    return all(v >= 0 for v in s) or all(v <= 0 for v in s)


# --- main question
A, B, C = (0, 0), (1, 0), (.5, r3 / 2)
cs = [A, B, C]
ins = lambda c, x, y: hypot(x - c[0], y - c[1]) <= 1
answer = 3 * pi / 2 + r3
num = grid(lambda x, y: any(ins(c, x, y) for c in cs), -1, 2, -1, 1.9)
assert abs(num - answer) < 2e-3, num
choices = {"A": pi + 3 * r3 / 2, "B": 2 * pi, "C": answer, "D": 5 * pi / 2, "E": 3 * pi}
assert min(choices, key=lambda k: abs(choices[k] - num)) == "C"
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-069" and "prompt" in o:
                return o
            o = list(o.values())
        return next((f for v in o if (f := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and "5\\pi" in q["choices"][3]

# --- solution 1
tri = r3 / 4
assert eq(1 - .5 ** 2, 3 / 4) and eq(sqrt(3 / 4), r3 / 2) and eq(r3 / 2 / 2, tri)
lens = 2 * pi / 3 - r3 / 2
mid = pi / 2 - r3 / 2
assert eq(2 * pi / 3 - 2 * tri, lens) and eq(3 * pi / 6 - 2 * tri, mid)
assert abs(grid(lambda x, y: ins(A, x, y) and ins(B, x, y), 0, 1, -1, 1) - lens) < 2e-3
assert abs(grid(lambda x, y: all(ins(c, x, y) for c in cs), 0, 1, -.2, 1) - mid) < 2e-3
assert eq(3 * lens, 2 * pi - 3 * r3 / 2) and eq(3 * pi - 3 * lens, pi + 3 * r3 / 2)
assert eq(3 * pi - 3 * lens + mid, answer)

# --- solution 2: outer crossings P (below), Q (right), R (left)
P, Q, R = (.5, -r3 / 2), (1.5, r3 / 2), (-.5, r3 / 2)
d = lambda a, b: hypot(a[0] - b[0], a[1] - b[1])
for p, u, v in ((P, A, B), (Q, B, C), (R, A, C)):
    assert eq(d(p, u), 1) and eq(d(p, v), 1)
for m, u, v in ((A, R, P), (B, P, Q), (C, Q, R)):
    assert eq(m[0], (u[0] + v[0]) / 2) and eq(m[1], (u[1] + v[1]) / 2) and eq(d(u, v), 2)
assert eq(4 * tri, r3) and eq(r3 + 3 * pi / 2, answer)
# point by point: lit = big triangle or half circle outside a side; half circles never overlap;
# slivers of the other circles outside a side are inside that side's half circle
sides = [(A, R, P), (B, P, Q), (C, Q, R)]
G = (.5, r3 / 6)
side = lambda u, v, x, y: (v[0] - u[0]) * (y - u[1]) - (v[1] - u[1]) * (x - u[0])
N = 500
for i in range(N):
    for j in range(N):
        x, y = -1.1 + 3.2 * (i + .5) / N, -1.1 + 3.2 * (j + .5) / N
        big = inside([P, Q, R], x, y)
        out = [side(u, v, x, y) * side(u, v, *G) < 0 for _, u, v in sides]
        lit = any(ins(c, x, y) for c in cs)
        halves = [ins(m, x, y) and o for (m, _, _), o in zip(sides, out)]
        assert lit == (big or any(halves)) and sum(halves) + big <= 1
        for k in range(3):
            if lit and out[k]:
                assert halves[k]
        cnt = sum(ins(c, x, y) for c in cs)
        pairs = cnt * (cnt - 1) // 2
        assert cnt - pairs + (cnt == 3) == (1 if lit else 0)
        if cnt == 3:
            assert cnt - pairs == 0  # trap A: the middle counts zero times

# --- traps
assert eq(choices["A"], 3 * pi - 3 * lens) and eq(choices["D"], 3 * pi - 3 * pi / 6) and round(lens, 2) == 1.23 and round(pi / 6, 2) == .52
assert [round(choices[k], 2) for k in "ABCDE"] == [5.74, 6.28, 6.44, 7.85, 9.42]

# --- variant: radius 2, side 2
vs = [(0, 0), (2, 0), (1, r3)]
VP, VQ, VR = (1, -r3), (3, r3), (-1, r3)
assert all(eq(d(vs[i], vs[i - 1]), 2) for i in range(3))
assert all(eq(d(u, v), 4) for u, v in ((VP, VQ), (VQ, VR), (VR, VP)))
for m, u, v in ((vs[0], VR, VP), (vs[1], VP, VQ), (vs[2], VQ, VR)):
    assert eq(m[0], (u[0] + v[0]) / 2) and eq(m[1], (u[1] + v[1]) / 2)
assert eq(2 ** 2 - 1 ** 2, r3 ** 2) and eq(2 * r3 / 2, r3) and eq(pi * 2 ** 2 / 2, 2 * pi)
var = 6 * pi + 4 * r3
assert eq(var, 4 * answer)
assert abs(grid(lambda x, y: any(hypot(x - c[0], y - c[1]) <= 2 for c in vs), -2, 4, -2, 3.8) - var) < 8e-3

# --- narration contract
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
assert all(len(n["captions"].get(l, l)) <= 96 for l in lines)
assert lines.count("Hi, I'm Vantee.") == 1 and sum("Vantee" in l for l in lines) == 1
print("all checks pass; lines:", len(lines), "chars:", sum(map(len, lines)))

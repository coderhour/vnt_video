"""Checks for 2026-12-25-three-square-centers. Run from anywhere: python3 verify.py"""
import json
import os
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def turn(v):  # quarter turn counterclockwise
    return (-v[1], v[0])


def add(p, v):
    return (p[0] + v[0], p[1] + v[1])


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def cross(u, v):
    return u[0] * v[1] - u[1] * v[0]


def dot(u, v):
    return u[0] * v[0] + u[1] * v[1]


def outward_square(p, q, inside):
    """Corners of the square on pq, on the other side of pq from `inside`."""
    n = turn(sub(q, p))
    if dot(n, sub(inside, p)) > 0:
        n = (-n[0], -n[1])
    return [p, q, add(q, n), add(p, n)]


def center(sq):
    return (F(sum(c[0] for c in sq), 4), F(sum(c[1] for c in sq), 4))


def centers(a, b):
    C, A, B = (0, 0), (a, 0), (0, b)
    return (center(outward_square(C, A, B)), center(outward_square(B, C, A)),
            center(outward_square(A, B, C)))


def area(p, q, r):
    return abs(cross(sub(q, p), sub(r, p))) / F(2)


# main question
P, Q, R = centers(8, 6)
assert (P, Q, R) == ((4, -4), (-3, 3), (7, 7))
assert area(P, Q, R) == 49
assert outward_square((8, 0), (0, 6), (0, 0)) == [(8, 0), (0, 6), (6, 14), (14, 8)]

# solution 1: midpoint, then a quarter turn (clockwise) of the step to B
M = (4, 3)
step = sub((0, 6), M)
assert step == (-4, 3)
assert add(M, (step[1], -step[0])) == R == (7, 7)
corners = [F(7 * 7, 2), F(10 * 4, 2), F(3 * 11, 2)]
assert (R[0] - Q[0], R[1] - P[1]) == (10, 11)
assert corners == [F(49, 2), 20, F(33, 2)] and sum(corners) == 61
assert 10 * 11 - 61 == 49

# solution 2: centers of the leg squares are in line with C, C-R is square to that line, both 7 root 2 long
assert cross(P, Q) == 0 and dot(P, Q) < 0
assert dot(R, P) == 0 and dot(R, Q) == 0
assert dot(sub(P, Q), sub(P, Q)) == 98 == dot(R, R)
assert (dot(P, P), dot(Q, Q)) == (2 * 4**2, 2 * 3**2)
assert R == (F(14, 2), F(14, 2))  # center of the 14 by 14 square
assert 14 * 14 == 4 * 24 + 100  # four triangles + tilted square fill it

# variant: legs 10 and 6
P2, Q2, R2 = centers(10, 6)
assert (P2, Q2, R2) == ((5, -5), (-3, 3), (8, 8))
assert area(P2, Q2, R2) == 64 and dot(R2, R2) == 128 == dot(sub(P2, Q2), sub(P2, Q2))
assert 11 * 13 - (F(8 * 8, 2) + F(11 * 5, 2) + F(3 * 13, 2)) == 143 - 79 == 64
assert outward_square((10, 0), (0, 6), (0, 0)) == [(10, 0), (0, 6), (6, 16), (16, 10)]

# "half of the legs added, then squared" holds for every right triangle tried
for a in range(1, 40):
    for b in range(1, 40):
        assert area(*centers(a, b)) == F(a + b, 2) ** 2

# traps
assert F(6 * 8, 2) == 24 and 6 * 6 == 36 and 6 * 8 == 48 and F(10 * 10, 2) == 50
assert 9.89 < 98 ** 0.5 < 9.9

# bank key
bank = Path(os.environ.get("VNT_BANKS", "/home/brad/code/vnt/priv/quiz_banks")) / "amc_practice_amc10_geometry_template.json"
if bank.exists():
    todo = [json.loads(bank.read_text())]
    hit = None
    while todo:
        x = todo.pop()
        if isinstance(x, dict):
            if x.get("id") == "c5-094":
                hit = x
            todo += x.values()
        elif isinstance(x, list):
            todo += x
    assert hit and hit["choices"][hit["correct_index"]] == r"\(49\)"

# script
if (HERE / "narration.json").exists():
    n = json.loads((HERE / "narration.json").read_text())
    lines = [l for s in n["scenes"] for l in s["lines"]]
    assert len(lines) <= 60, len(lines)
    assert all(k in lines for k in n.get("captions", {}))
    for l in lines:
        assert len(l) <= 105, (len(l), l)
    print(len(lines), "lines,", sum(len(l.split()) for l in lines), "words")
print("all checks pass: main 49, variant 64")

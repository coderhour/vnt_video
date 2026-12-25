"""Verify amc_practice_amc10_geometry_template:c1-670 (circle in the 60-degree corner of an inscribed equilateral triangle).
Run: python3 verify.py (from anywhere)"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name
R3 = math.sqrt(3)
close = lambda a, b: math.isclose(a, b, abs_tol=1e-9)


def line_dist(p, a, b):
    return abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / math.dist(a, b)


def solve(tip, left, right, center, big):
    """Brute force, no symmetry used: 2-D search for the center whose distances to both sides and the arc agree."""
    def err(x, y):
        a, b = line_dist((x, y), tip, left), line_dist((x, y), tip, right)
        c = big - math.dist((x, y), center)
        return max(a, b, c) - min(a, b, c)

    def inside(x, y):
        return all(math.copysign(1, (v[0] - u[0]) * (y - u[1]) - (v[1] - u[1]) * (x - u[0])) == s
                   for u, v, s in ((tip, left, 1), (tip, right, -1)))

    n = 240
    pts = [(center[0] + big * i / n, center[1] + big * j / n) for i in range(-n, n + 1) for j in range(-n, n + 1)]
    # near the tip all three distances shrink to 0 (a radius-0 circle at A), so that corner is left out
    pts = [p for p in pts if inside(*p) and math.dist(p, center) < big and math.dist(p, tip) > 0.2 * big]
    low = [p for p in pts if err(*p) < 0.03 * big]
    best = min(low, key=lambda p: err(*p))
    assert all(math.dist(p, best) < 0.1 * big for p in low), "one solution only"
    step = big / n
    while step > 1e-12:
        moves = [(best[0] + i * step, best[1] + j * step) for i in (-1, 0, 1) for j in (-1, 0, 1)]
        nxt = min(moves, key=lambda p: err(*p))
        if err(*nxt) < err(*best):
            best = nxt
        else:
            step /= 2
    assert err(*best) < 1e-9
    return best, line_dist(best, tip, left)


# ---- main question
A, B, C, O, D = (0, 6), (-3 * R3, -3), (3 * R3, -3), (0, 0), (0, -6)
assert close(math.dist(A, B), math.dist(B, C)) and close(math.dist(A, C), math.dist(B, C))
assert all(close(math.dist(O, p), 6) for p in (A, B, C, D))
P, r = solve(A, B, C, O, 6)
assert math.isclose(r, 4, abs_tol=1e-6) and math.dist(P, (0, -2)) < 1e-6
CHOICES = [2, 3, 4, 6, 8]
assert CHOICES[2] == round(r)
P, r = (0, -2), 4

# solution 1
assert math.dist(A, D) == 12 and math.dist(A, P) == 2 * r == 8 and math.dist(P, D) == r and 3 * r == 12
T, T2 = (-2 * R3, 0), (2 * R3, 0)
assert close(math.dist(P, T), r) and close(line_dist(T, A, B), 0) and close(math.dist(P, T2), r)
assert close((P[0] - T[0]) * (B[0] - A[0]) + (P[1] - T[1]) * (B[1] - A[1]), 0)  # right angle at T
assert math.dist(A, T) < math.dist(A, B)  # T is on the side itself, not past B
P1 = (2 * T[0] - P[0], 2 * T[1] - P[1])  # P flipped over A B
assert close(math.dist(A, P1), 8) and close(math.dist(P, P1), 8) and close(P1[0], -4 * R3) and close(P1[1], 2)
assert math.dist(O, P) == 2 and 2 + 4 == 6
assert P[1] - r < B[1]  # it really pokes out below B C
assert math.dist(A, P) > r  # and never reaches A

# solution 2: tangent at D meets the lines A B, A C
B1, C1 = (-4 * R3, -6), (4 * R3, -6)
assert close(line_dist(B1, A, B), 0) and close(line_dist(C1, A, C), 0)
assert close(math.dist(A, B1), math.dist(B1, C1)) and close(math.dist(A, C1), math.dist(B1, C1))
assert all(close(line_dist(P, u, v), r) for u, v in ((A, B1), (A, C1), (B1, C1)))
s = math.dist(B1, C1)
assert close(3 * (s * r / 2), s * 12 / 2)

# traps
assert all(close(line_dist(O, u, v), 3) for u, v in ((A, B), (B, C), (A, C)))  # B: incircle of A B C, center O
assert math.dist(A, O) == 2 * 3 and 3 < 6
assert {math.dist(O, P), 3, r, 6, math.dist(A, P)} == set(CHOICES)

# ---- variant: 60-degree slice, straight edges 15, tip at the origin
tip, L, Rt = (0, 0), (-7.5, -7.5 * R3), (7.5, -7.5 * R3)
Q, q = solve(tip, L, Rt, tip, 15)
assert math.isclose(q, 5, abs_tol=1e-6) and math.dist(Q, (0, -10)) < 1e-6
assert 5 * R3 < 15 and 2 * 5 + 5 == 15  # touches the edges themselves

# ---- packaging contract
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for sc in scenes for l in sc["lines"]]
assert len(lines) <= 60
assert max(map(len, lines)) <= 106, max(lines, key=len)
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-670":
                return o
            o = list(o.values())
        for v in o if isinstance(o, list) else []:
            if (hit := find(v)):
                return hit
    assert find(json.loads(bank.read_text()))["correct_index"] == 2
print(f"all checks pass: r = 4 (choice C), variant = 5, {len(lines)} lines, title {len(meta['title'])} chars")

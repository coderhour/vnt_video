"""Checks for 2026-12-28-corner-45-square-side-six (amc_practice_amc10_geometry_template:c5-061).

Square ABCD, side 6, A=(0,0) B=(6,0) C=(6,6) D=(0,6) (maths coords, y up). E on BC, BE = 2.
F on CD with angle EAF = 45 deg. EF? Answer 5 (choice C).
"""
import json
import math
from fractions import Fraction as Fr
from pathlib import Path


def angle(o, p, q):
    a = (p[0] - o[0], p[1] - o[1])
    b = (q[0] - o[0], q[1] - o[1])
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))


def solve(s, b):
    """DF for square side s, BE = b, angle EAF = 45 (bisection: the angle shrinks as F moves from D to C)."""
    lo, hi = 0.0, float(s)
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if angle((0, 0), (s, b), (mid, s)) > 45 else (lo, mid)
    return (lo + hi) / 2


close = lambda u, v: abs(u - v) < 1e-9

# ---- the question ----
A, B, C, D, E, F = (0, 0), (6, 0), (6, 6), (0, 6), (6, 2), (3, 6)
assert close(solve(6, 2), 3) and close(angle(A, E, F), 45)
assert [k for k in range(6001) if abs(angle(A, E, (k / 1000, 6)) - 45) < 1e-6] == [3000]
choices = [4, 2 * math.sqrt(5), 5, 4 * math.sqrt(2), 6]
assert [i for i, c in enumerate(choices) if close(c, math.dist(E, F))] == [2]  # bank correct_index

# ---- solution 1: quarter turn on the grid ----
P, Q = (3, 1), (3 - 1, 1 + 3)
assert E == (2 * P[0], 2 * P[1]) and Q == (2, 4)
assert P[0] * -1 + P[1] * 3 == 0 and math.dist(A, P) == math.dist(P, Q)
assert close(angle(A, P, Q), 45) and close(angle(Q, A, P), 45)
assert Fr(Q[1], Q[0]) == 2 and 6 / 2 == 3 == 6 - 3
assert 6 - 2 == 4 and 3 ** 2 + 4 ** 2 == 9 + 16 == 25 == 5 ** 2

# ---- solution 2: spin ABE about A ----
G = (-E[1], E[0])
assert G == (-2, 6) and math.dist(D, G) == 2 and math.dist(A, E) == math.dist(A, G)
assert close(angle(A, D, G), angle(A, B, E)) and close(angle(A, G, F), 45)
assert close(angle(A, B, E) + angle(A, D, F), 45)
assert math.dist(G, F) == math.dist(E, F) == 5 == 2 + 3
for x in range(7):
    assert 4 ** 2 + (6 - x) ** 2 == 52 - 12 * x + x * x and (2 + x) ** 2 == 4 + 4 * x + x * x
    assert (4 ** 2 + (6 - x) ** 2 == (2 + x) ** 2) == (x == 3)
assert 52 - 4 == 48 == 16 * 3 and 12 + 4 == 16
for s, b in ((6, 2), (15, 10), (20, 5), (7, 3), (9, 8)):  # EF = BE + DF in general
    x = solve(s, b)
    assert close(math.dist((s, b), (x, s)), b + x)

# ---- traps: where F must sit for each wrong choice, and the angle there ----
x6 = 6 - math.sqrt(20)
for val, x, deg in ((choices[3], 2, 53), (choices[1], 4, 38), (choices[0], 6, 27), (choices[4], x6, 57)):
    assert close(math.dist(E, (x, 6)), val) and round(angle(A, E, (x, 6))) == deg
assert close(angle(A, B, C), 45)

# ---- variant: side 15, BE = 10 ----
Ev, Fv = (15, 10), (3, 15)
assert close(solve(15, 10), 3) and close(angle(A, Ev, Fv), 45)
assert Ev == (5 * 3, 5 * 2) and (3 - 2, 2 + 3) == (1, 5) and 15 / 5 == 3
assert math.dist(Ev, Fv) == 13 == 10 + 3 and (15 - 10, 15 - 3) == (5, 12) and 25 + 144 == 169
assert 13 not in choices

# ---- builder coordinates (px, y down) ----
scr = lambda p, u: (round(320 + u * p[0], 1), round(780 - u * p[1], 1))
assert [scr(p, 104) for p in (A, B, C, D, E, F, G, P, Q)] == [
    (320, 780), (944, 780), (944, 156), (320, 156), (944, 572), (632, 156), (112, 156), (632, 676), (528, 364)]
assert [scr((x, 6), 104) for x in (2, 4, x6)] == [(528, 156), (736, 156), (478.9, 156)]
assert [scr(p, 41.6) for p in (Ev, Fv, (3, 2), (1, 5))] == [(944, 364), (444.8, 156), (444.8, 696.8), (361.6, 572)]
assert (round(angle(E, A, F)), round(angle(F, A, E))) == (72, 63)  # AEF has no right angle

# ---- narration ----
here = Path(__file__).resolve().parent
n = json.loads((here / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 95 for l in lines)
print(f"all checks pass: answer 5 (C), variant 13, {len(lines)} lines")

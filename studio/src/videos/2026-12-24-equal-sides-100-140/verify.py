"""verify.py for amc_practice_amc10_geometry_template:c5-087 (AB = BC = CD, ABC = 100, BCD = 140, find CDA).
Builds the quadrilateral from coordinates and measures every angle the narration states. Answer 50 (C); variant 55."""
import json
import math
from pathlib import Path

CHOICES = [40, 45, 50, 60, 70]
CORRECT_INDEX = 2


def ray(P, deg, r=1.0):
    return (P[0] + r * math.cos(math.radians(deg)), P[1] + r * math.sin(math.radians(deg)))


def ang(P, Q, R):
    a = math.atan2(P[1] - Q[1], P[0] - Q[0]) - math.atan2(R[1] - Q[1], R[0] - Q[0])
    a = abs(math.degrees(a)) % 360
    return min(a, 360 - a)


def cross(P, Q, R):
    return (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0])


def close(a, b):
    assert abs(a - b) < 1e-6, (a, b)


def build(b, c):
    """Math coords (y up), side 1. E: equilateral on BC. F: rhombus ABCF."""
    B, C = (0.0, 0.0), (1.0, 0.0)
    A, D = ray(B, b), ray(C, 180 - c)
    E = ray(B, 60)
    F = (A[0] + C[0], A[1] + C[1])
    return A, B, C, D, E, F


def check(b, c, at_a, at_d):
    A, B, C, D, E, F = build(b, c)
    q = [B, C, D, A]
    assert all(cross(q[i], q[(i + 1) % 4], q[(i + 2) % 4]) > 0 for i in range(4)), "convex"
    for P, Q in ((A, B), (B, C), (C, D), (B, E), (C, E), (A, F), (C, F), (D, F), ):
        close(math.dist(P, Q), 1)
    close(ang(A, B, C), b); close(ang(B, C, D), c)
    close(ang(C, D, A), at_d); close(ang(D, A, B), at_a)
    assert at_a + at_d + b + c == 360
    # Solution 1: E is ON AD, strictly between A and D
    close(cross(A, D, E), 0)
    assert A[0] < E[0] < D[0]
    close(ang(A, B, E), b - 60); close(ang(E, C, D), c - 60)
    close(ang(A, E, B), (180 - (b - 60)) / 2); close(ang(C, E, D), (180 - (c - 60)) / 2)
    close(ang(A, E, B) + 60 + ang(C, E, D), 180)
    close(ang(C, D, E), at_d)
    # Solution 2: rhombus ABCF, equilateral CDF, thin isosceles AFD
    close(ang(B, C, F), 180 - b); close(ang(F, C, D), 60); close(ang(A, F, C), b); close(ang(C, F, D), 60)
    assert cross(A, D, F) > 0, "F is outside, just beyond AD"
    close(ang(A, F, D), b + 60); close(ang(F, D, A), (180 - b - 60) / 2)
    close(ang(F, D, A), 60 - at_d); close(ang(F, A, D), (180 - b) - at_a)
    return A, B, C, D, E, F


check(100, 140, 70, 50)
assert CHOICES[CORRECT_INDEX] == 50
assert (360 - 100 - 140) // 2 == 60 and 100 - 60 == 40          # traps D and A
assert (180 - 40) / 2 == 70 and (180 - 80) / 2 == 50 and 140 - 80 == 60 and (180 - 160) / 2 == 10
check(110, 130, 65, 55)                                          # variant

# "The two given angles must add to 240": E lands on AD exactly then
for b in range(61, 180):
    for c in range(61, 180):
        A, B, C, D, E, F = build(b, c)
        assert (abs(cross(A, D, E)) < 1e-9) == (b + c == 240), (b, c)

# Pixel coordinates used in brief.md (side 400, y down)
def px(P, B=(230, 700), s=400):
    return (round(B[0] + s * P[0], 1), round(B[1] - s * P[1], 1))


assert [px(P) for P in build(100, 140)] == [(160.5, 306.1), (230.0, 700.0), (630.0, 700.0), (936.4, 442.9), (430.0, 353.6), (560.5, 306.1)]
assert [px(P) for P in build(110, 130)][:5] == [(93.2, 324.1), (230.0, 700.0), (630.0, 700.0), (887.1, 393.6), (430.0, 353.6)]

# Script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
for l in lines:
    assert len(n["captions"].get(l, l)) <= 100, l
print("all checks pass; answer 50 (C), variant 55;", len(lines), "lines")

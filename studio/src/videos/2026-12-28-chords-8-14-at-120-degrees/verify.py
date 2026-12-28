"""Verify amc_practice_amc10_mock_test_template:c2-143 (AB = 8, BC = 14, angle ABC = 120, MA = MC, find MB).

Run: python3 verify.py   (asserts everything; prints the figure coordinates for the brief)
"""
import json
import math
from pathlib import Path

CHOICES = [math.sqrt(3), 2 * math.sqrt(3), 3 * math.sqrt(3), 4 * math.sqrt(3), 2 * math.sqrt(31)]
CORRECT_INDEX = 1
d = math.dist
r3 = math.sqrt(3)
close = lambda a, b: abs(a - b) < 1e-9


def ang(p, v, q):
    u, w = (p[0] - v[0], p[1] - v[1]), (q[0] - v[0], q[1] - v[1])
    return math.degrees(math.acos((u[0] * w[0] + u[1] * w[1]) / (math.hypot(*u) * math.hypot(*w))))


def setup(ab, bc, deg):
    """O = origin, BC horizontal with B left, A below BC. M is found by scanning the circle, not assumed."""
    t = math.radians(deg)
    B, C = (0.0, 0.0), (float(bc), 0.0)
    A = (ab * math.cos(t), -ab * math.sin(t))
    ox = bc / 2  # circumcentre: on x = bc/2 and |OA| = |OB|
    oy = (A[0] ** 2 + A[1] ** 2 - 2 * A[0] * ox) / (2 * A[1])
    R = math.hypot(ox, oy)
    side = lambda p: (C[0] - A[0]) * (p[1] - A[1]) - (C[1] - A[1]) * (p[0] - A[0])
    on = lambda a: (ox + R * math.cos(a), oy + R * math.sin(a))
    f = lambda a: d(on(a), A) - d(on(a), C)
    roots, n = [], 3601
    for i in range(n):
        lo, hi = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        if f(lo) * f(hi) < 0:
            for _ in range(100):
                mid = (lo + hi) / 2
                lo, hi = (mid, hi) if f(lo) * f(mid) > 0 else (lo, mid)
            roots.append(on(lo))
    ms = [p for p in roots if side(p) * side(B) > 0]
    assert len(roots) == 2 and len(ms) == 1  # the side condition leaves exactly one M
    M = ms[0]
    pts = dict(A=A, B=B, C=C, M=M, F=(M[0], 0.0), P=(float(bc - ab), 0.0))
    return {k: (x - ox, y - oy) for k, (x, y) in pts.items()}, R


# 1. Answer
g, R = setup(8, 14, 120)
A, B, C, M, F, P = (g[k] for k in "ABCMFP")
assert close(d(A, B), 8) and close(d(B, C), 14) and close(ang(A, B, C), 120)
hits = [i for i, c in enumerate(CHOICES) if close(c, d(M, B))]
assert hits == [CORRECT_INDEX]
assert 3.45 < d(M, B) < 3.5 and d(M, B) < 8 / 2  # "about three and a half", shorter than half of AB

# 2. Solution 1
assert close(d(C, P), 8) and close(d(B, P), 14 - 8) and 14 - 8 == 6
assert close(d(M, A), d(M, C)) and close(ang(M, A, B), ang(M, C, P)) and close(d(M, B), d(M, P))
assert close(ang(A, M, C), 120) and close(ang(M, A, C), 30) and close(ang(M, C, A), 30) and close(ang(M, B, C), 30)
assert close(d(B, F), 3) and close(d(F, P), 3) and close(ang(M, F, B), 90) and close(ang(B, M, F), 60)
assert close(d(M, F), 3 / r3) and close(d(M, F), r3) and close(d(M, B), 2 * d(M, F)) and close(d(B, F), r3 * d(M, F))

# 3. Solution 2: order A, B, M, C and Ptolemy
def order(g):
    t = {k: math.atan2(g[k][1], g[k][0]) for k in "ABMC"}
    return "".join(sorted("ABMC", key=lambda k: (t["A"] - t[k]) % (2 * math.pi)))
assert order(g) == "ABMC"
x = d(M, A)
assert close(x * 14, 8 * x + d(M, B) * d(A, C)) and close(d(A, C), x * r3) and close(6 / r3, 2 * r3)

# 4. Traps
assert close(CHOICES[0], d(M, F))                                          # A: distance to line BC
assert close(CHOICES[2], 6 * math.cos(math.radians(30))) and close(ang(B, M, P), 120)  # C: right angle at M, BP = 6 as hypotenuse
assert close(CHOICES[3], 6 / math.cos(math.radians(30)))                   # D: 6 used where BF = 3 belongs
assert close(CHOICES[4], d(M, C))                                          # E: MC

# 5. Variant: 6, 10, 90 degrees
v, Rv = setup(6, 10, 90)
assert close(d(v["C"], v["P"]), 6) and close(d(v["B"], v["P"]), 4)
assert close(ang(v["A"], v["M"], v["C"]), 90) and close(ang(v["M"], v["A"], v["C"]), 45) and close(ang(v["M"], v["B"], v["C"]), 45)
assert close(d(v["B"], v["F"]), 2) and close(d(v["M"], v["F"]), 2) and close(d(v["M"], v["B"]), 2 * math.sqrt(2))
assert order(v) == "ABMC"

# 6. Script limits
scenes = json.loads((Path(__file__).parent / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 58, len(lines)
print("all checks passed;", len(lines), "lines")

# 8. Off-scale figure before the pause (OFF in Composition.tsx): neither labelled chord, used as a ruler, lands nearest the answer
oA, oB, oC, oM = (250, 388), (364, 191), (876, 191), (506, 109)
assert abs(ang(oA, oB, oC) - 120) < 0.5 and abs(d(oM, oA) - d(oM, oC)) < 1.5
for chord, true in [(d(oA, oB), 8), (d(oB, oC), 14)]:
    read = d(oM, oB) / chord * true
    assert min(range(5), key=lambda i: abs(CHOICES[i] - read)) == 2, read

# 7. Figure coordinates (screen y down)
for name, pts, rad, k in [("main", g, R, 34), ("variant", v, Rv, 55)]:
    print(f"{name}: R = {rad:.3f} units, {k}px/unit, O at (620, 470), circle radius {rad * k:.0f}px")
    print("  " + ", ".join(f"{n} ({620 + k * p[0]:.0f}, {470 - k * p[1]:.0f})" for n, p in pts.items()))

"""Checks every number in narration.json / brief.md for bank question amc_practice_amc10_geometry_template:c2-009."""
import cmath
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
PI, R3, R2 = math.pi, math.sqrt(3), math.sqrt(2)
close = lambda a, b, e=1e-9: abs(a - b) < e


def roll(n, side, steps=20000):
    """Really roll a regular n-gon n times to the right. The pivot and the stopping angle come from the geometry
    (rightmost ground corner; turn until the next corner lands), no formula used. Returns (track of corner 0's rolls, turns, layouts)."""
    pts = [0j]
    for k in range(n - 1):
        pts.append(pts[-1] + side * cmath.exp(2j * PI * k / n))
    layouts, lengths, turns, pivots, top = [pts[:]], [], [], [], 0
    for _ in range(n):
        ground = [i for i, p in enumerate(pts) if abs(p.imag) < 1e-9]
        assert len(ground) == 2 and all(p.imag > -1e-9 for p in pts)
        piv = max(ground, key=lambda i: pts[i].real)
        c = pts[piv]
        # clockwise angle until each other corner would hit the ground on the right: the smallest positive one stops the roll
        turn = min(cmath.phase(p - c) % (2 * PI) for i, p in enumerate(pts) if i not in ground)
        length, prev = 0.0, pts[0]
        for s in range(1, steps + 1):
            q = c + (pts[0] - c) * cmath.exp(-1j * turn * s / steps)
            length, prev, top = length + abs(q - prev), q, max(top, q.imag)
        pts = [c + (p - c) * cmath.exp(-1j * turn) for p in pts]
        layouts.append(pts[:]); lengths.append(length); turns.append(math.degrees(turn)); pivots.append(piv)
    return lengths, turns, layouts, pivots, top


# --- the question: hexagon, side 2, six rolls, corner A = index 0 ---
L, turns, lay, piv, top = roll(6, 2)
assert all(close(t, 60, 1e-7) for t in turns)
assert piv == [1, 2, 3, 4, 5, 0]                       # B C D E F A
dist = [2, 2 * R3, 4, 2 * R3, 2, 0]
for l, d in zip(L, dist):
    assert close(l, d * PI / 3, 1e-6)
assert sum(l > 1e-9 for l in L) == 5                   # the hook: A moves on five of the six rolls
answer = (8 + 4 * R3) * PI / 3
assert close(sum(L), answer, 1e-6)
choices = [(8 + 2 * R3) * PI / 3, (6 + 4 * R3) * PI / 3, answer, (10 + 4 * R3) * PI / 3, (12 + 4 * R3) * PI / 3]
assert [i for i, c in enumerate(choices) if close(c, sum(L), 1e-5)] == [2]   # choice C
assert all(close(p.real - q.real, 12, 1e-6) and close(p.imag, q.imag, 1e-6) for p, q in zip(lay[-1], lay[0]))  # stands the same way, 12 to the right

# geometry steps in the script
assert 180 - 120 == 60 and close(2 * PI * 5 / 6, 5 * PI / 3)
A, B, C, Dd, E, F = lay[0]
assert close(abs(A - (B + 0)), 2) and close(abs(A - C), 2 * R3) and close(abs(A - Dd), 4) and close(abs(A - E), 2 * R3) and close(abs(A - F), 2)
M = (A + C) / 2
assert close(abs(B - M), 1) and close(abs(A - M), R3) and close(((B - M) * (A - C).conjugate()).real, 0)
O = (A + Dd) / 2
assert close(O.real, 1) and close(O.imag, R3) and all(close(abs(O - p), 2) for p in lay[0])   # six equilateral triangles

# traps
u = PI / 3
assert close(choices[0], answer - 2 * R3 * u) and close(choices[1], answer - 2 * u)
assert close(choices[3], answer + 2 * u) and close(choices[4], answer + 4 * u)

# figure table in the brief: where A stands after each roll, and the arcs' top
want = [(0, 0), (1, R3), (4, 2 * R3), (8, 2 * R3), (11, R3), (12, 0), (12, 0)]
assert all(close(l[0].real, x, 1e-6) and close(l[0].imag, y, 1e-6) for l, (x, y) in zip(lay, want))
assert close(top, 4, 1e-6)
assert close(min(p.real for l in lay for p in l), -1, 1e-6) and close(max(p.real for l in lay for p in l), 15, 1e-6)
px = lambda x, y: (round(80 + 110 * (x + 1)), round(760 - 110 * y))
print("A after each roll:", [px(p[0].real, p[0].imag) for p in lay])
print("hexagon at start:", [px(p.real, p.imag) for p in lay[0]], "pivots:", [px(2 * k, 0) for k in range(1, 7)])

# --- variant: square, side 4, four rolls, P = bottom left corner ---
L4, t4, lay4, piv4, top4 = roll(4, 4)
assert all(close(t, 90, 1e-7) for t in t4) and piv4 == [1, 2, 3, 0]
for l, d in zip(L4, [4, 4 * R2, 4, 0]):
    assert close(l, d * PI / 2, 1e-6)
assert close(sum(L4), (4 + 2 * R2) * PI, 1e-6)
print("P after each roll:", [(round(l[0].real, 3), round(l[0].imag, 3)) for l in lay4], "top", round(top4, 3))

n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n.get("captions", {})) <= set(lines)
print("ok: path =", round(answer, 4), "= choice C; variant =", round((4 + 2 * R2) * PI, 4), "; lines:", len(lines))

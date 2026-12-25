"""Checks for 2026-12-25-bisector-equals-side (amc_practice_amc10_geometry_template:c1-341). Run from anywhere."""
import json
from math import acos, cos, degrees, dist, isclose, sin, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def tri(c, b, a):
    """A, B, C, D with AB = c, AC = b, BC = a; D found from the half angle, not from the ratio rule."""
    x = (c * c - b * b + a * a) / (2 * a)
    A, B, C = (x, sqrt(c * c - x * x)), (0, 0), (a, 0)
    u = [((B[i] - A[i]) / c + (C[i] - A[i]) / b) for i in (0, 1)]
    t = -A[1] / u[1]
    return A, B, C, (A[0] + t * u[0], 0)


def bisector(c, b, a):
    A, _, _, D = tri(c, b, a)
    return dist(A, D)


def solve(c, b, d):
    """The bisector shrinks as BC grows, so bisection finds the only BC."""
    lo, hi = b - c + 1e-9, b + c - 1e-9
    grid = [bisector(c, b, lo + (hi - lo) * i / 2000) for i in range(2001)]
    assert all(p > q for p, q in zip(grid, grid[1:]))
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if bisector(c, b, m) > d else (lo, m)
    return lo


def ang(P, Q, R):
    v, w = [(X[0] - Q[0], X[1] - Q[1]) for X in (P, R)]
    return degrees(acos((v[0] * w[0] + v[1] * w[1]) / dist(P, Q) / dist(R, Q)))


def check(c, b, a, bd, dc, k_half, k_dc, k):
    """Every step of both solutions for AB = AD = c, AC = b."""
    assert isclose(solve(c, b, c), a, abs_tol=1e-6)
    A, B, C, D = tri(c, b, a)
    M = (A[0], 0)
    assert isclose(dist(B, D), bd) and isclose(dist(D, C), dc) and bd * b == dc * c and bd + dc == a
    # solution 1
    assert isclose(dist(B, M), bd / 2) and isclose(dist(M, D), bd / 2)
    assert 2 * k_half * k == bd and k_dc * k == dc
    assert c * c - (k_half * k) ** 2 == b * b - ((k_half + k_dc) * k) ** 2
    r = c * sin((acos((b * b + c * c - a * a) / (2 * b * c))) / 2)  # distance from D to each side
    assert isclose(c * r / (b * r), bd / dc)
    # solution 2: E = B mirrored over AD lies on AC, c away from A
    E = tuple(A[i] + (C[i] - A[i]) * c / b for i in (0, 1))
    assert isclose(dist(D, E), bd) and isclose(dist(E, C), b - c)
    assert isclose(ang(A, B, D), ang(A, D, B)) and isclose(ang(A, E, D), ang(A, B, D))
    assert isclose(ang(A, D, C), ang(D, E, C)) and isclose(ang(A, D, C) + ang(A, D, B), 180)
    assert dc * dc == (b - c) * b and isclose(bd / c, dc / b)
    assert c * b - bd * dc == c * c
    return A, B, C, D, E


# --- the question ---
A, B, C, D, E = check(12, 16, 14, 6, 8, 3, 8, 1)
choices, correct = [12, 13, 14, 15, 16], 2
assert choices[correct] == 14
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-341" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == correct and [int(c.strip("\\()")) for c in q["choices"]] == choices
assert 256 - 144 == 121 - 9 == 112 and 12 * 16 == 192 and 6 * 8 == 48 and 192 - 48 == 144

# --- figure coordinates in brief.md ---
px = lambda P, x0, y0, s: (x0 + s * P[0], y0 - s * P[1])
for P, want in ((A, (290, 199)), (B, (140, 780)), (C, (840, 780)), (D, (440, 780)), (E, (702.5, 634.8))):
    assert dist(px(P, 140, 780, 50), want) < 0.2

# --- wrong choices ---
assert 6 + 6 == 12 and 8 + 8 == 16 and (12 + 16) / 2 == 14
assert [round(bisector(12, 16, a), 1) for a in choices] == [12.5, 12.3, 12.0, 11.7, 11.4]
half = lambda a: degrees(acos(bisector(12, 16, a) * 28 / (2 * 12 * 16)))
assert [round(half(a), 1) for a in (13, 14, 15)] == [26.5, 29.0, 31.4]

# --- variant ---
A, B, C, D, E = check(24, 27, 17, 8, 9, 4, 9, 1)
assert (24 + 27) / 2 != 17
for P, want in ((A, (240, 188.4)), (B, (140, 780)), (C, (565, 780)), (D, (340, 780)), (E, (528.9, 714.3))):
    assert dist(px(P, 140, 780, 25), want) < 0.2

# --- script and packaging limits ---
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l).replace("<short pause> ", "")) <= 105 for l in lines)
assert all(s.get("hold") == 5 for s in n["scenes"] if s.get("kind") == "pause")
m = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"] and "\n0:00 The question\n" in m["description"]
print("all checks pass;", len(lines), "lines")

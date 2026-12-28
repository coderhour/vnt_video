"""Verification for 2026-12-28-right-triangles-through-three-points.

Question amc_practice_amc10_mock_test_template:c1-219: right triangles with integer-coordinate corners on the circle
through (0,0), (10,0), (0,24). Choices 36, 48, 60, 120, 220; correct_index 2 (60).
Variant: circle through (0,0), (8,0), (0,14) -> 112.
Run: python3 verify.py
"""
import json
from itertools import combinations
from math import comb, isqrt
from pathlib import Path


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def circle(p, q):
    """Whole-number centre and radius^2 of the circle through (0,0), p, q (found by search, not by the video's method)."""
    found = [(x, y) for x in range(-60, 61) for y in range(-60, 61) if d2((x, y), (0, 0)) == d2((x, y), p) == d2((x, y), q)]
    assert len(found) == 1
    return found[0], d2(found[0], (0, 0))


def lattice(c, n):
    r = isqrt(n) + 1
    return [(x, y) for x in range(c[0] - r, c[0] + r + 1) for y in range(c[1] - r, c[1] + r + 1) if d2((x, y), c) == n]


def right_corner(t):
    """The right-angle corner of triangle t, or None."""
    hits = [p for p in t for q, r in [[v for v in t if v != p]]
            if (q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1]) == 0]
    assert len(hits) <= 1
    return hits[0] if hits else None


def right_triangles(pts):
    return [t for t in combinations(pts, 3) if right_corner(t)]


def opposite(p, c):
    return (2 * c[0] - p[0], 2 * c[1] - p[1])


def steps(n):
    return [(a, isqrt(n - a * a)) for a in range(1, isqrt(n) + 1) if n > a * a and isqrt(n - a * a) ** 2 == n - a * a]


def check(p, q):
    """Every fact the method uses, on one circle; returns (points, right triangles)."""
    c, n = circle(p, q)
    assert right_corner(((0, 0), p, q)) == (0, 0)
    assert (2 * c[0], 2 * c[1]) == (p[0] + q[0], p[1] + q[1])  # centre = middle of the long side
    pts = lattice(c, n)
    tris = right_triangles(pts)
    # long side is a diameter; and every diameter + third point is a right triangle
    for t in tris:
        a, b = [v for v in t if v != right_corner(t)]
        assert opposite(a, c) == b
    for a in pts:
        assert opposite(a, c) in pts
        for k in pts:
            if k not in (a, opposite(a, c)):
                assert right_corner((a, opposite(a, c), k)) == k
        assert sum(right_corner(t) == a for t in tris) == len(pts) // 2 - 1  # solution 2
    return c, n, pts, tris


# ---------- main question ----------
c, n, pts, tris = check((10, 0), (0, 24))
assert c == (5, 12) and n == 169 == 5 ** 2 + 12 ** 2 == 13 ** 2
assert steps(n) == [(5, 12), (12, 5)]
assert sum(x != 5 and y != 12 for x, y in pts) == 2 * 4 == 8
assert {p for p in pts if p[0] == 5 or p[1] == 12} == {(18, 12), (-8, 12), (5, 25), (5, -1)}
assert len(pts) == 8 + 4 == 12 and any(min(p) < 0 for p in pts)
assert len(tris) == 6 * 10 == 12 * 5 == 60
choices = [36, 48, 60, 120, 220]
assert choices.index(len(tris)) == 2

# ---------- wrong choices ----------
assert 12 * 10 == 120                                              # D: each diameter from both ends
assert comb(12, 3) == len(list(combinations(pts, 3))) == 220       # E: any three points
assert 220 - 60 > 220 / 2                                          # "most have no right angle"
iso = [t for t in tris if len({d2(a, b) for a, b in combinations(t, 2)}) == 2]
assert len(iso) == 6 * 2 and len(tris) - len(iso) == 6 * 8 == 48   # B: two-equal-side ones skipped
for a in pts:
    assert sum(a in t and opposite(a, c) in t for t in iso) == 2
assert 6 * 6 == 36                                                 # A

# ---------- variant ----------
vc, vn, vpts, vtris = check((8, 0), (0, 14))
assert vc == (4, 7) and vn == 65 == 4 ** 2 + 7 ** 2
assert steps(vn) == [(1, 8), (4, 7), (7, 4), (8, 1)] and isqrt(65) ** 2 != 65
assert len(vpts) == 4 * 4 == 16 and all(x != 4 and y != 7 for x, y in vpts)
assert len(vtris) == 8 * 14 == 112

# ---------- brief.md figure points ----------
A, B, C, D = (17, 17), (-7, 7), (5, 25), (5, -1)
assert {A, B, C, D} <= set(pts) and opposite(A, c) == B and opposite(C, c) == D and right_corner((A, B, C)) == C
assert (A[0] - B[0]) * (C[0] - D[0]) + (A[1] - B[1]) * (C[1] - D[1]) != 0  # diagonals not perpendicular
assert d2(A, C) == 208 and d2(B, C) == 468                                 # and the rectangle is not a square
assert {t for t in iso if A in t and B in t} == {tuple(sorted((A, B, k))) for k in ((0, 24), (10, 0))}
assert opposite((-7, 17), c) == (17, 7) and (-7, 17) in pts
main = lambda p: (450 + 22 * p[0], 714 - 22 * p[1])
var = lambda p: (416 + 36 * p[0], 702 - 36 * p[1])
assert [main(p) for p in (c, (0, 0), (10, 0), (0, 24), A, B, C, D, (-7, 17), (17, 7))] == [
    (560, 450), (450, 714), (670, 714), (450, 186), (824, 340), (296, 560), (560, 164), (560, 736), (296, 340), (824, 560)]
assert [var(p) for p in (vc, (0, 0), (8, 0), (0, 14))] == [(560, 450), (416, 702), (704, 702), (416, 198)]
assert {(5, 15), (8, 14), (11, 11), (12, 8)} == {p for p in vpts if p[0] > 4 and p[1] > 7}

# ---------- script limits ----------
s = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
assert sum(len(x['lines']) for x in s['scenes']) <= 58

print('all checks pass: answer 60 (choice C), variant 112')

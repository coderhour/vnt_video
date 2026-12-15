"""Verification for 2026-12-15-right-triangles-on-65-circle.

Question amc_practice_amc10_geometry_template:c2-027:
  C: x^2 + y^2 = 4225. How many right triangles have all three vertices on C at lattice points?
  Choices 306, 612, 648, 1224, 4900; correct_index 1 (612).
Variant: x^2 + y^2 = 625 -> 180.
Run: python3 verify.py  (asserts everything the narration says)
"""
from itertools import combinations
from math import isqrt


def lattice_points(n):
    r = isqrt(n)
    return [(x, y) for x in range(-r, r + 1) for y in range(-r, r + 1) if x * x + y * y == n]


def is_right(a, b, c):
    def d2(p, q):
        return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
    s = sorted([d2(a, b), d2(b, c), d2(a, c)])
    # nondegenerate (all three sides > 0, not collinear) and Pythagoras on the longest side
    cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    return cross != 0 and s[0] + s[1] == s[2]


def brute_right_triangles(n):
    pts = lattice_points(n)
    return sum(1 for a, b, c in combinations(pts, 3) if is_right(a, b, c))


def r2_rule(factors):
    """4 * prod(e+1); valid when every prime is 1 mod 4 (the case in the video)."""
    out = 4
    for p, e in factors.items():
        assert p % 4 == 1
        out *= e + 1
    return out


# ---------- main question ----------
N = 4225
assert N == 65 ** 2 == 5 ** 2 * 13 ** 2
pts = lattice_points(N)
assert len(pts) == 36

# solution 1 "make a list": a = 1..64 such that 4225 - a^2 is a perfect square
hits = [a for a in range(1, 65) if isqrt(N - a * a) ** 2 == N - a * a]
assert hits == [16, 25, 33, 39, 52, 56, 60, 63], hits
pairs = [(a, isqrt(N - a * a)) for a in hits]
assert pairs == [(16, 63), (25, 60), (33, 56), (39, 52), (52, 39), (56, 33), (60, 25), (63, 16)]
assert 16 ** 2 + 63 ** 2 == 256 + 3969 == 4225
assert (39, 52) == (3 * 13, 4 * 13) and (25, 60) == (5 * 5, 12 * 5)
assert 8 * 4 + 4 == 36  # eight top-right points x 4 corners + 4 axis points

# prime shortcut (solution 2)
assert r2_rule({5: 2, 13: 2}) == 4 * 3 * 3 == 36

# Thales: every right triangle's hypotenuse is a diameter (check on all right triangles found)
diam = 0
for a, b, c in combinations(pts, 3):
    if is_right(a, b, c):
        # some side is a diameter: its endpoints are opposite points
        assert any(p[0] == -q[0] and p[1] == -q[1] for p, q in ((a, b), (b, c), (a, c)))
# converse: every diameter + any other point is a right triangle
for p in pts:
    q = (-p[0], -p[1])
    for c in pts:
        if c not in (p, q):
            assert is_right(p, q, c)

# counting
diameters = len(pts) // 2
assert diameters == 18
assert len(pts) - 2 == 34
ans = diameters * (len(pts) - 2)
assert ans == 18 * 34 == 612
assert len(pts) * (diameters - 1) == 36 * 17 == 612  # solution 2: by the right-angle corner
assert brute_right_triangles(N) == 612  # brute force over all C(36,3) triples

choices = [306, 612, 648, 1224, 4900]
assert choices.index(612) == 1  # bank correct_index

# traps
assert 36 * 34 == 1224          # D: a diameter started from each of its two ends
assert 18 * 36 == 648           # C: third corner allowed to be an endpoint
assert 18 * 17 == 306           # A: third corners from only one half of the circle
assert 4 * 5 * 5 == 100 and 50 * 98 == 4900  # E: 5 per prime instead of 3 -> 100 points
# each diameter splits the other 34 points 17 / 17 (needed for "only one half" trap)
for p in pts:
    if p > (-p[0], -p[1]):
        continue
    side = [c for c in pts if c not in (p, (-p[0], -p[1]))]
    left = sum(1 for c in side if p[0] * c[1] - p[1] * c[0] > 0)
    assert left == 17 and len(side) - left == 17

# ---------- variant ----------
V = 625
assert V == 25 ** 2 == 5 ** 4
vpts = lattice_points(V)
assert len(vpts) == 20 == r2_rule({5: 4}) == 4 * 5
vhits = [(a, isqrt(V - a * a)) for a in range(1, 25) if isqrt(V - a * a) ** 2 == V - a * a]
assert vhits == [(7, 24), (15, 20), (20, 15), (24, 7)]
assert len(vhits) * 4 + 4 == 20
assert 10 * 18 == 180 == 20 * 9
assert brute_right_triangles(V) == 180

print("all checks pass: answer 612 (choice B), variant 180")

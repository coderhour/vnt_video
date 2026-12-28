"""Verify amc_practice_amc10_mixed_template:c1-721 (circle C between circles A and B) and every number the narration says."""
import json
from fractions import Fraction as F
from math import dist, isclose, isqrt, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [F(12, 7), F(144, 49), F(49, 12), F(144, 25), F(25, 4)]
CORRECT_INDEX = 1


def between(ca, ra, cb, rb):
    """Circle on the x-axis between the touch points of (ca, ra) and (cb, rb), found with real distances only.
    For each x, bisect the radius touching A; then bisect x until it touches B too. Returns (x, r)."""
    def r_at(x, c, R):  # radius of the circle resting at (x, 0) and touching circle (c, R) from outside
        lo, hi = 0.0, 1e6
        for _ in range(200):
            m = (lo + hi) / 2
            lo, hi = (m, hi) if dist((x, m), c) > R + m else (lo, m)
        return lo
    lo, hi = ca[0] + 1e-9, cb[0] - 1e-9
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if r_at(m, ca, ra) < r_at(m, cb, rb) else (lo, m)
    r = r_at(lo, ca, ra)
    assert isclose(dist((lo, r), ca), ra + r, rel_tol=1e-9) and isclose(dist((lo, r), cb), rb + r, rel_tol=1e-9)
    return lo, r


# the question
x, r = between((0, 9), 9, (24, 16), 16)
assert [i for i, c in enumerate(CHOICES) if isclose(c, r, rel_tol=1e-7)] == [CORRECT_INDEX], r
print("answer", CHOICES[CORRECT_INDEX], "at x =", x)

# sol1
assert 9**2 == 81 and 16**2 == 256
for t in (F(1, 2), F(144, 49), F(5)):
    assert (9 + t)**2 - (9 - t)**2 == 18 * t + 18 * t == 36 * t == 4 * 9 * t
    assert (16 + t)**2 - (16 - t)**2 == 32 * t + 32 * t == 64 * t == 4 * 16 * t
assert 6**2 == 36 and 8**2 == 64 and 6 + 8 == 14
root = F(24, 14)
assert root == F(12, 7) and root**2 == F(144, 49) and F(28, 10) < root**2 < 3
assert isclose(x, 6 * root, rel_tol=1e-7) and 6 * root + 8 * root == 24

# sol2
assert 16 - 9 == 7 and 24**2 == 576 and 7**2 == 49 and 576 + 49 == 625 == 25**2 and 9 + 16 == 25
assert 2 * 3 * 4 == 24 and 2 * 3 == 6 and 2 * 4 == 8
assert F(6, 24) == F(1, 4) and F(8, 24) == F(1, 3) and F(1, 4) + F(1, 3) == F(7, 12) == 1 / root

# traps
assert CHOICES[0] == root
assert CHOICES[2] == F(7**2, 12)
assert F(1, 9) + F(1, 16) == F(25, 144) and CHOICES[3] == 1 / F(25, 144)
assert CHOICES[4] == F(9 + 16, 4) == F(5, 2)**2 and 14 * F(5, 2) == 35 > 24

# variant: x^2+(y-1)^2=1, (x-6)^2+(y-9)^2=81
xv, rv = between((0, 1), 1, (6, 9), 9)
assert isclose(rv, 9 / 16, rel_tol=1e-7) and F(6, 8) == F(3, 4) and F(3, 4)**2 == F(9, 16)
assert 2 * F(3, 4) + 6 * F(3, 4) == 6 and isclose(xv, 1.5, rel_tol=1e-7)
assert dist((0, 1), (6, 9)) == 1 + 9  # circles A and B touch here too
print("variant 9/16")


# figures (px, x-axis at y = 800)
def layout(a, b, x0, name):
    s = a * b / (sqrt(a) + sqrt(b))**2
    d = 2 * sqrt(a * b)
    xs = x0 + 2 * sqrt(a * s)
    A, B, C = (x0, 800 - a), (x0 + d, 800 - b), (xs, 800 - s)
    assert isclose(dist(A, B), a + b) and isclose(dist(A, C), a + s) and isclose(dist(B, C), b + s)
    print(f"{name}: A {A} r {a}; B ({B[0]:.1f}, {B[1]}) r {b}; C ({C[0]:.1f}, {C[1]:.1f}) r {s:.1f}")
    return s, d


nearest = lambda v: min(range(5), key=lambda i: abs(CHOICES[i] - v))
s, _ = layout(174, 178, 560, "off-scale")
assert nearest(s * 9 / 174) == 0 and nearest(s * 16 / 178) == 2  # neither radius works as a ruler
s, d = layout(9 * 16, 16 * 16, 560, "true scale, 16 px per unit")
assert isclose(s / 16, 144 / 49) and isclose(d, 24 * 16)
s, _ = layout(120, 170, 600, "variant off-scale")
assert abs(s / 120 - 9 / 16) > 0.2 and abs(s * 9 / 170 - 9 / 16) > 0.2

# script shape and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
caps = [n["captions"].get(l, l) for l in lines]
assert max(map(len, caps)) <= 100, max(caps, key=len)
print(len(lines), "lines; longest caption", max(map(len, caps)))
print("all checks pass")

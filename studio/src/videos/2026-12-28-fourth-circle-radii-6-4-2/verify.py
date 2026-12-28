"""Verify amc_practice_amc10_geometry_template:c1-529 (fourth circle touching circles of radii 6, 4, 2).

Big center (0,0) r 6; radius 4 at (-2,0); radius 2 at (4,0). Bank: 12/7 (index 2).
"""
from fractions import Fraction as F
from pathlib import Path
import json, math

CHOICES = [F(4, 3), F(3, 2), F(12, 7), F(2), F(12, 5)]
CORRECT_INDEX = 2


def solve_numeric(a, b):
    """No shortcut algebra: for each r place the center by its distances to the two small centers,
    then look for every r where the distance to the big center is R - r."""
    R, c1, c2 = a + b, -b, a          # radius a sits on the left

    def place(r):
        d, p, q = c2 - c1, a + r, b + r
        u = (p * p - q * q + d * d) / (2 * d)
        return c1 + u, math.sqrt(max(p * p - u * u, 0))

    f = lambda r: math.hypot(*place(r)) - (R - r)
    n, roots = 20000, []
    for i in range(1, n):
        lo, hi = R * i / n, R * (i + 1) / n
        if f(lo) < 0 <= f(hi):
            for _ in range(80):
                m = (lo + hi) / 2
                lo, hi = (m, hi) if f(m) < 0 else (lo, m)
            roots.append(hi)
        assert not (f(lo) > 0 > f(hi))
    assert len(roots) == 1, roots     # one radius only (mirror circle below has the same one)
    return (*place(roots[0]), roots[0])


# --- the picture: small circles touch each other and the big one; widths fill the diameter ---
assert abs(4 - -2) == 4 + 2 and abs(-2) == 6 - 4 and abs(4) == 6 - 2
assert 2 * 4 + 2 * 2 == 12 == 2 * 6
assert -6 + 8 == 2 == 6 - 4           # small circles meet at 2
x, y, r = solve_numeric(4, 2)
assert max(abs(x - 18 / 7), abs(y - 24 / 7), abs(r - 12 / 7)) < 1e-9
assert CHOICES.index(F(12, 7)) == CORRECT_INDEX

# --- Solution 1 ---
r, X, Y = F(12, 7), F(18, 7), F(24, 7)
assert (X - 4) ** 2 + Y ** 2 == (2 + r) ** 2
assert (X + 2) ** 2 + Y ** 2 == (4 + r) ** 2
assert X ** 2 + Y ** 2 == (6 - r) ** 2
for t in range(-20, 21):              # the subtracted sides, as identities
    assert (t - 4) ** 2 - t ** 2 == 16 - 8 * t
    assert (2 + t) ** 2 - (6 - t) ** 2 == 16 * t - 32
    assert (t + 2) ** 2 - t ** 2 == 4 * t + 4
    assert (4 + t) ** 2 - (6 - t) ** 2 == 20 * t - 20
    assert F(48 - 16 * t, 8) == 6 - 2 * t and F(20 * t - 24, 4) == 5 * t - 6
assert 16 - 8 * X == 16 * r - 32 and 4 * X + 4 == 20 * r - 20
assert X == 6 - 2 * r == 5 * r - 6 and 7 * r == 12
assert (6 - r) ** 2 - X ** 2 == F(900 - 324, 49) == F(576, 49) == Y ** 2


# --- Solution 2: Descartes, big bend negative ---
def bends(k1, k2, k3):
    return k1 + k2 + k3, k1 * k2 + k2 * k3 + k3 * k1


assert F(6, 12) + F(3, 12) - F(2, 12) == F(7, 12)
assert F(1, 2) * F(1, 4) == F(1, 8) and F(1, 4) * F(1, 6) == F(1, 24) and F(1, 2) * F(1, 6) == F(1, 12)
assert bends(F(1, 2), F(1, 4), F(-1, 6)) == (F(7, 12), 0)
assert 1 / F(7, 12) == r

# --- wrong choices ---
table = [(5 * c - 6, 6 - 2 * c) for c in CHOICES]
assert table == [(F(2, 3), F(10, 3)), (F(3, 2), F(3)), (F(18, 7), F(18, 7)), (F(4), F(2)), (F(6), F(6, 5))]
assert [a == b for a, b in table] == [False, False, True, False, False]
# A: 2*4/(2+4); a real circle: touches x = 2, the radius-2 circle and the big one, not the radius-4 one
p = F(2 * 4, 2 + 4)
assert p == CHOICES[0]
tx, ty2 = 2 + p, F(96, 9)
assert (tx - 4) ** 2 + ty2 == (2 + p) ** 2 and tx ** 2 + ty2 == (6 - p) ** 2
assert (tx + 2) ** 2 + ty2 > (4 + p) ** 2
assert F(4 + 2, 2) / 2 == CHOICES[1]  # B: half the average
assert CHOICES[3] == 2 and r < 2      # D: smaller given radius
assert 5 * CHOICES[4] - 6 == 6        # E: the -2r is lost

# --- variant: radii 3 and 3 in 6 -> 2 ---
x, y, rv = solve_numeric(3, 3)
assert max(abs(x), abs(y - 4), abs(rv - 2)) < 1e-9
assert bends(F(1, 3), F(1, 3), F(-1, 6)) == (F(1, 2), 0)
assert F(1, 9) - F(1, 18) - F(1, 18) == 0 and F(4, 6) - F(1, 6) == F(1, 2)
assert 3 ** 2 + (6 - 2) ** 2 == (3 + 2) ** 2

# --- figure pixels in brief.md: screen = (440 + 56u, 480 - 56v) ---
px = lambda u, v: (round(440 + 56 * float(u), 1), round(480 - 56 * float(v), 1))
assert px(X, Y) == (584, 288) and 56 * r == 96
assert px(-2, 0) == (328, 480) and px(4, 0) == (664, 480) and px(2, 0) == (552, 480)
for (c, R, inside), want in {(-2, 4, 0): (507.2, 345.6), (4, 2, 0): (620.9, 376.6), (0, 6, 1): (641.6, 211.2)}.items():
    d = R - r if inside else R + r
    t = (c + (X - c) * R / d, Y * R / d)
    assert t[1] > 0 and px(*t) == want, (t, px(*t))
assert px(tx, math.sqrt(ty2)) == (626.7, 297.1) and round(56 * 4 / 3, 1) == 74.7
assert px(2, math.sqrt(32)) == (552, 163.2)
assert px(0, 4) == (440, 256) and px(-3, 0) == (272, 480) and px(3, 0) == (608, 480)

# --- script limits ---
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 58, len(lines)
assert not [l for l in lines if len(l) > 95], [(len(l), l) for l in lines if len(l) > 95]
print(len(lines), "lines; longest", max(map(len, lines)))
print("ALL CHECKS PASSED: 12/7, variant 2")

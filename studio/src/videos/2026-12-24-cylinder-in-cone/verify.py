"""Checks for 2026-12-24-cylinder-in-cone (amc_practice_amc10_geometry_template:c2-010).

Cone R=9, H=12; largest coaxial inscribed cylinder = 144 pi (choice D, index 3).
All volumes below are in units of pi.
"""
import json
import math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def height(R, H, r):
    """Where the vertical line x=r meets the slant from (R,0) to (0,H)."""
    return F(H) - F(H, R) * r


def vol(R, H, r):
    return r * r * height(R, H, r)


def brute(R, H, n=9000):
    """Best radius on a fine exact grid (n divisible by 3, so 2R/3 is on it)."""
    return max((vol(R, H, F(R * i, n)), F(R * i, n)) for i in range(1, n))


def proof(R, H):
    """Exact, all radii: bound - r^2(R-r) = (r-2R/3)^2 (r+R/3) >= 0 for r > 0.
    Two cubics agreeing at 4+ points are identical."""
    a = F(2 * R, 3)
    top = a * a * (R - a)
    for r in range(-3, 8):
        assert top - F(r) ** 2 * (R - r) == (r - a) ** 2 * (r + F(R, 3))
    return F(H, R) * top


choices = [F(72), F(108), F(243, 2), F(144), F(162)]

# main question
assert brute(9, 12) == (144, 6) and proof(9, 12) == 144
assert [i for i, c in enumerate(choices) if c == 144] == [3]
assert height(9, 12, F(6)) == 4 and F(12, 9) == F(4, 3)

# solution 1: formula, table, hook comparison
for i in range(1, 90):
    r = F(i, 10)
    assert height(9, 12, r) == F(4, 3) * (9 - r)
    assert vol(9, 12, r) == F(4, 3) * r**2 * (9 - r)
    # solution 2: the three parts
    parts = [r / 2, r / 2, 9 - r]
    assert min(parts) > 0 and sum(parts) == 9 and r + r + 9 - r == 9 + r
    p = parts[0] * parts[1] * parts[2]
    assert p <= 27 and 4 * p == r**2 * (9 - r)
table = {r: r * r * (9 - r) for r in range(1, 9)}
assert table == {1: 8, 2: 28, 3: 54, 4: 80, 5: 100, 6: 108, 7: 98, 8: 64}
assert vol(9, 12, F(8)) == F(256, 3) > vol(9, 12, F(3)) == 72  # short wide beats tall thin
assert F(4, 3) * 108 == 144 and 2 * 4 == 8 and 3 * 3 == 9

# traps
cone = F(1, 3) * 81 * 12
assert cone == 324
assert height(9, 12, F(3)) == F(2, 3) * 12 and vol(9, 12, F(3)) == choices[0]
assert cone / 3 == choices[1]
assert height(9, 12, F(9, 2)) == 6 and vol(9, 12, F(9, 2)) == choices[2]
assert cone / 2 == choices[4] > 144

# variant: R=6, H=9 -> 48 pi at r=4, h=3
assert brute(6, 9) == (48, 4) and proof(6, 9) == 48 and height(6, 9, F(4)) == 3
assert F(4, 6) == F(6, 9) == F(2, 3) and F(3, 9) == F(4, 12) == F(1, 3)

# figure: circle tops touch the slant in the drawn coordinates
for r in (3, 6, 8, F(9, 2)):
    assert math.isclose(float(r) / 9 + float(height(9, 12, F(r))) / 12, 1)

# contract limits
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
print("all checks pass;", len(lines), "lines; longest", max(map(len, lines)))

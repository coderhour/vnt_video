"""Verify amc_practice_amc10_geometry_template:c5-089 (small ball on the table between three unit balls).

Numeric 3D solve (no algebra), then the narrated steps in exact fractions, the traps, the variant and the script limits."""
from fractions import Fraction as F
from pathlib import Path
import json
import math
import re

HERE = Path(__file__).resolve().parent
CHOICES = [(2 * math.sqrt(3) - 3) / 3, 1 / 4, 1 / 3, 1 / 2, 2 / 3]
CORRECT_INDEX = 2


def bisect(f, lo, hi):
    assert f(lo) * f(hi) < 0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(lo) * f(mid) > 0 else (lo, mid)
    return (lo + hi) / 2


def table_ball(center, spot=(0, 0)):
    """Radius r of the ball resting on the table above `spot` that touches the unit ball at `center`."""
    return bisect(lambda r: math.dist((*spot, r), center) - (1 + r), 1e-9, 1)


def ring(n):
    """n unit balls on the table, neighbours touching, centers on a regular n-gon around the origin."""
    d = 1 / math.sin(math.pi / n)
    return [(d * math.cos(2 * math.pi * k / n), d * math.sin(2 * math.pi * k / n), 1) for k in range(n)]


# --- main question ---
big = ring(3)
assert all(abs(math.dist(big[i], big[j]) - 2) < 1e-9 for i in range(3) for j in range(i))
r = table_ball(big[0])
assert all(abs(math.dist((0, 0, r), c) - (1 + r)) < 1e-9 for c in big)
assert [abs(c - r) < 1e-9 for c in CHOICES].index(True) == CORRECT_INDEX
# the flat distance grows with r, so equal tangency means equal flat distance: only the middle works (grid check)
flat = [[math.dist((x / 20, y / 20), c[:2]) for c in big] for x in range(-40, 41) for y in range(-40, 41)]
assert [f for f in flat if max(f) - min(f) < 1e-9] == [flat[40 * 81 + 40]]

# --- solution 1, as narrated ---
R3 = F(1, 3)
assert 2**2 - 1**2 == 3 and F(2, 3)**2 == F(4, 9) and F(4, 9) * 3 == F(4, 3)
assert abs(math.hypot(*big[0][:2])**2 - 4 / 3) < 1e-9
assert (1 + R3)**2 == (1 - R3)**2 + F(4, 3)
assert 2 * R3 == F(4, 3) - 2 * R3 and 4 * R3 == F(4, 3)
assert 1 + R3 == F(4, 3) and F(4, 3)**2 == F(16, 9)
assert F(4, 3) == F(12, 9) and (1 - R3)**2 == F(4, 9) and F(12, 9) + F(4, 9) == F(16, 9)

# --- solution 2: (R + r)^2 - (R - r)^2 = 4Rr ---
assert all((a + b)**2 - (a - b)**2 == 4 * a * b for a in range(1, 30) for b in range(1, 30))
assert 4 * 1 * 1 == 2**2 and 4 * 1 * R3 == F(4, 3)

# --- traps ---
coin = bisect(lambda q: math.hypot(*big[0][:2]) - (1 + q), 1e-9, 1)     # A: flat coins
assert abs(coin - CHOICES[0]) < 1e-9
touch_height = 1 - (1 - r) * 1 / (1 + r)                               # one big radius along the slanted side
assert abs(touch_height - 1 / 2) < 1e-9 and touch_height < 1           # below the big ball's middle
assert abs(table_ball((1, 0, 1)) - 1 / 4) < 1e-9                       # B: flat gap 1
assert abs(math.dist((1, 0, 1), (-1, 0, 1)) - 2) < 1e-9                # ...halfway between two touching big balls
four = ring(4)
assert abs(math.hypot(*four[0][:2]) - math.sqrt(2)) < 1e-9             # D: flat gap root two
assert all(abs(table_ball(c) - 1 / 2) < 1e-9 for c in four)
assert abs(2 * r - CHOICES[4]) < 1e-9                                  # E: the diameter

# --- variant: radii 9 and 4 on a table, touching; distance between the table points ---
gap = bisect(lambda x: math.dist((0, 9), (x, 4)) - 13, 1e-9, 100)
assert abs(gap - 12) < 1e-9
assert 9 + 4 == 13 and 9 - 4 == 5 and 13**2 == 169 and 5**2 == 25
assert 169 - 25 == 144 == 4 * 9 * 4 == 12 * 12

# --- figures before the pauses are off scale: no ruler lands nearest the answer ---
src = (HERE / "Composition.tsx").read_text()
BIG, SMALL = (int(re.search(rf"const {k} = (\d+)", src)[1]) for k in ("BIG", "SMALL"))
assert min(range(5), key=lambda i: abs(CHOICES[i] - SMALL / BIG)) != CORRECT_INDEX
vr, vR = map(int, re.search(r"const V_OFF.*r: (\d+), R: (\d+) }", src).groups())
assert all(abs(2 * math.sqrt(vr * vR) / px * true - 12) > 1.5 for px, true in ((vr, 4), (vR, 9)))

# --- script limits ---
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(t, t)) <= 95 for t in lines), [t for t in lines if len(n["captions"].get(t, t)) > 95]
print("r =", r, " variant =", gap, " lines =", len(lines), " all checks passed")

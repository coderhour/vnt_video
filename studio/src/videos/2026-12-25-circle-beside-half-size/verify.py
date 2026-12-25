"""Checks every number in narration.json. Coordinates: O = (0,0), x-axis = the flat line."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def numeric_radii(R, a):
    """Blind solve: slide a circle touching the axis and the big circle from inside, find where it also touches circle a."""
    m = R - a
    out = []
    for side in (-1, 1):
        def gap(r):
            x = side * math.sqrt(max(0, R * R - 2 * R * r))
            return math.hypot(x - m, r) - (a + r)
        n = 20000
        rs = [R / 2 * k / n for k in range(1, n + 1)]
        for lo, hi in zip(rs, rs[1:]):
            if gap(lo) * gap(hi) < 0:
                for _ in range(80):
                    mid = (lo + hi) / 2
                    lo, hi = (mid, hi) if gap(lo) * gap(mid) > 0 else (lo, mid)
                out.append((lo, side * math.sqrt(R * R - 2 * R * lo)))
        if side == -1 and abs(gap(R / 2)) < 1e-12:
            out.append((R / 2, 0.0))
    return out


# main question
sol = numeric_radii(6, 3)
assert len(sol) == 1, sol
r, d = F(8, 3), F(2)
assert abs(sol[0][0] - r) < 1e-9 and abs(sol[0][1] + d) < 1e-6

choices = [F(2), F(9, 4), F(12, 5), F(8, 3), F(3)]
assert choices.index(r) == 3
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if BANK.exists():
    data = json.loads(BANK.read_text())
    qs = data if isinstance(data, list) else data["questions"]
    q = next(q for q in qs if q["id"] == "c1-997")
    assert q["correct_index"] == 3 and "8}{3" in q["choices"][3]

# solution 1
assert d**2 + r**2 == (6 - r) ** 2 and (d + 3) ** 2 + r**2 == (3 + r) ** 2
assert 12 * r == 36 - d**2 == 32
assert d**2 + 6 * d == 6 * r and 2 * d**2 + 12 * d == 36 - d**2
assert d**2 + 4 * d == 12 and d * (d + 4) == 2 * 6
assert [k for k in range(-20, 21) if k * k + 4 * k == 12] == [-6, 2]  # -6 would give r = 0

# solution 2
sides = [F(3), 6 - r, 3 + r]
assert sum(sides) == 12
assert [6 - s for s in sides] == [3, r, 3 - r]
assert 6 * 3 * r * (3 - r) == (F(3) * r / 2) ** 2 == F(9) * r**2 / 4 == 16
assert 8 * (3 - r) == r and 24 == 9 * r

# traps: circle kept on the axis and inside the big circle, so d^2 = 36 - 12r
for c in choices:
    dd = math.sqrt(36 - 12 * c)
    gap = math.hypot(dd + 3, c) - (3 + c)
    print(f"r={c}: d={dd:.3f}, MP={math.hypot(dd + 3, c):.3f}, needs {float(3 + c):.3f}, gap={gap:+.3f}")
    assert (gap > 1e-9) == (c < r) and (gap < -1e-9) == (c > r)
assert 3**2 + 3**2 == 18 and (3 + 3) ** 2 == 36  # E
assert d == choices[0]  # A is d
b = (36 - F(3) ** 2) / 12  # B: guess d = 3
assert b == F(9, 4) and 3**2 + 6 * 3 == 27 and 6 * b == F(27, 2)
assert 8 * (3 - F(12, 5)) == F(24, 5) == 2 * F(12, 5)  # C

# touch points used by the figure
P, M = (-2, 8 / 3), (3, 0)
for (x, y), (cx, cy), rad in [((-3.6, 4.8), (0, 0), 6), ((6 / 17, 24 / 17), M, 3)]:
    assert math.isclose(math.hypot(x - cx, y - cy), rad) and math.isclose(math.hypot(x - P[0], y - P[1]), 8 / 3)

# variant: smaller circle has radius 2, center (4, 0)
v = numeric_radii(6, 2)
assert len(v) == 1 and abs(v[0][0] - 3) < 1e-9 and v[0][1] == 0, v
r = F(3)
sides = [F(4), 6 - r, 2 + r]
assert sum(sides) == 12 and [6 - s for s in sides] == [2, r, 4 - r]
assert 6 * 2 * r * (4 - r) == (4 * r / 2) ** 2 == 4 * r**2 == 36
assert 3 * (4 - r) == r and 12 == 4 * r
assert 3**2 + 4**2 == (2 + r) ** 2
assert math.isclose(math.hypot(2.4 - 4, 1.2), 2) and math.isclose(math.hypot(2.4, 1.2 - 3), 3)

# script shape
f = HERE / "narration.json"
if f.exists():
    lines = [l for s in json.loads(f.read_text())["scenes"] for l in s["lines"]]
    assert len(lines) <= 60
    print(len(lines), "lines; longest:", max(len(l) for l in lines))
    print([l for l in lines if len(l) > 100])
print("all checks passed: D = 8/3, variant = 3")

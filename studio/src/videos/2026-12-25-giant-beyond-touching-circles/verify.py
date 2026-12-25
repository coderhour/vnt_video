"""Checks every number in the narration/brief. Run: python3 verify.py (from anywhere)."""
import json
from fractions import Fraction as F
from math import hypot, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def tangent_radii(a, b):
    """All circles on the line touching both given circles from outside, by geometry alone (no 2*sqrt(rs) formula).
    Circle a touches the line at 0, b at d. A circle touching the line at t and touching a has radius t^2/(4a)
    (from t^2 + (r-a)^2 = (r+a)^2); scan t for tangency with b too and bisect the sign changes."""
    d = sqrt((a + b) ** 2 - (a - b) ** 2)
    def miss(t):
        r = t * t / (4 * a)
        return hypot(t - d, r - b) - (r + b)
    out, step = [], 0.0137 * d / 12
    t = -100 * d
    while t < 100 * d:
        u = t + step
        if miss(t) * miss(u) < 0:
            lo, hi = t, u
            for _ in range(100):
                m = (lo + hi) / 2
                lo, hi = (lo, m) if miss(lo) * miss(m) <= 0 else (m, hi)
            out.append((lo * lo / (4 * a), lo))
        t = u
    return d, sorted(out)


d, sols = tangent_radii(9, 4)          # layout: 9 at x=0, 4 at x=12
assert isclose(d, 12)
assert len(sols) == 2                  # "exactly two circles" from outside
assert isclose(sols[0][0], 36 / 25, rel_tol=1e-6) and isclose(sols[0][1], 7.2, rel_tol=1e-6)
assert isclose(sols[1][0], 36, rel_tol=1e-6) and isclose(sols[1][1], 36, rel_tol=1e-6)
# Touching one of them from INSIDE forces the same touch point on the line (t=0 or t=12); the other tangency
# then gives 144 = 4*4*r or 144 = 4*9*r, i.e. r = 9 or 4: the given circles themselves. So the intro is exact.
assert F(144, 16) == 9 and F(144, 36) == 4

# Bank answer
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json").read_text())
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c3-015": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (q := find(v)): return q
q = find(bank)
assert q["choices"][q["correct_index"]] == r"\(36\)"

# Solution 1, check triangles, touch points used in the brief
assert 13**2 - 5**2 == 169 - 25 == 144
assert (36 + 4, 36 - 4, 4 * 6) == (40, 32, 24) and 24**2 + 32**2 == 40**2 and (24, 32, 40) == (3 * 8, 4 * 8, 5 * 8)
assert 36**2 + 27**2 == 45**2 and 6 * 6 == 12 + 4 * 6
for r in range(1, 60):
    assert (r + 4)**2 - (r - 4)**2 == 16 * r and (r + 9)**2 - (r - 9)**2 == 36 * r
    for b in range(1, 30): assert (r + b)**2 - (r - b)**2 == 4 * r * b
G, N, S = (36, 36), (0, 9), (12, 4)
for (p, rp, c, rc) in [((7.2, 14.4), 9, N, 36), ((14.4, 7.2), 4, S, 36)]:
    assert isclose(hypot(p[0] - c[0], p[1] - c[1]), rp) and isclose(hypot(p[0] - G[0], p[1] - G[1]), rc)
K = (F(108, 13), F(72, 13))            # where 9 and 4 touch
assert (K[0])**2 + (K[1] - 9)**2 == 81 and (K[0] - 12)**2 + (K[1] - 4)**2 == 16
# Solution 2: divided by 2*2*3*root r (root r = 6)
assert F(6 * 6, 12 * 6) == F(1, 2) and F(12, 12 * 6) == F(1, 6) and F(4 * 6, 12 * 6) == F(1, 3)
assert F(1, 2) - F(1, 3) == F(1, 6)
# Traps
assert F(12, 10)**2 == F(36, 25)
assert 1 / (F(1, 4) - F(1, 9)) == F(36, 5)
assert F(4 * 9, 2) == 18 and 4 * 18 < 81          # 2*root 18 < 9
assert max(F(36, 25), 6, F(36, 5)) < 9
# Variant
d2, v = tangent_radii(100, 36)
assert isclose(d2, 120) and len(v) == 2 and isclose(v[1][0], 225, rel_tol=1e-6) and v[0][0] < 36
assert 20 * 15 - 12 * 15 == 120 == 2 * 6 * 10 and 15**2 == 225 and 36 * 100 == 3600
assert isclose(v[1][1], 300, rel_tol=1e-6)
# Sketch insets in the brief (radius 4 with 14, radius 9 with 20)
assert isclose(2 * sqrt(4 * 14), 14.967, abs_tol=1e-3) and isclose(2 * sqrt(9 * 20), 26.833, abs_tol=1e-3)

# Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and "0:00 The question" in m["description"]
print("all checks pass,", len(lines), "lines")

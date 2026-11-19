"""Verify 2026-11-17-circles-in-circle (amc_practice_amc8_geometry_template:c1-772)."""
import json, math, subprocess
from fractions import Fraction as F

# Bank question
q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_geometry_template:c1-772"],
    cwd="/home/brad/code/vnt_video", capture_output=True, text=True, check=True).stdout)
choices = [8, 10, 12, 14, 18]  # in units of pi, choice A..E
assert [c.replace("\\(", "").replace("\\pi\\)", "") for c in q["choices"]] == [str(c) for c in choices]


def small_radius(R):
    """Big radius R, middle radius R/2 centered at (+-R/2, 0). Small circle center (0, R - r),
    tangent internally to big, externally to both middles. Solve exactly and by bisection."""
    m = F(R, 2)
    # m^2 + (R - r)^2 = (m + r)^2  ->  m^2 + R^2 - 2Rr = m^2 + 2mr  ->  r = R^2 / (2R + 2m)
    r = F(R * R, 2 * R + 2 * m)
    # numeric check by bisection on f(r) = dist(small center, middle center) - (m + r)
    f = lambda x: math.hypot(float(m), R - x) - (float(m) + x)
    lo, hi = 1e-9, float(m)
    assert f(lo) > 0 > f(hi)
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) > 0 else (lo, mid)
    assert abs(lo - float(r)) < 1e-9
    # uniqueness on 0 < r < R: left side m^2 + (R-r)^2 strictly decreasing, right (m+r)^2 strictly increasing
    xs = [i * R / 10000 for i in range(1, 10000)]
    L = [float(m) ** 2 + (R - x) ** 2 for x in xs]
    Rt = [(float(m) + x) ** 2 for x in xs]
    assert all(a > b for a, b in zip(L, L[1:])) and all(a < b for a, b in zip(Rt, Rt[1:]))
    # tangency sanity: small circle top touches big circle top; small circles don't overlap each other
    assert (R - r) + r == R and 2 * (R - r) >= 2 * r
    return m, r


def shaded(R):
    m, r = small_radius(R)
    return R * R - 2 * m * m - 2 * r * r, m, r  # in units of pi


# Main question
area, m, r = shaded(6)
assert (m, r) == (3, 2)
# Solution 1 key rows
assert 3**2 + (6 - r) ** 2 == (3 + r) ** 2           # 9 + 16 = 25
assert (9 + 36, -12, 1) == (45, -12, 1)              # (6-r)^2 = 36 - 12r + r^2
assert 36 == 18 * r                                  # 36 - 12r = 6r -> 36 = 18r
assert (36, 2 * 9, 2 * 4) == (36, 18, 8)
assert area == 10
assert choices.index(area) == q["correct_index"] == 1
# Hook: gray (10 pi) vs one radius-3 circle (9 pi): bigger by exactly 1 pi
assert area > 9 and area - 9 == 1

# Solution 2: try whole numbers
for rr, sides in [(1, (3, 5, 4)), (2, (3, 4, 5))]:
    assert (3, 6 - rr, 3 + rr) == sides
assert 3**2 + 5**2 != 4**2 and 4 < 5                  # r = 1 fails: slanted side 4 is not the longest
assert 9 + 16 == 25                                  # r = 2: 3-4-5
assert F(1, 2) ** 2 * 2 * 36 == 18                   # two quarter-area middles = half of 36 pi
assert 18 - 8 == 10

# Traps (units of pi)
traps = {
    "A": 2 * r * r,             # answered with the two small circles: 4 + 4 = 8
    "C": 2 * 6,                 # 2 * pi * 6: circumference, not area
    "D": 36 - 18 - 4,           # took away only one small circle
    "E": 36 - 18,               # forgot both small circles
}
assert traps == {"A": 8, "C": 12, "D": 14, "E": 18}
for k, v in traps.items():
    assert choices["ABCDE".index(k)] == v

# Variant: big radius 12, middles radius 6
va, vm, vr = shaded(12)
assert (vm, vr) == (6, 4)
assert (6, 12 - vr, 6 + vr) == (6, 8, 10) and 36 + 64 == 100
assert (144, 144 // 2, 2 * 16) == (144, 72, 32)
assert va == 144 - 72 - 32 == 40 == 4 * area      # lengths doubled -> area times 2*2

# Bank SVG scale: 17 px per unit
assert (102, 51, 34, 68) == (6 * 17, 3 * 17, 2 * 17, 4 * 17)

print(f"answer: {area}pi = choice B; r = {r}; traps {traps}; variant: r = {vr}, area = {va}pi")
print("all checks pass")

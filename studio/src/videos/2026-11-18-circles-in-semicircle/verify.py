"""Verify 2026-11-18-circles-in-semicircle (amc_practice_amc8_mixed_template:c1-821)."""
import json, math, re, subprocess
from fractions import Fraction as F

q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_mixed_template:c1-821"],
    cwd="/home/brad/code/vnt_video", capture_output=True, text=True, check=True).stdout)
choices = [8, 12, 14, 16, 40]  # units of pi, A..E
assert [c.replace("\\(", "").replace("\\pi\\)", "") for c in q["choices"]] == [str(c) for c in choices]


def config(D):
    """Semicircle diameter D (radius R = D/2), center O = (0,0), arc above the diameter.
    Middle circle touches the diameter at O and the arc -> radius m, center (0, m), 2m = R.
    Small circle radius r, center P = (x, r): |OP| = R - r (inside the arc), |MP| = m + r (outside the middle)."""
    R = F(D, 2)
    m = R / 2  # top of the middle circle is 2m above O and must be on the arc
    # across^2 from triangle one: (R - r)^2 - r^2 = R^2 - 2Rr
    # across^2 from triangle two: (m + r)^2 - (m - r)^2 = 4mr
    r = R * R / (2 * R + 4 * m)
    x2 = (R - r) ** 2 - r ** 2
    assert x2 == (m + r) ** 2 - (m - r) ** 2
    # numeric check: bisection on f(r) = across^2(one) - across^2(two)
    f = lambda t: (float(R) - t) ** 2 - t ** 2 - ((float(m) + t) ** 2 - (float(m) - t) ** 2)
    lo, hi = 1e-9, float(m)
    assert f(lo) > 0 > f(hi)
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) > 0 else (lo, mid)
    assert abs(lo - float(r)) < 1e-9
    # uniqueness: across^2(one) strictly decreasing in r, across^2(two) strictly increasing (0 < r < m)
    ts = [i * float(m) / 5000 for i in range(1, 5000)]
    one = [(float(R) - t) ** 2 - t ** 2 for t in ts]
    two = [(float(m) + t) ** 2 - (float(m) - t) ** 2 for t in ts]
    assert all(a > b for a, b in zip(one, one[1:])) and all(a < b for a, b in zip(two, two[1:]))
    # geometric sanity on the actual circles
    x = math.sqrt(x2)
    P = (x, float(r))
    assert abs(math.hypot(*P) - float(R - r)) < 1e-12               # internally tangent to arc
    assert abs(math.hypot(P[0], P[1] - float(m)) - float(m + r)) < 1e-12  # externally tangent to middle
    assert x + float(r) <= float(R) and x - float(r) > 0             # fits on the diameter, the two smalls don't overlap
    shaded = R * R / 2 - m * m - 2 * r * r                           # units of pi
    return R, m, r, x2, shaded


# ---- main question: diameter 16 ----
R, m, r, x2, shaded = config(16)
assert (R, m, r, x2) == (8, 4, 2, 32)
assert shaded == 8 and choices.index(shaded) == q["correct_index"] == 0

# Hook / middle scene: middle circle 16 pi is exactly half of the semicircle 32 pi
assert 8 * 8 == 64 and 64 / 2 == 32 and 4 * 4 == 16 and 2 * 16 == 32

# Solution 1: guess and check, across^2 = slanted^2 - up^2
def across(rr):
    return (8 - rr) ** 2 - rr ** 2, (4 + rr) ** 2 - (4 - rr) ** 2
assert (8 - 1, 1, 4 + 1, 4 - 1) == (7, 1, 5, 3)
assert across(1) == (49 - 1, 25 - 9) == (48, 16)
assert (8 - 2, 2, 4 + 2, 4 - 2) == (6, 2, 6, 2)                    # the two triangles are the same shape
assert across(2) == (36 - 4, 36 - 4) == (32, 32)
# areas
assert (2 * 2, 2 * 4) == (4, 8)
assert 32 - 16 - 8 == 8

# Solution 2: algebra rows
# (8 - r)^2 = 64 - 16r + r^2 ; minus r^2 -> 64 - 16r
# (4 + r)^2 = 16 + 8r + r^2 ; (4 - r)^2 = 16 - 8r + r^2 ; difference 16r
for t in range(-5, 6):
    assert (8 - t) ** 2 == 64 - 16 * t + t * t
    assert (4 + t) ** 2 == 16 + 8 * t + t * t and (4 - t) ** 2 == 16 - 8 * t + t * t
    assert (4 + t) ** 2 - (4 - t) ** 2 == 16 * t
assert 64 == 32 * r                                               # 64 - 16r = 16r -> 64 = 32r

# ---- traps (units of pi) ----
traps = {
    "B": 32 - 16 - 4,              # took away only one small circle
    "C": 32 - 16 - 2 * 1 * 1,      # used 2 as the small DIAMETER -> radius 1, each small circle is pi
    "D": 32 - 16,                  # forgot the small circles
    "E": 64 - 16 - 8,              # used the whole circle 64 pi instead of half
}
assert traps == {"B": 12, "C": 14, "D": 16, "E": 40}
for k, v in traps.items():
    assert choices["ABCDE".index(k)] == v
assert set(choices) - set(traps.values()) == {8}

# ---- variant: diameter 24 ----
vR, vm, vr, vx2, vshaded = config(24)
assert (vR, vm, vr) == (12, 6, 3)
assert (12 - 3, 3, 6 + 3, 6 - 3) == (9, 3, 9, 3)
assert vx2 == 81 - 9 == 72
assert (144 // 2, 36, 9, 18) == (72, 6 * 6, 3 * 3, 2 * 9)
assert vshaded == 72 - 36 - 18 == 18
# check line: shaded == the two small circles together (also true in the main question: 8 pi)
assert vshaded == 2 * vr * vr and shaded == 2 * r * r
# general fact for the recap (any size): small radius = R/4, shaded = two small circles
for D in range(2, 101, 2):
    RR, mm, rr, _, sh = config(D)
    assert rr == RR / 4 and sh == 2 * rr * rr

# Bank SVG: 18 px per unit, O = (183, 183), middle r 72 at (183, 111), smalls r 36 at (183 +- 101.8, 147)
assert (144, 72, 36) == (8 * 18, 4 * 18, 2 * 18) and 183 - 111 == 4 * 18 and 183 - 147 == 2 * 18
assert abs(101.8 - math.sqrt(32) * 18) < 0.05

print(f"answer: {shaded}pi = choice A; r = {r}, across^2 = {x2}; traps {traps}; "
      f"variant: r = {vr}, area = {vshaded}pi")
print("all checks pass")

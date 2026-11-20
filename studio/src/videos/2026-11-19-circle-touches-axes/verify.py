"""Verify 2026-11-19-circle-touches-axes (amc_practice_amc8_geometry_template:c1-444).

A circle touches the positive x-axis and the positive y-axis and passes through (2, 9).
Largest possible radius = 17 (choice D, correct_index 3).
Run: python3 verify.py
"""
import json
import math
import os
from fractions import Fraction

CHOICES = [5, 9, 11, 17, 22]
CORRECT_INDEX = 3


def on_circle(r, px, py):
    """Circle tangent to both positive axes has center (r, r); does it pass through (px, py)?"""
    return (r - px) ** 2 + (r - py) ** 2 == r * r


def radii(px, py, hi=1000):
    """Brute force over rational radii with denominator up to 4 (answers are whole here)."""
    out = set()
    for q in range(1, 5):
        for p in range(1, hi * q):
            r = Fraction(p, q)
            if on_circle(r, px, py):
                out.add(r)
    return sorted(out)


# --- the bank's question: brute force + independent geometric check ---
rs = radii(2, 9)
assert rs == [5, 17], rs
ans = max(rs)
assert ans == 17 and CHOICES.index(ans) == CORRECT_INDEX

# geometric check without the (r, r) shortcut: scan centres on a fine grid, keep circles tangent to both axes
found = set()
for cx10 in range(1, 400):
    for cy10 in range(1, 400):
        cx, cy = cx10 / 10, cy10 / 10
        if abs(cx - cy) < 1e-9:  # tangent to both positive axes <=> distance to each axis = radius
            r = cx
            if abs(math.hypot(cx - 2, cy - 9) - r) < 1e-9:
                found.add(round(r, 6))
assert found == {5.0, 17.0}, found

# bank file agrees
bank = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"
if os.path.exists(bank):
    data = json.load(open(bank))
    qs = data["questions"] if isinstance(data, dict) and "questions" in data else data
    q = next(q for q in qs if q.get("id") == "c1-444")
    assert q["correct_index"] == CORRECT_INDEX

# --- Solution 1 numbers ---
for r in range(-50, 50):
    assert (r - 2) ** 2 == r * r - 4 * r + 4
    assert (r - 9) ** 2 == r * r - 18 * r + 81
    assert (r - 2) ** 2 + (r - 9) ** 2 == 2 * r * r - 22 * r + 85
    assert 2 * r * r - 22 * r + 85 - r * r == r * r - 22 * r + 85 == (r - 5) * (r - 17)
assert 5 * 17 == 85 and 5 + 17 == 22
# "if r < 9 the up side is 9 - r; squaring gives the same"
assert (9 - 5) ** 2 == (5 - 9) ** 2 == 16
# centres (5,5) and (17,17)
assert on_circle(5, 2, 9) and on_circle(17, 2, 9)

# --- Solution 2: test the choices ---
assert (17 - 2, 17 - 9) == (15, 8) and 15 ** 2 == 225 and 8 ** 2 == 64 and 225 + 64 == 289 == 17 ** 2
assert (22 - 2, 22 - 9) == (20, 13) and 20 ** 2 + 13 ** 2 == 400 + 169 == 569 and 22 ** 2 == 484 and 569 != 484
assert (5 - 2, 9 - 5) == (3, 4) and 3 ** 2 + 4 ** 2 == 5 ** 2
assert [c for c in CHOICES if on_circle(c, 2, 9)] == [5, 17]  # only 5 and 17 work; 17 is the largest

# --- traps ---
assert min(rs) == 5 == CHOICES[0]                        # A: smaller root
assert 9 == CHOICES[1] and not on_circle(9, 2, 9)        # B: point's height
assert math.hypot(9 - 2, 9 - 9) == 7 == 9 - 2            # from (9,9) the point is 7 away
assert 2 + 9 == 11 == CHOICES[2] and not on_circle(11, 2, 9)  # C: sum of coordinates
assert (11 - 2, 11 - 9) == (9, 2) and 81 + 4 == 85 and 11 ** 2 == 121
assert 5 + 17 == 22 == CHOICES[4] and not on_circle(22, 2, 9)  # E: sum of both radii

# --- variant: point (1, 8) ---
vr = radii(1, 8)
assert vr == [5, 13], vr
for r in range(-50, 50):
    assert (r - 1) ** 2 == r * r - 2 * r + 1 and (r - 8) ** 2 == r * r - 16 * r + 64
    assert (r - 1) ** 2 + (r - 8) ** 2 - r * r == r * r - 18 * r + 65 == (r - 5) * (r - 13)
assert 5 * 13 == 65 and 5 + 13 == 18
assert (13 - 1, 13 - 8) == (12, 5) and 12 ** 2 + 5 ** 2 == 13 ** 2
assert max(vr) == 13

# --- off-scale pre-pause figure (intro .. try1 and the Thumb) ---
# Figure px, origin at the axes' corner, y up. Point P drawn at (72, 130) px, labelled (2, 9).
PX, PY = 72, 130
s, d = PX + PY, math.sqrt(2 * PX * PY)
R_BIG, R_SMALL = s + d, s - d  # both circles tangent to both axes through P (drawn exactly through P)
for R in (R_BIG, R_SMALL):
    assert abs(math.hypot(R - PX, R - PY) - R) < 1e-9


def nearest(x):
    return min(CHOICES, key=lambda c: abs(c - x))


# a kid measuring the big circle's radius against the labelled point, any reasonable way
measures = {
    "x-scale (P.x = 2)": R_BIG / (PX / 2),
    "y-scale (P.y = 9)": R_BIG / (PY / 9),
    "mean scale": R_BIG / ((PX / 2 + PY / 9) / 2),
    "OP length = sqrt(85)": R_BIG / (math.hypot(PX, PY) / math.hypot(2, 9)),
    "big/small ratio x 5": R_BIG / R_SMALL * 5,
}
for k, m in measures.items():
    assert nearest(m) != 17, (k, m)

print("answer:", ans, "-> choice", "ABCDE"[CHOICES.index(ans)])
print("radii through (2,9):", [int(r) for r in rs], "| variant (1,8):", [int(r) for r in vr], "-> 13")
print(f"off-scale figure: R_big={R_BIG:.1f}px R_small={R_SMALL:.1f}px; measured big radius:",
      {k: round(v, 1) for k, v in measures.items()})
print("all checks passed")

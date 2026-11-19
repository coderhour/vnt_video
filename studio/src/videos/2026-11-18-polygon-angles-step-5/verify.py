"""Verify 2026-11-18-polygon-angles-step-5 (amc_practice_amc8_geometry_template:c1-123).

Convex polygon, interior angles 120, 125, 130, ... (step 5). How many sides?
"""
CHOICES = [8, 9, 12, 16, 25]
CORRECT_INDEX = 1


def interior(n, a=120, d=5):
    return [a + d * k for k in range(n)]


def fits(n, a=120, d=5):
    """Angles add to (n - 2) * 180."""
    return sum(interior(n, a, d)) == (n - 2) * 180


def convex(n, a=120, d=5):
    return all(x < 180 for x in interior(n, a, d))


# --- answer: brute force over n = 3..200 ---
sum_ok = [n for n in range(3, 201) if fits(n)]
assert sum_ok == [9, 16], sum_ok
good = [n for n in sum_ok if convex(n)]
assert good == [9] and CHOICES.index(9) == CORRECT_INDEX
print("answer: 9 sides, choice B (angle sum also fits 16, which is not convex)")

# --- Solution 1: exterior angles 60, 55, ... running total ---
ext = [180 - x for x in interior(9)]
assert ext == [60, 55, 50, 45, 40, 35, 30, 25, 20]
run, totals = 0, []
for e in ext:
    run += e
    totals.append(run)
assert totals == [60, 115, 165, 210, 250, 285, 315, 340, 360]
assert max(interior(9)) == 160 == 180 - 20
# in a convex polygon every exterior angle is positive, so the running total only grows: 360 is hit once
print("sol1: exterior", ext, "running", totals, "-> 9 angles, largest interior 160")

# --- Solution 2: test 9 with the interior-angle sum ---
last = 120 + 8 * 5
assert last == 160
assert (120 + last) // 2 == 140 and 9 * 140 == 1260 == sum(interior(9))
assert 9 - 2 == 7 and 7 * 180 == 1260
print("sol2: 9 angles, average 140, 9*140 = 1260 = 7*180")

# --- Traps ---
# A 8: count the jumps, not the angles: 60 -> 20 is 40 degrees = 8 jumps of 5 (but 9 angles)
assert (60 - 20) == 40 and 40 // 5 == 8 and len(ext) == 9
assert not fits(8)
# C 12: every angle under 180: 120 .. 175 (three more than 9: 165, 170, 175) = 12 angles
under = [x for x in interior(100) if x < 180]
assert under[-1] == 175 and len(under) == 12 == 9 + 3
assert 360 + 15 + 10 + 5 == 390 == sum(180 - x for x in under)
assert not fits(12)
# D 16: keep the exterior list going: 15, 10, 5, 0, -5, -10, -15 -> back to 360 with 16 angles
ext16 = [180 - x for x in interior(16)]
assert ext16[9:] == [15, 10, 5, 0, -5, -10, -15]
assert sum(ext16) == 360 and len(ext16) == 16 and fits(16)
assert max(interior(16)) == 195 == 180 + 15 and not convex(16)
# E 25: forget the "minus two": angles add to n * 180 -> average 180, halfway between 120 and 240
n25 = [n for n in range(3, 201) if sum(interior(n)) == n * 180]
assert n25 == [25], n25
assert (120 + 240) // 2 == 180 and interior(25)[-1] == 240
assert (240 - 120) // 5 == 24 and 24 + 1 == 25
assert not fits(25)
print("traps: 8 = jumps 60->20; 12 = angles under 180 (exterior sum 390); 16 = exterior list past 0 (195 > 180); 25 = n*180, last 240")

# --- Variant: convex, interior angles 95, 105, 115, ... (step 10) ---
v_ok = [n for n in range(3, 201) if fits(n, 95, 10)]
v_good = [n for n in v_ok if convex(n, 95, 10)]
assert v_ok == [6, 12] and v_good == [6], (v_ok, v_good)
vext = [180 - x for x in interior(6, 95, 10)]
assert vext == [85, 75, 65, 55, 45, 35]
run, vt = 0, []
for e in vext:
    run += e
    vt.append(run)
assert vt == [85, 160, 225, 280, 325, 360]
assert max(interior(6, 95, 10)) == 145 == 180 - 35
assert interior(12, 95, 10)[-1] == 205  # the other root is not convex
print("variant: exterior", vext, "running", vt, "-> 6 sides, largest interior 145")
print("all checks pass")

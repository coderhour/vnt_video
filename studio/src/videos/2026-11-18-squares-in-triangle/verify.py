"""Verify 2026-11-18-squares-in-triangle (amc_practice_amc8_geometry_template:c1-616).

Triangle ABC, base BC = 16, height 16. Three squares stacked; each square's top corners touch AB and AC.
Total stack height? Choices 12, 14, 15, 16, 24; correct_index 1 (14).
"""
from fractions import Fraction as F

CHOICES = [12, 14, 15, 16, 24]
CORRECT_INDEX = 1


def width(base, height, y):
    """Width of the triangle's cross-section at height y (linear from base at y=0 to 0 at y=height)."""
    return F(base) * (1 - F(y) / F(height))


def stack(base, height, n, apex_x=None):
    """Brute force: for each square, scan sides in steps of 1/64 for the one whose top width equals its side.
    Also checks the square really fits between the sides (apex anywhere above the base)."""
    if apex_x is None:
        apex_x = F(base) / 2
    sides, y = [], F(0)
    for _ in range(n):
        hits = []
        for k in range(1, int(height) * 64 + 1):
            s = F(k, 64)
            if width(base, height, y + s) == s:
                hits.append(s)
        assert len(hits) == 1, hits
        s = hits[0]
        # left/right slanted sides at height y+s
        t = (y + s) / height
        left, right = apex_x * t, base + (apex_x - base) * t
        assert right - left == s
        sides.append(s)
        y += s
    return sides, y


# --- main question ---------------------------------------------------------
for apex in (F(8), F(3), F(13)):  # answer doesn't depend on where A sits
    sides, total = stack(16, 16, 3, apex)
    assert sides == [8, 4, 2] and total == 14, (sides, total)
assert CHOICES[CORRECT_INDEX] == total == 14
print("main: sides", [int(s) for s in sides], "total", total, "-> choice", CHOICES.index(14))

# Solution 1: width = 16 - height; guesses
assert width(16, 16, 10) == 6
assert width(16, 16, 6) == 10 and 10 > 6      # side 6: too wide, corners miss
assert width(16, 16, 10) == 6 and 6 < 10      # side 10: pokes out
assert width(16, 16, 8) == 8                  # side 8 fits
assert width(16, 16, 8) == 8 and width(16, 16, 8 + 4) == 4       # second square, side 4, top at 12
assert width(16, 16, 12) == 4 and width(16, 16, 12 + 2) == 2     # third square, side 2, top at 14
assert 8 + 4 + 2 == 14

# Solution 2: leftover triangle above bottom square is 8 wide, 16-8 = 8 tall (same shape, half size)
assert (width(16, 16, 8), 16 - 8) == (8, 8)
left = [16]
for s in sides:
    left.append(left[-1] - s)
assert left == [16, 8, 4, 2]                 # height left above the stack after each square
assert all(l / 2 == s for l, s in zip(left, sides))  # each square fills half the height left
assert 16 - left[-1] == 14
# hook: forever -> gap 16/2^n > 0, never reaches the top
for n in range(1, 40):  # after n squares the gap is 16 / 2^n, still above zero
    assert F(16) - sum(F(8, 2 ** k) for k in range(n)) == F(16, 2 ** n) > 0
assert sum(F(8, 2 ** k) for k in range(60)) < 16
more, _ = stack(16, 16, 6)                     # ghost squares 4, 5, 6: sides 1, 1/2, 1/4
assert more[3:] == [1, F(1, 2), F(1, 4)]
assert [16 - sum(more[:k]) for k in (4, 5, 6)] == [1, F(1, 2), F(1, 4)]  # gap: one, a half, a quarter
print("solution 2: height left", left, "-> 16 - 2 =", 16 - left[-1])

# Traps
assert 8 + 4 == 12 == CHOICES[0]               # stopped after two squares
assert 8 + 4 + 2 + 1 == 15 == CHOICES[2]       # a fourth square of side 1 (half of 2)
assert width(16, 16, 14) / 2 == 1
assert 16 == CHOICES[3]                        # the triangle's height; stack leaves a gap of 2
assert 8 * 3 == 24 == CHOICES[4]               # every square kept at side 8
print("traps: 12 = 8+4, 15 = 8+4+2+1, 16 = height, 24 = 3*8")

# --- variant: base 54, height 27 ------------------------------------------
vs, vt = stack(54, 27, 3)
assert vs == [18, 6, 2] and vt == 26, (vs, vt)
assert F(54, 27) == 2                          # width shrinks two per unit up
assert 54 - 2 * 20 == 14 and 14 < 20           # guess 20: too narrow
assert 54 - 2 * 18 == 18 and 2 * 18 == 36      # guess 18 fits
assert (width(54, 27, 18), 27 - 18) == (18, 9) # leftover 18 wide, 9 tall
assert F(18, 54) == F(9, 27) == F(1, 3)        # one third the size
assert 18 + 6 + 2 == 26
print("variant: sides", [int(s) for s in vs], "total", vt)

# --- off-scale figures for before the pause (drawn height = 0.75 x drawn base) ----
def drawn(base_px, height_px, n):
    out, y = [], 0.0
    b, h = base_px, height_px
    for _ in range(n):
        # solve: b*(1-(y+s)/h) = s  ->  s = b*(h-y)/(h+b)
        s = b * (h - y) / (h + b)
        out.append((round(y, 1), round(s, 1)))
        y += s
    return out, y

for name, bpx, hpx in (("main 640x480", 640, 480), ("variant 640x440", 640, 440)):
    sq, top = drawn(bpx, hpx, 3)
    print(f"off-scale {name}: squares (bottom y, side) {sq}, stack {top:.1f}px of {hpx}px")
print("all checks pass")

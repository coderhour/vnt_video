"""Verify amc_practice_amc8_geometry_template:c1-820 (two equal coins in an 18 x 16 box).

Coin 1 touches left + bottom: center (r, r). Coin 2 touches right + top: center (18 - r, 16 - r).
They touch: center distance = 2r.
"""
from fractions import Fraction as F
import math

CHOICES = [4, 5, 6, 8, 9]
CORRECT_INDEX = 1
W, H = 18, 16


def gap_err(r, w=W, h=H):
    """(across^2 + up^2) - (2r)^2 for the full centre triangle."""
    return (w - 2 * r) ** 2 + (h - 2 * r) ** 2 - (2 * r) ** 2


def valid(r, w=W, h=H):
    return 0 < 2 * r <= min(w, h) and gap_err(r, w, h) == 0


# brute force over a fine rational grid of radii (sixtieths up to 9)
sols = [F(k, 60) for k in range(1, 60 * 9 + 1) if valid(F(k, 60))]
assert sols == [5], sols
assert CHOICES[CORRECT_INDEX] == 5
# exact: r^2 - 34 r + 145 = 0 -> r = 5 or 29; 29 does not fit
assert all(r * r - 34 * r + 145 == 0 for r in (5, 29)) and not valid(29)
assert [c for c in CHOICES if valid(c)] == [5]

# --- Solution 1: coins meet at the box centre (9, 8) by half-turn symmetry
r = 5
c1, c2 = (r, r), (W - r, H - r)
mid = ((c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2)
assert mid == (9, 8) == (W / 2, H / 2)
# half triangle: across 9 - r, up 8 - r, long side r
assert (9 - r) ** 2 + (8 - r) ** 2 == r ** 2
# "long side plus across is nine", "across minus up is always one" (for every r)
for rr in range(0, 9):
    assert rr + (9 - rr) == 9 and (9 - rr) - (8 - rr) == 1
# "try short sides three and four: four minus three is one, so across is four"
assert 4 - 3 == 1
# "the radius is nine minus four" -> five; check line: nine plus sixteen is twenty-five
assert 9 - 4 == 5 and 3 ** 2 + 4 ** 2 == 25 == 5 ** 2 and 9 + 16 == 25
# 'the center is nine from the left wall (half of 18) and eight up (half of 16)'
assert 18 / 2 == 9 and 16 / 2 == 8

# --- Solution 2: full triangle, test five
assert (18 - 10, 16 - 10, 2 * 5) == (8, 6, 10)
assert 8 ** 2 + 6 ** 2 == 64 + 36 == 100 == 10 ** 2

# --- Traps (as spoken)
# 4: "stacked both coins straight up the sixteen side: four radii make sixteen"
assert 4 * 4 == 16
# "Test it: across ten, up eight. That's one hundred sixty-four, far more than eight squared, sixty-four."
assert (18 - 8, 16 - 8) == (10, 8) and 10 ** 2 + 8 ** 2 == 164 and 8 ** 2 == 64 and 164 > 64
# 6: "across six, up four. Thirty-six plus sixteen is only fifty-two. Long side twelve, 144"
assert (18 - 12, 16 - 12) == (6, 4) and 36 + 16 == 52 and 2 * 6 == 12 and 12 ** 2 == 144 and 52 < 144
# 8: "floor to ceiling: diameter sixteen; centres at the same height, only two apart; need sixteen"
assert 2 * 8 == 16 and (8, 8) == (8, 16 - 8) and (18 - 8) - 8 == 2 and 2 * 8 == 16
# 9: "half of eighteen ... one coin spans the box width ... eighteen tall, box only sixteen"
assert 18 / 2 == 9 and 2 * 9 == 18 > 16
# every wrong choice fails
for c in (4, 6, 8, 9):
    assert not valid(c)

# --- Variant: 50 wide, 36 tall, same set-up. Answer 13.
VW, VH = 50, 36
vs = [F(k, 60) for k in range(1, 60 * 18 + 1) if valid(F(k, 60), VW, VH)]
assert vs == [13], vs
assert (VW / 2, VH / 2) == (25, 18)
assert (25 - 13, 18 - 13) == (12, 5) and 12 ** 2 + 5 ** 2 == 13 ** 2
assert all(rr + (25 - rr) == 25 and (25 - rr) - (18 - rr) == 7 for rr in range(18))
assert 12 - 5 == 7 and 25 - 12 == 13 and 25 + 144 == 169 == 13 ** 2

# --- Off-scale pre-pause figure (labels 18 wide, 16 tall)
# drawn box w x h px; r from tangency: 4r^2 - 4r(w+h) + w^2 + h^2 = 0 (smaller root)
def drawn_r(w, h):
    return ((w + h) - math.sqrt(2 * w * h)) / 2

FW, FH = 500, 580
fr = drawn_r(FW, FH)
assert abs(gap_err(fr, FW, FH)) < 1e-6
assert 2 * fr < FH and FW - 2 * fr > 0  # coin 1 clear of the top, coin 2 clear of the left wall
meas = {
    "r by width 18": 18 * fr / FW,
    "r by height 16": 16 * fr / FH,
}
# diagnostic only: width+height (34, not a labelled length) gives ~5 for ANY sane proportions
print("diagnostic, r by width+height 34:", round(34 * fr / (FW + FH), 2))
for k, v in meas.items():
    nearest = min(CHOICES, key=lambda c: abs(c - v))
    assert nearest != 5, (k, v)
print(f"off-scale fig: box {FW}x{FH}px, r={fr:.1f}px; measured radius:",
      {k: round(v, 2) for k, v in meas.items()})
# to-scale solution figure: 30 px per unit
print("to-scale: box 540x480, r=150, centers 150 in from walls; full triangle 240/180/300, half 120/90/150")
print("ALL CHECKS PASS: answer 5 (choice B), variant 13")

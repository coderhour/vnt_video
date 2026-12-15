"""verify.py: 2026-12-14-coin-over-box-edge (amc_practice_amc8_geometry_template:c1-715).

Coin radius 1 rolls 3π along the top of a box, over the 90° edge, 3π down the side. Total turn in degrees.
Independent check: a step simulation of rolling without slipping (no-slip: rim arc used = surface arc used),
tracking the coin's orientation angle phi (clockwise positive) through every phase.
"""
import math
from fractions import Fraction as F

PI = math.pi
CHOICES = [1080, 1170, 1260, 1440, 2160]
CORRECT_INDEX = 1


def simulate(r, top, side, corner_steps=20000, steps=20000):
    """Rolling without slipping on: flat top (moving right), the 90° outside corner, flat side (moving down).
    phi = clockwise rotation of the coin. contact angle c = world direction from center to contact point.
    No slip: material angle of the contact point m = c - phi changes by -(surface arc)/r ... we track phi directly:
      d(phi) = d(surface arc)/r + (change of c)   [c measured clockwise too]
    On a flat, c is constant; on the corner, the surface arc is 0 and c sweeps 90°.
    Also integrate the CENTER path length for solution 2."""
    phi = 0.0
    center_len = 0.0
    # flat top: center at (x, r), contact below (c = 90° clockwise-from-right = pointing down)
    ds = top / steps
    for _ in range(steps):
        phi += ds / r          # rolling right on top -> clockwise
        center_len += ds
    # corner at (top, 0): center goes from (top, r) to (top + r, 0) around the corner, contact stays at the corner
    # c rotates clockwise by 90° (from straight down to pointing left). Surface arc used = 0.
    dth = (PI / 2) / corner_steps
    for _ in range(corner_steps):
        phi += dth             # no surface arc; orientation follows the contact direction
        center_len += r * dth  # center moves on a quarter circle of radius r
    ds = side / steps
    for _ in range(steps):
        phi += ds / r          # rolling down the right side -> clockwise again
        center_len += ds
    return math.degrees(phi), center_len


def simulate_rounded(r, top, side, rho=1e-4, n=200000):
    """Second, independent model: round the edge to a tiny radius rho and roll the coin on that arc
    (classic rolling on the outside of a circle: coin turns (rho + r)/r times the swept angle)."""
    swept = PI / 2
    phi = top / r + side / r
    # rolling on the arc: surface arc rho*dθ, contact direction turns dθ -> phi += rho*dθ/r + dθ
    d = swept / n
    for _ in range(n):
        phi += rho * d / r + d
    return math.degrees(phi)


# --- main question ---
deg, center = simulate(1, 3 * PI, 3 * PI)
assert abs(deg - 1170) < 1e-6, deg
assert abs(simulate_rounded(1, 3 * PI, 3 * PI) - 1170) < 0.01
assert CHOICES[CORRECT_INDEX] == round(deg)
print("answer:", round(deg), "-> choice B (index 1)")

# --- narration numbers, solution 1 ---
rim = 2 * PI * 1                           # "two pi times one, which is two pi"
turns_top = F(3, 2)                        # "three pi over two pi is three halves: one and a half turns"
assert abs((3 * PI) / rim - float(turns_top)) < 1e-12
assert turns_top * 360 == 540              # "one and a half times three hundred sixty is five hundred forty"
assert 540 + 90 + 540 == 1170              # reveal
# the corner: coin pivots about the corner point; its contact direction turns by the box's 90° turn
assert abs(math.degrees(PI / 2) - 90) < 1e-12
# all three phases are clockwise (simulation adds positive amounts in each phase) -> they add

# --- solution 2: center path ---
quarter = 2 * PI * 1 / 4                   # "two pi over four: pi over two"
assert abs(quarter - PI / 2) < 1e-12
total_center = 3 * PI + PI / 2 + 3 * PI    # "thirteen pi over two"
assert abs(total_center - 13 * PI / 2) < 1e-12
assert abs(center - total_center) < 1e-6
turns = F(13, 2) / 2                       # 13π/2 ÷ 2π = 13/4
assert turns == F(13, 4) and turns == 3 + F(1, 4)  # "three and a quarter turns"
assert turns * 360 == 1170

# --- traps (as spoken) ---
assert 540 + 540 == 1080                   # A: skip the edge (bank note)
assert 540 + 90 + 90 + 540 == 1260         # C: edge counted twice (bank note)
assert 540 + 360 + 540 == 1440             # D: "if you thought the edge adds a full turn"
rim_wrong = PI * 1                         # E: "with the rim as pi times the radius, and no corner"
assert abs((3 * PI + 3 * PI) - 6 * PI) < 1e-12                    # "top plus side is six pi"
assert abs((6 * PI) / rim_wrong - 6) < 1e-12 and 6 * 360 == 2160  # "six pi over pi is six turns" (no 90 added)
assert 2160 + 90 != 2160                   # with the corner it would be 2250, so the story says "no corner"
assert sorted([1080, 1170, 1260, 1440, 2160]) == CHOICES

# --- variant: radius 2, 6π along the top, over the edge, 2π down the side ---
vdeg, vcenter = simulate(2, 6 * PI, 2 * PI)
assert abs(vdeg - 810) < 1e-6, vdeg
assert abs(simulate_rounded(2, 6 * PI, 2 * PI) - 810) < 0.01
vrim = 2 * PI * 2                          # "two pi times two: four pi"
assert abs(vrim - 4 * PI) < 1e-12
assert abs(6 * PI / vrim - 1.5) < 1e-12 and F(3, 2) * 360 == 540
assert abs(2 * PI / vrim - 0.5) < 1e-12 and F(1, 2) * 360 == 180
assert 540 + 90 + 180 == 810
assert 810 not in CHOICES and 810 != 1170
# center path check for the variant: 6π + π + 2π = 9π, ÷ 4π = 9/4 turns = 810°
assert abs(vcenter - 9 * PI) < 1e-6 and F(9, 4) * 360 == 810
print("variant:", round(vdeg))

# --- figure: no lengths act as a degree ruler; just make sure the drawn proportions are NOT to scale
# (coin drawn bigger so the arrow reads). Drawn: top 600 px, side 600 px, coin radius 110 px
# -> drawn top/radius = 5.45, true = 3π ≈ 9.42.
assert abs(600 / 110 - 3 * PI) > 2
print("all checks pass")

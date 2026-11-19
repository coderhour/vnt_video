"""Verify c1-725: a coin rolls around a row of three equal coins (radius 1). How many degrees does it turn?

Method A (simulation): walk the rolling coin's center along the boundary of the union of radius-2 discs
(the only places it can be while touching the row from outside), and integrate the no-slip rule.
Method B (sweep and double), Method C (center distance / circumference). Plus traps and the variant.
"""
import math

R = 1.0  # every coin


def row(n):
    return [(2.0 * R * (i - (n - 1) / 2), 0.0) for i in range(n)]


def simulate(centers, steps_per_deg=200):
    """Walk the outer boundary of the union of radius-2R discs around the centers.
    Returns (total sweep in degrees, center path length, rolling-coin turn in degrees from the no-slip rule)."""
    D = 2 * R
    sweep = 0.0
    length = 0.0
    turn = 0.0
    n = int(360 * steps_per_deg)
    for (cx, cy) in centers:
        for k in range(n):
            a = math.radians((k + 0.5) / steps_per_deg)
            px, py = cx + D * math.cos(a), cy + D * math.sin(a)
            # outside (or on) every other disc of radius 2R -> the rolling coin touches only this coin, overlaps none
            if all(math.hypot(px - ox, py - oy) >= D - 1e-12 for (ox, oy) in centers if (ox, oy) != (cx, cy)):
                da = math.radians(1 / steps_per_deg)
                sweep += math.degrees(da)
                length += D * da
                # no-slip: the coin's material point at the contact is at rest, so center speed = omega * R,
                # i.e. d(turn) = d(center path) / R (independent of the "double the sweep" argument).
                turn += math.degrees(D * da / R)
    return sweep, length, turn


def sweep_exact(n):
    """Ends: 360 - 2*60 each. Each middle coin: 60 on top + 60 below (n >= 2)."""
    if n == 1:
        return 360
    return 2 * 240 + (n - 2) * 120


# --- one coin warm-up: 720
s1, L1, t1 = simulate([(0.0, 0.0)])
assert abs(s1 - 360) < 1e-6 and abs(t1 - 720) < 1e-6
assert abs(L1 - 4 * math.pi) < 1e-6  # radius-2 circle = two circumferences of 2*pi
# halfway around (sweep 180) the arrow has turned 360: points the same way again
assert 2 * 180 == 360
print("one coin: sweep", round(s1, 3), "turn", round(t1, 3), "path", round(L1 / math.pi, 4), "pi")

# --- switch points: touching two coins means center at distance 2 from both: equilateral triangle, side 2
for (x, y) in [(-1, math.sqrt(3)), (1, math.sqrt(3)), (-1, -math.sqrt(3)), (1, -math.sqrt(3))]:
    d = sorted(math.hypot(x - cx, y - cy) for (cx, cy) in row(3))
    assert abs(d[0] - 2) < 1e-12 and abs(d[1] - 2) < 1e-12 and d[2] > 2
# angle at left center from the row line to the switch point: 60 degrees
assert abs(math.degrees(math.atan2(math.sqrt(3), 1)) - 60) < 1e-9
# at the middle center: switch points at 120 and 60 degrees -> 60 degrees apart (180 - 60 - 60)
assert abs(math.degrees(math.atan2(math.sqrt(3), -1)) - math.degrees(math.atan2(math.sqrt(3), 1)) - 60) < 1e-9

# --- the question: 3 coins
s3, L3, t3 = simulate(row(3))
print("three coins: sweep", round(s3, 3), "turn", round(t3, 3), "path", round(L3 / math.pi, 4), "pi")
assert abs(s3 - 600) < 1e-3 and sweep_exact(3) == 600 == 240 + 240 + 60 + 60
assert 360 - 60 - 60 == 240
ans = 2 * 600
assert abs(t3 - ans) < 1e-2 and ans == 1200

# Method C: center path = 600/360 = 5/3 of a radius-2 circle (4 pi) = 20 pi / 3; turns = path / (2 pi) = 10/3
from fractions import Fraction as F
assert F(600, 360) == F(5, 3)
path = F(5, 3) * 4  # in units of pi
assert path == F(20, 3) and abs(L3 - float(path) * math.pi) < 1e-3
turns = path / 2
assert turns == F(10, 3) and turns * 360 == 1200

# --- choices
choices = [720, 1080, 1200, 1440, 1800]
correct_index = 2
assert choices[correct_index] == ans
print("answer", ans, "= choice", "ABCDE"[correct_index])

# --- traps, each from its story
trapA = 2 * 360                     # treat the row like one coin: two turns
trapB = 2 * (240 + 240 + 60)        # forgot the 60 under the middle coin: 540 doubled
trapD = 2 * (240 + 240 + 120 + 120)  # used 120 at the middle coin, top and bottom: 720 doubled
trapE = 600 + 600 + 600             # rolling 600 + carried 600, carrying counted twice
assert 240 + 240 + 60 == 540 and 240 + 240 + 120 + 120 == 720
assert trapE == 600 + 1200 == 3 * 600
assert [trapA, trapB, trapD, trapE] == [720, 1080, 1440, 1800]
print("traps", trapA, trapB, trapD, trapE)

# --- variant: five coins in a row
s5, L5, t5 = simulate(row(5))
v_sweep = 240 + 240 + 3 * (60 + 60)
assert 240 + 240 == 480 and 6 * 60 == 360 and 480 + 360 == 840 == v_sweep == sweep_exact(5)
assert abs(s5 - 840) < 1e-3 and abs(t5 - 1680) < 1e-2
variant = 2 * v_sweep
assert variant == 1680 and variant not in choices
print("variant (five coins): sweep", round(s5, 3), "turn", variant)

# sanity: general n in a row matches simulation
for n in (2, 4):
    s, _, t = simulate(row(n), steps_per_deg=50)
    assert abs(s - sweep_exact(n)) < 0.05 and abs(t - 2 * sweep_exact(n)) < 0.1
print("all checks pass")

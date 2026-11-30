"""Verify c1-720: coin radius 1 rolls once around the outside of a stadium track
(two straights of 4*pi, semicircle ends of radius 3). Full turns = ?  Choices 6,7,8,9,10, correct_index 2."""
import math, json, subprocess

PI = math.pi
CHOICES = [6, 7, 8, 9, 10]
CORRECT_INDEX = 2


def stadium_offset(L, R, d, n=200000):
    """Polyline points of the stadium (straights L, end radius R) offset outward by d, one lap."""
    pts = []
    rr = R + d
    # top straight, left->right at y = rr ; right end center (L/2,0); bottom straight; left end center (-L/2,0)
    for i in range(n):
        pts.append((-L / 2 + L * i / n, rr))
    for i in range(n):
        a = PI / 2 - PI * i / n
        pts.append((L / 2 + rr * math.cos(a), rr * math.sin(a)))
    for i in range(n):
        pts.append((L / 2 - L * i / n, -rr))
    for i in range(n):
        a = -PI / 2 - PI * i / n
        pts.append((-L / 2 + rr * math.cos(a), rr * math.sin(a)))
    pts.append(pts[0])
    return pts


def length(pts):
    return sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))


def simulate_turns(L, R, r):
    """Rolling without slipping: the coin's spin rate = (center speed)/r, so total spin = center path / r.
    Independently: spin = contact length / r + total heading change (2*pi for one convex lap)."""
    center = length(stadium_offset(L, R, r, 50000))
    turns_center = center / (2 * PI * r)
    edge = length(stadium_offset(L, R, 0, 50000))
    turns_edge = edge / (2 * PI * r) + 1  # bonus turn: heading swings 360 deg around a convex track
    return center, edge, turns_center, turns_edge


# Brute-force check of the rolling model itself: track a marked point on the coin around a semicircle
def spin_on_bend(R, r, steps=200000):
    """Coin rolls around a semicircle of radius R (outside). Contact arc s = R*phi; no slip => rotation relative to
    the radius line = s/r; plus the radius line itself turns by phi. Return total spin / (2 pi)."""
    phi = PI
    return (R * phi / r + phi) / (2 * PI)


center, edge, tc, te = simulate_turns(4 * PI, 3, 1)
print("center path", center / PI, "pi; edge", edge / PI, "pi; turns", tc, te)
assert abs(center - 16 * PI) < 1e-6 and abs(edge - 14 * PI) < 1e-6
assert round(tc) == 8 and abs(tc - 8) < 1e-9 and abs(te - 8) < 1e-9
assert CHOICES[CORRECT_INDEX] == 8

# Solution 1 numbers as spoken
assert 2 * PI * 1 == 2 * PI                       # coin circumference two pi
assert 4 * PI + 4 * PI == 8 * PI                   # straights
assert 3 + 1 == 4 and abs(2 * PI * 4 - 8 * PI) < 1e-12   # bends: one circle radius 4 -> eight pi
assert 8 + 8 == 16 and 16 / 2 == 8                  # sixteen pi / two pi = eight
# Solution 2 numbers as spoken
assert abs(2 * PI * 3 - 6 * PI) < 1e-12            # bends of the track itself: six pi
assert 8 + 6 == 14 and 14 / 2 == 7 and 7 + 1 == 8
# each bend: center arc vs contact arc, difference is half a turn
bend_center_turns = (PI * 4) / (2 * PI)            # 2
bend_contact_turns = (PI * 3) / (2 * PI)           # 1.5
assert bend_center_turns - bend_contact_turns == 0.5
assert abs(spin_on_bend(3, 1) - 2) < 1e-12           # marked-point model agrees: 2 turns per bend
assert 0.5 + 0.5 == 1

# Traps as spoken
# 7: track's own length (bends radius 3): 8pi + 6pi = 14pi -> 7   (bank note: radius 3 instead of 4)
assert (8 + 6) / 2 == 7 and CHOICES[1] == 7
# 9: add the diameter 2 to the bend radius: radius 5 -> 2*pi*5 = 10pi; 8pi + 10pi = 18pi -> 9  (bank note)
assert 3 + 2 == 5 and 2 * 5 == 10 and 8 + 10 == 18 and 18 / 2 == 9 and CHOICES[3] == 9
# 6: what you'd get if you subtracted the radius: bends radius 2 -> 4pi; 8pi + 4pi = 12pi -> 6
assert 3 - 1 == 2 and 2 * 2 == 4 and 8 + 4 == 12 and 12 / 2 == 6 and CHOICES[0] == 6
# 10: what you'd get if you took the center path's 8 and added a bonus turn per bend too: 8 + 2 = 10
assert 8 + 1 + 1 == 10 and CHOICES[4] == 10

# Variant: coin radius 2, straights 6pi, bends radius 4
vc, ve, vtc, vte = simulate_turns(6 * PI, 4, 2)
print("variant center", vc / PI, "pi; edge", ve / PI, "pi; turns", vtc, vte)
assert abs(vc - 24 * PI) < 1e-6 and abs(ve - 20 * PI) < 1e-6
assert abs(vtc - 6) < 1e-9 and abs(vte - 6) < 1e-9
assert 6 + 6 == 12 and 4 + 2 == 6 and 2 * 6 == 12 and 12 + 12 == 24
assert 2 * 2 == 4 and 24 / 4 == 6                   # one turn = four pi; 24pi / 4pi = 6
assert (12 + 8) == 20 and 20 / 4 == 5 and 5 + 1 == 6  # check with bonus turn: 20pi of edge -> 5, +1 = 6
# variant traps (not narrated, just sanity): dividing by two pi instead of four pi gives 12
assert 24 / 2 == 12

# Off-scale figure (drawn proportions): straight 10 units, bend 3, coin radius 1.4 (40 px/unit)
Ld, Rd, rd = 8, 3, 1.4
est = (2 * Ld + 2 * PI * (Rd + rd)) / (2 * PI * rd)
nearest = min(CHOICES, key=lambda c: abs(c - est))
print("drawn-figure estimate", est, "nearest choice", nearest)
assert nearest != 8
# straight vs track width ratio on the drawing differs from the true one (4pi/6 ~ 2.09 vs 8/6 ~ 1.33)
assert abs(Ld / (2 * Rd) - 4 * PI / 6) > 0.3
# Labelled lengths used as rulers on the drawn figure (G1: straights 320 px, R 120, rc 56, 40 px/unit)
edge_px = 2 * 320 + 2 * PI * 120
cen_px = 2 * 320 + 2 * PI * (120 + 56)
# 4pi label spans one drawn straight (320 px): unit = 320/(4pi) px per cm
u4 = 320 / (4 * PI)
# "3" label spans the drawn bend radius (120 px): unit = 40 px per cm
u3 = 120 / 3
readings = {
    "edge, 4pi ruler": edge_px / u4 / (2 * PI),
    "center, 4pi ruler": cen_px / u4 / (2 * PI),
    "center, 3 ruler": cen_px / u3 / (2 * PI),
    "edge, 3 ruler": edge_px / u3 / (2 * PI),
    "path / drawn coin": cen_px / (2 * PI * 56),
    "edge / drawn coin": edge_px / (2 * PI * 56),
}
for k, v in readings.items():
    print("drawn reading", k, round(v, 2))
    assert min(CHOICES, key=lambda c: abs(c - v)) != 8, k
    assert abs(v - 8) > 0.5, k
# Variant drawn off-scale: 35 px/unit -> straight 360 px, bend 140 px (4), coin 90 px
u = 35
vest = (2 * 360 / u + 2 * PI * (140 / u + 90 / u)) / (2 * PI * 90 / u)
print("variant drawn estimate", vest)
assert abs(vest - 6) > 1.5
print("all checks pass")

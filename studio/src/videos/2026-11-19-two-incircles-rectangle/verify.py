"""Verify 2026-11-19-two-incircles-rectangle (amc_practice_amc8_geometry_template:c1-825).

A 16 by 12 rectangle is cut along a diagonal into two right triangles; each gets its incircle.
How far apart are the two points where the circles touch the diagonal?
Choices 0, 2, 4, 6, 8; correct_index = 2 (4).

Corners (maths coords, y up): A(0,0) bottom-left, B(W,0) bottom-right, C(W,H) top-right, D(0,H) top-left.
Diagonal AC. Lower triangle ABC (right angle at B) -> circle touches AC at P.
Upper triangle ADC (right angle at D) -> circle touches AC at Q.
"""
from math import hypot, isclose, sqrt

CHOICES = [0, 2, 4, 6, 8]
CORRECT_INDEX = 2


def incircle(p1, p2, p3):
    """Incenter and radius (weighted by opposite sides)."""
    a = hypot(p2[0] - p3[0], p2[1] - p3[1])
    b = hypot(p1[0] - p3[0], p1[1] - p3[1])
    c = hypot(p1[0] - p2[0], p1[1] - p2[1])
    s = a + b + c
    cx = (a * p1[0] + b * p2[0] + c * p3[0]) / s
    cy = (a * p1[1] + b * p2[1] + c * p3[1]) / s
    area = abs((p2[0] - p1[0]) * (p3[1] - p1[1]) - (p3[0] - p1[0]) * (p2[1] - p1[1])) / 2
    return (cx, cy), area / (s / 2)


def foot(pt, a, b):
    """Distance from a, along segment ab, of the foot of the perpendicular from pt."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = hypot(dx, dy)
    return ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / L


def setup(W, H):
    A, B, C, D = (0, 0), (W, 0), (W, H), (0, H)
    (o1, r1), (o2, r2) = incircle(A, B, C), incircle(A, D, C)
    AP, AQ = foot(o1, A, C), foot(o2, A, C)   # touch point = foot of the radius on the diagonal
    return dict(A=A, B=B, C=C, D=D, o1=o1, o2=o2, r1=r1, r2=r2, AP=AP, AQ=AQ, d=hypot(W, H))


# ---------- the question ----------
g = setup(16, 12)
gap = abs(g["AP"] - g["AQ"])
assert isclose(gap, 4) and CHOICES[CORRECT_INDEX] == 4, gap

# Solution 1: diagonal, corner square, equal tangents
assert 16**2 + 12**2 == 400 == 20**2 and isclose(g["d"], 20)
r = (16 + 12 - 20) / 2
assert 28 - 2 * r == 20 and 2 * r == 8 and r == 4
assert isclose(g["r1"], 4) and isclose(g["r2"], 4)
assert isclose(g["o1"][0], 12) and isclose(g["o1"][1], 4)      # lower center: r from B's two sides
assert isclose(g["o2"][0], 4) and isclose(g["o2"][1], 8)       # upper center
# lower circle touches AB at (12,0) and BC at (16,4)
assert 16 - r == 12 and 12 - r == 8
assert isclose(g["AP"], 16 - r) and isclose(20 - g["AP"], 12 - r)   # A to P = 12, C to P = 8
# upper circle: side from A is AD = 12, so A to Q = 12 - r = 8, C to Q = 16 - r = 12
assert isclose(g["AQ"], 12 - r) and isclose(20 - g["AQ"], 16 - r)
assert 12 - 8 == 4

# Solution 2: half turn about the center (8,6) maps A->C, B->D, lower circle -> upper, P -> Q
rot = lambda p: (16 - p[0], 12 - p[1])
assert rot(g["A"]) == g["C"] and rot(g["B"]) == g["D"]
assert isclose(rot(g["o1"])[0], g["o2"][0]) and isclose(rot(g["o1"])[1], g["o2"][1])
assert isclose(20 - g["AQ"], g["AP"])           # Q is 12 from C
mid = 20 / 2
assert mid == 10 and isclose(g["AP"] - mid, 2) and isclose(mid - g["AQ"], 2) and 2 + 2 == 4

# Solution 3: gap = (16 - r) - (12 - r) = 16 - 12 for ANY r, and for any rectangle = long - short
for rr in [1, 2, 3, 4, 5.5]:
    assert (16 - rr) - (12 - rr) == 4
for W in range(1, 40):
    for H in range(1, W + 1):
        s = setup(W, H)
        assert isclose(abs(s["AP"] - s["AQ"]), W - H, abs_tol=1e-9), (W, H)
        assert isclose(s["r1"], s["r2"])

# Point coordinates for the builder (true scale, units)
P = (g["AP"] * 16 / 20, g["AP"] * 12 / 20)
Q = (g["AQ"] * 16 / 20, g["AQ"] * 12 / 20)
assert isclose(P[0], 9.6) and isclose(P[1], 7.2) and isclose(Q[0], 6.4) and isclose(Q[1], 4.8)

# ---------- traps ----------
# A (0): diagonal as a mirror line -> both circles touch at one spot. Mirror of B over AC is D only in a square.
def reflect(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    fx, fy = a[0] + t * dx, a[1] + t * dy
    return (2 * fx - p[0], 2 * fy - p[1])
Bm = reflect((16, 0), (0, 0), (16, 12))
assert not (isclose(Bm[0], 0, abs_tol=1e-9) and isclose(Bm[1], 12))   # B's mirror is not D here
Bsq = reflect((10, 0), (0, 0), (10, 10))
assert isclose(Bsq[0], 0, abs_tol=1e-9) and isclose(Bsq[1], 10)       # it is D in a square
sq = setup(10, 10)
assert isclose(sq["AP"], sq["AQ"])        # square: same spot, gap 0
assert CHOICES[0] == 0
# B (2): P measured from the middle only: 12 - 10
assert isclose(g["AP"] - mid, 2) and CHOICES[1] == 2
# D (6): would need each point 3 from the middle; they are 2
assert 3 + 3 == 6 and CHOICES[3] == 6 and not isclose(g["AP"] - mid, 3)
# E (8): the shorter piece A to Q
assert isclose(g["AQ"], 8) and CHOICES[4] == 8
# Radius equals gap here by luck (any 3:4 rectangle); 15 x 8 breaks it
assert isclose(g["r1"], gap)

# ---------- variant: 15 by 8 ----------
v = setup(15, 8)
assert 8**2 + 15**2 == 289 == 17**2 and isclose(v["d"], 17)
rv = (15 + 8 - 17) / 2
assert 23 - 2 * rv == 17 and 2 * rv == 6 and rv == 3 and isclose(v["r1"], 3)
assert isclose(v["AP"], 15 - 3) and isclose(v["AQ"], 8 - 3)     # 12 and 5
vgap = abs(v["AP"] - v["AQ"])
assert isclose(vgap, 7) and 15 - 8 == 7 and 12 - 5 == 7 and not isclose(vgap, v["r1"])

# ---------- off-scale figure before the pause ----------
# Drawn as 16 wide x 14 tall (e.g. 320 x 280 px), labels still say 16 and 12.
os_ = setup(16, 14)
drawn_gap = abs(os_["AP"] - os_["AQ"])   # in drawn units (width 16)
meas_by_16 = drawn_gap * 16 / 16          # ruler from the "16" label
meas_by_12 = drawn_gap * 12 / 14          # ruler from the "12" label
for m in (meas_by_16, meas_by_12):
    nearest = min(CHOICES, key=lambda c: abs(c - m))
    assert nearest != 4, m
print(f"off-scale 16x14: r={os_['r1']:.3f}, A->P={os_['AP']:.3f}, A->Q={os_['AQ']:.3f}, "
      f"centers {tuple(round(x,3) for x in os_['o1'])} {tuple(round(x,3) for x in os_['o2'])}, "
      f"measured gap {meas_by_16:.2f} (by 16) / {meas_by_12:.2f} (by 12)")
P2 = tuple(round(os_["AP"] / os_["d"] * c, 3) for c in (16, 14))
Q2 = tuple(round(os_["AQ"] / os_["d"] * c, 3) for c in (16, 14))
print(f"off-scale touch points P={P2} Q={Q2}, diagonal {os_['d']:.3f}")
# The bank SVG is to scale (192 x 144 px, r = 48): measuring it gives exactly 4, so don't show it before the pause.
bank_gap_px = abs(setup(192, 144)["AP"] - setup(192, 144)["AQ"])
assert isclose(bank_gap_px / 192 * 16, 4)

# Variant figure before its pause: drawn 15 wide x 11 tall (labels 15 and 8); measured gap must not be near 7
ov = setup(15, 11)
og = abs(ov["AP"] - ov["AQ"])
for m in (og * 15 / 15, og * 8 / 11):
    assert abs(m - 7) > 2, m
print(f"variant off-scale 15x11: r={ov['r1']:.3f}, centers {tuple(round(x,3) for x in ov['o1'])} "
      f"{tuple(round(x,3) for x in ov['o2'])}, P={tuple(round(ov['AP']/ov['d']*c,3) for c in (15,11))} "
      f"Q={tuple(round(ov['AQ']/ov['d']*c,3) for c in (15,11))}, measured {og:.2f} / {og*8/11:.2f}")

print("all checks pass: answer 4 (C); variant 15 x 8 -> 7")

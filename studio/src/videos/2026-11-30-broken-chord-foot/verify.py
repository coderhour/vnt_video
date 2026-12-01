"""Verify amc_practice_amc10_geometry_template:c2-042 (broken chord, AB = 8, BC = 14, find CF).

Run: python3 verify.py   (asserts everything; prints the figure coordinates for the brief)
"""
import math

CHOICES = [3, 7, 11, 15, 22]
CORRECT_INDEX = 2


def setup(ab, bc, R, rot=0.0):
    """Points on a circle of radius R (centre O = origin), A, B, C in order (counterclockwise),
    chord AB = ab, chord BC = bc. Returns dict of points; M = midpoint of arc A-B-C, F = foot from M to line BC."""
    tab = 2 * math.asin(ab / (2 * R))  # central angle of arc AB (the one not containing C)
    tbc = 2 * math.asin(bc / (2 * R))
    assert tab + tbc < 2 * math.pi
    a0 = rot
    P = lambda t: (R * math.cos(t), R * math.sin(t))
    A, B, C = P(a0), P(a0 + tab), P(a0 + tab + tbc)
    M = P(a0 + (tab + tbc) / 2)  # midpoint of arc A->B->C
    # foot of perpendicular from M to line BC
    bx, by = C[0] - B[0], C[1] - B[1]
    s = ((M[0] - B[0]) * bx + (M[1] - B[1]) * by) / (bx * bx + by * by)
    F = (B[0] + s * bx, B[1] + s * by)
    return dict(A=A, B=B, C=C, M=M, F=F, s=s)


d = lambda p, q: math.dist(p, q)


def cf(ab, bc, R, rot=0.0):
    g = setup(ab, bc, R, rot)
    return d(g["C"], g["F"]), d(g["B"], g["F"]), g


# 1. Numeric check of the answer for many radii and rotations (the answer must not depend on them).
for R in [7.0001, 7.5, 8, 10, 13, 25, 100]:
    for rot in [0, 0.7, 2.1, 4.4]:
        c, b, g = cf(8, 14, R, rot)
        assert abs(c - 11) < 1e-9, (R, c)
        assert abs(b - 3) < 1e-9
        assert 0 < g["s"] < 1  # F lies between B and C
        # MA = MC (arc midpoint), MB = MP with P on BC, CP = AB
        assert abs(d(g["M"], g["A"]) - d(g["M"], g["C"])) < 1e-9
assert CHOICES[CORRECT_INDEX] == 11
print("answer CF = 11 (choice C), BF = 3: OK")

# 2. Solution 1 (cut and match): P on BC with CP = AB = 8.
for R in [7.5, 8, 10, 40]:
    g = setup(8, 14, R)
    B, C, M, A = g["B"], g["C"], g["M"], g["A"]
    t = (14 - 8) / 14  # BP = 6 -> P at 6/14 of the way from B to C
    Pp = (B[0] + t * (C[0] - B[0]), B[1] + t * (C[1] - B[1]))
    assert abs(d(C, Pp) - 8) < 1e-9 and abs(d(B, Pp) - 6) < 1e-9
    # triangles MAB and MCP congruent: MA=MC, AB=CP, and MB=MP
    assert abs(d(M, A) - d(M, C)) < 1e-9
    assert abs(d(M, B) - d(M, Pp)) < 1e-9
    # angle MAB = angle MCP (inscribed angles on chord MB)
    def ang(p, v, q):
        u1 = (p[0] - v[0], p[1] - v[1]); u2 = (q[0] - v[0], q[1] - v[1])
        return math.degrees(math.acos((u1[0] * u2[0] + u1[1] * u2[1]) / (math.hypot(*u1) * math.hypot(*u2))))
    assert abs(ang(M, A, B) - ang(M, C, Pp)) < 1e-9
    # F is the midpoint of BP (isosceles MBP)
    F = g["F"]
    assert abs(d(B, F) - 3) < 1e-9 and abs(d(F, Pp) - 3) < 1e-9
print("solution 1: P with CP = 8, MB = MP, BF = FP = 3, CF = 8 + 3 = 11: OK")

# 3. Solution 2 (broken chord theorem): CF = (AB + BC) / 2 whenever BC > AB.
for ab, bc in [(8, 14), (5, 13), (3, 4), (1, 9), (6, 6.5)]:
    for R in [max(ab, bc) / 2 + 0.01, 10, 30]:
        c, b, g = cf(ab, bc, R)
        assert abs(c - (ab + bc) / 2) < 1e-9
        assert abs(b - (bc - ab) / 2) < 1e-9
# special case AB = BC: M = B, F = B, CF = BC
c, b, g = cf(10, 10, 9)
assert abs(b) < 1e-9 and abs(c - 10) < 1e-9
print("solution 2: broken chord theorem CF = (AB+BC)/2, and the AB = BC check: OK")

# 4. Traps
assert 14 - 11 == 3            # BF, not CF
assert 14 / 2 == 7             # half of BC (as if M were the midpoint of arc BC)
assert 8 + 14 / 2 == 15        # AB + half of BC
assert 8 + 14 == 22            # whole broken chord
# if M were the midpoint of the short arc BC, F would be the midpoint of BC:
R = 10
g = setup(8, 14, R)
tab = 2 * math.asin(8 / 20); tbc = 2 * math.asin(14 / 20)
Mbc = (R * math.cos(tab + tbc / 2), R * math.sin(tab + tbc / 2))
B, C = g["B"], g["C"]
s = ((Mbc[0] - B[0]) * (C[0] - B[0]) + (Mbc[1] - B[1]) * (C[1] - B[1])) / 14 ** 2
assert abs(s - 0.5) < 1e-9
print("traps: 3 = BF, 7 = half BC, 15 = 8 + 7, 22 = AB + BC: OK")

# 5. Variant: AB = 5, BC = 13, find BF.  CP = 5 -> BP = 8 -> BF = 4 (CF = 9).
for R in [6.5001, 8, 12, 50]:
    c, b, g = cf(5, 13, R)
    assert abs(b - 4) < 1e-9 and abs(c - 9) < 1e-9
assert (13 - 5) / 2 == 4 and (5 + 13) / 2 == 9
print("variant: AB = 5, BC = 13 -> BF = 4 (CF = 9): OK")

# 6. Figure coordinates for the builder (math units, y up; BC horizontal, centre below BC).
R = 9.0
tab = 2 * math.asin(8 / (2 * R)); tbc = 2 * math.asin(14 / (2 * R))
# rotate so that B and C are symmetric about the y axis: B at angle 90 - tbc/2, then mirror x so C is on the right
rot = math.pi / 2 - tbc / 2 - tab
g = setup(8, 14, R, rot)
# setup goes counterclockwise A->B->C; we want C on the right, so mirror x
mir = lambda p: (-p[0], p[1])
pts = {k: mir(v) for k, v in g.items() if k != "s"}
B, C = pts["B"], pts["C"]
t = 6 / 14
pts["P"] = (B[0] + t * (C[0] - B[0]), B[1] + t * (C[1] - B[1]))
assert abs(B[1] - C[1]) < 1e-9 and B[0] < 0 < C[0]
scale, cx, cy = 42, 620, 470  # 42 px per unit, centre O at screen (620, 470)
print(f"\nfigure: R = {R} units, O = (0,0); screen: {scale}px/unit, O at ({cx},{cy}), y down")
for k in ["A", "B", "M", "F", "P", "C"]:
    x, y = pts[k]
    print(f"  {k}: math ({x:7.3f}, {y:7.3f})  screen ({cx + scale * x:6.1f}, {cy - scale * y:6.1f})")
print(f"  circle radius {R * scale:.0f}px; MF = {d(pts['M'], pts['F']):.3f}, MB = {d(pts['M'], pts['B']):.3f}, "
      f"MA = MC = {d(pts['M'], pts['A']):.3f}")
# the figure must not mislead: MF must not look like it hits BC's midpoint (F at 3 of 14 from B)
assert abs(d(pts["B"], pts["F"]) - 3) < 1e-9
# angle at B between BA and BC should not look like a right angle
u = (pts["A"][0] - B[0], pts["A"][1] - B[1]); v = (C[0] - B[0], C[1] - B[1])
angB = math.degrees(math.acos((u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v))))
print(f"  angle ABC = {angB:.1f} deg")
assert abs(angB - 90) > 10
print("\nall checks passed")

# 7. Variant figure coordinates (AB = 5, BC = 13), same screen layout.
R = 8.0
tab = 2 * math.asin(5 / (2 * R)); tbc = 2 * math.asin(13 / (2 * R))
g = setup(5, 13, R, math.pi / 2 - tbc / 2 - tab)
pv = {k: mir(v) for k, v in g.items() if k != "s"}
B, C = pv["B"], pv["C"]
pv["P"] = (B[0] + 8 / 13 * (C[0] - B[0]), B[1] + 8 / 13 * (C[1] - B[1]))
assert abs(d(pv["B"], pv["F"]) - 4) < 1e-9 and abs(d(pv["C"], pv["P"]) - 5) < 1e-9
u = (pv["A"][0] - B[0], pv["A"][1] - B[1]); v = (C[0] - B[0], C[1] - B[1])
angBv = math.degrees(math.acos((u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v))))
assert abs(angBv - 90) > 10
print(f"\nvariant figure: R = {R} units, {scale}px/unit, O at ({cx},{cy}); angle ABC = {angBv:.1f} deg")
for k in ["A", "B", "M", "F", "P", "C"]:
    x, y = pv[k]
    print(f"  {k}: screen ({cx + scale * x:6.1f}, {cy - scale * y:6.1f})")
print(f"  circle radius {R * scale:.0f}px")

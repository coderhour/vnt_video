"""Verify every number, figure and claim in the Parallel lines and angles video (run: python3 verify.py).

Coordinates are maths coords (y UP), as in brief.md. Angles in degrees.

Example sources (Vantee quiz bank, /home/brad/code/vnt/priv/quiz_banks/; never presented as real AMC problems):
  Example 1  amc_practice_amc8_geometry_template:c1-011  (d1)  same-side angles, x = 118 (no choices shown)
  Example 2  amc_practice_amc8_geometry_template:c1-021  (d3)  zigzag A-P-Q-B, x = 55  (bank correct_index 1 = 55)
  Example 3  amc_practice_amc8_geometry_template:c1-042  (d4)  isosceles chain, x = 62 (bank correct_index 2 = 62)
"""
import math
import random

EPS = 1e-6


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def deg(v):
    return math.degrees(math.atan2(v[1], v[0])) % 360


def angle_at(p, a, b):
    """Angle APB in degrees (0..180)."""
    u, v = sub(a, p), sub(b, p)
    c = (u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v))
    return math.degrees(math.acos(max(-1, min(1, c))))


def ray_angle(u, v):
    """Angle between direction vectors u and v (0..180)."""
    return angle_at((0, 0), u, v)


def at_y(p, q, y):
    """Point on line pq at height y."""
    t = (y - p[1]) / (q[1] - p[1])
    return (p[0] + t * (q[0] - p[0]), y)


def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


def meet(p, d, q, e):
    """Intersection of lines p + t d and q + s e."""
    det = d[0] * (-e[1]) - d[1] * (-e[0])
    t = ((q[0] - p[0]) * (-e[1]) - (q[1] - p[1]) * (-e[0])) / det
    return (p[0] + t * d[0], p[1] + t * d[1])


def unit(a):
    return (math.cos(math.radians(a)), math.sin(math.radians(a)))


RIGHT, LEFT, UP_ = (1, 0), (-1, 0), (0, 1)


def eight_angles(T, U, tdir_down):
    """The 8 angles where a transversal with downward direction tdir_down crosses horizontal lines at T (top) and U.
    Keys: (crossing, spot) with spot in UL, UR, LL, LR."""
    down = tdir_down
    up = (-down[0], -down[1])
    out = {}
    for name in ("T", "U"):
        out[(name, "UR")] = ray_angle(RIGHT, up)
        out[(name, "UL")] = ray_angle(LEFT, up)
        out[(name, "LL")] = ray_angle(LEFT, down)
        out[(name, "LR")] = ray_angle(RIGHT, down)
    return out


# --- The formula in general: any transversal across two parallel (horizontal) lines -------------------------
random.seed(3)
for _ in range(2000):
    a = random.uniform(1, 179)                     # transversal's angle below rightward
    A8 = eight_angles((0, 5), (0, 0), unit(-a))
    sizes = sorted({round(v, 6) for v in A8.values()})
    assert len(sizes) <= 2 and abs(sum(sizes) - 180) < EPS or (len(sizes) == 1 and abs(sizes[0] - 90) < EPS)
    for s in ("UL", "UR", "LL", "LR"):            # corresponding (F): same spot, equal
        assert abs(A8[("T", s)] - A8[("U", s)]) < EPS
    assert abs(A8[("T", "LR")] - A8[("U", "UL")]) < EPS   # alternate (Z): between, opposite sides, equal
    assert abs(A8[("T", "LL")] - A8[("U", "UR")]) < EPS
    assert abs(A8[("T", "LR")] + A8[("U", "UR")] - 180) < EPS  # same-side (C): between, one side, 180
    assert abs(A8[("T", "LL")] + A8[("U", "UL")] - 180) < EPS
    # eyeball test (tips): with a != 90, two of the 8 are equal iff both acute or both obtuse
    if abs(a - 90) > 1e-3:
        for p in A8.values():
            for q in A8.values():
                assert (abs(p - q) < EPS) == ((p < 90) == (q < 90))

# --- Proof / says figure: m: y = 5, n: y = 0, transversal at 70 deg below rightward through T = (5, 5) ---------
T = (5.0, 5.0)
U = (5 + 5 / math.tan(math.radians(70)), 0.0)
assert abs(U[0] - 6.8199) < 1e-3                 # brief: U = (6.82, 0)
P8 = eight_angles(T, U, unit(-70))
assert abs(P8[("T", "LR")] - 70) < EPS and abs(P8[("T", "UL")] - 70) < EPS     # acute = blue, a
assert abs(P8[("T", "UR")] - 110) < EPS and abs(P8[("T", "LL")] - 110) < EPS   # obtuse = amber, 180 - a
assert 70 + 110 == 180                            # says L7-8 check
# proof: the two angles above m add to 180 (straight line); opposite angles equal (both + same neighbour = 180)
assert abs(P8[("T", "UL")] + P8[("T", "UR")] - 180) < EPS
assert abs((180 - P8[("T", "UR")]) - P8[("T", "LR")]) < EPS
# slide: translating line m by U - T along the transversal sends T to U and keeps every direction -> lands on n
shift = sub(U, T)
assert abs(T[1] + shift[1] - 0) < EPS and abs(deg(sub(U, T)) - (360 - 70)) < EPS

# --- Example 1 (c1-011): bank SVG coords / 20, y flipped: m y = 6, n y = 0 ---------------------------------------
t1, t2 = (83.6 / 20, 150.9 / 20), (180.2 / 20, -30.9 / 20)
Tm, Un = at_y(t1, t2, 6), at_y(t1, t2, 0)
assert abs(Tm[0] - 5.0) < 0.01 and abs(Un[0] - 8.19) < 0.01
down1 = sub(t2, t1)
up1 = sub(t1, t2)
g = ray_angle(RIGHT, down1)                        # below m, right of the transversal: the given 62
x1 = ray_angle(RIGHT, up1)                         # above n, right of the transversal: x
assert abs(g - 62) < 0.05 and abs(x1 - 118) < 0.05
assert 180 - 62 == 118                             # same-side (C) pair
# check line: 62 slides to "below n, right" (corresponding); its neighbour on n is x, a straight line
assert 62 + 118 == 180

# --- Example 2 (c1-021): true-scale bank coords / 25, y flipped (m y = 6, n y = 0) -------------------------------
sc = 25
A2, P2, Q2, B2 = (40 / sc, 6), (179.1 / sc, 93.8 / sc), (86.8 / sc, 33.9 / sc), (130.2 / sc, 0)
angA = ray_angle(RIGHT, sub(P2, A2))
x2 = angle_at(P2, A2, Q2)
angQ = angle_at(Q2, P2, B2)
angB = ray_angle(LEFT, sub(Q2, B2))
assert abs(angA - 22) < 0.1 and abs(angQ - 71) < 0.1 and abs(angB - 38) < 0.1 and abs(x2 - 55) < 0.1
# helper lines through P and Q (horizontal): Z's
topP = ray_angle(LEFT, sub(A2, P2))                # top part of x: Z with A's 22
botQ = ray_angle(RIGHT, sub(B2, Q2))               # bottom part of Q's angle: Z with B's 38
topQ = ray_angle(RIGHT, sub(P2, Q2))               # top part of Q's angle
botP = ray_angle(LEFT, sub(Q2, P2))                # bottom part of x: Z with topQ (transversal PQ)
assert abs(topP - 22) < 0.1 and abs(botQ - 38) < 0.1 and abs(topQ - 33) < 0.1 and abs(botP - 33) < 0.1
assert 71 - 38 == 33 and 22 + 33 == 55
choices2 = [49, 55, 60, 87, 131]
assert choices2[1] == 55                           # bank correct_index 1
# wrong choices, as the narration explains them
assert 22 + 38 == 60                               # end angles only, as if Q weren't there (one-bend rule misused)
assert 22 + 71 + 38 == 131                         # adds all three (bank choice note)
assert 71 - 22 == 49                               # pluses/minuses mixed up
assert 71 + 38 - 22 == 87
step_values = {22, 38, 71, 33, 55}
assert not ({49, 87} & step_values)                # "neither follows the Z's": not a value of any step

# Example 2 figure as DRAWN before/at the pause: off-scale (drawn A 28, x 70, Q 77, B 35; labels say 22/55/71/38)
OA = (1.0, 6.0)
OP = (OA[0] + 2.4 / math.tan(math.radians(28)), 3.6)
OQ = (OP[0] - 2.0 / math.tan(math.radians(42)), 1.6)
OB = (OQ[0] + 1.6 / math.tan(math.radians(35)), 0.0)
dA, dx, dQ, dB = (ray_angle(RIGHT, sub(OP, OA)), angle_at(OP, OA, OQ), angle_at(OQ, OP, OB),
                  ray_angle(LEFT, sub(OQ, OB)))
assert abs(dA - 28) < 1e-6 and abs(dx - 70) < 1e-6 and abs(dQ - 77) < 1e-6 and abs(dB - 35) < 1e-6
assert abs(dx - 55) > 10                            # the drawing doesn't measure out the answer
OFF2 = dict(A=OA, P=OP, Q=OQ, B=OB)

# --- Example 3 (c1-042): bank coords / 25, y flipped (m y = 4, n y = 0) -------------------------------------------
sc = 25
A3, B3, C3, D3, E3 = (0, 4), (103.6 / sc, 0), (144 / sc, 4), (211.4 / sc, 0), (264.6 / sc, 4)
assert abs(dist(A3, B3) - dist(A3, C3)) < 0.01 and abs(dist(B3, C3) - dist(B3, D3)) < 0.01
assert abs(dist(C3, D3) - dist(C3, E3)) < 0.01
assert abs(angle_at(A3, B3, C3) - 44) < 0.05 and abs(angle_at(E3, C3, D3) - 62) < 0.1


def chain(a):
    base1 = (180 - a) / 2                          # ABC isosceles, AB = AC
    cbd = base1                                     # Z: ACB = CBD
    base2 = (180 - cbd) / 2                         # BCD isosceles, BC = BD
    dce = base2                                     # Z: BDC = DCE
    return base1, base2, (180 - dce) / 2            # CDE isosceles, CD = CE


assert chain(44) == (68, 56, 62)
assert 180 - 44 == 136 and 136 / 2 == 68 and 180 - 68 == 112 and 112 / 2 == 56 and 180 - 56 == 124 and 124 / 2 == 62

# rebuild the chain from the rules alone (exact construction) and measure: x = 62
a = 44
Ab = (0.0, 4.0)
Bb = meet(Ab, unit(-a), (0, 0), RIGHT)               # AB leaves A at 44 below rightward m, meets n at B
# C on m (to the right of A) with AC = AB
Cb = (Ab[0] + dist(Ab, Bb), 4.0)
assert abs(angle_at(Ab, Bb, Cb) - 44) < EPS and abs(angle_at(Cb, Ab, Bb) - 68) < EPS
Db = (Bb[0] + dist(Bb, Cb), 0.0)                    # D on n with BD = BC (to the right)
assert abs(angle_at(Bb, Cb, Db) - 68) < EPS         # the Z: CBD = ACB
assert abs(angle_at(Db, Bb, Cb) - 56) < EPS
Eb = (Cb[0] + dist(Cb, Db), 4.0)                    # E on m with CE = CD
assert abs(angle_at(Cb, Db, Eb) - 56) < EPS         # the Z: DCE = BDC
assert abs(angle_at(Eb, Cb, Db) - 62) < EPS
choices3 = [44, 56, 62, 68, 118]
assert choices3[2] == 62                            # bank correct_index 2
assert 180 - 62 == 118                              # wrong choice: 180 minus the answer
# 44: copies A's angle to E; A and E's angles sit on different crossing lines (AB vs DE), no Z links them

# Example 3 figure as DRAWN before/at the pause: off-scale by a different apex angle (72 drawn, 44 labelled), but still
# honestly isosceles, built with the same rules, so the ticks are true of the drawing. Drawn x = 67.5 - 72/8 = 58.5.
dA3 = 72
_A = (0.0, 4.0)
_B = meet(_A, unit(-dA3), (0, 0), RIGHT)
_C = (_A[0] + dist(_A, _B), 4.0)
_D = (_B[0] + dist(_B, _C), 0.0)
_E = (_C[0] + dist(_C, _D), 4.0)
OFF3 = {k: (round(p[0], 2), round(p[1], 2)) for k, p in zip("ABCDE", (_A, _B, _C, _D, _E))}
assert OFF3 == dict(A=(0.0, 4.0), B=(1.3, 0.0), C=(4.21, 4.0), D=(6.24, 0.0), E=(8.7, 4.0))   # brief.md coords
O = OFF3
assert abs(dist(O["A"], O["B"]) - dist(O["A"], O["C"])) < 0.02 and abs(dist(O["B"], O["C"]) - dist(O["B"], O["D"])) < 0.02
assert abs(dist(O["C"], O["D"]) - dist(O["C"], O["E"])) < 0.02
dx3 = angle_at(O["E"], O["C"], O["D"])
assert abs(dx3 - 58.5) < 0.3 and abs(dx3 - 62) > 3 and abs(dx3 - 56) > 2   # between 56 and 62, singles out neither
assert abs(angle_at(O["A"], O["B"], O["C"]) - 72) < 0.3

# --- Trap 1 figure: top line y = 5, bottom line tilted up 8 deg, same transversal --------------------------------
tilt = 8
bot_dir = unit(tilt)
top_LR = ray_angle(RIGHT, unit(-70))
bot_LR = ray_angle(bot_dir, unit(-70))
assert abs(top_LR - 70) < EPS and abs(bot_LR - 78) < EPS   # "seventy up top, seventy-eight down below"

# --- Trap 3: in Example 3, A's 44 (lines AB, m) vs angle BDC = 56 at D (lines DC, n): different crossing lines
assert 44 != 56

# --- Pro tip 2: one bend between parallel lines, bend angle = the two end angles added ----------------------------
random.seed(11)
for _ in range(2000):
    al, be = random.uniform(5, 85), random.uniform(5, 85)
    A_, B_ = (0.0, 6.0), (random.uniform(-2, 2), 0.0)
    P_ = meet(A_, unit(-al), B_, unit(be))          # both end angles open to the right, toward the bend
    if not (0 < P_[1] < 6 and P_[0] > max(A_[0], B_[0])):
        continue
    assert abs(angle_at(P_, A_, B_) - (al + be)) < 1e-6
A_, B_ = (1.0, 6.0), (1.0, 0.0)
Pt = meet(A_, unit(-30), B_, unit(40))
assert abs(angle_at(Pt, A_, B_) - 70) < EPS and 30 + 40 == 70

if __name__ == "__main__":
    print("Ex2 off-scale coords:", {k: (round(v[0], 2), round(v[1], 2)) for k, v in OFF2.items()})
    print("Ex3 off-scale drawn angles: A %.1f, x %.1f" % (dA3, dx3))
    print("Ex3 true coords:", [(round(p[0], 2), round(p[1], 2)) for p in (A3, B3, C3, D3, E3)])
    print("Ex1 crossings:", (round(Tm[0], 2), 6), (round(Un[0], 2), 0))
    print("Bend tip P:", (round(Pt[0], 2), round(Pt[1], 2)))
    print("All checks passed.")

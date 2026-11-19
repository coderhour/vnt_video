"""Verify every number and figure in the Power of a Point video (run: python3 verify.py).

Prints the figure coordinates used in brief.md (maths units, y up, and screen px).
Example sources:
  Ex 1: bank amc_practice_amc10_mock_test_template:c1-194 (d1), same numbers, answer 11; shown WITHOUT choices.
  Ex 2: bank amc_practice_amc10_geometry_template:c1-564 (d3), same numbers, answer 17/2; choices REPLACED
        (bank: 13/2, 15/2, 17/2, 25/2, 29/2; ours: 15/2, 17/2, 23/2, 25/2, 17 so each wrong one has a known story).
  Ex 3: bank amc_practice_amc10_geometry_template:c3-005 (d4), same numbers and choices, answer 25 (A).
None of these is presented as a real AMC problem.
"""
from fractions import Fraction as F
from itertools import product
from math import acos, asin, atan2, cos, degrees, hypot, isclose, radians, sin, sqrt

EPS = 1e-9


def on_circle(p, o, r):
    return isclose(hypot(p[0] - o[0], p[1] - o[1]), r, abs_tol=1e-9)


def dist(p, q):
    return hypot(p[0] - q[0], p[1] - q[1])


def hits(P, ang_deg, r, O=(0.0, 0.0)):
    """Line through P with direction angle ang: signed parameters t1 < t2 of the circle hits."""
    u = (cos(radians(ang_deg)), sin(radians(ang_deg)))
    px, py = P[0] - O[0], P[1] - O[1]
    b = px * u[0] + py * u[1]
    c = px * px + py * py - r * r
    s = sqrt(b * b - c)
    return (-b - s, -b + s), u


def pt(P, u, t):
    return (P[0] + t * u[0], P[1] + t * u[1])


def screen(p, cx, cy, s):
    return (round(cx + s * p[0], 1), round(cy - s * p[1], 1))


def show(name, pts, cx, cy, s):
    print(f"\n{name}: screen X = {cx} + {s}*x, Y = {cy} - {s}*y")
    for k, p in pts.items():
        print(f"  {k:3s} ({p[0]:8.4f}, {p[1]:8.4f}) -> {screen(p, cx, cy, s)}")


# ---------------------------------------------------------------- the formula itself
# For a point P at distance d from the centre of a circle of radius r, every line through P that meets the
# circle twice gives |PX| * |PY| = |d^2 - r^2|; for P outside, a tangent gives PT^2 = d^2 - r^2.
for r, d in [(5, 3), (4.5, sqrt(8.25)), (3, 4.5), (3, 5), (6, sqrt(12))]:
    P = (-d, 0.0)
    for ang in range(-89, 90, 7):
        try:
            (t1, t2), u = hits(P, ang, r)
        except ValueError:
            continue
        assert isclose(abs(t1 * t2), abs(d * d - r * r), rel_tol=1e-9)
    if d > r:
        pt_len = sqrt(d * d - r * r)
        th = asin(r / d)  # tangent direction from P (P on the negative x-axis, O at origin)
        T = (-d + pt_len * cos(th), pt_len * sin(th))
        assert on_circle(T, (0, 0), r)
        # radius OT is perpendicular to PT
        assert abs((T[0]) * (T[0] + d) + T[1] * T[1]) < 1e-9

# ---------------------------------------------------------------- hook: r = 5, P at distance 3, product 16
r_h, P_h = 5.0, (-2.4, -1.8)
assert isclose(hypot(*P_h), 3.0) and 5 ** 2 - 3 ** 2 == 16
prods = []
for k in range(360):
    (t1, t2), u = hits(P_h, k * 0.5, r_h)
    prods.append(-t1 * t2)
assert all(isclose(p, 16.0) for p in prods)
# shortest pieces 2 and 8 (diameter through P), equal pieces 4 and 4 (chord perpendicular to OP)
assert 5 - 3 == 2 and 5 + 3 == 8 and 2 * 8 == 16 and 4 * 4 == 16 and isclose(sqrt(25 - 9), 4)
show("HOOK (r=5, rotating chord through P)", {"O": (0, 0), "P": P_h}, 470, 470, 66)

# ---------------------------------------------------------------- Figure I: inside, PA=2, PB=6, PC=3, PD=4 (r=4.2)
r_i = 4.2
d_i = sqrt(r_i ** 2 - 12)                       # power 12 = 2*6 = 3*4
phi = 150.0                                     # direction of P from O
u_ang = phi - degrees(acos(-2 / d_i))           # direction P -> B; P.u = -2 makes the pieces 2 (back, A) and 6 (forward, B)
w_ang = phi + degrees(acos(-0.5 / d_i))         # direction P -> D; P.w = -0.5 gives 3 (back, C) and 4 (forward, D)
P_i = (d_i * cos(radians(phi)), d_i * sin(radians(phi)))
(ta, tb), u = hits(P_i, u_ang, r_i)
(tc, td), w = hits(P_i, w_ang, r_i)
assert isclose(-ta, 2) and isclose(tb, 6) and isclose(-tc, 3) and isclose(td, 4), (ta, tb, tc, td)
A_i, B_i, C_i, D_i = pt(P_i, u, ta), pt(P_i, u, tb), pt(P_i, w, tc), pt(P_i, w, td)
for X in (A_i, B_i, C_i, D_i):
    assert on_circle(X, (0, 0), r_i)
assert 2 * 6 == 12 == 3 * 4
cross = (w_ang - u_ang) % 180
print(f"\nFigure I: chords cross at {cross:.1f} deg (not 90: no misleading right angle), AB dir {u_ang:.2f}, PD dir {w_ang:.2f}")
assert abs(cross - 90) > 15
show("FIGURE I (inside, 2/6/3/4)", {"O": (0, 0), "P": P_i, "A": A_i, "B": B_i, "C": C_i, "D": D_i}, 480, 470, 80)

# proof 1: triangles PAC and PDB are similar (A<->D, C<->B), ratio PA/PD = PC/PB = 1/2
def ang_at(V, X, Y):
    a = atan2(X[1] - V[1], X[0] - V[0]) - atan2(Y[1] - V[1], Y[0] - V[0])
    a = abs(degrees(a)) % 360
    return min(a, 360 - a)


assert isclose(ang_at(P_i, A_i, C_i), ang_at(P_i, D_i, B_i))          # vertical angles
assert isclose(ang_at(A_i, P_i, C_i), ang_at(D_i, P_i, B_i))          # same arc CB
assert isclose(ang_at(C_i, P_i, A_i), ang_at(B_i, P_i, D_i))          # same arc AD
assert isclose(dist(P_i, A_i) / dist(P_i, D_i), 0.5) and isclose(dist(P_i, C_i) / dist(P_i, B_i), 0.5)
assert isclose(dist(A_i, C_i) / dist(D_i, B_i), 0.5)
print("  angles: at P %.1f, at A = at D %.1f, at C = at B %.1f" % (
    ang_at(P_i, A_i, C_i), ang_at(A_i, P_i, C_i), ang_at(C_i, P_i, A_i)))

# shrink (x 1/2 about P), spin (180 deg about P), flip (across the bisector of angle APC) sends D->A, B->C
def rot180(X, c):
    return (2 * c[0] - X[0], 2 * c[1] - X[1])


def reflect(X, c, ang_deg):
    a = radians(ang_deg)
    vx, vy = X[0] - c[0], X[1] - c[1]
    ca, sa = cos(2 * a), sin(2 * a)
    return (c[0] + ca * vx + sa * vy, c[1] + sa * vx - ca * vy)


def scale(X, c, k):
    return (c[0] + k * (X[0] - c[0]), c[1] + k * (X[1] - c[1]))


dirPA = degrees(atan2(A_i[1] - P_i[1], A_i[0] - P_i[0]))
dirPC = degrees(atan2(C_i[1] - P_i[1], C_i[0] - P_i[0]))
bis = (dirPA + dirPC) / 2 if abs(dirPA - dirPC) < 180 else (dirPA + dirPC) / 2 + 180
D1, B1 = scale(D_i, P_i, 0.5), scale(B_i, P_i, 0.5)       # after the shrink
D2, B2 = rot180(D1, P_i), rot180(B1, P_i)                  # after the spin
D3, B3 = reflect(D2, P_i, bis), reflect(B2, P_i, bis)      # after the flip
assert dist(D3, A_i) < 1e-9 and dist(B3, C_i) < 1e-9
print(f"  ray PA {dirPA:.2f} deg, ray PC {dirPC:.2f} deg, bisector of APC {bis:.2f} deg")
show("  proof-1 moving copy of PDB", {"D1": D1, "B1": B1, "D2": D2, "B2": B2, "D3=A": D3, "B3=C": B3}, 480, 470, 80)

# ---------------------------------------------------------------- Figure O: outside, r = 3, PO = 4.5
r_o, d_o = 3.0, 4.5
P_o = (-d_o, 0.0)
(ta, tb), u = hits(P_o, -6.0, r_o)
(tc, td), w = hits(P_o, 30.0, r_o)
A_o, B_o, C_o, D_o = pt(P_o, u, ta), pt(P_o, u, tb), pt(P_o, w, tc), pt(P_o, w, td)
PA, PB, PC, PD = ta, tb, tc, td
assert 0 < PA < PB and 0 < PC < PD and isclose(PA * PB, PC * PD) and isclose(PA * PB, d_o ** 2 - r_o ** 2)
tan_ang = degrees(asin(r_o / d_o))
PT = sqrt(d_o ** 2 - r_o ** 2)
T_o = pt(P_o, (cos(radians(tan_ang)), sin(radians(tan_ang))), PT)
assert on_circle(T_o, (0, 0), r_o)
print(f"\nFigure O: PA {PA:.3f} PB {PB:.3f} PC {PC:.3f} PD {PD:.3f} product {PA*PB:.3f}; tangent dir {tan_ang:.2f} deg, PT {PT:.3f}")
show("FIGURE O (outside; secants at -6 and +30 deg, tangent at +41.81 deg)",
     {"O": (0, 0), "P": P_o, "A": A_o, "B": B_o, "C": C_o, "D": D_o, "T": T_o}, 560, 470, 82)
# proof 2: triangles PAD and PCB similar (P<->P, A<->C, D<->B); flip across bisector (12 deg) then scale PA/PC
assert isclose(ang_at(D_o, P_o, A_o), ang_at(B_o, P_o, C_o))         # same arc AC
k = PA / PC
C2, B2 = reflect(C_o, P_o, 12.0), reflect(B_o, P_o, 12.0)
C3, B3 = scale(C2, P_o, k), scale(B2, P_o, k)
assert dist(C3, A_o) < 1e-9 and dist(B3, D_o) < 1e-9
print(f"  proof-2: flip PCB across the 12 deg ray from P, then shrink by PA/PC = {k:.3f}")
show("  proof-2 moving copy of PCB", {"C2": C2, "B2": B2, "C3=A": C3, "B3=D": B3}, 560, 470, 82)
# tangent tilt (says3): the line through P turns from 30 deg to 41.81 deg; chord CD shrinks to the point T
for a in [30 + i * (tan_ang - 30) / 20 for i in range(20)]:
    (t1, t2), _ = hits(P_o, a, r_o)
    assert isclose(t1 * t2, PT ** 2)

# ---------------------------------------------------------------- Figure T: tangent proof, O origin, r = 3, P = (-5, 0)
P_t, r_t = (-5.0, 0.0), 3.0
T_t = (-1.8, 2.4)
A_t, B_t = (-3.0, 0.0), (3.0, 0.0)
assert on_circle(T_t, (0, 0), r_t) and abs((T_t[0] - 0) * (T_t[0] - P_t[0]) + T_t[1] * (T_t[1] - P_t[1])) < 1e-12
d_t = 5.0
assert dist(P_t, A_t) == d_t - r_t and dist(P_t, B_t) == d_t + r_t
assert (d_t - r_t) * (d_t + r_t) == d_t ** 2 - r_t ** 2
assert isclose(dist(P_t, T_t) ** 2, d_t ** 2 - r_t ** 2)
show("FIGURE T (tangent proof)", {"O": (0, 0), "P": P_t, "A": A_t, "B": B_t, "T": T_t}, 560, 470, 78)

# ---------------------------------------------------------------- "What it says" check: 2 x 6 = 12 = 3 x 4
assert 2 * 6 == 12 and 3 * 4 == 12

# ---------------------------------------------------------------- Example 1 (c1-194): AP=4, PB=6, CP=3 -> PD=8, CD=11
AP, PB_, CP = 4, 6, 3
PD_ = F(AP * PB_, CP)
assert AP * PB_ == 24 and PD_ == 8 and CP + PD_ == 11
assert AP + PB_ == 10 != CP + PD_       # trap 3: sums are not equal (10 vs 11)
# figure, to scale (no pause in Example 1): r = 6, power 24
r1 = 6.0
d1 = sqrt(r1 ** 2 - 24)
u1 = 0.0                                              # P -> B points right
phi1 = u1 + degrees(acos(-1 / d1))                    # pieces 4 (back, A) and 6 (forward, B)
w1 = phi1 - 360 + degrees(acos(-2.5 / d1))            # direction P -> D: pieces 3 (back, C) and 8 (forward, D)
P1 = (d1 * cos(radians(phi1)), d1 * sin(radians(phi1)))
(ta, tb), u = hits(P1, u1, r1)
(tc, td), w = hits(P1, w1, r1)
assert isclose(-ta, 4) and isclose(tb, 6) and isclose(-tc, 3) and isclose(td, 8), (ta, tb, tc, td, w1)
fig1 = {"O": (0, 0), "P": P1, "A": pt(P1, u, ta), "B": pt(P1, u, tb), "C": pt(P1, w, tc), "D": pt(P1, w, td)}
print(f"\nExample 1 chords cross at {(w1 - u1) % 180:.1f} deg")
show("EXAMPLE 1 (to scale, r=6)", fig1, 440, 470, 56)

# ---------------------------------------------------------------- Example 2 (c1-564): PT=10, PA=5, dist(O, AB)=4 -> r=17/2
PT2, PA2, h2 = 10, 5, 4
PB2 = F(PT2 ** 2, PA2)
AB2 = PB2 - PA2
AM2 = AB2 / 2
r2sq = AM2 ** 2 + h2 ** 2
assert PB2 == 20 and AB2 == 15 and AM2 == F(15, 2) and r2sq == F(289, 4) == F(225, 4) + F(64, 4)
r2 = F(17, 2)
assert r2 ** 2 == r2sq
# full construction to scale: secant on the x-axis, P origin
O2 = (float(PA2 + AM2), float(h2))
Ptrue = (0.0, 0.0)
assert isclose(hypot(*O2) ** 2 - float(r2) ** 2, PT2 ** 2)             # power of P = PT^2
for X in ((PA2, 0.0), (float(PB2), 0.0)):
    assert on_circle(X, O2, float(r2))
# the choices (ours) and their stories
choices2 = [F(15, 2), F(17, 2), F(23, 2), F(25, 2), F(17)]
assert choices2[1] == r2
assert choices2[0] == AM2                                     # stop at AM
assert choices2[2] == AM2 + h2                                # add AM and OM instead of Pythagoras
assert choices2[3] ** 2 == AM2 ** 2 + PT2 ** 2                # use the tangent 10 as the distance OM
assert choices2[4] == 2 * r2                                  # the diameter
assert len(set(choices2)) == 5 and choices2 == sorted(choices2)
# off-scale figure for the whole example (valid geometry, different proportions): r = 4, O 2 above the line, PA = 4
rs, hs, pas = 4.0, 2.0, 4.0
half = sqrt(rs ** 2 - hs ** 2)
Os = (pas + half, hs)
As, Bs, Ms = (pas, 0.0), (pas + 2 * half, 0.0), (pas + half, 0.0)
pts = sqrt(hypot(*Os) ** 2 - rs ** 2)
# tangent point above: angle of PO plus the tangent half-angle
ang = atan2(Os[1], Os[0]) + asin(rs / hypot(*Os))
Ts = (pts * cos(ang), pts * sin(ang))
assert on_circle(Ts, Os, rs) and on_circle(As, Os, rs) and on_circle(Bs, Os, rs)
assert abs((Ts[0] - Os[0]) * Ts[0] + (Ts[1] - Os[1]) * Ts[1]) < 1e-9
print(f"\nExample 2 off-scale drawing: drawn PT/PA = {pts / pas:.2f} (true 2), drawn AM/OM = {half / hs:.2f} (true 1.875), "
      f"drawn r/OM = {rs / hs:.2f} (true 2.125)")
show("EXAMPLE 2 (OFF-SCALE, whole example)", {"P": (0, 0), "A": As, "B": Bs, "M": Ms, "O": Os, "T": Ts}, 110, 640, 52)

# ---------------------------------------------------------------- Example 3 (c3-005): AE=8, CE=22, BD=48, AC perp BD -> R=25
AE, CE, BD = 8, 22, 48
prod = AE * CE
assert prod == 176
pairs = [(x, BD - x) for x in range(1, BD) if x * (BD - x) == prod]
assert pairs == [(4, 44), (44, 4)]
assert 4 * 44 == 176 and 4 + 44 == 48
AC = AE + CE
AM3, EM3 = F(AC, 2), F(AC, 2) - AE
BN3, EN3 = F(BD, 2), F(BD, 2) - 4
assert AC == 30 and AM3 == 15 and EM3 == 7 and BN3 == 24 and EN3 == 20
R2 = AM3 ** 2 + EN3 ** 2
assert R2 == 625 == 225 + 400 and BN3 ** 2 + EM3 ** 2 == 625 == 576 + 49
R3 = 25
assert R3 ** 2 == R2
# true construction: E origin, AC on x-axis, BD on y-axis; check all four points on one circle and convex order
E = (0.0, 0.0)
A3, C3_, B3_, D3_ = (-8.0, 0.0), (22.0, 0.0), (0.0, 4.0), (0.0, -44.0)
O3 = (7.0, -20.0)
for X in (A3, B3_, C3_, D3_):
    assert on_circle(X, O3, 25)
angs = [atan2(X[1] - O3[1], X[0] - O3[0]) for X in (A3, B3_, C3_, D3_)]
order = sorted(range(4), key=lambda i: angs[i])
pos = [order.index(i) for i in range(4)]                 # position of A, B, C, D when sorted by angle about O
steps = {(pos[(i + 1) % 4] - pos[i]) % 4 for i in range(4)}
assert steps in ({1}, {3})                                 # A, B, C, D are consecutive around the circle (one direction)
# convex ABCD: diagonals AC and BD cross at E, which is between A and C and between B and D
assert A3[0] < 0 < C3_[0] and D3_[1] < 0 < B3_[1]
choices3 = [25, 26, 27, 30, 35]
assert choices3[0] == R3
assert choices3[1] == CE + 4                 # glue CE and BE together
assert choices3[2] == EM3 + EN3              # add the centre's distances 7 and 20 to the two chords
assert choices3[3] == AC                     # take the chord AC as the radius
assert choices3[4] == AM3 + EN3              # add 15 and 20 instead of Pythagoras
# brute force: no other radius fits with BE, DE integers (they must be 4, 44)
sols = set()
for be in range(1, 48):
    de = 48 - be
    if be * de != 176:
        continue
    o = (F(CE - AE, 2), F(be - de, 2))
    rr = (F(-AE) - o[0]) ** 2 + o[1] ** 2
    assert (F(0) - o[0]) ** 2 + (F(be) - o[1]) ** 2 == rr
    sols.add(rr)
assert sols == {625}
# off-scale figure (valid geometry): circle r = 5 at origin, E = (-2, 2.5), AC horizontal, BD vertical
rr3, Ex, Ey = 5.0, -2.0, 2.5
hx = sqrt(rr3 ** 2 - Ey ** 2)
hy = sqrt(rr3 ** 2 - Ex ** 2)
fig3 = {"O": (0, 0), "E": (Ex, Ey), "A": (-hx, Ey), "C": (hx, Ey), "B": (Ex, hy), "D": (Ex, -hy),
        "M": (0.0, Ey), "N": (Ex, 0.0)}
for k_ in "ABCD":
    assert on_circle(fig3[k_], (0, 0), rr3)
dAE, dCE = Ex + hx, hx - Ex
dBE, dDE = hy - Ey, hy + Ey
print(f"\nExample 3 off-scale drawing: drawn AE {dAE:.2f}, CE {dCE:.2f} (ratio {dCE/dAE:.2f}, true 2.75); BE {dBE:.2f}, DE {dDE:.2f} "
      f"(ratio {dDE/dBE:.2f}, true 11); drawn R/AE = {rr3/dAE:.2f} (true 3.125)")
assert dAE < dCE and dBE < dDE
show("EXAMPLE 3 (OFF-SCALE, whole example)", fig3, 440, 470, 66)

# ---------------------------------------------------------------- traps
assert 4 * (4 + 5) == 36 and 4 * 5 == 20           # trap 1: near piece x WHOLE line, not x the inside part
assert sqrt(36) == 6                               # trap 2: PT^2 = 36 so PT = 6
assert 4 + 6 == 10 and 3 + 8 == 11                 # trap 3: sums differ, products match (24 = 24)

# ---------------------------------------------------------------- pro tips
# two tangents from P are equal: both squares equal the power d^2 - r^2
for d, r in [(5, 3), (4.5, 3)]:
    th = asin(r / d)
    L = sqrt(d * d - r * r)
    T1 = (-d + L * cos(th), L * sin(th))
    T2 = (-d + L * cos(-th), L * sin(-th))
    assert on_circle(T1, (0, 0), r) and on_circle(T2, (0, 0), r) and isclose(dist((-d, 0), T1), dist((-d, 0), T2))
assert 5 ** 2 - 3 ** 2 == 16                       # the hook circle
print("\nall checks passed")

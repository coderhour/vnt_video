"""verify.py: 2026-12-15-crease-touches-diameter (amc_practice_amc10_mock_test_template:c2-120).
Disk radius r, center O=(0,0), A=(-r,0), B=(r,0), P on AB with AP=a. Fold along a line; the folded edge
(mirror image of the cut-off arc) must touch line AB at P and nowhere else. Find the crease length."""
import math
from fractions import Fraction as F

def brute_crease(r, a, steps=1440):
    """Grid over crease lines x*cos(t)+y*sin(t)=d. NOTE: uses the tangent-centre condition (mirror center = (Px, +-r)),
    so uniqueness here is analytic; folded_arc_ok() is the independent sampled check of touching-without-crossing."""
    Px = -r + a
    # grid search: mirror circle (center 2d*n, radius r) must be tangent to AB at P -> center (Px, +-r)
    res = []
    for i in range(steps):
        t = 2 * math.pi * i / steps
        for j in range(1, 400):
            d = r * j / 400
            Ox, Oy = 2 * d * math.cos(t), 2 * d * math.sin(t)
            err = abs(Ox - Px) + abs(abs(Oy) - r)
            if err < 0.05:
                res.append((err, t, d))
    res.sort()
    # the best two grid hits are the two mirror folds (up / down); both give the same length
    lengths = {round(2 * math.sqrt(r * r - d * d), 1) for err, t, d in res[:2]}
    return lengths

def exact(r, a):
    OP = r - a
    OO2 = OP ** 2 + r ** 2
    crease2 = 4 * r ** 2 - OO2
    return OP, OO2, crease2

def folded_arc_ok(r, a, up=True):
    """Exact geometry: fold so mirror center is (-r+a, +-r). Check the folded arc touches y=0 only at P,
    and P lies on the folded arc (P is on O's side of the crease)."""
    Px = -r + a
    Ox, Oy = Px, (r if up else -r)
    L = math.hypot(Ox, Oy); nx, ny = Ox / L, Oy / L; d = L / 2
    ys, touch = [], []
    for k in range(200000):
        th = 2 * math.pi * k / 200000
        x, y = r * math.cos(th), r * math.sin(th)
        s = x * nx + y * ny - d
        if s > 0:
            fx, fy = x - 2 * s * nx, y - 2 * s * ny
            ys.append(fy if up else -fy)
            if abs(fy) < 1e-6:
                touch.append(fx)
    assert min(ys) > -1e-9, "folded arc crosses AB"
    assert min(ys) < 1e-6, "folded arc does not reach AB"
    assert all(abs(x - Px) < 1e-2 for x in touch), touch
    # P on O's side of the crease
    assert Px * nx + 0 * ny < d
    return 2 * math.sqrt(r * r - d * d), (nx, ny, d)

# ---- main question: r=5, AP=2 ----
r, a = 5, 2
OP, OO2, c2 = exact(r, a)
assert OP == 3 and OO2 == 34 and c2 == 66          # O P = three; O O' squared = 9 + 25 = 34; crease^2 = 100 - 34
assert 3 ** 2 + 5 ** 2 == 34
half2 = F(25) - F(34, 4)
assert half2 == F(66, 4)                            # half crease squared = 25 - 34/4 = 66/4
assert 4 * half2 == 100 - 34 == 66                  # doubling the half: one hundred minus thirty-four
L_up, (nx, ny, d) = folded_arc_ok(r, a, True)
L_dn, _ = folded_arc_ok(r, a, False)
assert abs(L_up - math.sqrt(66)) < 1e-9 and abs(L_dn - math.sqrt(66)) < 1e-9
assert abs(d - math.sqrt(34) / 2) < 1e-12          # crease sits root 34 over 2 from O
bl = brute_crease(r, a)
assert bl == {round(math.sqrt(66), 1)}, bl
choices = {"A": math.sqrt(34), "B": math.sqrt(66), "C": 2 * math.sqrt(17), "D": math.sqrt(71), "E": 5 * math.sqrt(3)}
correct_index = 1
assert list(choices)[correct_index] == "B" and abs(choices["B"] - L_up) < 1e-12
assert len({round(v, 6) for v in choices.values()}) == 5

# rhombus route: OXO'Y side 5, diagonals d1^2 + d2^2 = 4*25 = 100
assert 4 * 5 ** 2 == 100 and 100 - 34 == 66

# ---- traps (as spoken) ----
assert abs(choices["A"] - math.sqrt(OO2)) < 1e-12                 # A = O O' (distance between centers)
OP_bad = 2; OO2_bad = OP_bad ** 2 + 25                              # D: O P taken as 2
assert OO2_bad == 29 and 100 - OO2_bad == 71 and abs(choices["D"] - math.sqrt(71)) < 1e-12
assert 5 - 2 == 3                                                   # "O P is five minus two, three"
dE = F(5, 2)                                                        # E: crease halfway between center and edge
assert 4 * (25 - dE ** 2) == 75 and abs(choices["E"] - math.sqrt(75)) < 1e-12
# edge folded onto the center: mirror of O... the edge point R at distance 5 lands on O, crease is its bisector at 5/2
assert (2 * math.sqrt(17)) ** 2 - 68 < 1e-9                         # C = root 68
assert 25 - 8 == 17 and abs(2 * math.sqrt(25 - 8) - choices["C"]) < 1e-12   # "used eight instead of 34/4"
assert choices["C"] > choices["B"] and choices["C"] - choices["B"] < 0.15     # "a hair too long"

# ---- variant: r=4, AP=1 ----
vr, va = 4, 1
vOP, vOO2, vc2 = exact(vr, va)
assert vOP == 3 and vOO2 == 9 + 16 == 25 and math.isqrt(vOO2) == 5
assert 4 * 16 - 25 == vc2 == 39 and 4 * 16 == 64
vL, _ = folded_arc_ok(vr, va, True)
assert abs(vL - math.sqrt(39)) < 1e-9
assert brute_crease(vr, va) == {round(math.sqrt(39), 1)}

# ---- pre-pause figure: drawn OFF scale (OP_draw = 1.5, labels still say 5 and 2) ----
OPd = 1.5
Ld = math.sqrt(4 * 25 - (OPd ** 2 + 25))
def nearest(x):
    return min(choices, key=lambda k: abs(choices[k] - x))
APd, PBd = 5 - OPd, 5 + OPd
rulers = {"radius 5 (unit)": Ld, "AP labelled 2": Ld / APd * 2, "PB known 8": Ld / PBd * 8, "diameter 10": Ld / 10 * 10}
for name, est in rulers.items():
    print(f"pre-pause ruler {name}: crease reads {est:.3f} -> nearest {nearest(est)}")
    assert nearest(est) != "B"

# ---- screen coordinates (unit 60 px, O at (620,520), y up -> screen y down) ----
U, CX, CY = 60, 620, 520
def S(x, y):
    return (round(CX + U * x, 1), round(CY - U * y, 1))
def crease_ends(r, OPx):
    Ox, Oy = -OPx, r
    L = math.hypot(Ox, Oy); nx, ny = Ox / L, Oy / L; d = L / 2
    h = math.sqrt(r * r - d * d)
    mx, my = d * nx, d * ny
    return (mx - h * ny, my + h * nx), (mx + h * ny, my - h * nx), (mx, my)
for label, OPx in (("TO SCALE (solutions)", 3), ("OFF SCALE (pre-pause)", OPd)):
    X, Y, M = crease_ends(5, OPx)
    print(label, "P", S(-OPx, 0), "O'", S(-OPx, 5), "crease ends", S(*X), S(*Y), "midpoint M", S(*M))
print("O", S(0, 0), "A", S(-5, 0), "B", S(5, 0), "radius px", 5 * U)
print("answer sqrt66 =", math.sqrt(66), "variant sqrt39 =", math.sqrt(39))
print("ALL CHECKS PASSED")

# variant pre-pause chord in brief: (393.0,442.0)-(806.6,369.1) on radius-4 disk at 60 px/unit
vlen = math.hypot(806.6 - 393.0, 369.1 - 442.0) / 60
assert abs(vlen - 7.0) < 0.02 and abs(vlen - math.sqrt(39)) > 0.7
print("variant pre-pause chord", round(vlen, 3), "units vs answer", round(math.sqrt(39), 3))

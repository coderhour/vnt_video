"""verify.py for amc_practice_amc8_geometry_template:c1-084 (AB = BC = CD, ABC = 76, BCD = 148, find BPC).
Builds the quadrilateral from coordinates and measures every angle the narration states."""
import math

CHOICES = [52, 68, 76, 104, 112]
CORRECT_INDEX = 4


def build(abc, bcd, L=300.0, B=(0.0, 0.0)):
    """Math coords (y up). B at origin, C to the right, A and D above BC."""
    C = (B[0] + L, B[1])
    A = (B[0] + L * math.cos(math.radians(abc)), B[1] + L * math.sin(math.radians(abc)))
    d = math.radians(180 - bcd)
    D = (C[0] + L * math.cos(d), C[1] + L * math.sin(d))
    return A, B, C, D


def ang(P, Q, R):
    """angle PQR in degrees"""
    v = (P[0] - Q[0], P[1] - Q[1]); w = (R[0] - Q[0], R[1] - Q[1])
    c = (v[0] * w[0] + v[1] * w[1]) / (math.hypot(*v) * math.hypot(*w))
    return math.degrees(math.acos(max(-1, min(1, c))))


def inter(P1, P2, P3, P4):
    x1, y1 = P1; x2, y2 = P2; x3, y3 = P3; x4, y4 = P4
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
    u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / den
    assert 0 < t < 1 and 0 < u < 1, "diagonals must cross inside"
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def convex(pts):
    s = [cross(pts[i], pts[(i + 1) % 4], pts[(i + 2) % 4]) for i in range(4)]
    return all(x > 0 for x in s) or all(x < 0 for x in s)


def solve(abc, bcd):
    A, B, C, D = build(abc, bcd)
    assert convex([A, B, C, D])
    P = inter(A, C, B, D)
    return dict(A=A, B=B, C=C, D=D, P=P,
                BCA=ang(B, C, A), BAC=ang(B, A, C), CBD=ang(C, B, D), CDB=ang(C, D, B),
                BPC=ang(B, P, C), APB=ang(A, P, B), ABP=ang(A, B, P), PCD=ang(P, C, D),
                BAD=ang(B, A, D), CDA=ang(C, D, A), ABC=ang(A, B, C), BCD=ang(B, C, D))


def close(x, y):
    return abs(x - y) < 1e-6


# ---- main question ----
s = solve(76, 148)
assert close(s["ABC"], 76) and close(s["BCD"], 148)
# sol1: isosceles ABC -> 180 - 76 = 104, half = 52
assert 180 - 76 == 104 and 104 / 2 == 52
assert close(s["BCA"], 52) and close(s["BAC"], 52)
# isosceles BCD -> 180 - 148 = 32, half = 16
assert 180 - 148 == 32 and 32 / 2 == 16
assert close(s["CBD"], 16) and close(s["CDB"], 16)
# triangle BPC: 52 + 16 = 68, 180 - 68 = 112
assert 52 + 16 == 68 and 180 - 68 == 112
assert close(s["BPC"], 112)
assert CHOICES[CORRECT_INDEX] == 112
# sol2 (halves): base angle = 90 - half the top. half of 76 = 38, half of 148 = 74; 38 + 74 = 112
assert 76 / 2 == 38 and 148 / 2 == 74 and 90 - 38 == 52 and 90 - 74 == 16 and 38 + 74 == 112
# general formula BPC = (ABC + BCD)/2 holds for many shapes
for a in range(30, 150, 7):
    for c in range(60, 175, 9):
        try:
            t = solve(a, c)
        except AssertionError:
            continue
        assert close(t["BPC"], (a + c) / 2), (a, c)
# check via exterior angle of triangle ABP (used in the check line): ABP = 76 - 16 = 60, 60 + 52 = 112
assert close(s["ABP"], 60) and 76 - 16 == 60 and 60 + 52 == 112
# check line: 52 + 16 + 112 = 180
assert 52 + 16 + 112 == 180

# ---- traps ----
# 52: angle BCA itself (bank note)
assert CHOICES[0] == 52 and close(s["BCA"], 52)
# 68: 52 + 16, added instead of taken from 180 (bank note); it is the OTHER crossing angle APB
assert CHOICES[1] == 68 and close(s["APB"], 68)
# 76: "what you'd get if you thought the crossing angle matched angle ABC" (not in bank notes)
assert CHOICES[2] == 76
# 104: 180 - 76 (bank note); that's the two base angles of ABC together: 52 + 52
assert CHOICES[3] == 104 and 180 - 76 == 104 and 52 + 52 == 104

# ---- variant: AB = BC = CD, ABC = 64, BCD = 136 ----
v = solve(64, 136)
assert 180 - 64 == 116 and 116 / 2 == 58 and close(v["BCA"], 58)
assert 180 - 136 == 44 and 44 / 2 == 22 and close(v["CBD"], 22)
assert 58 + 22 == 80 and 180 - 80 == 100
assert close(v["BPC"], 100)
assert 64 / 2 == 32 and 136 / 2 == 68 and 32 + 68 == 100
VARIANT_ANSWER = 100

# ---- off-scale pre-pause figure: drawn ABC = 70, BCD = 130 ----
f = solve(70, 130)
drawn = f["BPC"]
nearest = min(CHOICES, key=lambda c: abs(c - drawn))
print("off-scale figure: drawn BPC = %.1f, nearest choice %d" % (drawn, nearest))
assert nearest != 112
for k in ("BAD", "CDA", "APB", "BCA", "CBD"):
    print("  drawn %s = %.1f" % (k, f[k]))
    assert abs(f[k] - 90) > 8, k  # no accidental right angle

# bank SVG (to scale?): A(61.4,30) B(30,156) C(159.9,156) D(270,87.2); y down -> flip
bank = {k: (x, -y) for k, (x, y) in dict(A=(61.4, 30), B=(30, 156), C=(159.9, 156), D=(270, 87.2)).items()}
bP = inter(bank["A"], bank["C"], bank["B"], bank["D"])
print("bank SVG: ABC = %.1f, BCD = %.1f, BPC = %.1f  (to scale -> redraw)" % (
    ang(bank["A"], bank["B"], bank["C"]), ang(bank["B"], bank["C"], bank["D"]), ang(bank["B"], bP, bank["C"])))

# screen coordinates (1920x1080, y down) for the brief
def screen(abc, bcd, L, Bx, By):
    A, B, C, D = build(abc, bcd, L)
    P = inter(A, C, B, D)
    return {k: (round(Bx + p[0], 1), round(By - p[1], 1)) for k, p in dict(A=A, B=B, C=C, D=D, P=P).items()}

print("pre-pause (off-scale 70/130), L=300, B=(560,760):", screen(70, 130, 300, 560, 760))
print("true shape (76/148), L=300, B=(560,760):", screen(76, 148, 300, 560, 760))
vd = solve(60, 160)
assert abs(vd["BPC"] - VARIANT_ANSWER) >= 10
for k in ("BAD", "CDA", "APB", "BPC"):
    assert abs(vd[k] - 90) > 8, k
print("variant (64/136, off-scale drawn 60/160), L=300, B=(560,760):", screen(60, 160, 300, 560, 760),
      "drawn BPC = %.1f" % vd["BPC"], {k: round(vd[k], 1) for k in ("BAD", "CDA", "APB")})
print("variant true (64/136):", screen(64, 136, 300, 560, 760))
print("ALL CHECKS PASS: answer 112 (E), variant 100")

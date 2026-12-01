"""Verification for amc_practice_amc10_geometry_template:c2-041 (2026-11-30-touch-point-lines-gap).

Right triangle ABC, angle C = 90, BC = 8, CA = 15, AB = 17. Incircle touches BC at D, CA at E, AB at F.
AD, BE, CF meet at G (Gergonne point). Find IG (I = incenter). Bank answer: index 2 = 39/37.
"""
from fractions import Fraction as F
import math
import json
import subprocess


def intersect(P, Q, R, S):
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = P, Q, R, S
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    assert d != 0
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def on_line(P, Q, X):
    return (Q[0] - P[0]) * (X[1] - P[1]) - (Q[1] - P[1]) * (X[0] - P[0]) == 0


def exact_sqrt(s):
    a, b = math.isqrt(s.numerator), math.isqrt(s.denominator)
    return F(a, b) if a * a == s.numerator and b * b == s.denominator else None


def solve(a, b):
    """Right angle at C=(0,0), B=(a,0), A=(0,b). Returns dict of everything."""
    c = math.isqrt(a * a + b * b)
    assert c * c == a * a + b * b
    C, B, A = (F(0), F(0)), (F(a), F(0)), (F(0), F(b))
    # equal tangents: x from C, (a-x)+(b-x)=c
    x = F(a + b - c, 2)
    tC, tB, tA = x, a - x, b - x
    r = x  # little square CDIE: radius = tangent from the right-angle corner
    I = (r, r)
    # check I really is equidistant from all three sides (incenter)
    dist_hyp = abs(b * I[0] + a * I[1] - a * b) / F(c)
    assert dist_hyp == r and I[0] == r and I[1] == r
    D, E = (tC, F(0)), (F(0), tC)
    Fp = (A[0] + tA / c * (B[0] - A[0]), A[1] + tA / c * (B[1] - A[1]))
    assert (Fp[0] - I[0]) ** 2 + (Fp[1] - I[1]) ** 2 == r * r  # F is on the circle
    G = intersect(A, D, B, E)
    assert on_line(C, Fp, G)  # the third segment passes through G too
    # balance weights: 1 / tangent piece
    wA, wB, wC = 1 / tA, 1 / tB, 1 / tC
    W = wA + wB + wC
    Gw = ((wA * A[0] + wB * B[0] + wC * C[0]) / W, (wA * A[1] + wB * B[1] + wC * C[1]) / W)
    assert Gw == G
    dx, dy = I[0] - G[0], I[1] - G[1]
    return dict(c=c, tA=tA, tB=tB, tC=tC, r=r, I=I, D=D, E=E, F=Fp, G=G, w=(wA, wB, wC), dx=dx, dy=dy,
                d2=dx * dx + dy * dy)


# ---------- main question ----------
m = solve(8, 15)
assert (m["tC"], m["tB"], m["tA"]) == (3, 5, 12)
assert m["r"] == 3 and m["I"] == (3, 3)
assert m["D"] == (3, 0) and m["E"] == (0, 3)
assert m["F"] == (F(96, 17), F(75, 17))
assert m["G"] == (F(96, 37), F(75, 37))
# line AD: y = 15 - 5x ; line BE: y = 3 - 3x/8 ; 12 = 37x/8
for X in [(F(0), F(15)), (F(3), F(0)), m["G"]]:
    assert X[1] == 15 - 5 * X[0]
for X in [(F(8), F(0)), (F(0), F(3)), m["G"]]:
    assert X[1] == 3 - F(3, 8) * X[0]
assert F(37, 8) * F(96, 37) == 12 and 5 - F(3, 8) == F(37, 8)
assert 15 - 5 * F(96, 37) == F(75, 37)
# weights x60 = 5, 12, 20, total 37; every balance product = 60
wA, wB, wC = (w * 60 for w in m["w"])
assert (wA, wB, wC) == (5, 12, 20) and wA + wB + wC == 37
assert wB * 5 == wC * 3 == 60  # at D: BD=5, DC=3
assert wC * 3 == wA * 12 == 60  # at E: CE=3, EA=12
assert wA * 12 == wB * 5 == 60  # at F: AF=12, FB=5
assert F(12 * 8, 37) == m["G"][0] and F(5 * 15, 37) == m["G"][1]
# gaps: I = (111/37, 111/37)
assert F(111, 37) == 3
assert (m["dx"], m["dy"]) == (F(15, 37), F(36, 37))
assert (15, 36, 39) == (3 * 5, 3 * 12, 3 * 13) and 15**2 + 36**2 == 39**2
IG = exact_sqrt(m["d2"])
assert IG == F(39, 37)

# bank check
q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc10_geometry_template:c2-041"], capture_output=True, text=True, check=True).stdout)
choices = [F(26, 37), F(33, 37), F(39, 37), F(45, 37), F(52, 37)]
assert choices.index(IG) == q["correct_index"] == 2

# ---------- traps ----------
# G is not the center: line AD at x=3 has height 0 (that's D), not 3
assert 15 - 5 * 3 == 0 != 3
up, across = F(36, 37), F(15, 37)
# 26/37, 33/37 shorter than the up gap alone
assert F(26, 37) < up and F(33, 37) < up
# 52/37 longer than across + up (51/37)
assert across + up == F(51, 37) < F(52, 37)
# 45/37 would need across gap 27/37 (27-36-45 = 9*(3,4,5))
assert 45**2 - 36**2 == 27**2 and (27, 36, 45) == (9 * 3, 9 * 4, 9 * 5) and 27 != 15
# D put 5 from C (swapped) gives something not among the choices
G_bad = intersect((F(0), F(15)), (F(5), F(0)), (F(8), F(0)), (F(0), F(3)))
d_bad = exact_sqrt((G_bad[0] - 3) ** 2 + (G_bad[1] - 3) ** 2)
assert d_bad not in choices

# ---------- variant: 3-4-5 ----------
v = solve(3, 4)
assert (v["tC"], v["tB"], v["tA"]) == (1, 2, 3) and v["I"] == (1, 1)
assert tuple(w * 6 for w in v["w"]) == (2, 3, 6) and sum(w * 6 for w in v["w"]) == 11
assert v["G"] == (F(9, 11), F(8, 11))
assert F(3 * 3, 11) == v["G"][0] and F(2 * 4, 11) == v["G"][1]
assert (v["dx"], v["dy"]) == (F(2, 11), F(3, 11))
assert v["d2"] == F(13, 121)  # distance = sqrt(13)/11
print("variant distance = sqrt(13)/11 ~", math.sqrt(13) / 11)

# ---------- figure check (screen mapping used in the brief) ----------
def scr(p):
    return (160 + 45 * float(p[0]), 800 - 45 * float(p[1]))

print("A", scr((0, 15)), "B", scr((8, 0)), "C", scr((0, 0)))
print("I", scr(m["I"]), "r px", 45 * 3, "D", scr(m["D"]), "E", scr(m["E"]))
print("F", scr(m["F"]), "G", scr(m["G"]), "IG px", 45 * float(IG))
print("ALL CHECKS PASSED: IG = 39/37 (choice C)")

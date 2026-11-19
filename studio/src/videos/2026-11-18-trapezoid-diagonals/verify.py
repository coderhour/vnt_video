"""Verify 2026-11-18-trapezoid-diagonals (amc_practice_amc8_geometry_template:c1-318).

Trapezoid ABCD, AB = 4 parallel to DC = 10, diagonals meet at P, area(APB) = 8.
Area of the trapezoid = 98 (choice D, index 3).
Exact arithmetic with Fractions; shoelace areas on real coordinates, plus random
trapezoids (any slant) to show the answer doesn't depend on the drawing.
"""
from fractions import Fraction as F
import random

CHOICES = [56, 70, 84, 98, 112]
CORRECT_INDEX = 3


def area(*pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(F(s)) / 2


def meet(p1, p2, p3, p4):
    """Intersection of line p1p2 with line p3p4 (exact)."""
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = F((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def solve(ab, dc, apb, shift=F(1)):
    """Build the trapezoid: A=(shift,0), B=(shift+ab,0), D=(0,h), C=(dc,h) (maths y up)."""
    ab, dc, apb = F(ab), F(dc), F(apb)
    h1 = 2 * apb / ab                 # P's height above AB
    r = dc / ab                       # scale factor CPD : APB
    h = h1 + h1 * r                   # whole height
    A, B, D, C = (shift, 0), (shift + ab, 0), (0, h), (dc, h)
    P = meet(A, C, B, D)
    pieces = dict(APB=area(A, P, B), BPC=area(B, P, C), CPD=area(C, P, D), APD=area(A, P, D))
    assert P[1] == h1, (P, h1)
    assert pieces["APB"] == apb
    return dict(A=A, B=B, C=C, D=D, P=P, h1=h1, r=r, h=h, pieces=pieces,
                total=area(A, B, C, D), formula=(ab + dc) / 2 * h)


# ---------- the question ----------
s = solve(4, 10, 8)
print("figure coords (units, y up):", {k: tuple(map(float, s[k])) for k in "ABCDP"})
assert s["P"] == (F(25, 7), 4)
# Solution 1: heights
assert s["h1"] == 4                          # 1/2 * 4 * h1 = 8 -> h1 = 4  (1/2*4 = 2, 2*h1 = 8)
assert s["r"] == F(5, 2)                     # 10/4 = 2 1/2
assert s["h1"] * s["r"] == 10                # P is 10 below DC
assert s["h"] == 14                          # 4 + 10
assert F(4 + 10, 2) == 7
assert s["formula"] == 98 and s["total"] == 98
# similarity: AP:PC = BP:PD = 4:10
A, B, C, D, P = (s[k] for k in "ABCDP")
d2 = lambda u, v: (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2
assert d2(P, C) == F(25, 4) * d2(A, P) and d2(P, D) == F(25, 4) * d2(B, P)
# Solution 2: pieces 8 -> 20 -> 50, step x 5/2
pc = s["pieces"]
assert pc["BPC"] == 8 * F(5, 2) == 20
assert pc["APD"] == 20
assert pc["CPD"] == 20 * F(5, 2) == 50
assert sum(pc.values()) == 8 + 20 + 20 + 50 == 98
assert CHOICES[CORRECT_INDEX] == 98
# not a misleading figure: diagonals not perpendicular, legs not equal
assert (C[0] - A[0]) * (D[0] - B[0]) + (C[1] - A[1]) * (D[1] - B[1]) != 0
assert d2(A, D) != d2(B, C)
print("pieces:", {k: int(v) for k, v in pc.items()}, "total", s["total"])

# shape doesn't matter: random slants give the same pieces and total
random.seed(1)
for _ in range(200):
    t = solve(4, 10, 8, shift=F(random.randint(-40, 80), 10))
    assert t["total"] == 98 and t["pieces"] == pc

# ---------- traps (bank has no choice_notes: "what you'd get if ...") ----------
avg = F(4 + 10, 2)
traps = {
    56: avg * (4 + 4),             # A: P halfway up -> height 4 + 4 = 8, 7 x 8
    70: avg * 10,                  # B: P's 10-to-the-top used as the whole height, 7 x 10
    84: (10 - 4) * s["h"],         # C: ten minus four (6) in place of the average 7, 6 x 14
    112: 8 * s["h"],               # E: triangle APB's area 8 times the height 14
}
for want, got in traps.items():
    assert got == want, (want, got)
assert 10 - 4 == 6 and s["h"] == 14
assert sorted(list(traps) + [98]) == sorted(CHOICES) and len(set(CHOICES)) == 5
print("traps:", {k: int(v) for k, v in traps.items()})

# ---------- variant: AB = 6, DC = 9, area(APB) = 12 ----------
v = solve(6, 9, 12)
assert F(6, 2) == 3 and v["h1"] == 4          # 1/2*6 = 3, 3*h1 = 12
assert v["r"] == F(3, 2)                      # 9/6 = 1 1/2
assert v["h1"] * v["r"] == 6 and v["h"] == 10
assert 6 + 9 == 15 and 15 * 10 == 150 and F(150, 2) == 75
assert v["total"] == 75 and v["formula"] == 75
vp = v["pieces"]
assert (vp["APB"], vp["BPC"], vp["APD"], vp["CPD"]) == (12, 18, 18, 27)
assert 12 * F(3, 2) == 18 and 18 * F(3, 2) == 27 and 12 + 18 + 18 + 27 == 75
print("variant coords (units, y up):", {k: tuple(map(float, v[k])) for k in "ABCDP"})
print("variant:", {k: int(x) for k, x in vp.items()}, "total", v["total"])
print("all checks pass")

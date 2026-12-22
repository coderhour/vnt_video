"""Checks for 2026-12-22-trapezoid-midpoint-bowtie (amc_practice_amc10_geometry_template:c1-249)."""
from fractions import Fraction as F


def inter(p1, p2, p3, p4):
    """Intersection of line p1p2 with line p3p4 (exact)."""
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    a = x1 * y2 - y1 * x2
    b = x3 * y4 - y3 * x4
    return ((a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d)


def area(*pts):
    s = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return abs(F(s)) / 2


def solve(ab, dc, total, offset):
    h = F(2 * total, ab + dc)
    A, B = (F(0), F(0)), (F(ab), F(0))
    D, C = (F(offset), h), (F(offset + dc), h)
    assert area(A, B, C, D) == total
    E = ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2)
    P = inter(A, E, B, D)
    G = inter(A, E, D, C)
    return dict(h=h, A=A, B=B, C=C, D=D, E=E, P=P, G=G, ABP=area(A, B, P), ABD=area(A, B, D), ABE=area(A, B, E))


# --- main question: answer independent of where the top side sits (any offset, incl. negative / slanted both ways)
offs = [F(k, 4) for k in range(-40, 41)]
answers = {solve(12, 8, 120, o)["ABP"] for o in offs}
assert answers == {27}, answers
choices = [24, 27, 30, 32, 36]
assert choices.index(27) == 1  # correct_index 1 = B

r = solve(12, 8, 120, 2)  # the bank figure: D at x = 2 (px 70 = 30 + 2*20), C at x = 10
assert r["h"] == 12 and r["ABD"] == 72
assert r["G"] == (F(22), F(12))            # CG = 22 - 10 = 12 = AB, DG = 20
assert r["G"][0] - r["C"][0] == 12 and r["G"][0] - r["D"][0] == 20
B, D, P = r["B"], r["D"], r["P"]
t = (P[1] - B[1]) / (D[1] - B[1])          # BP / BD
assert t == F(3, 8)                        # BP : PD = 3 : 5
assert P[1] == F(9, 2)                     # P's height
assert F(3, 8) * 72 == 27
assert r["ABE"] == 36                      # choice E is also [ABE]
# AP : PE = 3 : 1 (AE is half of AG, AP = 3/8 AG)
A, E, G = r["A"], r["E"], r["G"]
assert (P[0] - A[0]) / (E[0] - A[0]) == F(3, 4)
# bank figure pixels: x_px = 30 + 20x, y_px = 270 - 20y
px = lambda p: (30 + 20 * p[0], 270 - 20 * p[1])
assert px(r["P"]) == (195, 180) and px(r["E"]) == (250, 150)
assert px(r["C"]) == (230, 30) and px(r["D"]) == (70, 30)

# --- solution 2: right trapezoid D = (0, 12), C = (8, 12)
r2 = solve(12, 8, 120, 0)
assert r2["E"] == (10, 6)
assert r2["P"] == (F(15, 2), F(9, 2))
y = F(12) / (F(5, 3) + 1)                  # 5/3 y + y = 12
assert y == F(9, 2) and F(8, 3) * y == 12
assert F(1, 2) * 12 * y == 27
assert r2["P"][0] + r2["P"][1] == 12 and r2["P"][0] == F(5, 3) * r2["P"][1]

# --- traps: area = 6 * P's height
heights = {c: F(c, 6) for c in choices}
assert heights == {24: 4, 27: F(9, 2), 30: 5, 32: F(16, 3), 36: 6}
assert F(72, 3) == 24 and F(120, 4) == 30 and F(72, 2) == 36

# --- variant: AB = 8, DC = 4, area 60 -> 16
va = {solve(8, 4, 60, o)["ABP"] for o in offs}
assert va == {16}, va
v = solve(8, 4, 60, 2)
assert v["h"] == 10 and v["ABD"] == 40
assert v["G"][0] - v["C"][0] == 8 and v["G"][0] - v["D"][0] == 12
assert (v["P"][1]) / v["h"] == F(2, 5) and v["P"][1] == 4
assert F(2, 5) * 40 == 16 and F(1, 2) * 8 * 4 == 16

# --- brute-ish sweep: the formula AB/(2AB+DC) * [ABD] holds generally
for ab in range(2, 15):
    for dc in range(1, ab):
        for o in (-3, 0, 1, 5):
            s = solve(ab, dc, 10 * (ab + dc), F(o))
            assert s["ABP"] == F(ab, 2 * ab + dc) * s["ABD"]
print("all checks pass: answer 27 (B), variant 16")

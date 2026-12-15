"""Verify amc_practice_amc10_mock_test_template:c2-127 (pentagon star area) and the variant.

Regular pentagon ABCDE (A top, then B, C, D, E clockwise on screen), area 1.
P = AC n BE (near B), Q = AD n BE (near E). Point triangle at A = APQ, notch at side AB = ABP.
"""
import math
import sympy as sp

s5 = sp.sqrt(5)
phi = (1 + s5) / 2

# ---------- numeric geometry (shoelace on real coordinates) ----------
def verts(cx=0.0, cy=0.0, R=1.0):
    # screen coords, y down; A at top, then clockwise on screen
    out = []
    for k in range(5):
        ang = math.radians(-90 + 72 * k)
        out.append((cx + R * math.cos(ang), cy + R * math.sin(ang)))
    return out

def inter(p1, p2, p3, p4):
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))

def area(poly):
    s = 0
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2

def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])

A, B, C, D, E = verts()
V = [A, B, C, D, E]
big = area(V)
# inner pentagon: diagonal k meets diagonal k+1 ... compute all 5 crossings
diags = [(V[i], V[(i + 2) % 5]) for i in range(5)]
inner = []
for i in range(5):
    p = inter(*diags[i], *diags[(i + 1) % 5])
    inner.append(p)
# sort inner around centre
inner.sort(key=lambda p: math.atan2(p[1], p[0]))
inner_area = area(inner)

P = inter(A, C, B, E)
Q = inter(A, D, B, E)
point_tri = area([A, P, Q])
notch = area([A, B, P])
star_num = (inner_area + 5 * point_tri) / big
# star as the union outline (10-gon) as a second check
star_poly = []
for i in range(5):
    star_poly.append(V[i])
    # crossing between tip i and tip i+1: the inner vertex nearest side V[i]V[i+1]
    mid = ((V[i][0] + V[(i + 1) % 5][0]) / 2, (V[i][1] + V[(i + 1) % 5][1]) / 2)
    star_poly.append(min(inner, key=lambda p: dist(p, mid)))
assert abs(area(star_poly) / big - star_num) < 1e-12
assert abs((inner_area + 5 * point_tri + 5 * notch) - big) < 1e-12   # pieces tile the pentagon

# side 1 lengths
side = dist(A, B)
d = dist(B, E) / side
BP = dist(B, P) / side
PQ = dist(P, Q) / side
BQ = dist(B, Q) / side
assert abs(d - float(phi)) < 1e-12                     # diagonal = phi
assert abs(BQ - 1) < 1e-12                             # B to far crossing = side
assert abs(BP - float(1 / phi)) < 1e-12                # outer piece 1/phi = phi - 1
assert abs(PQ - float(2 - phi)) < 1e-12                # middle piece 2 - phi = 1/phi^2
assert abs(BP / PQ - float(phi)) < 1e-12               # pieces phi : 1 : phi
assert abs(point_tri / notch - float(1 / phi)) < 1e-12 # shared corner A, bases PQ : BP
# angle checks: each corner 108 = 36+36+36; triangle ABQ has 72 at A and Q
def ang(o, p, q):
    v1 = (p[0] - o[0], p[1] - o[1]); v2 = (q[0] - o[0], q[1] - o[1])
    return math.degrees(math.acos((v1[0]*v2[0] + v1[1]*v2[1]) / (math.hypot(*v1) * math.hypot(*v2))))
# ang(o, p, q) = angle at o
assert abs(ang(A, E, B) - 108) < 1e-9                  # corner A
assert abs(ang(B, A, E) - 36) < 1e-9                   # ear ABE base angle
assert all(abs(x - 36) < 1e-9 for x in (ang(A, B, C), ang(A, C, D), ang(A, D, E)))  # 108 = 36+36+36
assert abs(ang(B, A, Q) - 36) < 1e-9 and abs(ang(A, B, Q) - 72) < 1e-9 and abs(ang(Q, A, B) - 72) < 1e-9  # ABQ: BQ = BA
assert abs(ang(A, B, P) - 36) < 1e-9 and abs(ang(B, A, P) - 36) < 1e-9 and abs(ang(P, A, B) - 108) < 1e-9  # ABP ~ ear

# ---------- exact (sympy) ----------
assert sp.simplify(phi**2 - phi - 1) == 0
assert sp.simplify(1 / phi - (phi - 1)) == 0
assert sp.simplify(1 / phi**2 - (2 - phi)) == 0
assert sp.simplify(2 - phi - (3 - s5) / 2) == 0
inner_ex = sp.nsimplify(sp.expand((2 - phi) ** 2))
assert sp.simplify(inner_ex - (7 - 3 * s5) / 2) == 0
rest = sp.simplify(1 - inner_ex)
assert sp.simplify(rest - (3 * s5 - 5) / 2) == 0
# solution 1: point = notch/phi, so points take (1/phi)/(1+1/phi) = 1/phi^2 of the rest
share = sp.simplify((1 / phi) / (1 + 1 / phi))
assert sp.simplify(share - (3 - s5) / 2) == 0
points = sp.expand(rest * (3 - s5) / 2)
assert sp.simplify(points - (7 * s5 - 15) / 2) == 0
star = sp.simplify(inner_ex + points)
assert sp.simplify(star - (2 * s5 - 4)) == 0
assert abs(float(star) - star_num) < 1e-12

# solution 2: star = 1 - 5 notches. Ear ABC : big ACD = 1 : phi (shared base AC, heights cut on BD as BX : XD = 1/phi : 1)
X = 1 / (2 + phi)                                       # ear area
assert abs(float(X) - area([A, B, C]) / big) < 1e-12
assert abs(area([A, C, D]) / area([A, B, C]) - float(phi)) < 1e-12
Xbd = inter(B, D, A, C)
assert abs(dist(B, Xbd) / dist(Xbd, D) - float(1 / phi)) < 1e-12
assert sp.simplify(X - (5 - s5) / 10) == 0              # ear = (5 - root5)/10
# notch ABP vs ear ABE: shared corner A, bases BP : BE = (1/phi) : phi = 1/phi^2
assert abs(notch / area([A, B, E]) - float(1 / phi**2)) < 1e-12
notch_ex = sp.simplify(X / phi**2)
assert sp.simplify(notch_ex - (5 - 2 * s5) / 5) == 0
assert abs(float(notch_ex) - notch / big) < 1e-12
assert sp.simplify(1 - 5 * notch_ex - (2 * s5 - 4)) == 0
assert sp.simplify(phi**2 * (2 + phi) - (5 + 2 * s5)) == 0
assert sp.simplify(1 - 5 / (5 + 2 * s5) - (2 * s5 - 4)) == 0

# ---------- choices ----------
choices = [(7 - 3 * s5) / 2, s5 - 2, (3 - s5) / 2, 2 * s5 - 4, (s5 - 1) / 2]
correct_index = 3
vals = [float(c) for c in choices]
assert [i for i, v in enumerate(vals) if abs(v - star_num) < 1e-12] == [correct_index]
print("choices:", [round(v, 4) for v in vals], "star =", round(star_num, 6))

# wrong-choice stories ("what you'd get if ...")
assert sp.simplify(choices[0] - inner_ex) == 0          # A: middle pentagon only
assert sp.simplify(choices[2] - (2 - phi)) == 0         # C: length ratio of middle pentagon, not squared
#   C also: if the point:notch ratio were squared (1/phi^2), star = inner + rest/(phi^2+1)
wrong_sq = sp.simplify(inner_ex + rest * (1 / phi**2) / (1 + 1 / phi**2))
assert sp.simplify(wrong_sq - choices[2]) == 0
#   B: the five points alone with that squared ratio
assert sp.simplify(rest * (1 / phi**2) / (1 + 1 / phi**2) - choices[1]) == 0
assert sp.simplify(choices[4] - 1 / phi) == 0           # E: 1/phi, a length ratio
assert float(choices[4]) > 0.5 > star_num               # star is under half: notches take more than half
assert abs((1 - star_num) - float(5 - 2 * s5)) < 1e-12  # five notches = 5 - 2 root5 ~ 0.528

# ---------- variant: draw the middle pentagon's diagonals -> tiny star ----------
tiny = sp.expand((s5 - 2) * (7 - 3 * s5))               # star (2r5-4) * inner scale (7-3r5)/2
assert sp.simplify(tiny - (2 * s5 - 4) * (7 - 3 * s5) / 2) == 0
assert sp.simplify(tiny - (13 * s5 - 29)) == 0
# numeric check: build the tiny star from the inner pentagon
iv = sorted(inner, key=lambda p: math.atan2(p[1], p[0]))
idiags = [(iv[i], iv[(i + 2) % 5]) for i in range(5)]
iinner = [inter(*idiags[i], *idiags[(i + 1) % 5]) for i in range(5)]
iinner.sort(key=lambda p: math.atan2(p[1], p[0]))
# tiny star = inner-inner pentagon + 5 tip triangles
tiny_num = area(iinner)
for i in range(5):
    tip = iv[i]
    near = sorted(iinner, key=lambda p: dist(p, tip))[:2]
    tiny_num += area([tip, near[0], near[1]])
assert abs(tiny_num / big - float(tiny)) < 1e-12
print("variant tiny star =", sp.simplify(tiny), "=", round(float(tiny), 5))

# ---------- figure coordinates for the builder (screen px) ----------
cx, cy, R = 560, 465, 330
FA, FB, FC, FD, FE = verts(cx, cy, R)
FP, FQ = inter(FA, FC, FB, FE), inter(FA, FD, FB, FE)
FR = inter(FB, FD, FA, FC)   # BD n AC (near C side... second crossing on AC)
FS = inter(FB, FD, FC, FE)
FT = inter(FA, FD, FC, FE)
for n, p in zip("ABCDEPQRST", [FA, FB, FC, FD, FE, FP, FQ, FR, FS, FT]):
    print(n, round(p[0], 1), round(p[1], 1))
print("all checks passed")

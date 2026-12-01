"""Checks for 2026-11-30-incenter-arc-midpoint (amc_practice_amc10_geometry_template:c5-083).
Triangle ABC, AB=5, AC=8, BC=7. I = incenter, ray AI meets circumcircle again at D. Find ID.
Run: python3 verify.py  (asserts everything, prints the screen coordinates)."""
from math import sqrt, isclose, acos, degrees, atan2, cos, sin, pi
import itertools

S3 = sqrt(3)
CHOICES = [2 * S3, 7 / 2, 7 * S3 / 3, 7 * S3 / 2, 13 * S3 / 3]
CORRECT_INDEX = 2


def dist(p, q):
    return sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)


def angle_at(v, p, q):
    """angle pvq in degrees"""
    a = (p[0] - v[0], p[1] - v[1]); b = (q[0] - v[0], q[1] - v[1])
    return degrees(acos((a[0] * b[0] + a[1] * b[1]) / (sqrt(a[0]**2 + a[1]**2) * sqrt(b[0]**2 + b[1]**2))))


def circumcenter(A, B, C):
    ax, ay = A; bx, by = B; cx, cy = C
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax**2 + ay**2) * (by - cy) + (bx**2 + by**2) * (cy - ay) + (cx**2 + cy**2) * (ay - by)) / d
    uy = ((ax**2 + ay**2) * (cx - bx) + (bx**2 + by**2) * (ax - cx) + (cx**2 + cy**2) * (bx - ax)) / d
    return (ux, uy)


def solve(AB, AC, BC):
    """Place A at origin, B on +x axis; return all points and ID by direct computation."""
    A = (0.0, 0.0); B = (AB, 0.0)
    cosA = (AB**2 + AC**2 - BC**2) / (2 * AB * AC)
    C = (AC * cosA, AC * sqrt(1 - cosA**2))
    a, b, c = BC, AC, AB
    I = ((a * A[0] + b * B[0] + c * C[0]) / (a + b + c), (a * A[1] + b * B[1] + c * C[1]) / (a + b + c))
    O = circumcenter(A, B, C); R = dist(O, A)
    # ray A + t*u, u = unit(I - A); second intersection with circle: t = 2 u.(O - A)
    u = ((I[0] - A[0]) / dist(A, I), (I[1] - A[1]) / dist(A, I))
    t = 2 * (u[0] * (O[0] - A[0]) + u[1] * (O[1] - A[1]))
    D = (A[0] + t * u[0], A[1] + t * u[1])
    assert isclose(dist(O, D), R, rel_tol=1e-12)
    return dict(A=A, B=B, C=C, I=I, O=O, R=R, D=D, angA=degrees(acos(cosA)))


# ---- 1. main question, direct computation ----
P = solve(5, 8, 7)
A, B, C, I, D = P["A"], P["B"], P["C"], P["I"], P["D"]
ID = dist(I, D)
assert isclose(ID, 7 * S3 / 3), ID
best = min(range(5), key=lambda k: abs(CHOICES[k] - ID))
assert best == CORRECT_INDEX and all(abs(CHOICES[k] - ID) > 0.3 for k in range(5) if k != best)
print(f"ID = {ID:.6f} = 7*sqrt3/3 -> choice index {best} (bank correct_index {CORRECT_INDEX})")

# ---- 2. Solution 1: height trick -> angle A = 60 ----
# 8^2 - x^2 = 7^2 - (5 - x)^2  ->  64 = 24 + 10x  ->  x = 4
sols = [x for x in [k / 100 for k in range(0, 501)] if isclose(64 - x * x, 49 - (5 - x) ** 2, abs_tol=1e-9)]
assert sols == [4.0]
assert 64 - 16 == 48 and 49 - 1 == 48             # height^2 both ways (BH = 1)
assert isclose(P["angA"], 60)
# inscribed angles: DBC = DAC = 30, DCB = DAB = 30
assert isclose(angle_at(B, D, C), 30) and isclose(angle_at(A, D, C), 30)
assert isclose(angle_at(C, D, B), 30) and isclose(angle_at(A, D, B), 30)
DB, DC = dist(D, B), dist(D, C)
assert isclose(DB, DC) and isclose(DB, 7 / S3) and isclose(7 / S3, 7 * S3 / 3)
M = ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2)
assert isclose(dist(B, M), 3.5) and isclose(dist(D, M), 3.5 / S3)    # short leg = long leg / sqrt3
assert isclose(angle_at(M, D, B), 90)
# incenter step: angle DBI = 30 + y, angle DIB = 30 + y, y = B/2
angB = angle_at(B, A, C); y = angB / 2
assert isclose(angle_at(B, D, I), 30 + y) and isclose(angle_at(I, D, B), 30 + y)
assert isclose(dist(I, D), DB)
assert isclose(dist(I, D), dist(D, C))

# ---- 3. Solution 2: AD - AI with tangent lengths and Ptolemy ----
t = (5 + 8 - 7) / 2
assert t == 3 and (5 - t) + (8 - t) == 7
AI = dist(A, I)
assert isclose(AI, 3 / (S3 / 2)) and isclose(AI, 6 / S3) and isclose(AI, 2 * S3)
r = 10 * S3 / 10
assert isclose(r, I[1])                            # inradius sqrt3 (area 10 sqrt3, s = 10)
AD = dist(A, D)
assert isclose(AD * 7, 5 * DC + 8 * DB)            # Ptolemy on cyclic ABDC
assert isclose(AD, 13 / S3) and isclose(AD, 13 * S3 / 3)
assert isclose(2 * S3, 6 * S3 / 3) and isclose(AD - AI, 7 * S3 / 3)

# ---- 4. traps ----
assert isclose(CHOICES[0], AI)                     # 2 sqrt3 = AI
assert isclose(CHOICES[4], AD)                     # 13 sqrt3/3 = whole chord AD
assert isclose(CHOICES[1], 7 / 2) and isclose(CHOICES[1], dist(B, M))   # half of BC = BM
assert isclose(CHOICES[3], 3.5 * S3)               # 7/2 times sqrt3 instead of divided
assert CHOICES[1] < DB                             # hypotenuse DB longer than leg BM

# ---- 5. variant: AB=3, AC=5, BC=7 -> angle A = 120, DBC equilateral, ID = 7 ----
V = solve(3, 5, 7)
assert isclose(V["angA"], 120)
# height from C, foot H past A: 5^2 - x^2 = 7^2 - (3 + x)^2 -> 6x = 15 -> x = 5/2 = half of AC
xs = [x for x in [k / 100 for k in range(0, 501)] if isclose(25 - x * x, 49 - (3 + x) ** 2, abs_tol=1e-9)]
assert xs == [2.5]
vB, vC, vD, vI = V["B"], V["C"], V["D"], V["I"]
assert isclose(dist(vD, vB), 7) and isclose(dist(vD, vC), 7)    # equilateral DBC
assert isclose(angle_at(vB, vD, vC), 60)
assert isclose(dist(vI, vD), 7)
print("variant ID =", round(dist(vI, vD), 9))

# brute-force sanity of the lemma on many integer triangles: ID = DB = DC always
n = 0
for a, b, c in itertools.product(range(2, 15), repeat=3):
    if a + b > c and a + c > b and b + c > a:
        Q = solve(c, b, a)
        assert isclose(dist(Q["I"], Q["D"]), dist(Q["D"], Q["B"]), rel_tol=1e-9)
        assert isclose(dist(Q["D"], Q["C"]), dist(Q["D"], Q["B"]), rel_tol=1e-9)
        n += 1
print("lemma ID = DB = DC checked on", n, "triangles")

# ---- 6. screen coordinates (1920x1080, y down), drawn to scale ----
def screen(Pts, O_px=(560, 450), R_px=300, D_bottom=True):
    """Rotate/scale so BC is horizontal below O (main) and D is straight below O (or above for the variant)."""
    O = Pts["O"]; k = R_px / Pts["R"]
    # angle of D from O; rotate so D points down (screen +y) or up
    ang = atan2(Pts["D"][1] - O[1], Pts["D"][0] - O[0])
    target = pi / 2 if D_bottom else -pi / 2
    rot = target - ang
    out = {}
    for name in "ABCIDO":
        p = Pts[name]; dx, dy = p[0] - O[0], p[1] - O[1]
        rx, ry = dx * cos(rot) - dy * sin(rot), dx * sin(rot) + dy * cos(rot)
        out[name] = (O_px[0] + k * rx, O_px[1] + k * ry)
    # we want B on the left; if not, mirror x
    if out["B"][0] > out["C"][0]:
        out = {n: (2 * O_px[0] - x, y) for n, (x, y) in out.items()}
    return out, k

S, k = screen(P)
Ms = ((S["B"][0] + S["C"][0]) / 2, (S["B"][1] + S["C"][1]) / 2)
# H = foot of height from C on AB; F = incircle touch point on AB (AF = 3)
def along(p, q, d):
    L = dist(p, q); return (p[0] + (q[0] - p[0]) * d / L, p[1] + (q[1] - p[1]) * d / L)
Hs = along(S["A"], S["B"], 4 * k); Fs = along(S["A"], S["B"], 3 * k)
print("main figure, px per unit = %.3f" % k)
for nme, p in list(S.items()) + [("M", Ms), ("H", Hs), ("F", Fs)]:
    print(f"  {nme}: ({p[0]:.1f}, {p[1]:.1f})")
assert isclose(S["B"][1], S["C"][1], abs_tol=1e-6) and S["B"][0] < S["C"][0]
assert isclose(dist(Hs, S["C"]), 4 * S3 * k) and isclose(angle_at(Hs, S["C"], S["A"]), 90)
assert isclose(angle_at(Fs, S["I"], S["A"]), 90) and isclose(dist(Fs, S["I"]), S3 * k)
assert max(p[1] for p in S.values()) <= 750 + 1e-6      # D lowest at y = 750; stage above 860
# figure not misleading: no accidental right angle at A/B/C, AD not perpendicular to BC
print("  angles A,B,C = %.1f %.1f %.1f" % (angle_at(S['A'], S['B'], S['C']), angle_at(S['B'], S['A'], S['C']), angle_at(S['C'], S['A'], S['B'])))
cross = (S["A"][0] + (S["D"][0] - S["A"][0]) * (600 - S["A"][1]) / (S["D"][1] - S["A"][1]), 600.0)   # AD meets BC
print("  AD crosses BC at x = %.1f, angle %.1f deg (not 90)" % (cross[0], angle_at(cross, S["D"], S["C"])))
assert abs(angle_at(cross, S["D"], S["C"]) - 90) > 20

SV, kv = screen(V, D_bottom=False)
Mv = ((SV["B"][0] + SV["C"][0]) / 2, (SV["B"][1] + SV["C"][1]) / 2)
print("variant figure (D on top, A in the small cap under BC), px per unit = %.3f" % kv)
for nme, p in list(SV.items()) + [("M", Mv)]:
    print(f"  {nme}: ({p[0]:.1f}, {p[1]:.1f})")
assert isclose(SV["B"][1], SV["C"][1], abs_tol=1e-6)
print("all checks passed")

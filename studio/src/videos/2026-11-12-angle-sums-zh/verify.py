"""Verify every number, figure and claim in the Angle sums formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
import math
import random

EPS = 1e-9


def deg(v):
    return math.degrees(math.atan2(v[1], v[0])) % 360


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def angle_at(p, a, b):
    """Angle APB in degrees (0..180)."""
    u, v = sub(a, p), sub(b, p)
    c = (u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v))
    return math.degrees(math.acos(max(-1, min(1, c))))


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def interior_angles(P):
    n = len(P)
    return [angle_at(P[i], P[i - 1], P[(i + 1) % n]) for i in range(n)]


def convex_ccw(P):
    n = len(P)
    return all(cross(P[i - 1], P[i], P[(i + 1) % n]) > 0 for i in range(n))


def turns(P):
    """Exterior angle (left turn) at each corner, walking P in order."""
    n = len(P)
    out = []
    for i in range(n):
        h_in = deg(sub(P[i], P[i - 1]))
        h_out = deg(sub(P[(i + 1) % n], P[i]))
        out.append((h_out - h_in) % 360)
    return out


# --- The formula, in general: random convex n-gons, n = 3..20 ---
random.seed(7)
for n in range(3, 21):
    for _ in range(40):
        ts = sorted(random.uniform(0, 2 * math.pi) for _ in range(n))
        if min((ts[(i + 1) % n] - ts[i]) % (2 * math.pi) for i in range(n)) < 0.05:
            continue
        P = [(math.cos(t), math.sin(t)) for t in ts]
        assert convex_ccw(P)
        assert abs(sum(interior_angles(P)) - (n - 2) * 180) < 1e-6
        assert abs(sum(turns(P)) - 360) < 1e-6
        # fan from P[0]: n - 2 triangles, their angles fill the corners exactly
        tri_sum = sum(sum(interior_angles([P[0], P[k], P[k + 1]])) for k in range(1, n - 1))
        assert abs(tri_sum - (n - 2) * 180) < 1e-6
        for i in range(n):  # inside + outside = 180 at every corner
            assert abs(interior_angles(P)[i] + turns(P)[i] - 180) < 1e-6
# algebra row: n*180 - (n-2)*180 = 2*180 = 360
for n in range(3, 200):
    assert n * 180 - (n - 2) * 180 == n * 180 - n * 180 + 2 * 180 == 360
# regular: each interior = (n-2)180/n = 180 - 360/n
for n in range(3, 200):
    assert F((n - 2) * 180, n) == 180 - F(360, n)

# --- Figure A: hook / triangle proof triangle A(0,0) B(9,0) C(3,6) ---
A, B, C = (0, 0), (9, 0), (3, 6)
a, b, c = angle_at(A, B, C), angle_at(B, A, C), angle_at(C, A, B)
assert abs(a - math.degrees(math.atan2(6, 3))) < EPS and abs(b - 45) < EPS
assert abs(a + b + c - 180) < EPS
# tear-off: each corner piece rotates about its own vertex, vertex moves to P = (4.5, -3).
# Target sectors at P (directions, ccw): amber/B piece [0, 45], blue/C piece [45, 116.57], violet/A piece [116.57, 180].
def sector(p, q, r):  # rays from p towards q and r, as (start, end) ccw with width < 180
    s, e = deg(sub(q, p)), deg(sub(r, p))
    if (e - s) % 360 > 180:
        s, e = e, s
    return s, (s + (e - s) % 360)
sA, sB, sC = sector(A, B, C), sector(B, C, A), sector(C, A, B)
assert abs(sA[0] - 0) < EPS and abs(sA[1] - a) < EPS                     # A: rays 0 .. 63.43
assert abs(sB[0] - 135) < EPS and abs(sB[1] - 180) < EPS                 # B: rays 135 .. 180
assert abs(sC[0] - (180 + a)) < EPS and abs(sC[1] - 315) < EPS           # C: rays 243.43 .. 315
rotA, rotB, rotC = 180 - a, -135, (45 - sC[0]) % 360                     # +116.57, -135, +161.57
assert abs(rotA - 116.565051) < 1e-5 and abs(rotC - 161.565051) < 1e-5
fin = sorted([((sA[0] + rotA) % 360, (sA[1] + rotA) % 360 or 360),
              ((sB[0] + rotB) % 360, (sB[1] + rotB) % 360 or 360),
              ((sC[0] + rotC) % 360, (sC[1] + rotC) % 360 or 360)])
assert abs(fin[0][0]) < EPS and all(abs(fin[i][1] - fin[i + 1][0]) < 1e-6 for i in range(2))
assert abs(fin[2][1] - 180) < 1e-6                                        # they tile [0, 180]: a straight line
# parallel line through C (y = 6): the Z angles copy A and B up top
left = (deg(sub(A, C)) - 180) % 360      # between ray 180 (left along the line) and CA
right = (360 - deg(sub(B, C))) % 360      # between ray 0 (right along the line) and CB
assert abs(left - a) < EPS and abs(right - b) < EPS and abs(left + c + right - 180) < EPS
# the Z copies = 180-degree turns about the midpoints of CA and CB: A's sector -> apex C, rays 180..243.43; B's -> 315..360
def rot180(p, m):
    return (2 * m[0] - p[0], 2 * m[1] - p[1])
mCA, mCB = (1.5, 3), (6, 3)
assert rot180(A, mCA) == C and rot180(B, mCB) == C
assert abs((sA[0] + 180) % 360 - 180) < EPS and abs((sA[1] + 180) % 360 - deg(sub(A, C))) < EPS
assert abs((sB[0] + 180) % 360 - 315) < EPS and abs((sB[1] + 180) % 360 - 0) < EPS
# tip: outside angle at C... at B: extend AB past B; outside angle = 180 - b = a + c
assert abs((180 - b) - (a + c)) < EPS

# --- What it says: square check ---
assert (4 - 2) * 180 == 2 * 180 == 360 == 4 * 90

# --- Figure F: the fan hexagon (proof, traps, short) ---
H = [(0, 0), (5, -1), (8, 2), (7, 6), (3, 7), (-1, 4)]
assert convex_ccw(H)
ang = interior_angles(H)
assert abs(sum(ang) - 720) < 1e-9
assert len(set(round(x, 3) for x in ang)) == 6            # not regular: all six angles differ
fan = [(H[0], H[k], H[k + 1]) for k in range(1, 5)]
assert len(fan) == 6 - 2 == 4 and 4 * 180 == 720
far_sides = {(1, 2), (2, 3), (3, 4), (4, 5)}               # sides not touching P1, one per triangle
assert far_sides == {(k, k + 1) for k in range(1, 5)} and 6 - len(far_sides) == 2
# corners filled exactly: at P1 the 4 triangle angles add to P1's angle; at P2, P6 one; at P3, P4, P5 two
assert abs(sum(angle_at(H[0], t[1], t[2]) for t in fan) - ang[0]) < 1e-9
assert abs(angle_at(H[1], H[0], H[2]) - ang[1]) < 1e-9 and abs(angle_at(H[5], H[4], H[0]) - ang[5]) < 1e-9
for k in (2, 3, 4):
    assert abs(angle_at(H[k], H[k - 1], H[0]) + angle_at(H[k], H[0], H[k + 1]) - ang[k]) < 1e-9
# walk: six turns; slid to one centre they tile the full circle (consecutive headings)
tH = turns(H)
assert abs(sum(tH) - 360) < 1e-9 and all(0 < t < 180 for t in tH)
heads = [deg(sub(H[(i + 1) % 6], H[i])) for i in range(6)]
for i in range(6):  # the turn at corner i+1 spans heading i -> heading i+1
    assert abs((heads[(i + 1) % 6] - heads[i]) % 360 - tH[(i + 1) % 6]) < 1e-9
# trap: fan from a middle point: 6 triangles, 6*180 = 1080, minus the full circle 360 = 720
M = (sum(p[0] for p in H) / 6, sum(p[1] for p in H) / 6)
assert all(cross(H[i], H[(i + 1) % 6], M) > 0 for i in range(6))     # M is inside
centre = sum(angle_at(M, H[i], H[(i + 1) % 6]) for i in range(6))
assert abs(centre - 360) < 1e-9 and 6 * 180 == 1080 and 1080 - 360 == 720

# --- Example 1 (bank amc_practice_amc8_mixed_template:c1-636, d1, answer 140; choices hidden in the video) ---
assert 9 - 2 == 7 and 7 * 180 == 1260 and F(1260, 9) == 140
assert F(360, 9) == 40 and 180 - 40 == 140
N9 = [(math.cos(math.pi / 2 + 2 * math.pi * k / 9), math.sin(math.pi / 2 + 2 * math.pi * k / 9)) for k in range(9)]
assert all(abs(x - 140) < 1e-9 for x in interior_angles(N9)) and all(abs(t - 40) < 1e-9 for t in turns(N9))

# --- Example 2 (bank amc_practice_amc8_geometry_template:c1-110, d3): 7-gon, every angle 120 or 150; how many 120? ---
assert (7 - 2) * 180 == 5 * 180 == 900
assert 7 * 150 == 1050 and 1050 - 900 == 150 and 150 - 120 == 30 and F(150, 30) == 5
assert 5 * 120 + 2 * 150 == 600 + 300 == 900
sols = [k for k in range(0, 8) if k * 120 + (7 - k) * 150 == 900]
assert sols == [5]
# outside-angle way: 120 -> 60, 150 -> 30; all thirty: 210; 360 - 210 = 150; each 60 adds 30 -> 5
assert 180 - 120 == 60 and 180 - 150 == 30 and 7 * 30 == 210 and 360 - 210 == 150 and F(150, 60 - 30) == 5
assert 5 * 60 + 2 * 30 == 360
choices2 = [2, 3, 4, 5, 6]
assert choices2[3] == 5
assert 7 - 5 == 2                                   # 2 = the number of 150-degree angles
wrong_sums = {k: k * 120 + (7 - k) * 150 for k in (4, 3, 6)}
assert wrong_sums == {4: 930, 3: 960, 6: 870}       # "you'd get 930, 960 or 870, not 900"
# Figure E2: a real convex heptagon with five 120s and two 150s (side headings 0,60,90,150,210,240,300)
hs = [0, 60, 90, 150, 210, 240, 300]
Ls = [3, 3, 3, None, 3, 3, 3]
sx = sum(l * math.cos(math.radians(h)) for l, h in zip(Ls, hs) if l)
sy = sum(l * math.sin(math.radians(h)) for l, h in zip(Ls, hs) if l)
# heading-0 side is free too: solve L0, L3 from closure
s150 = math.sin(math.radians(150))
L3 = -sy / s150
L0 = -(sx - 3) - L3 * math.cos(math.radians(150))
Ls = [L0, 3, 3, L3, 3, 3, 3]
V = [(0.0, 0.0)]
for l, h in zip(Ls[:-1], hs[:-1]):
    x, y = V[-1]
    V.append((x + l * math.cos(math.radians(h)), y + l * math.sin(math.radians(h))))
end = (V[-1][0] + 3 * math.cos(math.radians(300)), V[-1][1] + 3 * math.sin(math.radians(300)))
assert abs(end[0]) < 1e-9 and abs(end[1]) < 1e-9 and abs(L0 - 3) < 1e-9 and L3 > 0
assert convex_ccw(V)
hep = [round(x, 6) for x in interior_angles(V)]
assert sorted(hep) == [120] * 5 + [150] * 2
HEPTAGON = [(round(x, 3), round(y, 3)) for x, y in V]

# Example 2 strip: 7 boxes of 150, total 1050; flipping k boxes to 120 gives 1050 - 30k
assert [1050 - 30 * k for k in (3, 4, 5, 6)] == [960, 930, 900, 870]

# --- Example 3 (bank amc_practice_amc8_mixed_template:c1-661, d4): Q has 2n sides, R has n; Q's angle is 15 bigger ---
def inner(n):
    return 180 - F(360, n)
sols = [n for n in range(3, 400) if inner(2 * n) - inner(n) == 15]
assert sols == [12]
assert F(360, 12) == 30 and F(30, 2) == 15 and 30 - 15 == 15 and F(360, 30) == 12
assert inner(12) == 150 and inner(24) == 165 and 165 - 150 == 15
assert F((24 - 2) * 180, 24) == 165 and F((12 - 2) * 180, 12) == 150
choices3 = [6, 8, 10, 12, 24]
assert choices3[3] == 12
assert 2 * 12 == 24                                   # 24 = Q's sides
assert inner(6) == 120 and inner(12) == 150 and inner(10) == 144 and inner(20) == 162
assert 150 - 120 == 30 and 162 - 144 == 18 and 18 < inner(16) - inner(8) < 30
gaps = {n: inner(2 * n) - inner(n) for n in (6, 8, 10)}
assert gaps == {6: 30, 8: F(45, 2), 10: 18}           # "thirty, twenty-two and a half, eighteen": all too big
for n in range(3, 50):                                # gap = half of R's outside angle = 180/n: fewer sides, bigger gap
    assert inner(2 * n) - inner(n) == F(180, n)

# --- Traps ---
assert 6 * 180 == 1080 and (6 - 2) * 180 == 720
assert 180 - 140 == 40                                # 40 is the outside angle of the 9-gon
assert F(900, 7).denominator != 1                     # Example 2's angles are not 900/7 each
assert 900 / 7 not in (120, 150)
for n in (3, 100):                                    # outside sum doesn't grow with n
    assert n * F(360, n) == 360

# Trap 4 / tips figure: triangle outside angle at B (extend AB past B) = 135 = A + C
assert abs((180 - b) - 135) < EPS and abs(a + c - 135) < EPS

# --- Pro tips: regular angles via 180 - 360/n ---
assert {n: 180 - F(360, n) for n in (5, 6, 8)} == {5: 108, 6: 120, 8: 135}
assert F(360, 5) == 72 and F(360, 6) == 60 and F(360, 8) == 45
# triangle outside angle = sum of the two far inside angles: both make 180 with the same corner
for _ in range(200):
    x, y = random.uniform(1, 100), random.uniform(1, 100)
    if x + y < 179:
        z = 180 - x - y
        assert abs((180 - z) - (x + y)) < 1e-9

# --- Short: only long-video numbers ---
assert 4 * 180 == 720 and F(360, 9) == 40 and 180 - 40 == 140

print("heptagon vertices (Figure E2):", HEPTAGON)
print("hexagon angles (Figure F):", [round(x, 2) for x in ang], "turns:", [round(t, 2) for t in tH])
print("triangle angles A, B, C:", round(a, 2), round(b, 2), round(c, 2))
print("all checks pass")

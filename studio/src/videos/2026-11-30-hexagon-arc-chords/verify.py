"""Verify c5-102: regular hexagon ABCDEF on a circle, P on minor arc AB, PA=2, PB=3. Find PD.
Answer 6 + 2*sqrt3 (choice D, index 3). Run: python3 verify.py"""
import math, json, subprocess
r3 = math.sqrt(3)
EPS = 1e-9

def solve_numeric(pa, pb):
    """Brute force: unit circle hexagon (A at 0 deg, B at 60 deg, ... counter-clockwise),
    find P on arc AB with PA/PB = pa/pb by bisection, then scale so PA = pa."""
    pt = lambda deg: (math.cos(math.radians(deg)), math.sin(math.radians(deg)))
    A, B, D = pt(0), pt(60), pt(180)
    f = lambda t: math.dist(pt(t), A) / math.dist(pt(t), B) - pa / pb
    lo, hi = 1e-9, 60 - 1e-9          # ratio increases from 0 to inf along the arc
    for _ in range(200):
        mid = (lo + hi) / 2
        (lo, hi) = (mid, hi) if f(mid) < 0 else (lo, mid)
    t = (lo + hi) / 2
    P = pt(t)
    k = pa / math.dist(P, A)          # scale factor = hexagon side length s (unit side = radius 1)
    return dict(t=t, s=k, PD=k * math.dist(P, D), PA=k * math.dist(P, A), PB=k * math.dist(P, B))

# ---------- main question ----------
q = json.loads(subprocess.run(["python3", "-c",
    "import json;b=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json'));"
    "qs=b['questions'] if isinstance(b,dict) else b;print(json.dumps([x for x in qs if x['id']=='c5-102'][0]))"],
    capture_output=True, text=True).stdout)
assert q["correct_index"] == 3
choices = [6 - 2*r3, 6*math.sqrt(2), 4 + 3*r3, 6 + 2*r3, 6 + 3*r3]

m = solve_numeric(2, 3)
assert abs(m["PB"] - 3) < 1e-9
print("brute force PD =", m["PD"], " P at", m["t"], "deg, side s =", m["s"])
best = min(range(5), key=lambda i: abs(choices[i] - m["PD"]))
assert best == 3 and abs(choices[3] - m["PD"]) < 1e-9

# Solution 1: angles + perpendicular + Thales
angAPB = 300 / 2
assert angAPB == 150
AH, PH = 2 * 0.5, 2 * r3 / 2           # 30-60-90 with hypotenuse PA = 2
BH = 3 + PH
AB2 = AH**2 + BH**2
assert abs(AB2 - (13 + 6*r3)) < EPS
assert abs((3 + r3)**2 - (9 + 6*r3 + 3)) < EPS
assert abs(AB2 - m["s"]**2) < 1e-9     # side^2 matches brute force
AD2 = 4 * AB2
assert abs(AD2 - (52 + 24*r3)) < EPS
PD2 = AD2 - 4
assert abs(PD2 - (48 + 24*r3)) < EPS
assert abs((6 + 2*r3)**2 - (36 + 24*r3 + 12)) < EPS
assert abs(math.sqrt(PD2) - (6 + 2*r3)) < EPS
# law of cosines cross-check
assert abs(AB2 - (4 + 9 - 2*2*3*math.cos(math.radians(150)))) < EPS

# Solution 2: Ptolemy on cyclic APBD: AB*PD = PA*BD + PB*AD, AB=s, BD=s*r3, AD=2s
s = m["s"]
assert abs(s * m["PD"] - (2 * s * r3 + 3 * 2 * s)) < 1e-8
assert abs((2*r3 + 6) - choices[3]) < EPS
# BD = s root 3 from right angle at B in triangle ABD
assert abs((2*s)**2 - s**2 - (s*r3)**2) < 1e-9

# ---------- traps ----------
def pd_from_angle(deg, sub=4):
    ab2 = 4 + 9 - 12 * math.cos(math.radians(deg))
    return math.sqrt(4 * ab2 - sub)
assert abs(pd_from_angle(30) - choices[0]) < EPS            # A: 30 deg
assert abs(4 * (13 - 6*r3) - 4 - (48 - 24*r3)) < EPS
assert abs(pd_from_angle(120) - choices[1]) < EPS           # B: 120 deg -> sqrt(72)
assert abs(4 * 19 - 4 - 72) < EPS
assert abs(pd_from_angle(150, sub=9) - choices[2]) < EPS    # C: subtract PB^2
assert abs((4 + 3*r3)**2 - (43 + 24*r3)) < EPS
assert abs((3*r3 + 2*3) - choices[4]) < EPS                 # E: PB in both Ptolemy products
# no trap equals the answer
assert all(abs(choices[i] - choices[3]) > 0.1 for i in (0, 1, 2, 4))

# ---------- variant: PA = 1, PB = 2 ----------
v = solve_numeric(1, 2)
assert abs(v["PD"] - (4 + r3)) < 1e-9
assert abs(v["s"]**2 - (5 + 2*r3)) < 1e-9
assert abs(4 * (5 + 2*r3) - 1 - (19 + 8*r3)) < EPS
assert abs((4 + r3)**2 - (16 + 8*r3 + 3)) < EPS
assert abs((r3 * 1 + 2 * 2) - (4 + r3)) < EPS                # Ptolemy: s*PD = 1*s*r3 + 2*2s
# the variant's answer is not one of the main choices
assert all(abs((4 + r3) - c) > 0.1 for c in choices)
print("variant PD =", v["PD"])

# ---------- figure coordinates (to scale), screen px, y down ----------
CX, CY, R = 520, 470, 330
def scr(deg): return (round(CX + R*math.cos(math.radians(deg)), 1), round(CY - R*math.sin(math.radians(deg)), 1))
pts = {n: scr(d) for n, d in zip("ABCDEF", (0, 60, 120, 180, 240, 300))}
pts["P"] = scr(m["t"])
pxu = R / s
for n, p in pts.items(): print(n, p)
print("px per unit", round(pxu, 2), " PA px", round(math.dist(pts['P'], pts['A']), 1), " PB px", round(math.dist(pts['P'], pts['B']), 1))
# foot H of perpendicular from A to line BP extended past P
P, A, B, D = (pts[k] for k in "PABD")
ux, uy = (P[0]-B[0]), (P[1]-B[1]); L = math.hypot(ux, uy); ux, uy = ux/L, uy/L
proj = (A[0]-P[0])*ux + (A[1]-P[1])*uy
H = (P[0] + proj*ux, P[1] + proj*uy)
assert proj > 0                      # H lies beyond P (on the extension), as narrated
print("H", tuple(round(c, 1) for c in H), " PH px", round(proj, 1), "(= root3 units:", round(r3*pxu, 1), ")")
def ang(X, V, Y):
    a = math.atan2(X[1]-V[1], X[0]-V[0]) - math.atan2(Y[1]-V[1], Y[0]-V[0])
    return abs((math.degrees(a) + 180) % 360 - 180)
assert abs(ang(A, P, B) - 150) < 0.1 and abs(ang(A, P, D) - 90) < 0.1 and abs(ang(A, B, D) - 90) < 0.1
# misleading checks: PD should not pass through the centre; PB not parallel to AD etc.
dist_center_to_PD = abs((D[0]-P[0])*(P[1]-CY) - (P[0]-CX)*(D[1]-P[1])) / math.dist(P, D)
print("centre to PD px", round(dist_center_to_PD, 1), " angle BPD", round(ang(B, P, D), 2))
assert dist_center_to_PD > 40
assert abs(ang(B, P, D) - 60) < 0.1
print("all checks passed")

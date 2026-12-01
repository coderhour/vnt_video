"""Verify 2026-11-30-octagon-star-center (amc_practice_amc10_geometry_template:c1-815).

Regular octagon ABCDEFGH, side 1. Diagonals AD, BE, CF, DG, EH, FA, GB, HC bound a small
regular octagon. Answer 2*sqrt(2) - 2 (choice D, index 3).
Variant: regular hexagon side 2, diagonals AC, BD, CE, DF, EA, FB -> inner hexagon area 2*sqrt(3).
Math coordinates, y up, centre at the origin.
"""
import math, json, subprocess

R2, R3 = math.sqrt(2), math.sqrt(3)
EPS = 1e-9


def area(P):
    return abs(sum(P[i][0] * P[i - 1][1] - P[i - 1][0] * P[i][1] for i in range(len(P)))) / 2


def clip(poly, p, q):
    """Keep the part of poly on the same side of line pq as the origin."""
    def side(z):
        return (q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0])
    s0 = side((0.0, 0.0))
    out = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        sa, sb = side(a) * s0, side(b) * s0
        if sa >= -EPS:
            out.append(a)
        if (sa > EPS and sb < -EPS) or (sa < -EPS and sb > EPS):
            t = sa / (sa - sb)
            out.append((a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
    return out


def dist0(p, q):
    return abs(p[0] * q[1] - p[1] * q[0]) / math.dist(p, q)


# ---- main question: the bank's own vertex layout (A left-top, going counterclockwise on screen... B below A)
a = (1 + R2) / 2  # big centre-to-side distance
V = dict(A=(-a, .5), B=(-a, -.5), C=(-.5, -a), D=(.5, -a), E=(a, -.5), F=(a, .5), G=(.5, a), H=(-.5, a))
names = "ABCDEFGH"
# regular, side 1
for i in range(8):
    assert abs(math.dist(V[names[i]], V[names[(i + 1) % 8]]) - 1) < EPS
big = [V[n] for n in names]
big_area = area(big)
assert abs(big_area - (2 + 2 * R2)) < EPS
# square of side 1+sqrt2 minus 4 corners with legs sqrt2/2 (area 1/4 each)
assert abs((1 + R2) ** 2 - 4 * ((R2 / 2) ** 2 / 2) - big_area) < EPS

diags = ["AD", "BE", "CF", "DG", "EH", "FA", "GB", "HC"]
# each diagonal skips two vertices (i -> i+3)
for d in diags:
    assert (names.index(d[1]) - names.index(d[0])) % 8 in (3, 5)
small = big[:]
for d in diags:
    small = clip(small, V[d[0]], V[d[1]])
small_area = area(small)
assert len(small) == 8
sides = [math.dist(small[i], small[i - 1]) for i in range(8)]
s = R2 - 1
assert all(abs(x - s) < EPS for x in sides), sides
# every diagonal is 1/2 from the centre
for d in diags:
    assert abs(dist0(V[d[0]], V[d[1]]) - .5) < EPS
# FA, BE are y = +-1/2; HC, DG are x = -+1/2 (the unit square)
assert V["F"][1] == V["A"][1] == .5 and V["B"][1] == V["E"][1] == -.5
assert V["H"][0] == V["C"][0] == -.5 and V["D"][0] == V["G"][0] == .5
# small octagon inside the unit square
assert all(abs(x) <= .5 + EPS and abs(y) <= .5 + EPS for x, y in small)

ans = 2 * R2 - 2
assert abs(small_area - ans) < EPS

# Solution 1: square minus corners
assert abs(s + 2 * (s / R2) - 1) < EPS             # leg + side + leg = 1
assert abs(1 / (1 + R2) - s) < EPS                  # rationalize
corner = (s / R2) ** 2 / 2
assert abs(corner - s * s / 4) < EPS
assert abs(4 * corner - (3 - 2 * R2)) < EPS          # corners total = 3 - 2 sqrt2 (= choice A!)
assert abs(1 - (3 - 2 * R2) - ans) < EPS
# Solution 2: scale from the centre
k = .5 / a
assert abs(k - s) < EPS
assert abs(k * k - (3 - 2 * R2)) < EPS
assert abs((2 + 2 * R2) * (3 - 2 * R2) - ans) < EPS
# area = 1/2 * perimeter * centre-to-side distance
assert abs(.5 * 8 * s * .5 - ans) < EPS

choices = [3 - 2 * R2, R2 - 1, 2 - R2, 2 * R2 - 2, 4 * R2 - 4]
vals = [round(c, 4) for c in choices]
assert len(set(vals)) == 5
idx = min(range(5), key=lambda i: abs(choices[i] - small_area))
assert idx == 3 and abs(choices[idx] - small_area) < EPS
# traps
assert abs(choices[0] - k * k) < EPS                 # A: area scale factor alone (also the 4 corners)
assert abs(choices[1] - s) < EPS                     # B: length scale = small side
assert abs(choices[2] - (1 - s)) < EPS               # C: square minus s (not s^2)
assert abs(choices[4] - 2 * ans) < EPS and choices[4] > 1   # E: double; >1 impossible (inside unit square)
assert abs(choices[4] - 8 * s * .5) < EPS            # E: perimeter x centre distance, half forgotten

# bank answer key
bank = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc10_geometry_template:c1-815"],
    capture_output=True, text=True, cwd=__file__.rsplit("/studio/", 1)[0]).stdout)
assert bank["correct_index"] == 3

# ---- variant: regular hexagon, side 2
H = [(2 * math.cos(math.radians(60 * i)), 2 * math.sin(math.radians(60 * i))) for i in range(6)]
hn = "ABCDEF"
hv = dict(zip(hn, H))
for i in range(6):
    assert abs(math.dist(H[i], H[i - 1]) - 2) < EPS
hex_area = area(H)
assert abs(hex_area - 6 * R3) < EPS
inner = H[:]
for d in ["AC", "BD", "CE", "DF", "EA", "FB"]:
    inner = clip(inner, hv[d[0]], hv[d[1]])
    assert abs(dist0(hv[d[0]], hv[d[1]]) - 1) < EPS   # AC halves OB (OB = 2)
assert len(inner) == 6
isides = [math.dist(inner[i], inner[i - 1]) for i in range(6)]
assert all(abs(x - isides[0]) < EPS for x in isides)
assert abs(isides[0] - 2 / R3) < EPS
# O A B C rhombus: OA = AB = BC = CO = 2, and AC meets OB at its midpoint
O = (0, 0)
A_, B_, C_ = hv["A"], hv["B"], hv["C"]
for p, q in [(O, A_), (A_, B_), (B_, C_), (C_, O)]:
    assert abs(math.dist(p, q) - 2) < EPS
mid_AC = ((A_[0] + C_[0]) / 2, (A_[1] + C_[1]) / 2)
assert abs(mid_AC[0] - B_[0] / 2) < EPS and abs(mid_AC[1] - B_[1] / 2) < EPS
big_apothem = R3          # equilateral triangle of side 2 has height sqrt3
kv = 1 / big_apothem
assert abs(kv * kv - 1 / 3) < EPS
assert abs(area(inner) - 2 * R3) < EPS
assert abs(hex_area * kv * kv - 2 * R3) < EPS

# ---- figure (screen px, y down): unit = 260 px, centre (560, 450)
U, CX, CY = 260, 560, 450
px = {n: (round(CX + U * x, 1), round(CY - U * y, 1)) for n, (x, y) in V.items()}
sp = [(round(CX + U * x, 1), round(CY - U * y, 1)) for x, y in small]
print("big octagon px:", px)
print("small octagon px:", sp)
print("answer", small_area, "choices", vals)
hp = {n: (round(560 + 150 * x, 1), round(450 - 150 * y, 1)) for n, (x, y) in hv.items()}
print("variant hexagon px (150 px/unit, centre 560,450):", hp)
print("variant inner px:", [(round(560 + 150 * x, 1), round(450 - 150 * y, 1)) for x, y in inner])
print("variant inner area", area(inner), "= 2 sqrt3")
print("all checks pass")

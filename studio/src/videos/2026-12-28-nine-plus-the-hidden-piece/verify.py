"""Verification for 2026-12-28-nine-plus-the-hidden-piece (amc_practice_amc10_geometry_template:c1-425):
MB = 7, AI = 9, I incenter, ray AI meets the circumcircle again at M; AM = 16 (index 3). Variant: AM = 20, MC = 12 -> AI = 8.
Run: python3 verify.py (asserts everything, prints figure coordinates for the builder)."""
import json, math, random
from pathlib import Path

dist = math.dist

def ang(P, Q, R):  # angle PQR in degrees
    v, w = (P[0] - Q[0], P[1] - Q[1]), (R[0] - Q[0], R[1] - Q[1])
    return math.degrees(math.acos((v[0] * w[0] + v[1] * w[1]) / (math.hypot(*v) * math.hypot(*w))))

def config(A, B, C, O):
    """I = weighted average of the corners; M = second intersection of ray AI with the circle centred O."""
    a, b, c = dist(B, C), dist(A, C), dist(A, B)
    I = tuple((a * A[k] + b * B[k] + c * C[k]) / (a + b + c) for k in (0, 1))
    d = (I[0] - A[0], I[1] - A[1])
    t = -2 * ((A[0] - O[0]) * d[0] + (A[1] - O[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)
    assert t > 1  # I lies between A and M
    return dict(A=A, B=B, C=C, I=I, M=(A[0] + t * d[0], A[1] + t * d[1]), O=O)

def from_angles(a, b, R=1.0, O=(0.0, 0.0)):
    """Triangle with angles a, b (degrees) at A, B; BC horizontal, B left, y down, M at the bottom of the circle."""
    P = lambda deg: (O[0] + R * math.cos(math.radians(deg)), O[1] + R * math.sin(math.radians(deg)))
    # central angle of arc BC (through the bottom) = 2a; arc CA = 2b
    return config(P(90 - a - 2 * b), P(90 + a), P(90 - a), O)

def check_steps(p, eps=1e-5):
    A, B, C, I, M = (p[k] for k in "ABCIM")
    al, be, ga = ang(B, A, C), ang(A, B, C), ang(A, C, B)
    green, purple, orange = al / 2, be / 2, ga
    near = lambda x, y: abs(x - y) < eps
    assert near(ang(M, A, B), green) and near(ang(M, A, C), green)      # AM halves angle A
    assert near(ang(A, B, I), purple) and near(ang(I, B, C), purple)    # BI halves angle B
    assert near(ang(M, B, C), green)                                   # same arc MC
    assert near(ang(M, B, I), green + purple)                          # stacked angles at B
    assert near(ang(M, I, B), green + purple)                          # outside angle of triangle ABI
    assert near(ang(A, M, B), orange) and near(ang(I, M, B), orange)    # solution 2: same arc AB
    assert near(2 * green + 2 * purple + orange, 180)
    assert near(180 - orange - (green + purple), green + purple)       # what is left at I
    assert near(ang(M, C, B), green) and near(ang(M, C, I), green + ga / 2) and near(ang(M, I, C), green + ga / 2)  # variant's chase at C
    assert abs(dist(M, I) - dist(M, B)) < 1e-7 and abs(dist(M, C) - dist(M, B)) < 1e-7

random.seed(1)
for _ in range(3000):
    a, b = random.uniform(8, 160), random.uniform(8, 160)
    if a + b < 172: check_steps(from_angles(a, b))
print("1. every angle step and MI = MB = MC hold on random triangles")

# 2. Many different triangles with MB = 7, AI = 9 all give AM = 16 (nothing else in the prompt matters)
def triangle_with(ratio, a):
    """Triangle with angle A = a and AM / MB = ratio: cos((B - C) / 2) = ratio * sin(A / 2)."""
    c = ratio * math.sin(math.radians(a / 2))
    if c >= 1: return None
    half = math.degrees(math.acos(c)); b = (180 - a) / 2 + half
    return from_angles(a, b) if b < 180 - a - 0.5 else None

def angle_As(ratio):
    return [a for a in range(5, 170) if triangle_with(ratio, a)]

n = 0
for a in range(5, 170):      # scan ALL shapes: bisect on angle B for AI / MB = 9/7 without using the answer
    f = lambda b: (lambda p: dist(p["A"], p["I"]) / dist(p["M"], p["B"]) - 9 / 7)(from_angles(a, b))
    lo, hi = (180 - a) / 2, 180 - a - 1e-3
    if f(lo) < 0 or f(hi) > 0: continue
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) > 0 else (lo, mid)
    p = from_angles(a, lo); s = 7 / dist(p["M"], p["B"]); n += 1
    assert abs(s * dist(p["A"], p["I"]) - 9) < 1e-6 and abs(s * dist(p["A"], p["M"]) - 16) < 1e-6
assert n > 10
print(f"2. {n} different triangles with MB = 7, AI = 9: AM = 16 every time")

choices = [7, 9, 14, 16, 18]
assert choices.index(9 + 7) == 3  # bank correct_index
assert choices == [7, 9, 2 * 7, 9 + 7, 2 * 9]   # IM only, AI only, doubled 7, doubled 9
assert 9 != 7  # so I is not the middle of AM, and doubling fails
print("3. choices: 7 = IM, 9 = AI, 14 = 2 x 7, 16 = 9 + 7, 18 = 2 x 9")

# 4. Bank figure is to scale; main layout = bank * 3.6 + 8
bank = config((202.6, 95.9), (63.6, 184.9), (176.4, 184.9), (120.0, 120.0))
assert dist(bank["M"], (120, 206)) < 0.15 and dist(bank["I"], (156.1, 157.8)) < 0.15
u = 8.6  # bank px per unit
for x, y, want in (("A", "I", 9), ("M", "B", 7), ("M", "I", 7), ("A", "M", 16)):
    assert abs(dist(bank[x], bank[y]) / u - want) < 0.03, (x, y)
main = {k: (round(3.6 * v[0] + 8, 1), round(3.6 * v[1] + 8, 1)) for k, v in bank.items()}
print("4. main figure", main, "R = 309.6, inradius = %.1f" % (3.6 * (184.9 - bank["I"][1])))
print("   angles A, B, C = %.1f, %.1f, %.1f" % (ang(main["B"], main["A"], main["C"]), ang(main["A"], main["B"], main["C"]), ang(main["A"], main["C"], main["B"])))

# 5. Variant: AM = 20, MC = 12 -> AI = 8, on every triangle of that shape
As = angle_As(20 / 12)
assert len(As) > 10
for a in As:
    p = triangle_with(20 / 12, a); s = 12 / dist(p["M"], p["C"])
    check_steps(p)
    assert abs(s * dist(p["A"], p["M"]) - 20) < 1e-6 and abs(s * dist(p["A"], p["I"]) - 8) < 1e-6
v = triangle_with(20 / 12, 70)
vf = {k: (round(440 + 309.6 * q[0], 1), round(440 + 309.6 * q[1], 1)) for k, q in v.items()}
print("5. variant AI = 8; figure (angle A = 70)", vf, "px per unit %.2f" % (dist(vf["M"], vf["C"]) / 12))
print("   angles A, B, C = %.1f, %.1f, %.1f" % (ang(vf["B"], vf["A"], vf["C"]), ang(vf["A"], vf["B"], vf["C"]), ang(vf["A"], vf["C"], vf["B"])))
assert abs(dist(vf["A"], vf["I"]) / (dist(vf["M"], vf["C"]) / 12) - 8) < 0.02

# 6. narration format: at most 58 lines, captions short, overrides match real lines
d = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in d["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(d["captions"]) <= set(lines)
assert all(len(d["captions"].get(l, l)) <= 95 for l in lines), [l for l in lines if len(d["captions"].get(l, l)) > 95]
print("6. lines:", len(lines), "\nall checks passed")

# 7. Before the pause the figure is off-scale (angles A, B = 50, 28): used as a ruler, AI = 9 or MB = 7 must not land nearest 16
off = from_angles(50, 28)
offp = {k: (round(440 + 309.6 * q[0], 1), round(440 + 309.6 * q[1], 1)) for k, q in off.items()}
check_steps(off)
ai, mb, am = (dist(off[x], off[y]) for x, y in (("A", "I"), ("M", "B"), ("A", "M")))
for ruler, unit in (("AI = 9", 9 / ai), ("MB = 7", 7 / mb)):
    got = am * unit
    near = min(choices, key=lambda c: abs(c - got))
    assert near != 16, (ruler, got)
    print(f"7. off-scale figure, ruler {ruler}: AM looks like {got:.1f}, nearest choice {near}")
rin = offp["B"][1] - offp["I"][1]
print("   off-scale figure", offp, "inradius %.1f" % rin)

# 8. Variant figure (`VAR`, angles A, B = 54, 51): another triangle, off-scale, so AI measured with AM = 20 or MC = 12 is not 8
var = from_angles(54, 51)
varp = {k: (round(440 + 309.6 * q[0], 1), round(440 + 309.6 * q[1], 1)) for k, q in var.items()}
check_steps(var)
got = [dist(var["A"], var["I"]) * 20 / dist(var["A"], var["M"]), dist(var["A"], var["I"]) * 12 / dist(var["M"], var["C"])]
assert all(abs(g - 8) > 2 for g in got)
print("8. variant figure", varp, "AI looks like %.1f / %.1f" % tuple(got))

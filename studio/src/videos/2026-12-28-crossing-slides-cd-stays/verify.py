"""Checks for amc_practice_amc10_mock_test_template:c4-097 (answer 8) and its variant (DA = 20)."""
import json, math, random
from pathlib import Path

HERE = Path(__file__).resolve().parent


def pt(deg, r):
    """Maths coordinates, y up, centre at the origin."""
    return r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg))


def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


def dot(p, q, r, s):
    """(q - p) . (s - r)"""
    return (q[0] - p[0]) * (s[0] - r[0]) + (q[1] - p[1]) * (s[1] - r[1])


def cross(p, q, r, s):
    return (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0])


def meet(a, c, b, d):
    t = cross(a, b, b, d) / cross(a, c, b, d)
    return a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1])


def ang(p, v, q):
    return math.degrees(math.acos(dot(v, p, v, q) / dist(v, p) / dist(v, q)))


def near(x, y, eps=1e-6):
    return abs(x - y) < eps


O = (0.0, 0.0)

# --- blind check, no arc theorem: fix A, B with AB = 6 on the radius-5 circle, take any C on the far arc,
# drop the perpendicular to AC through B and read D off the circle. CD is always 8 (also the intro's claim).
random.seed(1)
hits = 0
for _ in range(3000):
    a0 = random.uniform(0, 360)
    ab = 2 * math.degrees(math.asin(3 / 5))
    gap = random.uniform(1, 285)
    a, b, c = pt(a0, 5), pt(a0 + ab, 5), pt(a0 + ab + gap, 5)
    n = (-(c[1] - a[1]), c[0] - a[0])
    t = -2 * (b[0] * n[0] + b[1] * n[1]) / (n[0] ** 2 + n[1] ** 2)
    d = b[0] + t * n[0], b[1] + t * n[1]
    # keep only real quadrilaterals ABCD: the diagonals cross inside the circle
    p = meet(a, c, b, d)
    if dist(p, O) > 4.999 or dist(b, d) < .01:
        continue
    assert near(dist(a, b), 6) and near(dist(d, O), 5) and near(dot(a, c, b, d), 0)
    assert near(dist(c, d), 8)
    hits += 1
assert hits > 1000, hits

# --- choices and traps
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-097" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 3 and [c.strip("\\()") for c in q["choices"]] == ["4", "6", "7", "8", "10"]
assert 2 * 5 == 10 and 10**2 - 6**2 == 100 - 36 == 64 == 8**2
assert 3**2 + 4**2 == 5**2 and 6 / 2 == 3 and 2 * 4 == 8       # A: half-size triangle
assert near(dist(pt(0, 5), pt(90, 5)), math.sqrt(50)) and round(math.sqrt(50), 2) == 7.07   # B, C: equal arcs = quarters
assert 8 < 10                                                 # E: the diameter

# --- the main figure
K = 64
h_ab, h_cd = math.degrees(math.asin(3 / 5)), math.degrees(math.asin(4 / 5))
assert near(h_ab + h_cd, 90)
aA, aB = 220.0, 220 + 2 * h_ab
aC = aB + 135 - 360
aD, aE = aC + 2 * h_cd, 40.0
assert near(aD, 175)
A, B, C, D, E = (pt(x, 5) for x in (aA, aB, aC, aD, aE))
P = meet(A, C, B, D)
assert near(dist(A, B), 6) and near(dist(C, D), 8) and near(dot(A, C, B, D), 0)
# solution 1
assert near(ang(D, P, A), 90) and near(ang(D, A, C), h_cd) and near(ang(A, D, B), h_ab)
assert near(dist(pt(aC - 135, 5), B), 0) and near(dist(pt(aD - 135, 5), E), 0)
assert near(dist(A, E), 10) and near(ang(A, B, E), 90) and near(dist(B, E), 8)
# solution 2
assert near(ang(A, C, E), 90) and near(cross(C, E, B, D), 0)
ax = (aC + aE) / 2
m = pt(ax, 5)
assert near(dot(O, m, B, D), 0) and near(dot(O, m, C, E), 0)
assert near(dist(pt(2 * ax - aC, 5), E), 0) and near(dist(pt(2 * ax - aD, 5), B), 0)
# not misleading: four clearly different sides; AB, CD, AC and BD all visibly miss O
sides = sorted([dist(A, B), dist(B, C), dist(C, D), dist(D, A)])
assert min(y - x for x, y in zip(sides, sides[1:])) > 1
for u, v in ((A, B), (C, D), (A, C), (B, D)):
    assert abs(cross(O, u, O, v)) / dist(u, v) * K > 70
M = ((C[0] + D[0]) / 2, (C[1] + D[1]) / 2)
assert near(dist(M, O), 3) and near(dist(M, D), 4)


def px(p, k):
    return round(500 + p[0] * k, 1), round(455 - p[1] * k, 1)


print("sides", [round(s, 2) for s in sides])
print("main:", {n: px(v, K) for n, v in dict(A=A, B=B, C=C, D=D, E=E, P=P, M=M).items()})
print("angles B%.2f C%.2f fold %.2f" % (aB, aC, ax), px(m, K), px(pt(ax + 180, 5), K))
# intro slide: D goes 175 -> 125 -> 175 with C = D - 106.26; stays a quadrilateral with a right angle and CD = 8
for i in range(51):
    d, c = pt(175 - i, 5), pt(175 - i - 2 * h_cd, 5)
    assert near(dot(A, c, B, d), 0) and near(dist(c, d), 8) and dist(meet(A, c, B, d), O) < 4 and dist(B, c) > 5

# before the pauses the figures are off scale: no label used as a ruler lands nearest the answer (Composition GQ, GVQ)
def chord(arc):
    return 2 * math.sin(math.radians(arc / 2))
for real, arc in ((5, 60), (6, 85)):
    guess = real / chord(arc) * chord(95)
    assert min((4, 6, 7, 8, 10), key=lambda ch: abs(ch - guess)) != 8, guess
for real, arc in ((7, 40), (15, 96), (24, 140)):
    assert abs(real / chord(arc) * chord(84) - 20) > 2
assert 85 + 95 == 40 + 140 == 96 + 84 == 180

# --- variant: AB = 7, BC = 15, CD = 24, DA = ?
assert 7**2 + 24**2 == 49 + 576 == 625 == 25**2 and 15**2 == 225 and 625 - 225 == 400 == 20**2
hs = [2 * math.degrees(math.asin(s / 25)) for s in (7, 15, 24, 20)]
assert near(sum(hs), 360) and near(hs[0] + hs[2], 180) and near(hs[1] + hs[3], 180)
vA = 185.0
vB, vC = vA + hs[0], vA + hs[0] + hs[1]
vD = vC + hs[2] - 360
a, b, c, d = (pt(x, 12.5) for x in (vA, vB, vC, vD))
assert [round(dist(*s), 6) for s in ((a, b), (b, c), (c, d), (d, a))] == [7, 15, 24, 20] and near(dot(a, c, b, d), 0)
# after its slide arc CD runs from B on to E (away from A), so it sits next to arc AB
assert near(vB + hs[2], vA + 180)
# slides: arc CD clockwise by arc BC -> B, E; arc BC clockwise by arc AB -> A, F
e, f = pt(vA + 180, 12.5), pt(vD + 180, 12.5)
assert near(dist(pt(vC - hs[1], 12.5), b), 0) and near(dist(pt(vD - hs[1], 12.5), e), 0)
assert near(dist(pt(vB - hs[0], 12.5), a), 0) and near(dist(pt(vC - hs[0], 12.5), f), 0)
assert near(ang(a, b, e), 90) and near(ang(d, a, f), 90) and near(dist(b, e), 24) and near(dist(a, f), 15)
print("variant angles B%.2f C%.2f D%.2f F%.2f slides %.2f %.2f" % (vB, vC, vD, vD + 180, hs[1], hs[0]))
print({n: px(v, 25.6) for n, v in dict(A=a, B=b, C=c, D=d, E=e, F=f, P=meet(a, c, b, d)).items()})

# --- script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
caps = [n["captions"].get(l, l) for l in lines]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert max(map(len, caps)) <= 95, [c for c in caps if len(c) > 95]
text = " ".join(lines + caps).lower()
for left in ("thirteen", "twenty-six", "sixty-nine", "194", "676", "26", "13", "choice c!"):
    assert left not in text, left
print("all checks pass:", len(lines), "lines")

"""Checks for 2026-12-25-wider-than-120. Run from anywhere: python3 verify.py"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
s3, pi = math.sqrt(3), math.pi
near = lambda a, b, e=1e-9: abs(a - b) < e


def ang(p, a, b):
    v, w = (a[0] - p[0], a[1] - p[1]), (b[0] - p[0], b[1] - p[1])
    return math.degrees(math.acos((v[0] * w[0] + v[1] * w[1]) / math.hypot(*v) / math.hypot(*w)))


def brute(h, half, deg, n=1200):
    """Midpoint grid over the triangle (-half,0) (half,0) (0,h): share with angle > deg. No circle used."""
    hit = tot = 0
    for j in range(n):
        y = (j + .5) * h / n
        for i in range(n):
            x = -half + (i + .5) * 2 * half / n
            if abs(x) < half * (1 - y / h):
                tot += 1
                hit += ang((x, y), (-half, 0), (half, 0)) > deg
    return hit / tot


# Main question
A, B, C, M, K, C2 = (-1, 0), (1, 0), (0, s3), (0, s3 / 3), (0, -s3 / 3), (0, -s3)
choices = dict(A=(2 * pi * s3 - 9) / 27, B=(4 * pi * s3 - 9) / 54, C=(4 * pi * s3 - 9) / 36,
               D=(4 * pi * s3 - 9) / 27, E=(36 - 4 * pi * s3) / 27)
p = brute(s3, 1, 120)
assert abs(p - choices["D"]) < 1e-3 and [k for k, v in choices.items() if abs(v - p) < 1e-2] == ["D"]
q = {x["id"]: x for x in json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json"))["questions"]}["c1-938"]
assert q["correct_index"] == 3 and r"4\pi\sqrt{3}-9}{27}" in q["choices"][3]

# Solution 1
assert near(ang(M, A, B), 120) and near(ang(K, A, B), 120)
r = 2 * s3 / 3
for pt in (A, B, M, C2):
    assert near(math.dist(K, pt), r)
assert near(math.dist(M, C), r) and near(r * r, 4 / 3)
for d in range(31, 150):  # every point of the arc sees AB at 120 and is inside the triangle
    P = (r * math.cos(math.radians(d)), K[1] + r * math.sin(math.radians(d)))
    assert near(ang(P, A, B), 120, 1e-6) and 0 < P[1] < s3 * (1 - abs(P[0]))
    assert near(ang(A, K, P) + ang(B, K, P), 120, 1e-6)  # base angles at A and B match those at P
assert near(ang(A, K, C), 90)  # AC touches the circle at A
sector, tri = 4 * pi / 9, s3 / 3
cap = sector - tri
assert near(sector, pi * r * r / 3) and near(tri, .5 * 2 * s3 / 3)
assert near(cap / s3, choices["D"]) and near(4 * pi / (9 * s3), 4 * pi * s3 / 27)
assert 0.47 < choices["D"] < 0.475
# Solution 2
assert near((pi * r * r - s3) / 3, cap)
# Traps
assert near((pi * r * r / 6 - tri) / s3, choices["A"])  # 60 degree slice
assert near(cap / (2 * s3), choices["B"])
assert near((pi * r * r - s3) / 4 / s3, choices["C"])  # leftover cut into 4, not 3
assert near(1 - choices["D"], choices["E"])

# Variant: right angle at C, legs 2, angle > 135
a2 = math.sqrt(2)
VA, VB, VK = (-a2, 0), (a2, 0), (0, -a2)
v = pi / 2 - 1
assert abs(brute(a2, a2, 135) - v) < 1e-3 and near((pi - 2) / 2, v)
for d in range(46, 135):
    P = (2 * math.cos(math.radians(d)), VK[1] + 2 * math.sin(math.radians(d)))
    assert near(ang(P, VA, VB), 135, 1e-6) and 0 < P[1] < a2 - abs(P[0])
assert near(ang(VK, VA, VB), 90) and near((360 - 90) / 2, 135)

# Figure points quoted in brief.md
on = lambda d: (r * math.cos(math.radians(d)), K[1] + r * math.sin(math.radians(d)))
Q = on(110)
assert math.dist(Q, (-0.395, 0.508)) < 2e-3
at = lambda t: (-1 + t * (Q[0] + 1), t * Q[1])
lo, hi = at(.55), at(1.6)
assert math.dist(lo, (-0.667, 0.279)) < 2e-3 and math.dist(hi, (-0.032, 0.812)) < 2e-3
print("below / above arc:", round(ang(lo, A, B), 1), round(ang(hi, A, B), 1))
assert ang(lo, A, B) > 120 > ang(hi, A, B) and hi[1] < s3 * (1 - abs(hi[0]))
for n, P in dict(question=(-.25, 1.05), high=(0.05, 1.45), low=(0.1, 0.2), thumb=(.2, .85)).items():
    print(n, P, round(ang(P, A, B), 1))
    assert P[1] < s3 * (1 - abs(P[0]))

# Script and meta
sc = json.load(open(HERE / "narration.json"))["scenes"]
lines = [l for s in sc for l in s["lines"]]
print("lines", len(lines), "words", sum(len(l.split()) for l in lines), "longest", max(map(len, lines)))
assert len(lines) <= 60
m = json.load(open(ROOT / "videos" / HERE.name / "meta.json"))
assert len(m["title"]) <= 60 and "0:00 The question" in m["description"] and m["mp4"] == "pending"
assert m["question_id"] == "amc_practice_amc10_counting_template:c1-938"
print("ok: D =", round(choices["D"], 4), {k: round(x, 3) for k, x in choices.items()}, "variant", round(v, 4))

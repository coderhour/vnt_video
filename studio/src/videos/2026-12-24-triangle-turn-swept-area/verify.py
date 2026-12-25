"""Checks for 2026-12-24-triangle-turn-swept-area. Run from anywhere: python3 verify.py (needs numpy)."""
import json
import math
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
R3, PI = math.sqrt(3), math.pi
near = lambda a, b, e=1e-9: math.isclose(a, b, abs_tol=e)


def swept_grid(side, turn=60, n=800, steps=961):
    """Brute force from the definition: a grid point counts if ANY position of the turning triangle covers it."""
    big, r = side / R3, side / (2 * R3)          # corner / side distance from the center
    g = (np.arange(n) + .5) / n * 2 * big - big
    x, y = np.meshgrid(g, g)
    hit = np.zeros_like(x, bool)
    for t in np.radians(np.linspace(0, turn, steps)):
        ok = np.ones_like(hit)
        for a in np.radians([30, 150, 270]) + t:  # outward normals, a corner at 90 degrees at the start
            ok &= x * math.cos(a) + y * math.sin(a) <= r
        hit |= ok
    return hit.mean() * (2 * big) ** 2


# --- the question -------------------------------------------------------------------------------
q = next(x for x in json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json").read_text())["questions"]
         if x["id"] == "c2-063")
choices = [9*R3 + 2*PI, 6*R3 + 6*PI, 9*R3 + 6*PI, 12*PI, 12*R3 + 6*PI]
brute = swept_grid(6)
assert min(range(5), key=lambda i: abs(choices[i] - brute)) == q["correct_index"] == 1
assert abs(brute - choices[1]) < .06, brute
ANS = choices[1]

# --- the wedge claim: in 150..210 degrees the reach falls, then grows, and start/end win ----------
def reach(theta, t):
    return min(R3 / c for a in (30, 150, 270) if (c := math.cos(math.radians(theta - a - t))) > 1e-9)

for th in range(150, 211, 5):
    v = [reach(th, t) for t in range(61)]
    low = v.index(min(v))
    assert low == th - 150 and v[:low + 1] == sorted(v[:low + 1], reverse=True)
    assert all(b >= a - 1e-12 for a, b in zip(v[low:], v[low + 1:])) and max(v) == max(v[0], v[-1])
for th in range(90, 151, 5):
    assert near(max(reach(th, t) for t in range(61)), 2 * R3)

# --- figure (math coordinates, y up) -------------------------------------------------------------
A, B, C = (0, 2*R3), (-3, -R3), (3, -R3)
A2, B2, C2 = (-3, R3), (0, -2*R3), (3, R3)
NL, NR, NU = (-2, 0), (1, -R3), (1, R3)
M, O = (-1.5, R3/2), (0, 0)
rot = lambda p, d: (p[0]*math.cos(math.radians(d)) - p[1]*math.sin(math.radians(d)), p[0]*math.sin(math.radians(d)) + p[1]*math.cos(math.radians(d)))
for p, p2 in ((A, A2), (B, B2), (C, C2)):
    assert math.dist(rot(p, 60), p2) < 1e-9 and near(math.hypot(*p), 2*R3)
def area(*p):
    return abs(sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2
on = lambda p, a, b: area(p, a, b) < 1e-9
assert on(NL, A, B) and on(NL, A2, B2)
assert on(NR, B, C) and on(NR, B2, C2) and on(NU, A, C) and on(NU, A2, C2) and on(M, A, B) and on(M, O, A2)
assert near(math.dist(O, M), R3) and near(math.dist(A, M), 3) and near(math.dist(A, NL), 4) and near(math.dist(NL, B), 2)

# --- solution 1 ----------------------------------------------------------------------------------
tri, star = area(A, B, C), area(A, (-1, R3), A2, NL, B, (-1, -R3), B2, NR, C, (2, 0), C2, NU)
assert near(tri, 9*R3) and near(star, 12*R3)                     # 9 and 12 small triangles of side 2, area root 3
kite = area(O, A2, NL, B)
assert near(kite, star / 6) and near(kite, 2*R3)
assert near(3 * kite + 3 * PI * 12 / 6, ANS)
# the guess: less than double the triangle, because pi < 2 root 3
assert ANS < 2 * tri and PI < 2*R3 and near(2*tri - ANS, 6 * (2*R3 - PI))

# --- solution 2: three fins ----------------------------------------------------------------------
inside, tip = area(O, A, M), area(A2, M, NL)
assert near(inside, tri / 6) and near(inside, 3*R3/2) and near(tip, R3/2)
fin = 2*PI - inside + tip
assert near(fin, 2*PI - R3) and near(tri + 3*fin, ANS)

# --- traps ---------------------------------------------------------------------------------------
assert near(choices[0], tri + 2*PI) and near(choices[2], tri + 6*PI) and near(choices[3], PI*12)
assert near(choices[4], star + 6*PI) and choices[4] > 12*PI

# --- variant: corners on a circle of radius 6 ----------------------------------------------------
side = 6 * R3
assert near(side * R3 / 2, 9) and near(R3/4*side**2, 27*R3)
var = 18*R3 + 18*PI
assert near(var, 18*PI + 6 * 3*R3) and abs(swept_grid(side) - var) < .18

# --- narration ------------------------------------------------------------------------------------
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert sum("Vantee" in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
assert all(len(n["captions"].get(l, l)) <= 112 for l in lines), [l for l in lines if len(l) > 112]
assert not any(w in l.lower() for l in lines for w in ("obviously", "clearly", "simply", "easy"))
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"] and meta["mp4"] == "pending"
print("all checks pass:", len(lines), "lines, brute", round(brute, 3), "exact", round(ANS, 3))

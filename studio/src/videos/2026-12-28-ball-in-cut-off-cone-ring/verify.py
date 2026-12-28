"""Checks for 2026-12-28-ball-in-cut-off-cone-ring (amc_practice_amc10_mock_test_template:c3-012).
Frustum radii 5 (top) and 20 (bottom) with an inscribed sphere; circle of contact on the side -> 64 pi (B).
Run from anywhere: python3 verify.py"""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
QID = "amc_practice_amc10_mock_test_template:c3-012"


def near(a, b, e=1e-7): return abs(a - b) < e


def foot(o, a, b):
    """Closest point to o on line ab."""
    dx, dy = b[0]-a[0], b[1]-a[1]
    t = ((o[0]-a[0])*dx + (o[1]-a[1])*dy) / (dx*dx + dy*dy)
    return a[0]+t*dx, a[1]+t*dy


def solve(top, bottom):
    """Bisect on the height until the sphere touching both bases also touches the side (axial slice).
    Uses no tangent lengths and no Pythagoras. Returns height and touch point (distance from axis, height)."""
    lo, hi = 1e-6, 1e4
    for _ in range(200):
        h = (lo + hi) / 2
        a, d, o = (top, h), (bottom, 0), (0, h/2)
        if math.dist(o, foot(o, a, d)) > h/2: lo = h
        else: hi = h
    return h, foot(o, a, d)


# main
h, s = solve(5, 20)
assert near(h, 20) and near(s[0], 8) and near(s[1], 16) and near(math.pi*s[0]**2, 64*math.pi)
# 3D: every ring point is 10 from the center, on the cone, and the radius there is perpendicular to the slant
for i in range(360):
    t = math.radians(i)
    x, y, z = 8*math.cos(t), 16, 8*math.sin(t)
    assert near(math.dist((x, y, z), (0, 10, 0)), 10) and near(math.hypot(x, z), 20 - 15*y/20)
    slant = (15*math.cos(t), -20, 15*math.sin(t))
    assert near(sum(u*v for u, v in zip(slant, (x, y-10, z))), 0)
    # tilted 3D drawing in brief.md: the ring stays inside the ball's outline
    k = 0.28; c = math.sqrt(1 - k*k)
    assert math.hypot(x, c*(y-10) - k*z) <= 10 + 1e-9
# solution 1 (slice, y up)
A, D, O, P, R, S = (-5, 20), (-20, 0), (0, 10), (0, 20), (0, 0), (-8, 16)
assert math.dist(A, P) == math.dist(A, S) == 5 and math.dist(D, R) == math.dist(D, S) == 20 and math.dist(A, D) == 25
assert F(5, 25) == F(1, 5) and 20 - 5 == 15 and F(1, 5)*15 == 3 and 5 + 3 == 8 and 8**2 == 64
# solution 2: height, ball radius, then the leg turned a quarter turn clockwise and scaled by 2/5
assert 25**2 == 625 and 15**2 == 225 and 625 - 225 == 400 == 20**2 and 20/2 == 10 and F(10, 25) == F(2, 5)
v = (D[0]-A[0], D[1]-A[1]); w = (v[1], -v[0])
assert v == (-15, -20) and w == (-20, 15) and (w[0]*F(2, 5), w[1]*F(2, 5)) == (S[0]-O[0], S[1]-O[1]) == (-8, 6)
# traps: A = ring's depth below the top, C = ball's radius, D = 20 - 5, E = 1/5 of the way up from the bottom
assert P[1] - S[1] == 4 == F(1, 5)*20 and S[1] > O[1]
radii = [4, 8, 10, 20 - 5, 20 - F(1, 5)*15]
assert radii[4] == 17 and [r*r for r in radii] == [16, 64, 100, 225, 289] and min(15, 17) > 10
# variant: radii 4 and 12
h2, s2 = solve(4, 12)
assert near(s2[0], 6) and near(h2, 8*math.sqrt(3)) and near(s2[1], 6*math.sqrt(3))
assert 4 + 12 == 16 and F(4, 16) == F(1, 4) and 12 - 4 == 8 and F(1, 4)*8 == 2 and 4 + 2 == 6 and 6**2 == 36
assert (12 - F(1, 4)*8)**2 == 100   # the "from the bottom" slip

# bank
f = Path("/home/brad/code/vnt/priv/quiz_banks") / (QID.split(":")[0] + ".json")
if f.exists():
    stack, q = [json.loads(f.read_text())], None
    while stack:
        x = stack.pop()
        if isinstance(x, dict):
            if x.get("id") == "c3-012" and "prompt" in x: q = x
            stack += x.values()
        elif isinstance(x, list): stack += x
    assert q["correct_index"] == 1 and q["choices"] == [f"\\({r*r}\\pi\\)" for r in radii]
# figures before the pauses (KQ, KVQ in Composition.tsx) are off scale: no labelled radius measures the ring
def ring(a, b): return 2*a*b / (a + b)
for ruler, real in ((14, 5), (20, 20)):
    m = ring(14, 20) / ruler * real
    assert min(radii, key=lambda c: abs(c - m)) != 8, m
for ruler, real in ((7.2, 4), (12, 12)):
    assert abs(ring(7.2, 12) / ruler * real - 6) >= 1 - 1e-9
# script and meta limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 98, (len(lines), max(lines, key=len))
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["question_id"] == QID
print("all checks pass:", len(lines), "lines")

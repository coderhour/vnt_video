"""Checks for 2026-12-25-center-one-third-up (amc10_geometry c1-350)."""
import json
import math
import sys
from fractions import Fraction as F
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
near = lambda a, b, e=1e-9: abs(a - b) < e
dist = math.dist


def numeric(ab, bc, ca):
    """A, D, I from definitions only: D by bisecting the angle, I by bisecting angles A and B and intersecting."""
    ax = (ab**2 + bc**2 - ca**2) / (2 * bc)
    A, B, C = (ax, math.sqrt(ab**2 - ax**2)), (0.0, 0.0), (float(bc), 0.0)
    u = [(B[k] - A[k]) / ab + (C[k] - A[k]) / ca for k in (0, 1)]  # direction of the bisector at A
    D = (A[0] - A[1] * u[0] / u[1], 0.0)
    m = math.tan(math.atan2(A[1], A[0]) / 2)  # bisector at B: y = m x
    t = (m * A[0] - A[1]) / (u[1] - m * u[0])
    return A, D, (A[0] + t * u[0], A[1] + t * u[1])


# main question
A, D, I = numeric(13, 14, 15)
for p, q in ((A, (5, 12)), (D, (6.5, 0)), (I, (6, 4))):
    assert dist(p, q) < 1e-9
ID, AD, AI = dist(I, D), dist(A, D), dist(A, I)
r65 = math.sqrt(65)
choices = [r65 / 3, r65 / 2, r65, 3 * r65 / 2, 2 * r65]
assert [k for k, c in enumerate(choices) if near(c, ID)] == [1]
assert near(AD, choices[3]) and near(AI, choices[2]) and near(AI, 2 * ID) and near(AI / 3, choices[0])
assert 16 < choices[4] and choices[4] > 15 and max(13, 14, 15) == 15

# solution 1
assert 13 + 14 + 15 == 42 and F(14, 42) == F(1, 3)
assert 5**2 + 12**2 == 13**2 and 9**2 + 12**2 == 15**2 and 5 + 9 == 14
BD = F(14, 28) * 13
assert BD == F(13, 2) and 14 - BD == F(15, 2) == F(14, 28) * 15 and BD - 5 == F(3, 2)
assert 144 + F(9, 4) == F(585, 4) and 585 == 9 * 65 and near(float(F(585, 4)), AD**2)

# solution 2
assert 14 * 12 // 2 == 84 == 21 * 4 and (13 + 14 - 15) == 12
assert BD - 6 == F(1, 2) and 16 + F(1, 4) == F(65, 4) and near(65 / 4, ID**2)

for P, Q, foot in (((0, 0), (5, 12), (25 / 26, 30 / 13)), ((14, 0), (5, 12), (11.3, 3.6))):  # brief: D is 6 from both sides
    assert near(dist(P, foot) + dist(foot, Q), dist(P, Q)) and near(dist((6.5, 0), foot), 6)

# variant
A2, D2, I2 = numeric(12, 9, 15)
assert dist(A2, (0, 12)) < 1e-9 and dist(D2, (4, 0)) < 1e-9 and dist(I2, (3, 3)) < 1e-9
assert F(9, 36) == F(1, 4) and F(9, 27) * 12 == 4 and 144 + 16 == 160 == 16 * 10
assert near(dist(A2, D2), 4 * math.sqrt(10)) and near(dist(I2, D2), math.sqrt(10))

# bank and script
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
from tts import caption  # noqa: E402

for x in lines:
    c = n["captions"].get(x) or caption(x, True)
    assert len(c) <= 108, (len(c), c)
    if "-v" in sys.argv:
        print(len(c), c)
meta = json.loads((ROOT / "videos" / Path(__file__).parent.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass:", len(lines), "lines; ID =", ID)

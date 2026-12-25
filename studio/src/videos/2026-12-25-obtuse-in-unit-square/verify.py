"""Checks for 2026-12-25-obtuse-in-unit-square. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import acos, degrees, hypot, pi, sqrt
from pathlib import Path

N = 1000


def kind(x, y, c):
    """Classify by the actual widest angle (law of cosines), not by the script's shortcut."""
    a, b, m = sorted((x, y, c))
    if a + b <= m:
        return "none"
    ang = degrees(acos((a * a + b * b - m * m) / (2 * a * b)))
    return "obtuse" if ang > 90 + 1e-9 else "acute"


def shares(c):
    out = {"none": 0, "obtuse": 0, "acute": 0}
    for i in range(N):
        for j in range(N):
            out[kind((i + .5) / N, (j + .5) / N, c)] += 1
    return {k: v / N / N for k, v in out.items()}


def close(a, b):
    return abs(a - b) < 0.002


s = shares(1)
answer = pi / 4 - 1 / 2
assert close(s["obtuse"], answer) and close(s["none"], .5) and close(s["acute"], 1 - pi / 4), s
# solution 2: circle minus tilted square, over 4
assert abs((pi - 4 * .5) / 4 - answer) < 1e-12
# rounded percents and the opening guess
assert round(100 * answer) == 29 and round(100 * (1 - pi / 4)) == 21 and s["obtuse"] > s["acute"]
# trap D is exactly double
assert abs(pi / 2 - 1 - 2 * answer) < 1e-12
# the triangle under the line is inside the quarter circle
assert all(i * i + j * j <= 100 for i in range(11) for j in range(11 - i))
# sample dot (1/2, 3/4)
x, y = F(1, 2), F(3, 4)
assert x + y > 1 and x * x + y * y == F(1, 4) + F(9, 16) == F(13, 16) and kind(x, y, 1) == "obtuse"


# brief's figure triangles: base (0,0)-(1,0), left side x, right side y
def apex(x, y):
    a = (x * x - y * y + 1) / 2
    return a, sqrt(x * x - a * a)


for (x, y), (px, py), k in (((.5, .75), (.344, .363), "obtuse"), ((.9, .85), (.544, .717), "acute")):
    ax, ay = apex(x, y)
    assert abs(ax - px) < .001 and abs(ay - py) < .001 and kind(x, y, 1) == k
    assert abs(hypot(1 - ax, ay) - y) < 1e-9

# variant: third side 3/2
v = shares(1.5)
assert close(v["obtuse"], 1 / 8) and v["acute"] == 0, v
assert F(3, 2) - 1 == F(1, 2) and F(3, 2) ** 2 == F(9, 4) > 2 and F(1, 2) ** 3 == F(1, 8)

# bank + script
here = Path(__file__).resolve()
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-443":
                return o
            o = list(o.values())
        return next((r for r in map(find, o) if r), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 1 and q["choices"][1] == r"\(\frac{\pi}{4} - \frac{1}{2}\)"
n = json.loads((here.parent / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines)
meta = json.loads((here.parents[4] / "videos" / here.parent.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("ok", round(answer, 4), "variant 1/8,", len(lines), "lines")

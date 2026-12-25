"""2026-12-24-circle-square-twice: shaded = 24 pi - 48 (C). Variant (radius 10): 150 pi - 300."""
import json, os, subprocess
from math import pi, sqrt, hypot, isclose
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                  capture_output=True, text=True, cwd=ROOT, check=True).stdout)
    val = lambda c: eval(c.replace(r"\(", "").replace(r"\)", "").replace(r"\pi", "*pi"))
    return [val(c) for c in q["choices"]], q["correct_index"]
eq = lambda a, b, t=1e-9: abs(a - b) < t
CH, ci = bank("amc_practice_amc8_geometry_template:c1-762")
def grid(R, n=1400):
    """Midpoint grid. Sizes come from the touching conditions: corner (h, h) of the big square is R from the centre;
    the small circle has radius h; the small square's corners are at distance h on the axes."""
    lo, hi = 0.0, R
    for _ in range(100):
        m = (lo + hi) / 2; lo, hi = (m, hi) if hypot(m, m) < R else (lo, m)
    h, d, out, inn = lo, 2 * R / n, 0, 0
    for i in range(n):
        x = abs(-R + (i + .5) * d)
        for j in range(n):
            y = abs(-R + (j + .5) * d); r = hypot(x, y)
            out += r <= R and not (x <= h and y <= h)
            inn += r <= h and x + y > h
    return h, out * d * d, inn * d * d
h, out, inn = grid(4)
assert min(range(5), key=lambda i: abs(CH[i] - out - inn)) == ci == 2 and eq(CH[2], 24 * pi - 48)
assert eq(out, 16 * pi - 32, .05) and eq(inn, 8 * pi - 16, .05)
# solution 1
assert 4 * 4 / 2 == 8 and 4 * 8 == 32 and eq((2 * h) ** 2, 32) and eq(h * h, 32 / 4) and eq(4 * (h * h / 2), 16)
assert eq(16 * pi + 8 * pi - 32 - 16, CH[2])
# solution 2: small square's corners (h, 0).. are the middles of the big square's sides; corner triangles (legs h, h) fold onto the 4 quarters
assert eq(4 * (h * h / 2), 32 - 16) and eq(8 * pi - 16, (16 * pi - 32) / 2) and eq(8 * pi, 16 * pi / 2)
# traps
assert eq(CH[0], 8 * pi - 16) and eq(CH[1], 16 * pi - 32) and eq(CH[3], CH[2] + 16) and eq(CH[4], (16 * pi - 32) + (16 * pi - 16))
# variant
h, out, inn = grid(10)
assert 10 * 10 / 2 == 50 and 4 * 50 == 200 and eq((2 * h) ** 2, 200) and eq(out, 100 * pi - 200, .3) and eq(inn, 50 * pi - 100, .3)
assert eq(100 * pi - 200 + 50 * pi - 100, 150 * pi - 300)
# brief: 90 px per unit
assert eq(90 * sqrt(8), 254.6, .05)
print("ok: 24 pi - 48 (C); variant 150 pi - 300")

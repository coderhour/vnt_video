"""2026-12-24-square-on-diameter: square in a semicircle of radius 5 = 20 (B). Variant (radius 25): 500."""
import json, os, subprocess
from math import pi, sqrt, hypot, isclose
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                  capture_output=True, text=True, cwd=ROOT, check=True).stdout)
    val = lambda c: eval(c.replace(r"\(", "").replace(r"\)", "").replace(r"\pi", "*pi"))
    return [val(c) for c in q["choices"]], q["correct_index"]
eq = lambda a, b, t=1e-9: abs(a - b) < t
CH, ci = bank("amc_practice_amc8_mock_test_template:c2-484")
def side(r):
    """Bisection, no formula: the side x whose top corner (x/2, x) is exactly r from O."""
    lo, hi = 0.0, r
    for _ in range(200):
        m = (lo + hi) / 2; lo, hi = (m, hi) if hypot(m / 2, m) < r else (lo, m)
    return lo
x = side(5); h = x / 2
assert eq(x * x, 20) and CH[ci] == 20 and ci == 1
assert eq(2 * sqrt(25 - x * x), x)                                       # corners at height x on the arc are x apart: O is in the middle
# solution 1
assert eq(h * h + (2 * h) ** 2, 25) and eq(5 * h * h, 25) and eq(h * h, 5) and eq(4 * h * h, 4 * 5)
# solution 2
assert all(eq(hypot(a * x / 2, b * x), 5) for a in (-1, 1) for b in (-1, 1)) and eq(hypot(x, 2 * x), 10) and eq(5 * x * x, 100)
# traps
assert CH[2] == 5 * 5 and hypot(5 / 2, 5) > 5                            # C
assert CH[0] == 4 * 4 and hypot(3, 4) == 5 and 2 * 3 != 4                # A
assert eq(CH[3], x * 2 * x)                                              # D the mirror rectangle
assert CH[4] == 2 * (10 * 5 / 2) and eq(CH[4], (10 / sqrt(2)) ** 2)      # E square with diagonal 10
# variant
y = side(25); assert eq((y / 2) ** 2, 125) and 25 ** 2 == 625 and 625 / 5 == 125 and eq(y * y, 500) and 4 * 125 == 500
# brief: Figure Q is a flattened arc (450 px each way, 414 tall); the "5" along the diameter is no ruler for the answer
a, b = 450, 414; s = 1 / sqrt(1 / (4 * a * a) + 1 / (b * b)); assert eq(s, 376.1, .1)
m = (s * 5 / a) ** 2
assert min(CH, key=lambda c: abs(c - m)) == 16 and abs(m * 25 - 500) > 30
print("ok: 20 (B); variant 500")

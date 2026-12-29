"""Verify 2026-12-24-pane-in-round-window (amc_practice_amc8_mixed_template:c1-761): answer 20 (C), variant 320"""
import json, math
from fractions import Fraction as F
B = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"
Q = next(q for q in json.load(open(B))["questions"] if q["id"] == "c1-761")
near = lambda a, b: abs(a - b) < 1e-9
nums = lambda q: [int(c.strip("\\()")) for c in q["choices"]]
C = nums(Q); assert C == [10, 16, 20, 25, 50] and Q["correct_index"] == 2

def side(r):
    """Bisection, no formula: the side x whose top corner (x/2, x) is exactly r from O."""
    lo, hi = 0.0, r
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if math.hypot(m / 2, m) < r else (lo, m)
    return lo

x = side(5); h = x / 2
assert near(x * x, 20) and C[Q["correct_index"]] == 20
assert near(2 * math.sqrt(25 - x * x), x)             # the square has to be centred on O
assert near(5 * h * h, 25) and near(h * h, 5) and near(4 * h * h, 4 * 5)
# mirror
assert all(near(math.hypot(a * x / 2, b * x), 5) for a in (-1, 1) for b in (-1, 1))
assert near(math.dist((-x / 2, -x), (x / 2, x)), 10) and near(5 * x * x, 100)
# traps
assert 5 * 5 == C[3] and math.hypot(2.5, 5) > 5                         # D 25
assert 3 ** 2 + 4 ** 2 == 5 ** 2 and 4 * 4 == C[1] and 2 * 3 == 6 != 4  # B 16
assert near(h * 2 * h, C[0])                                            # A 10: half the pane
assert F(10 * 10, 2) == C[4] and near((10 / math.sqrt(2)) ** 2, 50)     # E 50: biggest square in the full circle
# variant
x2 = side(20); assert 20 ** 2 == 400 and near((x2 / 2) ** 2, 80) and 400 // 5 == 80 and near(x2 * x2, 320) and 4 * 80 == 320
# brief: pre-pause figure = flattened arc (half ellipse 450 to each side, 414 tall), radius label along the straight edge
a, b = 450, 414
s = 1 / math.sqrt(1 / (4 * a * a) + 1 / (b * b)); meas = (s * 5 / a) ** 2
assert abs(s - 376.1) < .1 and min(C, key=lambda c: abs(c - meas)) == 16
assert abs((s * 20 / a) ** 2 - 320) > 30
# drawn figures (Fig in Composition.tsx): the pane is square and its top corners lie on the arc, within 0.5 px
for hw, sh, ry in ((188, 376, 414), (201.25, 402.5, 450)):  # off-scale (t = 0), true scale (t = 1)
    assert sh == 2 * hw and abs(ry * math.sqrt(1 - (hw / 450) ** 2) - sh) < .5
assert abs(402.5 - 90 * x) < .1                         # true scale: 90 px per dm
print("all checks pass: 20 (C); variant 320; ruler", round(meas, 1))

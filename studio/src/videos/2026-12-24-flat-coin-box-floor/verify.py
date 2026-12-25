"""Coin of radius 1 sliding anywhere in a 6 by 6 box covers 32 + pi (C). Variant (r 3 in 10 by 8): 44 + 9 pi."""
import json, os, re, subprocess
from fractions import Fraction as F
from math import pi, hypot
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
def val(c):
    return eval(re.sub(r"(\d)\*?pi", r"\1*pi", c.replace(r"\(", "").replace(r"\)", "").replace(r"\pi", "pi")))
eq = lambda a, b, t=1e-9: abs(a - b) < t
near = lambda CH, v: min(range(5), key=lambda i: abs(CH[i] - v))

q = bank("amc_practice_amc8_mixed_template:c1-824"); CH = [val(c) for c in q["choices"]]
assert q["correct_index"] == 2

def covered(w, h, r, n=900):
    """A spot is covered if some allowed center (r or more from every wall) is within r of it: test the nearest allowed center."""
    cl = lambda v, a, b: min(max(v, a), b)
    hit = 0
    for i in range(n):
        x = (i + .5) * w / n; dx = x - cl(x, r, w - r)
        for j in range(n):
            y = (j + .5) * h / n; hit += hypot(dx, y - cl(y, r, h - r)) <= r
    return hit * w * h / n ** 2
g = covered(6, 6, 1); print("grid", g, "exact", CH[2]); assert near(CH, g) == 2 and eq(g, 32 + pi, .03)
# the missed spots all lie in the 1 by 1 corner squares
cl = lambda v: min(max(v, 1), 5)
for i in range(300):
    for j in range(300):
        x, y = (i + .5) / 50, (j + .5) / 50
        if hypot(x - cl(x), y - cl(y)) > 1: assert min(x, 6 - x) < 1 and min(y, 6 - y) < 1
# solution 1
gap = 1 - pi / 4; assert eq(4 * gap, 4 - pi) and 6 * 6 == 36 and eq(36 - 4 * gap, 36 - 4 + pi) and eq(36 - 4 + pi, CH[2])
# solution 2
assert 6 - 1 - 1 == 4 and 4 * 4 == 16 and 4 * (4 * 1) == 16 and eq(16 + 16 + 4 * (pi / 4), CH[2])
# traps as spoken
assert eq(36 - 4 * pi, CH[0]) and pi > 1                       # A: a whole coin off at each corner
assert eq(36 - pi, CH[1]) and eq(4 * pi / 4, pi)               # B: one coin = the four quarter circles
assert eq(32 + 4 * pi / 2, CH[3]) and eq(32 + 4 * pi, CH[4])   # D halves, E full circles
assert pi > 3 and [i for i in range(5) if CH[i] > 36] == [3, 4]
# variant
gv = covered(10, 8, 3); print("variant", gv, 44 + 9 * pi); assert eq(gv, 44 + 9 * pi, .1)
assert 3 * 3 == 9 and 4 * 9 == 36 and 10 * 8 == 80 and 80 - 36 == 44 and eq(80 - (36 - 9 * pi), 44 + 9 * pi)
# off-scale figures before the pauses: coin drawn with radius 1.7 of 6 (labelled 1); variant coin radius 2 of a 10 by 8 box (labelled 3)
m = 36 - (4 - pi) * 1.7 ** 2
for unit in (1, 1.7):
    v = m / unit ** 2; print("ruler", unit, "->", round(v, 1), "ABCDE"[near(CH, v)]); assert near(CH, v) != 2
m = 80 - (4 - pi) * 4
for unit in (1, 2 / 3): assert abs(m / unit ** 2 - (44 + 9 * pi)) > 4
print("OK: C 32 + pi, variant 44 + 9 pi")

"""Child 2 m between two 8 m lamps 36 m apart: shadows total 12 (C) from every spot. Variant (20, 60, 4): 15."""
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

q = bank("amc_practice_amc8_mixed_template:c1-958"); CH = [val(c) for c in q["choices"]]
assert q["correct_index"] == 2
def shadow(d, H, h):
    """Ray from (0, H) through (d, h) meets the ground at x; shadow = x - d."""
    slope = F(h - H) / F(d); return -F(H) / slope - F(d)
def totals(gap, H, h): return {shadow(F(k, 7), H, h) + shadow(gap - F(k, 7), H, h) for k in range(1, 7 * gap)}
assert totals(36, 8, 2) == {12} and CH[2] == 12
# solution 1
assert 8 - 2 == 6 and F(2, 6) == F(1, 3) and all(shadow(d, 8, 2) == F(d, 3) for d in range(1, 36)) and F(36, 3) == 12
# solution 2: the middle
assert 36 / 2 == 18 and F(2, 8) == F(1, 4) and shadow(18, 8, 2) == 6 and 4 * 6 == 18 + 6 and 3 * 6 == 18 and 6 + 6 == 12
# traps
assert CH[0] == 8 - 2 and CH[1] == F(2, 8) * 36 and CH[3] == 36 / 2 and CH[4] == 2 * F(36, 3)
assert all(shadow(d, 8, 2) == F(1, 4) * (d + shadow(d, 8, 2)) for d in range(1, 36))   # 1/4 goes with post-to-tip
# variant
assert totals(60, 20, 4) == {15} and 20 - 4 == 16 and F(4, 16) == F(1, 4) and F(60, 4) == 15
# recap: walking away from one lamp, one shadow grows while the other shrinks
a = [(shadow(d, 8, 2), shadow(36 - d, 8, 2)) for d in range(1, 36)]
assert all(p[0] < r[0] and p[1] > r[1] for p, r in zip(a, a[1:]))
# off-scale figures before the pauses (px): gap 900, post, child
def rulers(gap, H, h, G, L, C):
    t = gap * h / (H - h); return [t / gap * G, t / H * L, t / h * C]
r = rulers(900, 620, 100, 36, 8, 2); print("rulers", r); assert all(near(CH, v) != 2 for v in r)
r = rulers(900, 620, 170, 60, 20, 4); print("variant rulers", r); assert all(abs(v - 15) > 3 for v in r)
print("OK: C 12, variant 15")

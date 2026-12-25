"""Verify 2026-12-24-coin-inside-square-ten: radius-1 coin rolling inside a 10 square covers 60 + pi (B). Variant: 112 + 4 pi."""
import json, subprocess, os
from math import pi, hypot
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
q = bank("amc_practice_amc8_geometry_template:c1-771")
val = lambda c: eval(c.replace(r"\(", "").replace(r"\)", "").replace(r"4\pi", "4*pi").replace(r"\pi", "pi"))
CH = [val(c) for c in q["choices"]]
eq = lambda a, b, t=1e-9: abs(a - b) < t
assert all(map(eq, CH, [60, 60 + pi, 64, 64 + pi, 60 + 4 * pi])) and q["correct_index"] == 1

def covered(side, r, n=600):
    """Grid area within r of the centre's path (boundary of [r, side-r]^2)."""
    lo, hi, h, hit = r, side - r, side / n, 0
    cl = lambda v: min(max(v, lo), hi)
    for i in range(n):
        for j in range(n):
            x, y = (i + .5) * h, (j + .5) * h
            hit += min(hypot(x - cl(x), y - lo), hypot(x - cl(x), y - hi), hypot(x - lo, y - cl(y)), hypot(x - hi, y - cl(y))) <= r
    return hit * h * h
g = covered(10, 1)
assert eq(g, 60 + pi, .06) and min(range(5), key=lambda i: abs(CH[i] - g)) == 1

# solution 1
assert 1 + 1 == 2 and 10 - 2 - 2 == 6 and 6 * 6 == 36 and 10 * 10 - 36 == 64
gap = 1 - pi / 4
n = 500
assert eq(sum(hypot((i + .5) / n - 1, (j + .5) / n - 1) > 1 for i in range(n) for j in range(n)) / n ** 2, gap, 2e-3)
assert eq(4 * gap, 4 - pi) and eq(64 - 4 * gap, 64 - 4 + pi) and eq(64 - 4 + pi, CH[1])
# solution 2
assert 10 - 1 - 1 == 8 and 4 * 8 * 1 == 32 and 8 * 8 - 6 * 6 == 64 - 36 == 28 and 32 + 28 == 60 and eq(4 * pi / 4, pi)
# traps as spoken
assert 100 - 36 == CH[2]                              # C no corner correction
assert 64 - 4 * 1 == CH[0]                            # A corner squares off, quarter circles never back
assert eq(64 + 4 * pi / 4, CH[3])                     # D quarter circles added, squares never off
assert eq(64 - 4 + 4 * pi, CH[4])                     # E a full circle per corner
assert [i for i in range(5) if CH[i] > 64] == [3, 4]  # quick check: D and E too big
# variant: radius 2, side 12
assert 2 * 2 == 4 and 12 - 4 - 4 == 4 and 4 * 4 == 16 and 12 * 12 == 144 and 144 - 16 == 128
assert eq(pi * 2 * 2 / 4, pi) and eq(4 * (2 * 2 - pi), 16 - 4 * pi) and 128 - 16 == 112
assert eq(covered(12, 2), 112 + 4 * pi, .1)
# pre-pause figures off-scale: coin drawn with radius 1.5 (labelled 1), variant coin radius 2.6 (labelled 2)
def drawn(s, r): return s * s - (s - 4 * r) ** 2 - 4 * (r * r - pi * r * r / 4)
for unit in (1, 1.5):
    m = drawn(10, 1.5) / unit ** 2
    assert min(range(5), key=lambda i: abs(CH[i] - m)) != 1, m
for unit in (1, 1.3):
    assert abs(drawn(12, 2.6) / unit ** 2 - (112 + 4 * pi)) > 8, drawn(12, 2.6) / unit ** 2
print("ok: 60 + pi (B); variant 112 + 4 pi")

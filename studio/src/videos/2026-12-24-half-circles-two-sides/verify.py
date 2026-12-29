"""2026-12-24-half-circles-two-sides: shaded = 48 - 8 pi (B). Variant (side 12): 108 - 18 pi."""
import json, os, subprocess
from math import pi, sqrt, hypot, isclose
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                  capture_output=True, text=True, cwd=ROOT, check=True).stdout)
    val = lambda c: eval(c.replace(r"\(", "").replace(r"\)", "").replace(r"\pi", "*pi"))
    return [val(c) for c in q["choices"]], q["correct_index"]
eq = lambda a, b, t=1e-9: abs(a - b) < t
CH, ci = bank("amc_practice_amc8_geometry_template:c1-763")
def grid(s, n=1200):
    """Midpoint grid: shaded area in each small square (right?, top?), the leaf, the white part."""
    d, r, sh, leaf, white = s / n, s / 2, {}, 0, 0
    for i in range(n):
        x = (i + .5) * d
        for j in range(n):
            y = (j + .5) * d
            a, b, k = hypot(x - r, y) <= r, hypot(x, y - r) <= r, (x > r, y > r)
            sh[k] = sh.get(k, 0) + (not a and not b); leaf += a and b; white += a or b
            if a and b: assert not k[0] and not k[1]     # the leaf stays in the bottom left small square
    return {k: v * d * d for k, v in sh.items()}, leaf * d * d, white * d * d
sh, leaf, white = grid(8); tot = sum(sh.values())
assert min(range(5), key=lambda i: abs(CH[i] - tot)) == ci == 1 and eq(tot, 48 - 8 * pi, .02) and eq(CH[1], 48 - 8 * pi)
# the figure is to scale (its shape is fixed): no length in it, read as an area, is nearest the answer
assert all(min(range(5), key=lambda i: abs(CH[i] - v)) != ci for v in (4, 8, 4 * sqrt(2), 8 * sqrt(2)))
# solution 1
assert eq(pi * 4 * 4 / 2, 8 * pi) and hypot(4 - 4, 4) == 4 == hypot(4, 4 - 4) and hypot(4, 0) == 4   # centre and corner on both arcs
assert eq(16 * pi / 4 - 4 * 4 / 2, 4 * pi - 8) and eq(leaf, 2 * (4 * pi - 8), .02) and eq(white, 8 * pi + 16, .02)
assert eq(8 * pi - (8 * pi - 16), 16) and eq(16 * pi - (8 * pi - 16), 8 * pi + 16)   # leaf is 16 less than 8 pi, so 16 more than 8 pi is left
assert eq(64 - 8 * pi - 16, CH[1])
# solution 2
assert eq(sh[True, True], 16) and eq(sh[True, False], 16 - 4 * pi, .02) and eq(sh[False, True], 16 - 4 * pi, .02) and sh[False, False] == 0
assert max(hypot(x - 4, y) for x, y in [(0, 0), (4, 0), (4, 4)]) <= 4     # half of the bottom left square inside the bottom half circle
assert eq(3 * 16 - 2 * 4 * pi, CH[1])
# traps
assert eq(CH[0], 64 - 16 * pi) and eq(CH[3], 64 - 8 * pi) and eq(CH[4], 64 - pi * 4 * 4 / 4) and eq(CH[2], 64 - (16 * pi - 16)) and leaf < 16
# variant
sh, _, _ = grid(12)
assert eq(sh[True, True], 36) and sh[False, False] == 0 and eq(sh[True, False], 36 - 9 * pi, .05) and eq(pi * 36 / 4, 9 * pi)
assert eq(sum(sh.values()), 108 - 18 * pi, .05) and 3 * 36 == 108
print("ok: 48 - 8 pi (B); variant 108 - 18 pi")

"""Verify 2026-12-24-quarter-circle-two-semicircles: shaded area 2 pi - 4 (B). Variant (radius 8): 8 pi - 16."""
import json, subprocess, os
from math import pi, hypot
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
q = bank("amc_practice_amc8_mixed_template:c1-822")
val = lambda c: eval(c.replace(r"\(", "").replace(r"\)", "").replace(r"2\pi", "2*pi").replace(r"4\pi", "4*pi").replace(r"\pi", "pi"))
CH = [val(c) for c in q["choices"]]
eq = lambda a, b, t=1e-9: abs(a - b) < t
assert all(map(eq, CH, [pi - 2, 2 * pi - 4, 2 * pi - 2, 4 * pi - 8, 4 * pi - 4])) and q["correct_index"] == 1

def grid(R, n=1000):
    """Areas inside the quarter circle of radius R by midpoint grid: shaded, petal, white, uncovered part of the little square."""
    h, r, s = R / n, R / 2, dict(shaded=0, petal=0, white=0, bare=0, out=0)
    for i in range(n):
        x = (i + .5) * h
        for j in range(n):
            y = (j + .5) * h
            a, b, big = hypot(x - r, y) <= r, hypot(x, y - r) <= r, hypot(x, y) <= R
            s["shaded"] += big and not a and not b; s["petal"] += a and b; s["white"] += a or b
            s["bare"] += x < r and y < r and not a and not b; s["out"] += (a or b) and not big
    return {k: v * h * h for k, v in s.items()}
g = grid(4)
assert min(range(5), key=lambda i: abs(CH[i] - g["shaded"])) == 1 and eq(g["shaded"], 2 * pi - 4, .02)
assert g["out"] == 0                                   # half circles stay inside the quarter circle
assert g["bare"] == 0                                  # little square is all white
assert eq(g["petal"], g["shaded"], .02)                # the overlap surprise
# solution 1
assert eq(pi * 4 * 4 / 4, 4 * pi) and hypot(2 - 2, 2) == 2 == hypot(2, 2 - 2) == 4 / 2 and 2 * 2 == 4
assert max(hypot(x - 2, y) for x, y in [(0, 0), (2, 0), (2, 2)]) <= 2   # half of the square inside its own half circle
assert eq(pi * 2 * 2 / 4, pi) and eq(g["white"], 4 + 2 * pi, .02) and eq(4 * pi - 2 * pi - 4, CH[1]) and 2 < CH[1] < 2.5
# solution 2
assert eq(2 * (pi * 2 * 2 / 2), 4 * pi) and eq(pi + pi - 4, CH[1])
# traps as spoken
assert eq(CH[3], 2 * CH[1]) and eq(CH[3], CH[1] + g["petal"], .02)       # D overlap counted twice
assert eq(CH[4], 4 * pi - 4)                                             # E only the little square removed
assert eq(CH[2], 4 * pi - 2 * pi - 4 / 2)                                # C half the square
assert eq(CH[0], CH[1] / 2)                                              # A half the (mirror-symmetric) shape
# variant
v = grid(8, 800)
assert eq(pi * 8 * 8 / 4, 16 * pi) and 4 * 4 == 16 and eq(2 * pi * 4 * 4 / 4, 8 * pi)
assert eq(16 * pi - 8 * pi - 16, 8 * pi - 16) and eq(v["shaded"], 8 * pi - 16, .08)
print("ok: 2 pi - 4 (B); variant 8 pi - 16")
# trap C as spoken: both quarter circles and half of the 2 by 2 square taken off
assert eq(4 * pi - 2 * (pi * 2 * 2 / 4) - (2 * 2) / 2, CH[2])
# build additions (Composition.tsx): the only length labelled on the figure before the pause is "4"; as a ruler it lands nearest C, never the answer B.
# "radius 2" is also spoken in asked:1, but not drawn; the shape is fully fixed by the question (one scale), so it can't be drawn off-scale
assert min(range(5), key=lambda i: abs(CH[i] - 4)) == 2 != 1
# on-screen "≈ 2.28" and the 1×1 unit squares (2 whole + 0.28)
assert round(CH[1], 2) == 2.28 and 2 < CH[1] < 3
# sol2:4 zoom: in the 2 by 2 square two radius-2 quarter discs (centres M, N) cover it, doubled only on the petal
sx = 600
ok = sum(1 for i in range(sx) for j in range(sx) if (hypot((i + .5) / sx * 2 - 2, (j + .5) / sx * 2) <= 2 or hypot((i + .5) / sx * 2, (j + .5) / sx * 2 - 2) <= 2)) / sx ** 2
assert ok == 1 and eq(pi + pi, 4 + (2 * pi - 4))
# traps:3 drawn half of the shaded shape = the part on one side of the mirror line y = x (the shape is symmetric)
assert eq(g["shaded"] / 2, CH[1] / 2, .02) and eq(CH[0], CH[1] / 2)
print("ok: composition checks")

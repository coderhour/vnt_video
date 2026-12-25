"""Coin of radius 1 rolls around the outside of an 8 by 5 rectangle: area passed over = 52 + 4 pi (D). Variant (r 3, 7 by 4): 132 + 36 pi."""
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

q = bank("amc_practice_amc8_mixed_template:c1-819"); CH = [val(c) for c in q["choices"]]
assert q["correct_index"] == 3

def centers(w, h, r, n=400):
    """Simulated positions of the coin's center: straight along each side, pivoting on each corner."""
    from math import cos, sin
    P = []
    for i in range(n + 1):
        t = i / n
        P += [(w * t, -r), (w * t, h + r), (-r, h * t), (w + r, h * t)]
        for cx, cy, a0 in ((w, h, 0), (0, h, pi / 2), (0, 0, pi), (w, 0, 3 * pi / 2)):
            a = a0 + t * pi / 2; P.append((cx + r * cos(a), cy + r * sin(a)))
    return P
def swept(w, h, r, n=70):
    """Grid area of the points within r of some simulated center."""
    import numpy as np
    C = np.array(centers(w, h, r)); d = 2 * r
    xs = (np.arange(n * 4) + .5) / (n * 4) * (w + 2 * d) - d; ys = (np.arange(n * 4) + .5) / (n * 4) * (h + 2 * d) - d
    hit = 0
    for y in ys:
        D = np.hypot(xs[:, None] - C[None, :, 0], y - C[None, :, 1]).min(axis=1); hit += int((D <= r).sum())
    return hit * (w + 2 * d) * (h + 2 * d) / (n * 4) ** 2
for (w, h) in ((8, 5), (7, 4)):   # the coin never overlaps the rectangle and always touches it
    r = 1 if w == 8 else 3
    for x, y in centers(w, h, r, 50):
        assert eq(hypot(x - min(max(x, 0), w), y - min(max(y, 0), h)), r)
g = swept(8, 5, 1); print("simulated", g, "exact", CH[3]); assert near(CH, g) == 3 and eq(g, 52 + 4 * pi, .5)
# solution 1
strips = [8 * 2, 8 * 2, 5 * 2, 5 * 2]; assert strips == [16, 16, 10, 10] and sum(strips) == 52
assert 360 - 90 - 2 * 90 == 90 and 4 * 90 == 360 and eq(sum(strips) + pi * 2 * 2, CH[3])
# solution 2
assert 8 + 5 + 8 + 5 == 26 and eq(4 * (2 * pi * 1 / 4), 2 * pi) and eq((26 + 2 * pi) * 2, CH[3])
# the bends: against a straight strip of the center's length, the outer half gains exactly what the inner half loses
outer, inner = pi * (2 ** 2 - 1 ** 2), pi * 1 ** 2; straight = 2 * pi * 1
assert outer > straight > inner and eq(outer - straight, straight - inner) and eq(outer + inner, 2 * pi * 2)
# traps as spoken
assert eq(26 * 1 + pi * 1 ** 2, CH[0])           # A: track 1 wide, corner circle radius 1
assert eq(52 + pi * 1 ** 2, CH[1])               # B: corner circle radius 1
assert eq(52 + pi * 2 ** 2 / 2, CH[2])           # C: corners as half a circle
assert eq(2 * 52 + 4 * pi, CH[4])                # E: strips on both sides of each edge
# variant
gv = swept(7, 4, 3); print("variant", gv, 132 + 36 * pi); assert eq(gv, 132 + 36 * pi, 1.5)
assert 2 * 3 == 6 and 2 * (7 + 4) == 22 and 22 * 6 == 132 and 6 * 6 == 36
# off-scale figures before the pauses (px): rectangle 300 x 210, coin radius 24; variant 360 x 150, coin radius 40
def drawn(w, h, r): return 2 * (w + h) * 2 * r + pi * (2 * r) ** 2
for unit in (300 / 8, 210 / 5, 24, (300 * 210 / 40) ** .5):
    m = drawn(300, 210, 24) / unit ** 2; print("ruler", round(unit, 1), "->", round(m, 1), "ABCDE"[near(CH, m)]); assert near(CH, m) != 3
for unit in (360 / 7, 150 / 4, 40 / 3):
    m = drawn(360, 150, 40) / unit ** 2; assert abs(m - (132 + 36 * pi)) > 50, m
print("OK: D 52 + 4 pi, variant 132 + 36 pi")
